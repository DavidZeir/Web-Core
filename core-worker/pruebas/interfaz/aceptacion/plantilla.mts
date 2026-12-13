import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { createServer } from 'vite';
import { ConSitio, DominioNuevo, EjecutarNpm, EntornoPruebas, IdentificadorBase } from './sitio.mts';


const PermisosLocales = '{"permissions":{"allow":[]}}';
test('el sitio generado usa el dominio nuevo y conserva el correo del administrador y los permisos locales', () => ConSitio(async sitio => {

	assert.equal(fs.readFileSync(path.join(sitio, '../.claude/settings.local.json'), 'utf8'), PermisosLocales);
	assert.equal(fs.existsSync(path.join(sitio, '.cloudflare')), false);
	for (const archivo of ['sitio.mts', 'plantilla.mts', 'migracion.interfaz.ts'])
		assert.equal(fs.existsSync(path.join(sitio, 'pruebas/interfaz/aceptacion', archivo)), false, 'Se copió una prueba del generador: ' + archivo);
	assert.ok(fs.existsSync(path.join(sitio, 'pruebas/interfaz/contraste.interfaz.ts')), 'Falta la prueba de contraste del sitio.');
	for (const archivo of ['cloudflare.config.ts', 'src/configuracion.ts'])
		assert.ok(!fs.readFileSync(path.join(sitio, archivo), 'utf8').includes('faro.test'), 'Quedó el dominio anterior en ' + archivo);
	const datos = await import(pathToFileURL(path.join(sitio, 'src/configuracion.ts')).href); // Node carga los mismos datos que usa la configuración de Cloudflare, sin enviar correo.
	assert.equal(datos.CorreoEnvíoEnlacesMágicos, 'entrar@' + DominioNuevo);
	assert.equal(datos.CorreoAdministrador, 'equipo@oficina.test');

}, PermisosLocales));

test('el sitio conserva la sesión en la D1 de desarrollo al reiniciar y al preparar otra base para las pruebas', () => ConSitio(async sitio => {

	const configuración = path.join(sitio, 'src/configuracion.ts');
	const original = fs.readFileSync(configuración, 'utf8');
	const sinFirma = original.replace(/(ActivarAutenticaciónEnCliente\s*:\s*boolean\s*=\s*)true/, '$1false');
	assert.notEqual(sinFirma, original, 'No se pudo desactivar la firma de cliente en la copia de prueba.');
	fs.writeFileSync(configuración, sinFirma); // Exige consultar la sesión en D1 en cada solicitud, sin usar una firma de cliente.
	const semilla = fs.readFileSync(path.join(sitio, 'pruebas/interfaz/usuario-con-sesion.sql'), 'utf8');
	const sesión = /sesion-token-opaco=[0-9a-f]+/.exec(semilla)?.[0];
	assert.ok(sesión, 'Falta la sesión ficticia de la prueba.');
	const datos = path.join(sitio, 'migrations/9998_comprobar_desarrollo.sql');
	const tablas = ['Usuarios', 'Identidades', 'Sesiones', 'EnlacesMágicos'].map(tabla => 'SELECT 1 FROM ' + tabla + ' LIMIT 0;');
	fs.writeFileSync(datos, [...tablas, semilla, "UPDATE Usuarios SET Rol = 'Administrador' WHERE Rol = 'Usuario';"].join('\n')); // La instalación falla si falta una tabla. Este cambio de rol solo se aplica en la copia de desarrollo.
	EjecutarNpm(sitio, 'predev');
	fs.unlinkSync(datos);
	const servidor = await createServer({ root: sitio, cacheDir: path.join(sitio, '.vite'), server: { port: 0, host: '127.0.0.1' } });
	const comprobarIngreso = async () => {
		const respuesta = await fetch(new URL('/inicio', servidor.resolvedUrls!.local[0]), { headers: { Cookie: sesión }, redirect: 'manual' });
		assert.equal(respuesta.status, 200);
		assert.ok((await respuesta.text()).includes('Administrador'), 'El sitio no reconoce el rol guardado en desarrollo.');
	};
	try {

		await servidor.listen();
		const dirección = servidor.resolvedUrls!.local[0];
		const portada = await fetch(dirección);
		assert.equal(portada.status, 200);
		assert.ok(!portada.headers.get('content-security-policy')?.includes(':3000'));
		const mapa = await fetch(new URL('/sitemap.xml', dirección));
		assert.ok((await mapa.text()).includes(dirección));
		const robots = await fetch(new URL('/robots.txt', dirección));
		assert.ok((await robots.text()).split(/\r?\n/).includes('Sitemap: https://' + DominioNuevo + '/sitemap.xml'));
		await comprobarIngreso();
		await servidor.restart();
		await comprobarIngreso();
		const carpeta = '../Temporal/datos-aislados';
		const opciones = { cwd: sitio, env: EntornoPruebas(sitio) };
		execFileSync(process.execPath, ['../Programas/base-local.mjs', carpeta], { ...opciones, stdio: 'pipe' }); // El mismo programa que prepara la base de Playwright.
		const verificar = "SELECT Rol FROM Usuarios WHERE Correo = 'usuario-prueba@ejemplo.test'";
		const resultado = execFileSync(process.execPath, [path.resolve('node_modules/cf/bin/cf'), 'd1', 'raw', IdentificadorBase, '--local', '--persist-to', carpeta, '--sql', verificar], { ...opciones, encoding: 'utf8' });
		assert.ok(resultado.includes('"Usuario"'));
		await comprobarIngreso();

	} finally {
		await servidor.close();
	}

}));

for (const [ingreso, correo, google, proveedor] of [
	['ninguno', false, false, null], ['google', false, true, null], ['zoho-cpaas', true, false, 'ZohoCPaaS'],
	['cloudflare', true, false, 'CloudflareEmail'], ['google+zoho-cpaas', true, true, 'ZohoCPaaS'], ['google+cloudflare', true, true, 'CloudflareEmail'],
] as const) {

	test('el proyecto nuevo solo pide los recursos del ingreso elegido con ' + ingreso, () => ConSitio(async sitio => {

		const datos = await import(pathToFileURL(path.join(sitio, 'src/configuracion.ts')).href);
		assert.equal(datos.IngresoPorCorreo, correo);
		assert.equal(datos.IngresoConGoogle, google);
		assert.equal(datos.ServicioCorreoActivo, proveedor);
		const configuración = await import(pathToFileURL(path.join(sitio, 'cloudflare.config.ts')).href);
		const recursos = configuración.default.worker.env; // La declaración pública de Cloudflare contiene solo los nombres, sin los valores.
		for (const clave of ['CLAVE_HMAC', 'CLAVE_IDENTIDAD_USUARIO_CLIENTE']) assert.equal(clave in recursos, google || correo, clave);
		for (const clave of ['ID_CLIENTE_GOOGLE', 'CLAVE_CLIENTE_GOOGLE']) assert.equal(clave in recursos, google, clave);
		assert.equal('CORREO' in recursos, proveedor === 'CloudflareEmail');
		assert.equal('TOKEN_ENVIO_ENLACES' in recursos, proveedor === 'ZohoCPaaS');
		assert.equal('CLAVE_OPENAI' in recursos || 'CLAVE_DEEPINFRA' in recursos, false);

	}, undefined, ingreso));

}


test('el sitio generado completa el ensayo de publicación', () => ConSitio(async sitio => {
	EjecutarNpm(sitio, 'simular-publicacion');
}));
