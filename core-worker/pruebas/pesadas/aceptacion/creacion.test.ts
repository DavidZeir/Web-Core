import { applyD1Migrations, createExecutionContext, env, waitOnExecutionContext } from 'cloudflare:test';
import { afterEach, expect, it, vi } from 'vitest';
import type { Entorno } from '../../../src/nucleo/global';


afterEach(() => {
	vi.doUnmock('../../../src/configuracion');
	vi.unstubAllGlobals();
	vi.restoreAllMocks();
});


async function AbrirSitio(correo: boolean, google: boolean, proveedor: 'CloudflareEmail' | 'ZohoCPaaS' | null) {
	vi.resetModules(); // Cada sitio carga sus propias opciones antes de que el Worker registre las rutas.
	vi.doMock('../../../src/configuracion', async importar => ({
		...await importar<typeof import('../../../src/configuracion')>(),
		IngresoPorCorreo: correo, IngresoConGoogle: google, ServicioCorreoActivo: proveedor,
		ActivarTraducciónHtml: false, // Se comprueban las direcciones de los enlaces. Playwright comprueba los textos traducidos.
	}));
	const { default: worker, CrearContexto: crearContexto } = await import('../../../src/nucleo/inicio');
	const enviar = vi.fn().mockResolvedValue({ messageId: 'prueba' });
	const petición = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
	vi.stubGlobal('fetch', petición); // Tanto el envío nativo como las peticiones a proveedores quedan dentro de la prueba.
	const entorno = { ...env, CORREO: { send: enviar }, MODO_EJECUCION: 'local',
		CLAVE_HMAC: crypto.randomUUID(), ID_CLIENTE_GOOGLE: 'prueba.test', TOKEN_ENVIO_ENLACES: crypto.randomUUID(), // Sirven para generar la redirección local, sin visitar Google.
		RECURSOS: { fetch: async () => Response.json({ 'correo-enlace-magico-asunto': 'Entrar en', 'correo-enlace-magico-instruccion': 'Continuar', 'enlace-mágico-mensaje-neutro': 'Revisa tu correo' }) } } as unknown as Entorno;
	const { IdiomasSoportados: idiomas, IdiomaPredeterminado: predeterminado } = await import('../../../src/configuracion');
	const prefijos = idiomas.map(idioma => idioma === predeterminado ? '' : '/' + idioma);
	const origen = 'http://localhost:8971';
	const contexto = crearContexto(entorno, new Request(origen), createExecutionContext(), crypto.randomUUID());
	const abrir = (ruta: string, método = 'GET') => worker.fetch(new Request(origen + ruta, { method: método }) as Parameters<typeof worker.fetch>[0], entorno, createExecutionContext());
	const solicitar = async (destinatario: string) => {
		await applyD1Migrations(env.BASE_DE_DATOS, env.MIGRACIONES_PRUEBAS);
		const ejecución = createExecutionContext();
		const solicitud = new Request(origen + '/entrar-con-correo', { method: 'POST', body: new URLSearchParams({ correo: destinatario }) });
		const respuesta = await worker.fetch(solicitud as Parameters<typeof worker.fetch>[0], entorno, ejecución);
		await waitOnExecutionContext(ejecución); // El sitio termina de enviar el correo después de responder al formulario.
		return respuesta;
	};
	return { abrir, contexto, enviar, petición, prefijos, solicitar };
}


