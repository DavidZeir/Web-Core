import HtmlPrincipal from '../../../static/html/ejemplo-principal.html';
import type { Contexto } from '../global';
import { ResponderConMarco } from '../respuestas';


export async function Principal(contexto: Contexto): Promise<Response> { // La portada de ejemplo de Web Core. Cada proyecto la cambia por la suya.
	return ResponderConMarco(contexto, HtmlPrincipal);
}
