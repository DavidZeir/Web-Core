import { EnviarAlertaErrorCrítico, EnviarAlertaErrorCríticoEnSegundoPlano } from './alertas';
import { type Contexto, ObtenerCorreoAdministrador, ObtenerMensajeError, RegistrarEventoConPrefijo, Sanear, ServicioCorreo } from "./global";
import { NombreSitio, CorreoEnvíoEnlacesMágicos, ServicioCorreoActivo } from '../configuracion';
import { ObtenerTextoEnIdioma } from "./idiomas";
import type { Entorno } from './global';


interface CuerposDelCorreo { htmlbody: string; textbody: string; } // No cambiar estos nombres, se deben dejar para que la API de Zoho CPaaS los entienda.


function DecodificarEntidadesHtml(texto: string): string {
	return texto.replaceAll("&nbsp;", " ").replaceAll("&amp;", "&").replaceAll("&lt;", "<").replaceAll("&gt;", ">")
		.replaceAll("&quot;", '"').replaceAll("&#39;", "'");
}


function ConvertirHtmlATextoPlano(html: string): string {

	return DecodificarEntidadesHtml(html.replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<script[\s\S]*?<\/script>/gi, "")
			.replace(/<\/(p|div|h1|h2|h3|li|tr|section|article)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<li>/gi, "• ")
			.replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, "$2 ($1)").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim());

}


function ObtenerCuerpos(html: string): CuerposDelCorreo {
	return { htmlbody: html, textbody: ConvertirHtmlATextoPlano(html) };
}


async function EnviarCorreoConZohoCPaaS(contexto: Contexto, correoDestinatario: string, asunto: string, html: string,
	alertarErrores = true): Promise<boolean> {

	if (!contexto.Entorno.TOKEN_ENVIO_ENLACES) {
		RegistrarEventoConPrefijo(contexto, 'Correo.', 'FaltaClave', 'Falta configurar TOKEN_ENVIO_ENLACES para Zoho CPaaS.');
		return false;
	}
	const cuerpos = ObtenerCuerpos(html); // El texto plano se genera automáticamente a partir del HTML. Se envía explícitamente texto plano para asegurar compatibilidad con todos los clientes de correo y evitar que algunos muestren el HTML como adjunto o no lo rendericen correctamente. Además, al proporcionar versión en texto plano los servidores de correo le pueden subir el puntaje de entregabilidad al correo.

	try {

		const respuesta = await fetch("https://cpaas.zoho.com/v1.1/email", {
           method: "POST", headers: { Authorization: contexto.Entorno.TOKEN_ENVIO_ENLACES, "Content-Type": "application/json", },
			body: JSON.stringify({
				from: { address: CorreoEnvíoEnlacesMágicos, name: NombreSitio, },
				to: [{ email_address: { address: correoDestinatario } }],
				subject: asunto, ...cuerpos })});
		if (respuesta.body) contexto.Ejecución.waitUntil(respuesta.body.cancel()); // Solo hace falta el estado HTTP. Descarta el cuerpo sin leer ni guardar su contenido.

		if (!respuesta.ok) {

			if (alertarErrores)
				EnviarAlertaErrorCrítico(contexto, 'ErrorZohoCPaaS', 'Fallo al enviar correo vía Zoho CPaaS.',
					`Estado: ${respuesta.status}.`); // La respuesta del proveedor podría incluir contenido del mensaje, como enlaces de ingreso.
			else RegistrarEventoConPrefijo(contexto, 'Correo.', 'RechazoZohoCPaaS', 'Zoho CPaaS rechazó el aviso.', { Estado: respuesta.status });
			return false;

		}

		return true;

	} catch {

		if (alertarErrores)
			EnviarAlertaErrorCrítico(contexto, 'ErrorZohoCPaaS', 'Excepción al enviar correo vía Zoho CPaaS.');
		else RegistrarEventoConPrefijo(contexto, 'Correo.', 'ErrorZohoCPaaS', 'No se pudo enviar el aviso por Zoho CPaaS.');
		return false;

	}

}