for (const [correo, google, proveedor] of [
	[false, false, null], [false, true, null], [true, false, 'ZohoCPaaS'], [true, false, 'CloudflareEmail'],
	[true, true, 'ZohoCPaaS'], [true, true, 'CloudflareEmail'],
] as const) {

	it('solo ofrece los métodos activos y cierra los accesos directos inactivos con correo ' + (proveedor ?? 'apagado') + ' y Google ' + (google ? 'activo' : 'apagado'), async () => {

		const { abrir, petición, enviar, prefijos } = await AbrirSitio(correo, google, proveedor);
		for (const prefijo of prefijos) {
			const portada = await abrir(prefijo || '/');
			expect(portada.status).toBe(200);
			expect(/href=["'](?:\/[^/"']+)?\/entrar["']/.test(await portada.text())).toBe(correo || google);
			const ingreso = await abrir(prefijo + '/entrar');
			expect(ingreso.status).toBe(correo || google ? 200 : 404);
			const html = await ingreso.text();
			expect(/href=["'](?:\/[^/"']+)?\/entrar-con-correo["']/.test(html)).toBe(correo);
			expect(/href=["'](?:\/[^/"']+)?\/entrar-con-google["']/.test(html)).toBe(google);
			if (correo) {
				expect((await abrir(prefijo + '/entrar-con-correo')).status).toBe(200);
			} else {
				for (const ruta of ['/entrar-con-correo', '/entrar-con-correo/verificar', '/entrar-con-correo/entrar'])
					expect((await abrir(prefijo + ruta, ruta.endsWith('/entrar') ? 'POST' : 'GET')).status, ruta).toBe(404);
				expect((await abrir(prefijo + '/entrar-con-correo', 'POST')).status).toBe(404);
			}
			if (google) {
				const inicio = await abrir(prefijo + '/entrar-con-google');
				expect(inicio.status).toBeGreaterThanOrEqual(300);
				expect(inicio.status).toBeLessThan(400);
				expect(inicio.headers.get('location')).toMatch(/^https:\/\/accounts\.google\.com\//);
			} else {
				for (const ruta of ['/entrar-con-google', '/entrar-con-google/entrando'])
					expect((await abrir(prefijo + ruta)).status, ruta).toBe(404);
			}
		}
		expect(petición).not.toHaveBeenCalled();
		expect(enviar).not.toHaveBeenCalled();

	});

}


for (const proveedor of ['CloudflareEmail', 'ZohoCPaaS'] as const) {

	it('la solicitud del formulario envía el enlace por ' + proveedor, async () => {

		const { solicitar, enviar, petición } = await AbrirSitio(true, false, proveedor);
		const destinatario = proveedor.toLowerCase() + '@ejemplo.test';
		const respuesta = await solicitar(destinatario);
		expect(respuesta.status).toBe(200);
		const enlace = 'http://localhost:8971/entrar-con-correo/verificar?';
		if (proveedor === 'CloudflareEmail') {
			expect(enviar).toHaveBeenCalledOnce();
			const mensaje = enviar.mock.calls[0][0];
			expect(mensaje.to.email ?? mensaje.to).toBe(destinatario);
			expect(mensaje.html).toContain(enlace);
			expect(mensaje.text).toContain(enlace);
			expect(mensaje.subject).toContain('Entrar en');
			expect(petición).not.toHaveBeenCalled();
		} else {
			expect(petición).toHaveBeenCalledOnce();
			const [url, opciones] = petición.mock.calls[0];
			expect(new URL(url).href).toBe('https://cpaas.zoho.com/v1.1/email');
			const mensaje = JSON.parse(opciones.body);
			expect(mensaje.to[0].email_address.address).toBe(destinatario);
			expect(mensaje.htmlbody).toContain(enlace);
			expect(mensaje.textbody).toContain(enlace);
			expect(enviar).not.toHaveBeenCalled();
		}

	});

}


it('envía los avisos por Cloudflare y detecta un rechazo sin reintentar por otro servicio', async () => {

	const { contexto, enviar, petición } = await AbrirSitio(false, true, 'CloudflareEmail');
	const { EnviarCorreoAlAdministrador: enviarAviso } = await import('../../../src/nucleo/correos');
	const { CorreoEnvíoEnlacesMágicos: origen, CorreoAdministrador: destino } = await import('../../../src/configuracion');
	expect(await enviarAviso(contexto, 'Aviso de prueba', 'Recibido')).toBe(true);
	const mensaje = enviar.mock.calls[0][0];
	expect(mensaje.subject).toBe('Aviso de prueba');
	expect(mensaje.from.email ?? mensaje.from).toBe(origen);
	expect(mensaje.to.email ?? mensaje.to).toBe(destino);
	expect(mensaje.html).toContain('Recibido');
	expect(mensaje.text).toContain('Recibido');
	enviar.mockRejectedValueOnce(new Error('Envío rechazado'));
	expect(await enviarAviso(contexto, 'Segundo aviso', 'Mensaje')).toBe(false);
	expect(enviar).toHaveBeenCalledTimes(2);
	expect(petición).not.toHaveBeenCalled();

});


it('el sitio sin proveedor no intenta entregar mensajes ni comunica un envío exitoso', async () => {

	const { contexto, enviar, petición } = await AbrirSitio(false, false, null);
	const { EnviarCorreoAlAdministrador: enviarAviso } = await import('../../../src/nucleo/correos');
	await expect(enviarAviso(contexto, 'Aviso', 'Ejemplo')).resolves.toBe(false);
	expect(enviar).not.toHaveBeenCalled();
	expect(petición).not.toHaveBeenCalled();

});


it('con Zoho CPaaS el aviso llega al proveedor elegido y no a Cloudflare', async () => {

	const { contexto, enviar, petición } = await AbrirSitio(true, false, 'ZohoCPaaS');
	const { EnviarCorreoAlAdministrador: enviarAviso } = await import('../../../src/nucleo/correos');
	expect(await enviarAviso(contexto, 'Primer aviso', 'Ejemplo')).toBe(true);
	expect(petición).toHaveBeenCalledOnce();
	expect(new URL(petición.mock.calls[0][0]).href).toBe('https://cpaas.zoho.com/v1.1/email');
	expect(enviar).not.toHaveBeenCalled();

});


it('el estado de salud se comprueba en el momento de la solicitud', async () => {

	const { abrir } = await AbrirSitio(false, false, null);
	const respuesta = await abrir('/salud');
	expect(respuesta.status).toBe(200);
	expect(await respuesta.text()).toBe('ok');
	expect(respuesta.headers.get('cache-control') ?? '').toMatch(/\bno-store\b/i);

});
