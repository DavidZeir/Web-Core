interface Posición { line: number; column: number; } // Reglas de estilo de ESLint. El original está en la carpeta Locales de Trabajo Agéntico, y cada proyecto guarda una copia en su carpeta Programas, que eslint.config.mjs carga si el archivo existe. Los tipos de este archivo describen solo la parte de ESLint que usan estas reglas, para no depender de ningún paquete instalado. Esta es una línea y columna del código, como las entrega ESLint.
interface Ubicación { start: Posición; end: Posición; } // Dónde empieza y dónde termina un token, un comentario o una sentencia.
interface Elemento { type: string; value: string; range: [number, number]; loc: Ubicación; } // Un token o un comentario: ESLint entrega los dos con esta misma forma.
interface Nodo { type: string; range: [number, number]; loc: Ubicación; parent: Nodo | null; } // Un nodo cualquiera del árbol de sintaxis, con lo que todos comparten. 'parent' es el nodo que lo contiene.
interface Sentencia extends Nodo { declaration?: Nodo | null; } // Una sentencia del nivel superior del archivo. En un export, 'declaration' es lo que declara, o null si solo reexporta nombres.
interface Programa extends Nodo { body: Sentencia[]; } // El archivo completo, con sus sentencias del nivel superior.
interface NodoConCuerpo extends Nodo { body: Nodo[]; } // Un bloque entre llaves o el cuerpo de una clase, con sus instrucciones o sus miembros.
interface NodoIf extends Nodo { test: Nodo; consequent: Nodo; alternate: Nodo | null; } // Un if, con su condición, lo que hace y su else.
interface NodoDeclaraciónVariable extends Nodo { declarations: { init: Nodo | null; }[]; } // Un const o un let, con lo que se le asigna a cada variable.
interface OpcionesVecino { includeComments?: boolean; } // Pide a ESLint que también cuente los comentarios al buscar el token vecino.
interface Arreglo { range: [number, number]; text: string; } // Un cambio de texto que aplica --fix.
interface Arreglador { replaceText(elemento: Elemento, texto: string): Arreglo; replaceTextRange(rango: [number, number],
	texto: string): Arreglo; } // Lo que ESLint entrega para describir un arreglo.
interface Reporte { loc: Ubicación; messageId: string; data?: Record<string, string>; fix?: (arreglador: Arreglador) => Arreglo; } // Un error que reporta una regla, con su arreglo cuando lo tiene.
type Visitante = Record<string, (nodo: never) => void>; // Las funciones que ESLint llama al recorrer el archivo, una por tipo de nodo, y cada una recibe el nodo de su tipo.

interface CódigoFuente { // El código del archivo revisado, con las búsquedas de tokens y comentarios que ofrece ESLint.
	text: string;
	lines: string[];
	getAllComments(): Elemento[];
	getTokenBefore(desde: Elemento | Nodo, opciones?: OpcionesVecino): Elemento | null;
	getTokenAfter(desde: Elemento | Nodo, opciones?: OpcionesVecino): Elemento | null;
	getFirstToken(nodo: Nodo): Elemento;
	getLastToken(nodo: Nodo): Elemento;
	getText(elemento: Elemento | Nodo): string;
	getIndexFromLoc(posición: Posición): number;
}

interface Contexto { sourceCode: CódigoFuente; report(reporte: Reporte): void; } // Lo que ESLint entrega a cada regla al revisar un archivo.
interface Regla { meta: { type: string; fixable?: string; schema: []; messages: Record<string, string>; }; create(contexto: Contexto): Visitante; } // Una regla con la forma que pide ESLint.