async function EnviarCorreo(contexto: Contexto, correoDestinatario: string, asunto: string, html: string, alertarErrores = true)
	: Promise<boolean> {

	if (ServicioCorreoActivo === ServicioCorreo.ZohoCPaaS) {
		return EnviarCorreoConZohoCPaaS(contexto, correoDestinatario, asunto, html, alertarErrores);
	} else if (ServicioCorreoActivo === ServicioCorreo.CloudflareEmail) {
		return EnviarCorreoConCloudflareEmail(contexto, correoDestinatario, asunto, html, alertarErrores);
	} else if (ServicioCorreoActivo === null) {
		RegistrarEventoConPrefijo(contexto, 'Correo.', 'SinServicio', 'Falta configurar ServicioCorreoActivo para enviar correos.');
		return false;
	} else {
		throw new Error(`Servicio de correo no implementado: ${ServicioCorreoActivo}.`);
	}

}


export function EnviarCorreoAlAdministrador(contexto: Contexto, asunto: string, textoPlano: string): Promise<boolean> {
	const html = `<pre style="white-space: pre-wrap; font-family: sans-serif;">${Sanear(textoPlano)}</pre>`;
	return EnviarCorreo(contexto, ObtenerCorreoAdministrador(contexto.Entorno), asunto, html, false);
}


async function EnviarCorreoConCloudflareEmail(contexto: Contexto, correoDestinatario: string, asunto: string,
	html: string, alertarErrores: boolean): Promise<boolean> {

	if (!contexto.Entorno.CORREO) {
		RegistrarEventoConPrefijo(contexto, 'Correo.', 'FaltaRecurso', 'Falta configurar CORREO para Cloudflare Email Sending.');
		return false;
	}
	try {

		await contexto.Entorno.CORREO.send({ // El Worker usa el recurso nativo de envío, independiente del reenvío de correo entrante.
			from: { email: CorreoEnvíoEnlacesMágicos, name: NombreSitio },
			to: correoDestinatario, subject: asunto, html, text: ConvertirHtmlATextoPlano(html),
		});
		return true;

	} catch {

		if (alertarErrores) // El fallo de un aviso al administrador no genera otro aviso ni expone el mensaje original.
			EnviarAlertaErrorCrítico(contexto, 'ErrorCloudflareEmail', 'No se pudo enviar el correo con Cloudflare Email Sending.');
		else RegistrarEventoConPrefijo(contexto, 'Correo.', 'ErrorCloudflareEmail', 'No se pudo enviar el aviso por Cloudflare Email Sending.');
		return false;

	}

}


export async function EnviarEnlaceMágico(contexto: Contexto, correoDestinatario: string, enlaceMágico: string, htmlCorreo: string,
	usuarioActivo: boolean = true): Promise<boolean> {

    const idioma = contexto.Idioma;
    const { texto: textoEntrarA } = await ObtenerTextoEnIdioma(contexto, "correo-enlace-magico-asunto", idioma);

	let textoInstrucción;
	if (usuarioActivo) {
       textoInstrucción = await ObtenerTextoEnIdioma(contexto, "correo-enlace-magico-instruccion", idioma);
	} else {
		enlaceMágico = '';
       textoInstrucción = await ObtenerTextoEnIdioma(contexto, "correo-enlace-magico-instruccion-no-activo", idioma);
	}
	
	const html = htmlCorreo.replaceAll('{{correo-enlace-magico-instruccion}}', textoInstrucción.texto)
		.replaceAll('{{correo-enlace-magico-enlace}}', enlaceMágico);
	return EnviarCorreo(contexto, correoDestinatario, `${textoEntrarA} ${NombreSitio}`, html);

}


// #region Procesamiento de correos

export type ProcesadorCorreo = (mensaje: ForwardableEmailMessage, entorno: Entorno, contexto: ExecutionContext) => Promise<boolean>;

let Procesador: ProcesadorCorreo | null = null;

export function EstablecerProcesadorCorreo(función: ProcesadorCorreo): void { Procesador = función; }


export async function ProcesarCorreo(mensaje: ForwardableEmailMessage, entorno: Entorno,
	contexto: ExecutionContext): Promise<boolean> { // Se encarga de procesar los correos entrantes utilizando el procesador definido. Devuelve verdadero si el correo fue procesado o falso si no hay procesador definido, el procesador no maneja el correo (devuelve false) o lanza un error. En caso de error, también se registra un evento con el detalle del error.

	if (Procesador) {

		try {
			return await Procesador(mensaje, entorno, contexto);
		} catch (error) {

			RegistrarEventoConPrefijo(null, 'ProcesadorCorreos.', 'Error', ObtenerMensajeError(error));
			EnviarAlertaErrorCríticoEnSegundoPlano(entorno, contexto, 'ProcesadorCorreos. Error',
				'Falló el procesador de correos entrantes.', ObtenerMensajeError(error));
			return false;

		}

	}	

	return false;

}

// #endregion
