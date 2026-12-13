import { type Contexto, Sanear } from '../global';
import { ResponderConMarcoAutenticado } from '../autenticacion';
import HtmlInicio from '../../../static/html/nucleo/inicio.html';


export async function Inicio(contexto: Contexto): Promise<Response> {

	const detallesDesarrollo = contexto.Local
		? `<section>
			<h2>{{inicio-detalles-desarrollo-título}}</h2>
			<p>{{inicio-id-usuario}}: ${Sanear(contexto.Autenticación?.Usuario?.IdUsuario)}</p>
			<p>{{inicio-rol}}: ${Sanear(contexto.Autenticación?.Usuario?.Rol)}</p>
		</section>`
		: '';
	const htmlPágina = HtmlInicio.replaceAll('[[detalles-desarrollo]]', detallesDesarrollo);

	return ResponderConMarcoAutenticado(contexto, htmlPágina);

}
