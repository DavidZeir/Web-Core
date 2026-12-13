import type { Contexto } from '../global';
import { ResponderSalida } from '../autenticacion';
import HtmlSalir from '../../../static/html/nucleo/salir.html';


export async function Salir(contexto: Contexto): Promise<Response> {
	return ResponderSalida(contexto, HtmlSalir);
}