const ReglasEstilo: Record<string, string | unknown[]> = { // La lista de reglas de estilo que se activan. Usa el complemento 'estilo' definido más abajo en este mismo archivo, que eslint.config.mjs registra con ese nombre.
	"estilo/dos-lineas-despues-de-import": "error", // Exige dos líneas en blanco entre la cabecera del archivo, sus import y los export que solo reexportan, y lo que sigue, como pide la regla 'Dos líneas en blanco' de Reglas de Estilo Automatizadas.md. Se arregla sola con --fix.
	"estilo/comentario-al-final-de-la-linea": "error", // Exige que cada comentario vaya al final de la línea del código que explica, como piden las reglas para comentarios de AGENTS.md. No revisa los comentarios de documentación /** */, que van en su propia línea.
	"estilo/comentario-de-una-linea": "error", // Exige que cada comentario ocupe una sola línea, como piden las reglas para comentarios de AGENTS.md. No revisa los comentarios de documentación /** */, que pueden ocupar varias líneas.
	"estilo/comentario-sin-comillas-dobles": "error", // Prohíbe las comillas dobles, las inclinadas y las angulares en los comentarios, como piden las reglas para comentarios de AGENTS.md. Se arregla sola con --fix, que las cambia por comillas simples.
	"estilo/comentario-sin-raya-larga": "error", // Prohíbe la raya larga en los comentarios, como piden las reglas para comentarios de AGENTS.md. Se arregla a mano, porque cambiarla por punto, coma o dos puntos puede pedir reescribir la frase.
	"estilo/comentario-sin-la-persona": "error", // Prohíbe que los comentarios le digan persona al usuario de la aplicación, en singular o en plural, como piden las reglas para comentarios de AGENTS.md. Es una búsqueda de texto, así que también salta si la frase habla de otra persona, y entonces se reescribe sin esa expresión. Se arregla a mano, porque cambiarla por 'el usuario' cambia el género del resto de la frase.
	"estilo/dos-lineas-entre-funciones": "error", // Exige dos líneas en blanco entre funciones, clases, interfaces o enums vecinos y entre los métodos de una clase, salvo que los dos vecinos sean de una sola línea, y por dentro de las llaves de cada clase, como pide la regla 'Dos líneas en blanco' de Reglas de Estilo Automatizadas.md. Se arregla sola con --fix.
	"@stylistic/max-len": ["error", { code: 135, tabWidth: 4, ignoreComments: true, ignoreStrings: true, ignoreTemplateLiterals: true }], // Revisa la regla 'Ancho máximo de 135' de Reglas de Estilo Automatizadas.md: ninguna línea de código pasa de 135 caracteres, contando cada tabulación como cuatro, sin contar su comentario del final ni las líneas con textos entre comillas. Las líneas que solo tienen un comentario, como la documentación /** */, no son código y no se revisan. Es la de ESLint Stylistic, que cada proyecto ya registra para las reglas generales, porque la max-len de ESLint está en desuso y desaparece en su versión 11. Se arregla a mano.
	"estilo/if-sin-llaves": "error", // Exige que el if sin else de una sola instrucción vaya sin llaves, como pide la regla 'If de una instrucción sin llaves' de Reglas de Estilo Automatizadas.md. Solo revisa las llaves: si el if va en una línea o en dos lo revisa la regla del ancho máximo. Se arregla sola con --fix, que quita las llaves sin mover la instrucción, salvo cuando hay un comentario entre la condición y la llave que abre o después de la que cierra, o cuando a la instrucción le falta el punto y coma, que primero pone la regla semi.
	"estilo/lineas-en-blanco-dentro-de-bloques": "error", // Exige una línea en blanco después de la llave que abre y otra antes de la que cierra en los bloques de 3 líneas o más, y ninguna en los de 1 o 2, salvo en el cuerpo de los switch, como pide la regla 'Líneas en blanco dentro de los bloques' de Reglas de Estilo Automatizadas.md. Se arregla sola con --fix.
	"@typescript-eslint/naming-convention": ["error", // Revisa los nombres según la regla 'Mayúscula afuera, minúscula adentro' de AGENTS.md: lo que se declara fuera de las funciones va con mayúscula inicial y lo local con minúscula, sin excepciones. Lo que no aparece aquí, como las propiedades de los objetos y de los tipos, queda libre, porque muchos de esos nombres vienen de afuera, como los de Cloudflare o los de las API.
		{ selector: ["variable", "function"], modifiers: ["global"], format: ["PascalCase"] }, // Lo del nivel del módulo, fuera de toda función: sus constantes, sus variables y sus funciones.
		{ selector: ["variable", "function", "parameter"], format: ["camelCase"] }, // Lo local, lo que se declara dentro de una función: variables, funciones internas y parámetros, también cuando guardan una función.
		{ selector: ["variable", "parameter"], filter: { regex: "^_", match: true }, format: null }, // Lo que empieza con guion bajo es un descarte, como una propiedad que se saca de un objeto para no usarla, y después del guion bajo puede ir mayúscula o minúscula, como _Acción o _acción.
		{ selector: "classProperty", format: ["PascalCase"] }, // Los campos de las clases van en PascalCase, sin guion bajo al inicio.
		{ selector: ["class", "interface", "typeAlias", "enum", "enumMember"], format: ["PascalCase"] }, // Las clases, las interfaces, los tipos, los enum y sus miembros van siempre en PascalCase, también si se declaran dentro de una función, como pide la regla 'Mayúscula afuera, minúscula adentro' de AGENTS.md.
		{ selector: ["classMethod", "accessor"], format: ["PascalCase"] }, // Los métodos de las clases, y sus get y set, van en PascalCase, como las funciones del módulo.
		{ selector: "classMethod", filter: { regex: "^(toJSON|run)$", match: true }, format: null } // Los nombres de métodos que impone algo externo se dejan como vienen: toJSON, que usa JSON.stringify, y run, el de los Workflows de Cloudflare. Si otra API impone otro, se agrega aquí.
	]
};

