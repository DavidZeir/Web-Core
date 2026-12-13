import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { defineConfig, devices } from '@playwright/test';


const PuertoPruebasInterfaz = Number(process.env.PUERTO_PRUEBAS_INTERFAZ ??= String(BuscarPuertoLibre(CalcularPuertoDeLaCarpeta()))); // El puerto de la app que inician las pruebas de interfaz: el de la carpeta o, si está ocupado, el siguiente libre. Se elige una sola vez y se deja en la variable PUERTO_PRUEBAS_INTERFAZ, porque Playwright vuelve a leer esta configuración en cada proceso que corre pruebas, y todos tienen que usar el mismo. Si la variable ya trae un puerto, se usa ese.

const CarpetaDatosPruebasInterfaz = process.env.CARPETA_DATOS_PRUEBAS_INTERFAZ ??= PrepararDatosPruebasInterfaz(PuertoPruebasInterfaz); // La carpeta de la base local aparte de las pruebas de interfaz, relativa a la del worker. Se prepara una sola vez, en el primer proceso que lee esta configuración, y se deja en la variable CARPETA_DATOS_PRUEBAS_INTERFAZ, para que los procesos que corren las pruebas no la vuelvan a crear mientras la app la está usando.

const DirecciónApp = `http://127.0.0.1:${PuertoPruebasInterfaz}`;

export default defineConfig({ // Las pruebas de interfaz abren las páginas en navegadores de verdad, con la app iniciada en local, para comprobar lo que solo se ve en un navegador: el HTML ya armado, el CSS, HTMX y el JavaScript de src-ui. Las corre el Verificador completo, con npm run verificador completo, porque cada una tarda segundos y no milisegundos. Mientras se trabaja, se corre solo el archivo de lo que se toca, y solo en Chromium, como en npx playwright test pruebas/interfaz/archivo.interfaz.ts --project=chromium.
	testDir: './pruebas/interfaz',
	testMatch: '**/*.interfaz.ts', // Con el sufijo .interfaz.ts, y no .spec.ts ni .test.ts, para que vitest no las tome como suyas, porque sin un include en su configuración busca esos dos sufijos en todo el worker.
	fullyParallel: true,
	reporter: 'list', // Muestra el resultado en la terminal, sin abrir el informe HTML en el navegador al terminar.
	use: { baseURL: DirecciónApp, trace: 'retain-on-failure' }, // Si una prueba falla, guarda su traza en test-results, para revisarla después con npx playwright show-trace.
	projects: [ // Chromium cubre Chrome y Edge. WebKit cubre Safari.
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		// { name: 'firefox', use: { ...devices['Desktop Firefox'] }, workers: 1, retries: 1 }, // Firefox falla en el equipo de desarrollo actual. Descomenta esta línea para habilitarlo en otro equipo.
		{ name: 'webkit', use: { ...devices['Desktop Safari'] } },
	],
	webServer: { // Inicia la app en local antes de las pruebas y la cierra al terminar. Cloudflare usa la base local preparada para el puerto de estas pruebas.
		command: `node node_modules/cf/bin/cf dev --mode pruebas -- --host 127.0.0.1 --port ${PuertoPruebasInterfaz} --strictPort`, // Si se ocupa el puerto elegido, la prueba falla en vez de probar otra aplicación.
		env: { CARPETA_DATOS_PRUEBAS_INTERFAZ: CarpetaDatosPruebasInterfaz },
		url: DirecciónApp,
		reuseExistingServer: false, // Si el puerto ya está ocupado, falla con ruido, en vez de probar contra otra app que haya quedado corriendo.
		timeout: 120_000, // La primera vez, Vite compila los recursos y prepara su entorno local, y puede tardar más de un minuto.
	},
});


function PrepararDatosPruebasInterfaz(puerto: number): string { // Crea desde cero la base local aparte de las pruebas de interfaz, en Temporal/pruebas-interfaz de la raíz, con las migraciones y con las semillas .sql de pruebas/interfaz, para que las pruebas tengan sus propios usuarios, sesiones y datos sin tocar la base local de la carpeta. Cada puerto tiene su carpeta, para que dos corridas al mismo tiempo en la misma carpeta no se pisen.

	const carpeta = `../Temporal/pruebas-interfaz/${puerto}`;
	fs.rmSync(path.join(import.meta.dirname, carpeta), { recursive: true, force: true }); // Lo que quedó de la corrida anterior se borra, para que cada corrida empiece con la base recién creada y con las semillas tal como están en los archivos.
	execFileSync(process.execPath, ['../Programas/base-local.mjs', carpeta], { cwd: import.meta.dirname, stdio: ['ignore', 'pipe', 'pipe'] });
	return carpeta;

}


function CalcularPuertoDeLaCarpeta(): number { // Un puerto entre 8800 y 8999 que sale de la ruta de esta carpeta, para que la carpeta principal y cada copia de trabajo tengan el suyo, y dos copias de trabajo puedan correr sus pruebas de interfaz al mismo tiempo. Quedan lejos del 5173, que usa el Director con npm run dev.

	let suma = 0;
	for (const letra of import.meta.dirname)
		suma = (suma * 31 + letra.charCodeAt(0)) % 200;
	return 8800 + suma;

}


function BuscarPuertoLibre(desde: number): number { // El primer puerto libre desde el de la carpeta, dando la vuelta dentro del rango de 8800 a 8999. Playwright lee esta configuración de un tirón, sin esperar, y saber si un puerto está libre toma un momento, así que la búsqueda corre en otro proceso de Node, que intenta abrir cada puerto en 127.0.0.1 y escribe el primero que logra abrir. Si no hay ninguno libre, falla con ruido.

	const búsqueda = `
		const Red = require('node:net');
		const Desde = Number(process.argv.at(-1));
		function Probar(intento) {

			if (intento === 200) {
				console.error('No hay ningún puerto libre entre 8800 y 8999 para las pruebas de interfaz.');
				process.exit(1);
			}
			const puerto = 8800 + (Desde - 8800 + intento) % 200; // Después del 8999 sigue el 8800.
			const servidor = Red.createServer();
			servidor.once('error', () => Probar(intento + 1)); // Si el puerto está ocupado, abrirlo da error, y se prueba el siguiente.
			servidor.listen(puerto, '127.0.0.1', () => servidor.close(() => console.log(puerto))); // Si se pudo abrir, está libre: se cierra para que lo use la app, y se escribe.

		}
		Probar(0);
	`;
	return Number(execFileSync(process.execPath, ['-e', búsqueda, String(desde)], { encoding: 'utf8' }).trim());

}
