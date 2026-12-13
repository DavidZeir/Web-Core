import { createExecutionContext, env } from 'cloudflare:test';
import { expect, it } from 'vitest';
import { type Entorno, ObtenerOrigenSolicitud } from '../../../src/nucleo/global';
import { CrearContexto } from '../../../src/nucleo/inicio';


it('los enlaces de ingreso locales vuelven a la copia que los solicitó', () => {

	const origen = 'http://127.0.0.1:8617';
	const entorno = { ...env, MODO_EJECUCION: 'local' } as unknown as Entorno;
	const contexto = CrearContexto(entorno, new Request(origen + '/entrar'), createExecutionContext(), crypto.randomUUID());
	expect(ObtenerOrigenSolicitud(contexto)).toBe(origen); // Es el origen que el sitio usa tanto para los enlaces por correo como para el regreso de Google.

});
