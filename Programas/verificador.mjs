import { spawnSync } from 'node:child_process'; // El Verificador: corre los tipos, el linter, las reglas y las pruebas. Siempre se corre con la palabra de su modo: npm run verificador ligero salta la revisión de los tipos de las pruebas, las pruebas pesadas de pruebas/pesadas, las de interfaz de pruebas/interfaz y las de errores ya arreglados, cuyo nombre empieza con 'Error arreglado:', y npm run verificador completo corre todo. Regenera los tipos de Cloudflare antes de comprobarlos y deja el código fuente intacto. Está en Programas, pero npm run verificador lo abre en la carpeta del worker, y ahí corre sus herramientas.
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';


const LímitePruebasLigerasMs = 5000; // Techo de referencia para la ejecución de las pruebas ligeras, sin contar compilación ni inicio del entorno. Si se supera se imprime un aviso sin fallar.
const CantidadMásLentas = 5;
const RutaVerificador = fileURLToPath(import.meta.url);


function DuraciónUnidaMs(intervalos) { // Une los intervalos que se solapan para obtener el tiempo real transcurrido cuando vitest corre varios archivos en paralelo, sin sumar dos veces el trabajo simultáneo.

	if (intervalos.length === 0) return 0;
	const ordenados = [...intervalos].sort((a, b) => a.inicio - b.inicio);
	let totalMs = 0;
	let inicioActual = ordenados[0].inicio;
	let finActual = ordenados[0].fin;
	for (let i = 1; i < ordenados.length; i++) {

		if (ordenados[i].inicio <= finActual) {
			finActual = Math.max(finActual, ordenados[i].fin);
		} else {

			totalMs += finActual - inicioActual;
			inicioActual = ordenados[i].inicio;
			finActual = ordenados[i].fin;

		}

	}
	return totalMs + (finActual - inicioActual);

}


function EsMismoArchivo(rutaA, rutaB) { // En Windows la letra de unidad puede llegar en mayúscula o minúscula según cómo se abrió la terminal.

	const a = path.resolve(rutaA);
	const b = path.resolve(rutaB);
	return process.platform === 'win32' ? a.toLowerCase() === b.toLowerCase() : a === b;

}


export default class ReporteroPruebasLigeras { // Vitest carga este mismo archivo como reportero adicional en modo ligero para medir la ejecución real de cada módulo, incluidos beforeAll y afterAll, sin archivos temporales ni tiempo de inicio del entorno.


	onTestRunEnd(módulos) {

		const intervalos = [];
		const pruebas = [];
		for (const módulo of módulos) {

			if (módulo.state() !== 'skipped') {

				const resultado = módulo.task?.result;
				const inicio = resultado?.startTime;
				const duración = resultado?.duration;
				if (typeof inicio === 'number' && typeof duración === 'number' && duración >= 0)
					intervalos.push({ inicio, fin: inicio + duración }); // startTime y duration del módulo abarcan beforeAll, las pruebas y afterAll, sin contar la transformación ni el inicio del entorno.

			}
			for (const prueba of módulo.children.allTests()) {

				const duraciónPrueba = prueba.diagnostic()?.duration;
				if (prueba.result().state !== 'skipped' && typeof duraciónPrueba === 'number')
					pruebas.push({ nombre: `${módulo.relativeModuleId} > ${prueba.fullName}`, duraciónMs: duraciónPrueba });

			}

		}
		if (pruebas.length > 0 && intervalos.length === 0) {
			console.warn('\nAviso: No se pudo medir el tiempo de las pruebas ligeras porque vitest no entregó los tiempos de los módulos.');
			return;
		}
		const totalMs = DuraciónUnidaMs(intervalos);
		if (totalMs > LímitePruebasLigerasMs) {

			const másLentas = [...pruebas].sort((a, b) => b.duraciónMs - a.duraciónMs).slice(0, CantidadMásLentas);
			const segundos = (Math.ceil(totalMs / 10) / 100).toFixed(2).replace('.', ','); // Redondea hacia arriba a la centésima para no mostrar 5,00 s cuando el total pasa por pocos milisegundos.
			console.warn(`\nAviso: La ejecución de las pruebas ligeras tardó ${segundos} s y supera el límite de 5 s.`);
			if (másLentas.length > 0) {
				console.warn('Las más lentas:');
				for (const prueba of másLentas) console.warn(`  - ${prueba.nombre} (${Math.round(prueba.duraciónMs)} ms)`);
			}
			console.warn('Considera correr /limpiar-pruebas o mover las más lentas a pruebas/pesadas/.');

		}

	}


}


function EjecutarVerificador() {

	const modo = process.argv.slice(2).join(' '); // Las palabras que llegan después de npm run verificador, juntas, para que más de una palabra también se rechace.
	if (modo !== 'ligero' && modo !== 'completo') { // Sin la palabra de su modo, el Verificador se detiene en vez de escoger uno por su cuenta, para que nadie corra el ligero creyendo que corrió el completo. Si llegó una palabra que no conoce, la nombra en el mensaje.
		console.error(`El Verificador necesita la palabra de su modo${modo ? `, y no conoce '${modo}'` : ''}. Se corre con npm run verificador ligero, o con npm run verificador completo.`);
		process.exit(1);
	}
	const completo = modo === 'completo';
	const comandoPruebasLigero =
		`npx vitest run --exclude "pruebas/pesadas/**" -t "^(?!.*Error arreglado:)" --reporter=default --reporter="${RutaVerificador}"`; // El Verificador ligero salta las pruebas pesadas, que tardan más de 0,3 segundos con la preparación que necesitan, como las que preparan una base de datos simulada, y las de errores ya arreglados, que solo atrapan un error que ya se arregló y cuyo nombre empieza con 'Error arreglado:'. El patrón de -t deja fuera los nombres que lo contienen. El completo las corre todas.
	const pasos = ['npm run typecheck'];
	if (completo) pasos.push('npm run typecheck:pruebas'); // Los tipos de las pruebas, que vitest no revisa al correrlas, porque solo les quita los tipos. Van solo en el completo, como en los proyectos que los revisan en la integración continua y no en cada corrida local, y antes de las pruebas, para que un error de tipos no espere a que terminen.
	pasos.push('npm run lint', 'npm run reglas', completo ? 'npx vitest run' : comandoPruebasLigero);
	if (completo) {
		if (existsSync(path.join(import.meta.dirname, 'crear-proyecto.mts'))) { // Solo Web Core trae el generador y la prueba pesada de la compilación del sitio generado.
			pasos.push('node --test pruebas/interfaz/aceptacion/plantilla.mts', 'npx playwright test --grep-invert @pesada');
			pasos.push('npx playwright test --grep @pesada --workers=1'); // Chromium y WebKit se turnan para crear el sitio y arrancar Vite sin competir con las otras pruebas.
		} else pasos.push('npx playwright test');
	}
	for (const paso of pasos) {

		console.log(`\n> ${paso}`);
		const resultado = spawnSync(paso, { shell: true, stdio: 'inherit' });
		if (resultado.status !== 0) {
			console.error(`\nEl Verificador falló en: ${paso}`);
			process.exit(resultado.status ?? 1);
		}

	}

}


if (process.argv[1] && EsMismoArchivo(process.argv[1], RutaVerificador)) EjecutarVerificador(); // Solo corre los pasos cuando se ejecuta directamente como programa, y no cuando vitest lo importa como reportero.
