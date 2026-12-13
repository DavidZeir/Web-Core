import { ServicioCorreoActivo } from '../../configuracion';
import { ObtenerTextoEnIdioma } from '../../nucleo/idiomas';
import { EnviarAlertaErrorCrítico } from '../../nucleo/alertas';
import { type Contexto } from '../../nucleo/global';
import { EstadoError, Responder, ResponderErrorConMarco, TipoError, TipoRespuesta } from '../../nucleo/respuestas';


export async function EjemploAlerta(contexto: Contexto): Promise<Response> {

	if (contexto.Autenticación?.Usuario?.Rol !== 'Administrador')
		return ResponderErrorConMarco(contexto, 'Ingresa con la cuenta del administrador para probar la alerta.',
			TipoError.Autenticación, false, null, EstadoError.NoAutorizado);

	if (!ServicioCorreoActivo && !contexto.Entorno.COLA_ALERTAS_SUPERVISOR) // Sin canal de envío no se puede solicitar la alerta manual.
		return ResponderErrorConMarco(contexto, '{{ejemplo-alerta-sin-servicio}}', TipoError.PáginaPropia, false, null,
			EstadoError.ServicioNoDisponible);

	EnviarAlertaErrorCrítico(contexto, 'Alerta manual desde ruta de ejemplo',
		'Se solicitó una alerta al administrador desde la ruta de ejemplo.', `Detalles de la alerta`);
	const { texto } = await ObtenerTextoEnIdioma(contexto, 'ejemplo-alerta-solicitada', contexto.Idioma); // La entrega continúa en segundo plano.
	return Responder(contexto, texto, TipoRespuesta.Texto);

}