const ExpresiónComentarioDeDirectiva = /^\s*(eslint|globals?\s|exported\s|@ts-|\/\s*<reference|#(end)?region\b)/; // Reconoce los comentarios que son instrucciones para ESLint, TypeScript o el editor, como eslint-disable-next-line, @ts-expect-error o los marcadores #region y #endregion, que esas herramientas exigen en su propia línea.
const ExpresiónFinDeRegión = /^\s*#endregion\b/; // Reconoce el marcador #endregion, que va pegado al código que cierra. El marcador #region y la documentación /** */ van pegados al código que sigue.
const TiposDeInstrucciónSimple = ["ExpressionStatement", "ReturnStatement", "ThrowStatement", "BreakStatement", "ContinueStatement"]; // Las instrucciones simples, las que terminan en punto y coma, que van sin llaves en un if sin else, según la regla 'If de una instrucción sin llaves'. Las que abren bloques o declaran variables no cuentan.


function EsComentarioRevisable(comentario: Elemento): boolean { // Deja por fuera la línea #! del inicio y los comentarios que son instrucciones para ESLint, TypeScript o el editor, como los marcadores de región, porque no son comentarios que expliquen el código.
	return comentario.type !== "Shebang" && !ExpresiónComentarioDeDirectiva.test(comentario.value);
}


function EsComentarioDeDocumentación(comentario: Elemento): boolean { // Un comentario /** */ es documentación, como los /// de C#: puede ir en su propia línea, justo antes de lo que documenta, y ocupar varias líneas.
	return comentario.type === "Block" && comentario.value.startsWith("*");
}


function EsDeLaCabecera(sentencia: Sentencia): boolean { // La cabecera del archivo son los import del inicio y los export que solo reexportan nombres, como export { A } o export type { B } from './c', porque van juntos con los import.
	return sentencia.type === "ImportDeclaration" || sentencia.type === "ExportAllDeclaration" || (sentencia.type === "ExportNamedDeclaration" && (sentencia.declaration ?? null) === null);
}


function TieneCódigoAntesEnLaMismaLínea(códigoFuente: CódigoFuente, comentario: Elemento): boolean { // Dice si en la línea donde empieza el comentario hay código antes de él. Sin código antes, el comentario está en una línea aparte.
	const anterior = códigoFuente.getTokenBefore(comentario); // Por defecto ESLint no cuenta los comentarios como tokens, así que esto es el código anterior.
	return anterior !== null && anterior.loc.end.line === comentario.loc.start.line;
}


function PrimerElementoDespuésDeLaLínea(códigoFuente: CódigoFuente, desde: Elemento | Sentencia, línea: number): Elemento | null { // Busca el primer token o comentario que empieza después de la línea dada, saltando el comentario que pueda haber al final de esa misma línea.

	let elemento = códigoFuente.getTokenAfter(desde, { includeComments: true });
	while (elemento !== null && elemento.loc.start.line <= línea) {
		elemento = códigoFuente.getTokenAfter(elemento, { includeComments: true });
	}
	return elemento;

}


function CrearReglaDeComentarios(mensaje: string, revisaDocumentación: boolean,
	incumple: (comentario: Elemento, códigoFuente: CódigoFuente) => boolean, corregir?: (texto: string) => string): Regla { // Arma una regla que revisa cada comentario que explica código. 'revisaDocumentación' dice si también revisa los comentarios de documentación /** */, 'incumple' dice si el comentario rompe la regla y 'corregir', cuando se da, devuelve el texto del comentario ya corregido, para que --fix lo arregle solo.

	return {
		meta: { type: "layout", fixable: corregir === undefined ? undefined : "code", schema: [], messages: { incumple: mensaje } },
		create(contexto: Contexto): Visitante {

			const códigoFuente = contexto.sourceCode;
			return {
				Program(): void {

					const comentarios = códigoFuente.getAllComments().filter(comentario => EsComentarioRevisable(comentario) && (revisaDocumentación || !EsComentarioDeDocumentación(comentario)));

					for (const comentario of comentarios) {

						if (incumple(comentario, códigoFuente)) {

							const arreglar = corregir === undefined ? undefined : (arreglador: Arreglador): Arreglo => arreglador.replaceText(comentario,
								corregir(códigoFuente.getText(comentario))); // Reemplaza el comentario completo por su versión corregida.
							contexto.report({ loc: comentario.loc, messageId: "incumple", fix: arreglar });

						}

					}

				},
			};

		},
	};

}


const ReglaDosLíneasDespuésDeImport: Regla = { // Revisa que entre la cabecera del archivo, con sus import y los export que solo reexportan, y lo que sigue haya exactamente dos líneas en blanco, y con --fix las deja así.
	meta: { type: "layout", fixable: "whitespace", schema: [], messages: { cantidadDeLíneas: "Deja exactamente dos líneas en blanco entre los import del inicio, con los export que solo reexportan, y lo que sigue: hay {{blancos}}." } },
	create(contexto: Contexto): Visitante {

		const códigoFuente = contexto.sourceCode;
		return {
			Program(programa: Programa): void {

				const posiciónFueraDeCabecera = programa.body.findIndex(sentencia => !EsDeLaCabecera(sentencia));
				const cantidadEnCabecera = posiciónFueraDeCabecera < 0 ? programa.body.length : posiciónFueraDeCabecera; // Solo cuenta la cabecera seguida del inicio del archivo.
				const últimaDeLaCabecera = cantidadEnCabecera > 0 ? programa.body[cantidadEnCabecera - 1] : undefined; // La última sentencia de la cabecera, que puede ser un import o un export que reexporta.
				const siguiente = últimaDeLaCabecera === undefined ? null : PrimerElementoDespuésDeLaLínea(códigoFuente,
					últimaDeLaCabecera, últimaDeLaCabecera.loc.end.line);
				if (últimaDeLaCabecera !== undefined && siguiente !== null) {

					const anterior = códigoFuente.getTokenBefore(siguiente, { includeComments: true }); // Lo último de la línea del import, que puede ser su comentario del final.
					const blancos = siguiente.loc.start.line - (anterior ?? últimaDeLaCabecera).loc.end.line - 1; // Se cuentan desde donde termina lo último de la línea del import, que es también desde donde arregla --fix. Si es un comentario de varias líneas, sus líneas de abajo no cuentan como líneas en blanco.
					if (blancos !== 2 && anterior !== null) {

						const inicioLíneaSiguiente = siguiente.range[0] - siguiente.loc.start.column;
						const saltoDeLínea = códigoFuente.text.slice(anterior.range[1], inicioLíneaSiguiente).includes("\r\n") ? "\r\n" : "\n"; // Respeta el final de línea que ya usa el archivo.
						contexto.report({ loc: siguiente.loc, messageId: "cantidadDeLíneas", data: { blancos: String(blancos) },
							fix: arreglador => arreglador.replaceTextRange([anterior.range[1], inicioLíneaSiguiente],
								saltoDeLínea.repeat(3)) });

					}

				}

			},
		};

	},
};


function EsComentario(elemento: Elemento): boolean { // ESLint entrega los comentarios como tokens de tipo Line, los que empiezan con //, o Block, los que van entre /* y */.
	return elemento.type === "Line" || elemento.type === "Block";
}


function EsLíneaEnBlanco(códigoFuente: CódigoFuente, línea: number): boolean { // Una línea en blanco está vacía o solo tiene espacios y tabulaciones. Las líneas se cuentan desde 1, como en ESLint.
	return códigoFuente.lines[línea - 1].trim() === "";
}


function SangríaDeLínea(códigoFuente: CódigoFuente, línea: number): string { // Las tabulaciones o los espacios con que empieza una línea.
	return /^\s*/.exec(códigoFuente.lines[línea - 1])?.[0] ?? "";
}


function SaltoDeLíneaDelArchivo(códigoFuente: CódigoFuente): string { // El final de línea que usa el archivo, para que los arreglos no mezclen \r\n con \n.
	return códigoFuente.text.includes("\r\n") ? "\r\n" : "\n";
}


function LíneasEnBlancoEntre(códigoFuente: CódigoFuente, líneaAnterior: number, líneaSiguiente: number): number | null { // Cuenta las líneas en blanco entre dos líneas con contenido. Devuelve null si la siguiente no está más abajo, o si entre ellas hay algo más que líneas en blanco, como un comentario suelto, porque entonces no se sabe a quién pertenece ese espacio.
	const líneasEntre = Array.from({ length: líneaSiguiente - líneaAnterior - 1 }, (_, posición) => líneaAnterior + 1 + posición);
	return líneaSiguiente > líneaAnterior && líneasEntre.every(línea => EsLíneaEnBlanco(códigoFuente, línea)) ? líneasEntre.length : null;
}


function ArregloDeLíneasEnBlanco(códigoFuente: CódigoFuente, líneaAnterior: number, líneaSiguiente: number, blancos: number): (arreglador: Arreglador) => Arreglo { // Arma el arreglo que deja exactamente 'blancos' líneas en blanco entre dos líneas con contenido, sin tocar lo que hay en ellas ni la sangría de la siguiente.

	const sangría = SangríaDeLínea(códigoFuente, líneaSiguiente);
	const inicio = códigoFuente.getIndexFromLoc({ line: líneaAnterior, column: códigoFuente.lines[líneaAnterior - 1].length }); // El final de la línea anterior, después de su comentario si lo tiene.
	const fin = códigoFuente.getIndexFromLoc({ line: líneaSiguiente, column: sangría.length }); // Donde empieza el contenido de la línea siguiente, después de su sangría.
	return arreglador => arreglador.replaceTextRange([inicio, fin],
		SaltoDeLíneaDelArchivo(códigoFuente).repeat(blancos + 1) + sangría);

}


function ExigirLíneasEnBlanco(contexto: Contexto, líneaAnterior: number, líneaSiguiente: number, exigidas: number,
	idMensaje: string, ubicación: Ubicación): void { // Reporta, con su arreglo, cuando entre dos líneas con contenido no están las líneas en blanco exigidas. No reporta nada si entre ellas hay algo más que líneas en blanco.

	const blancos = LíneasEnBlancoEntre(contexto.sourceCode, líneaAnterior, líneaSiguiente);
	if (blancos !== null && blancos !== exigidas)
		contexto.report({ loc: ubicación, messageId: idMensaje, data: { blancos: String(blancos) }, fix: ArregloDeLíneasEnBlanco(contexto.sourceCode,
			líneaAnterior, líneaSiguiente, exigidas) });

}


function ÚltimaLíneaVisual(códigoFuente: CódigoFuente, nodo: Nodo): number { // La última línea que ocupa una sentencia a la vista: la suya, con su comentario del final, más los marcadores #endregion que la siguen pegados.

	let última = nodo.loc.end.line;
	let siguiente = códigoFuente.getTokenAfter(nodo, { includeComments: true });
	while (siguiente !== null && EsComentario(siguiente) && (siguiente.loc.start.line === última || (siguiente.loc.start.line === última + 1 && ExpresiónFinDeRegión.test(siguiente.value)))) {
		última = siguiente.loc.end.line;
		siguiente = códigoFuente.getTokenAfter(siguiente, { includeComments: true });
	}
	return última;

}


function PrimeraLíneaVisual(códigoFuente: CódigoFuente, nodo: Nodo): number { // La primera línea que ocupa una sentencia a la vista: la suya, más los comentarios que lleva pegados encima en su propia línea, como la documentación /** */ o el marcador #region.

	let primera = nodo.loc.start.line;
	let anterior = códigoFuente.getTokenBefore(nodo, { includeComments: true });
	while (anterior !== null && EsComentario(anterior) && anterior.loc.end.line === primera - 1 && !ExpresiónFinDeRegión.test(anterior.value) && !TieneCódigoAntesEnLaMismaLínea(códigoFuente,
		anterior)) {
		primera = anterior.loc.start.line;
		anterior = códigoFuente.getTokenBefore(anterior, { includeComments: true });
	}
	return primera;

}


function EsFunciónOTipo(sentencia: Nodo): boolean { // Dice si una sentencia declara una función, una clase, una interfaz o un enum, también con export delante, o una función o una clase guardada en un const, como los que separa la regla 'Dos líneas en blanco'. Los tipos con type no cuentan, porque la regla no los nombra, y las firmas de sobrecarga de TypeScript tampoco, porque van pegadas a su función.

	const declarada = sentencia.type === "ExportNamedDeclaration" || sentencia.type === "ExportDefaultDeclaration" ? (sentencia as Sentencia).declaration ?? null : sentencia; // Lo que declara un export, o la misma sentencia.
	const declaraciones = declarada?.type === "VariableDeclaration" ? (declarada as NodoDeclaraciónVariable).declarations : [];
	const valor = declaraciones.length === 1 ? declaraciones[0].init : null; // Lo que se le asigna a un const de una sola variable.
	return declarada !== null && (["FunctionDeclaration", "ClassDeclaration", "TSInterfaceDeclaration", "TSEnumDeclaration"].includes(declarada.type) || (valor !== null && ["ArrowFunctionExpression", "FunctionExpression", "ClassExpression"].includes(valor.type)));

}


function EsMétodo(miembro: Nodo): boolean { // Un método de una clase, también el constructor, los get, los set y los abstractos.
	return miembro.type === "MethodDefinition" || miembro.type === "TSAbstractMethodDefinition";
}


function EsDeUnaLínea(nodo: Nodo): boolean { // Si una función, una clase, un método, una interfaz o un enum se escribe en una sola línea, sin contar su comentario del final. Entre dos vecinos de una sola línea la regla 'Dos líneas en blanco' no pide nada.
	return nodo.loc.start.line === nodo.loc.end.line;
}


const ReglaDosLíneasEntreFunciones: Regla = { // Revisa la regla 'Dos líneas en blanco' de Reglas de Estilo Automatizadas.md: dos líneas en blanco entre funciones, clases, interfaces o enums vecinos y entre los métodos de una clase, salvo que los dos vecinos sean de una sola línea, y por dentro de las llaves de cada clase. Se arregla sola con --fix.
	meta: { type: "layout", fixable: "whitespace", schema: [], messages: {
		entreFunciones: "Entre dos funciones, clases, interfaces o enums vecinos van exactamente dos líneas en blanco, salvo que los dos sean de una sola línea, y aquí hay {{blancos}}. Se arregla sola con --fix.",
		entreMétodos: "Entre dos métodos de una clase van exactamente dos líneas en blanco, salvo que los dos sean de una sola línea, y aquí hay {{blancos}}. Se arregla sola con --fix.",
		dentroDeClase: "Por dentro de las llaves de una clase van dos líneas en blanco, después de la que abre y antes de la que cierra, y aquí hay {{blancos}}. Se arregla sola con --fix.",
	} },
	create(contexto: Contexto): Visitante {

		const códigoFuente = contexto.sourceCode;
		return {
			"Program, BlockStatement"(nodo: NodoConCuerpo): void {

				for (let posición = 1; posición < nodo.body.length; posición++) {

					const anterior = nodo.body[posición - 1];
					const actual = nodo.body[posición];
					if (EsFunciónOTipo(anterior) && EsFunciónOTipo(actual) && !(EsDeUnaLínea(anterior) && EsDeUnaLínea(actual)))
						ExigirLíneasEnBlanco(contexto, ÚltimaLíneaVisual(códigoFuente, anterior),
							PrimeraLíneaVisual(códigoFuente, actual), 2, "entreFunciones", actual.loc);

				}

			},
			ClassBody(cuerpo: NodoConCuerpo): void {

				const abre = códigoFuente.getFirstToken(cuerpo);
				const cierra = códigoFuente.getLastToken(cuerpo);
				if (cuerpo.body.length === 0 || abre.loc.start.line === cierra.loc.start.line) return; // Las clases vacías o de una sola línea no se revisan.
				ExigirLíneasEnBlanco(contexto, abre.loc.end.line, PrimeraLíneaVisual(códigoFuente, cuerpo.body[0]), 2,
					"dentroDeClase", abre.loc);
				ExigirLíneasEnBlanco(contexto, ÚltimaLíneaVisual(códigoFuente, cuerpo.body[cuerpo.body.length - 1]),
					cierra.loc.start.line, 2, "dentroDeClase", cierra.loc);
				for (let posición = 1; posición < cuerpo.body.length; posición++) {

					const anterior = cuerpo.body[posición - 1];
					const actual = cuerpo.body[posición];
					if (EsMétodo(anterior) && EsMétodo(actual) && !(EsDeUnaLínea(anterior) && EsDeUnaLínea(actual)))
						ExigirLíneasEnBlanco(contexto, ÚltimaLíneaVisual(códigoFuente, anterior),
							PrimeraLíneaVisual(códigoFuente, actual), 2, "entreMétodos", actual.loc);

				}

			},
		};

	},
};


function ArregloDelIf(códigoFuente: CódigoFuente, bloque: Nodo, instrucción: Nodo): ((arreglador: Arreglador) => Arreglo) | undefined { // Quita las llaves de un if de una sola instrucción sin mover la instrucción de su línea, así que queda en la línea del if o en la siguiente, como estaba. Devuelve undefined cuando hay un comentario entre la condición y la llave que abre o después de la que cierra, que el arreglo borraría o juntaría con el de la instrucción, y cuando a la instrucción le falta el punto y coma.

	const abre = códigoFuente.getFirstToken(bloque);
	const cierra = códigoFuente.getLastToken(bloque);
	const antesDeAbrir = códigoFuente.getTokenBefore(abre, { includeComments: true }) as Elemento; // El paréntesis que cierra la condición, salvo que haya un comentario entre él y la llave.
	const antesDeCerrar = códigoFuente.getTokenBefore(cierra, { includeComments: true }) as Elemento; // El final de la instrucción, o el comentario que la sigue.
	const despuésDeCerrar = códigoFuente.getTokenAfter(cierra, { includeComments: true });
	const comentarioDespués = despuésDeCerrar !== null && EsComentario(despuésDeCerrar) && despuésDeCerrar.loc.start.line === cierra.loc.end.line;
	const faltaElPuntoYComa = códigoFuente.getLastToken(instrucción).value !== ";"; // Sin punto y coma, al quitar las llaves la instrucción se podría unir con la línea siguiente, como Registrar() con [1].forEach(...), y cambiaría lo que hace el programa. La regla semi lo pone, y en la pasada siguiente de --fix ya se quitan las llaves.
	const texto = códigoFuente.text.slice(abre.range[1], antesDeCerrar.range[1]).replace(/^[ \t]*(\r?\n)(?:[ \t]*\r?\n)+/, "$1"); // Lo que hay entre las llaves, sin las líneas en blanco del inicio, para que la instrucción quede justo debajo del if.
	const seArregla = !EsComentario(antesDeAbrir) && !comentarioDespués && !faltaElPuntoYComa;
	return seArregla ? arreglador => arreglador.replaceTextRange([antesDeAbrir.range[1], cierra.range[1]], texto) : undefined;

}


const ReglaIfSinLlaves: Regla = { // Revisa la regla 'If de una instrucción sin llaves' de Reglas de Estilo Automatizadas.md: el if sin else de una sola instrucción simple va sin llaves. Solo revisa las llaves, porque si el if va en una línea o en dos lo revisa la regla del ancho máximo. Se arregla sola con --fix, salvo cuando hay un comentario entre la condición y la llave que abre o después de la que cierra, o cuando a la instrucción le falta el punto y coma, que primero pone la regla semi.
	meta: { type: "layout", fixable: "code", schema: [], messages: {
		sinLlaves: "Un if sin else con una sola instrucción va sin llaves. Se arregla sola con --fix, salvo que haya un comentario entre la condición y la llave que abre o después de la que cierra, o que a la instrucción le falte el punto y coma.",
	} },
	create(contexto: Contexto): Visitante {

		const códigoFuente = contexto.sourceCode;
		return {
			IfStatement(nodoIf: NodoIf): void {

				const cuerpo = nodoIf.consequent;
				const instrucciones = cuerpo.type === "BlockStatement" ? (cuerpo as NodoConCuerpo).body : []; // Las instrucciones de las llaves del if, o ninguna si ya va sin llaves.
				const esElseIf = nodoIf.parent !== null && nodoIf.parent.type === "IfStatement" && (nodoIf.parent as NodoIf).alternate === nodoIf; // Un else if es parte de una cadena con else.
				const deUnaInstrucción = instrucciones.length === 1 && TiposDeInstrucciónSimple.includes(instrucciones[0].type);
				if (nodoIf.alternate === null && !esElseIf && deUnaInstrucción)
					contexto.report({ loc: nodoIf.loc, messageId: "sinLlaves", fix: ArregloDelIf(códigoFuente, cuerpo,
						instrucciones[0]) });

			},
		};

	},
};


function RevisarAireDelBloque(contexto: Contexto, abre: Elemento, cierra: Elemento): void { // Revisa las líneas en blanco por dentro de un bloque: con 3 líneas o más lleva una línea en blanco después de la llave que abre y otra antes de la que cierra, y con 1 o 2 no lleva ninguna.

	const códigoFuente = contexto.sourceCode;
	const primero = códigoFuente.getTokenAfter(abre) as Elemento; // Lo primero que hay dentro del bloque sin contar comentarios, o la llave que lo cierra si está vacío.
	const último = códigoFuente.getTokenBefore(cierra) as Elemento;
	if (primero.range[0] === cierra.range[0] || primero.loc.start.line === abre.loc.end.line || último.loc.end.line === cierra.loc.start.line)
		return; // Los bloques vacíos y los que tienen código pegado a sus llaves no se revisan.
	const líneasConContenido = Array.from({ length: cierra.loc.start.line - abre.loc.end.line - 1 },
		(_, posición) => abre.loc.end.line + 1 + posición).filter(línea => !EsLíneaEnBlanco(códigoFuente, línea));
	const líneas = [abre.loc.end.line, ...líneasConContenido, cierra.loc.start.line]; // Las líneas con contenido, con las de las llaves en los extremos.
	if (líneasConContenido.length >= 3) {
		ExigirLíneasEnBlanco(contexto, líneas[0], líneas[1], 1, "conAire", abre.loc);
		ExigirLíneasEnBlanco(contexto, líneas[líneas.length - 2], líneas[líneas.length - 1], 1, "conAire", cierra.loc);
	} else {

		for (let posición = 1; posición < líneas.length; posición++) {
			ExigirLíneasEnBlanco(contexto, líneas[posición - 1], líneas[posición], 0, "sinAire", abre.loc);
		}

	}

}


const ReglaLíneasEnBlancoDentroDeBloques: Regla = { // Revisa la regla 'Líneas en blanco dentro de los bloques' de Reglas de Estilo Automatizadas.md en los bloques de instrucciones. El cuerpo de los switch no se revisa, porque la regla lo deja por fuera, pero los bloques que van dentro de sus casos sí. Las clases tienen la regla de las dos líneas, y los objetos y los tipos no son bloques de instrucciones. Se arregla sola con --fix.
	meta: { type: "layout", fixable: "whitespace", schema: [], messages: {
		conAire: "Este bloque tiene 3 líneas o más: lleva una línea en blanco después de la llave que abre y otra antes de la que cierra, y aquí hay {{blancos}}. Se arregla sola con --fix.",
		sinAire: "Este bloque tiene 1 o 2 líneas: no lleva líneas en blanco por dentro, y aquí hay {{blancos}}. Se arregla sola con --fix.",
	} },
	create(contexto: Contexto): Visitante {

		const códigoFuente = contexto.sourceCode;
		return {
			BlockStatement(bloque: Nodo): void {
				RevisarAireDelBloque(contexto, códigoFuente.getFirstToken(bloque), códigoFuente.getLastToken(bloque));
			},
		};

	},
};


const ComplementoEstilo: { rules: Record<string, Regla>; } = { // Las reglas de estilo, para lo que ESLint no trae. eslint.config.mjs registra este complemento con el nombre 'estilo'.
	rules: {
		"dos-lineas-despues-de-import": ReglaDosLíneasDespuésDeImport,
		"comentario-al-final-de-la-linea": CrearReglaDeComentarios("El comentario va al final de la línea del código que explica, no en una línea aparte. Solo los de documentación, /** */, van en su propia línea.",
			false, (comentario, códigoFuente) => !TieneCódigoAntesEnLaMismaLínea(códigoFuente, comentario)),
		"comentario-de-una-linea": CrearReglaDeComentarios("El comentario debe quedar en una sola línea, al final del código que explica. Solo los de documentación, /** */, pueden ocupar varias líneas.",
			false, comentario => comentario.loc.start.line !== comentario.loc.end.line),
		"comentario-sin-comillas-dobles": CrearReglaDeComentarios("En los comentarios no van comillas dobles, inclinadas ni angulares: usa comillas simples, como 'hola'.",
			true, comentario => /["“”‘’«»]/.test(comentario.value), texto => texto.replace(/["“”‘’«»]/g, "'")), // Las dobles, las inclinadas, dobles o simples, y las angulares. La simple recta es la que se usa.
		"comentario-sin-raya-larga": CrearReglaDeComentarios("En los comentarios no va la raya larga: usa punto, coma o dos puntos.",
			true, comentario => comentario.value.includes("—")),
		"comentario-sin-la-persona": CrearReglaDeComentarios("En los comentarios al usuario de la aplicación se le dice 'el usuario', no 'la persona'. Si la frase habla de otra persona, reescríbela sin esa expresión.",
			true, comentario => /\blas? personas?\b/i.test(comentario.value)),
		"dos-lineas-entre-funciones": ReglaDosLíneasEntreFunciones,
		"if-sin-llaves": ReglaIfSinLlaves,
		"lineas-en-blanco-dentro-de-bloques": ReglaLíneasEnBlancoDentroDeBloques,
	},
};

export { ComplementoEstilo };
export default ReglasEstilo;
