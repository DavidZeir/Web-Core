import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { pathToFileURL } from 'node:url';


const { default: Configuración } = await import(pathToFileURL(path.resolve('cloudflare.config.ts')).href); // Los comandos se ejecutan en la carpeta del Worker, cuyo nombre depende del proyecto.
const Comando = path.resolve('node_modules/cf/bin/cf'); // Usa la instalación de Cloudflare CLI del mismo Worker.
const CarpetaPruebas = process.argv[2]; // Solo Playwright indica otra carpeta. El desarrollo conserva la base predeterminada entre sesiones.
const Base = Configuración.worker.env.BASE_DE_DATOS.id; // Cloudflare CLI identifica D1 por su identificador, aunque el nombre se calcule a partir del sitio.
const Argumentos = ['d1', 'migrations', 'apply', Base, '--local'];

if (CarpetaPruebas) {

	const carpeta = path.resolve(CarpetaPruebas, 'migraciones');
	fs.cpSync('migrations', carpeta, { recursive: true }); // En la base desechable se cargan estructura y datos de prueba con un solo inicio de Cloudflare CLI.
	const semillas = fs.readdirSync('pruebas/interfaz', { withFileTypes: true, recursive: true })
		.filter(entrada => entrada.isFile() && entrada.name.endsWith('.sql')).map(entrada => path.join(entrada.parentPath, entrada.name)).sort();
	if (semillas.length > 0) fs.writeFileSync(path.join(carpeta, '9999_datos_pruebas.sql'), semillas.map(archivo => fs.readFileSync(archivo, 'utf8')).join('\n'));
	Argumentos.push('--persist-to', CarpetaPruebas, '--dir', carpeta);

}

execFileSync(process.execPath, [Comando, ...Argumentos], { stdio: ['ignore', 'inherit', 'inherit'] });
