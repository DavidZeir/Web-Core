import type { Contexto } from '../global';
import { ResponderConMarco } from '../respuestas';
import HtmlEntrar from '../../../static/html/nucleo/entrar.html';


export async function Entrar(contexto: Contexto): Promise<Response> {
	return ResponderConMarco(contexto, HtmlEntrar);
}
