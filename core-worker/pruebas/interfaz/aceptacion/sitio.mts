import { execFileSync, execSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';


const Raíz = path.resolve(process.cwd(), '..');
const Generador = 'Programas/crear-proyecto.mts';
export const IdentificadorBase = 'bd33deab-065f-47ca-8031-24c55086b20d'; // Solo identifica la D1 simulada de esta prueba.
export const DominioNuevo = 'puerto.test';

export async function ConSitio(usar: (sitio: string) => Promise<void>, permisosLocales?: string, ingreso?: string): Promise<void> {

	const carpeta = fs.mkdtempSync(path.join(tmpdir(), 'web-core-')); // El nombre completo de cada prueba produce una ruta demasiado larga para SQLite en Windows.
	try {

		const sitio = CrearSitio(carpeta, permisosLocales, ingreso);
		const módulos = path.join(sitio, 'node_modules');
		fs.symlinkSync(path.resolve('node_modules'), módulos, 'junction'); // Cloudflare busca el complemento de Vite en el propio sitio.
		try {
			await usar(sitio);
		} finally {
			fs.unlinkSync(módulos); // Desconecta las dependencias compartidas antes de borrar la copia.
		}

	} finally {
		if (path.dirname(carpeta) !== path.resolve(tmpdir()) || !path.basename(carpeta).startsWith('web-core-')) throw new Error('Carpeta de pruebas inesperada.');
		fs.rmSync(carpeta, { recursive: true, force: true, maxRetries: 3 });
	}

}


function CrearSitio(carpeta: string, permisosLocales?: string, ingreso?: string): string { // Cada prueba usa su propia plantilla pública local.

	const plantilla = path.join(carpeta, 'plantilla');
	const destino = path.join(carpeta, 'faro');
	const exclusiones = ['.dev.vars*', '.env*', '*.pem', '*.key', '*.pfx', '*.p12', 'Secretos/**', 'Secrets/**', 'node_modules/**', '.cloudflare/**', '.wrangler/**', 'test-results/**'];
	const archivos = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '-z', '--', path.basename(process.cwd()), 'Programas', 'package.json', 'README.md', '.gitignore', 'AGENTS.md', 'USE Scribe/Settings.json', ...exclusiones.map(x => ':(exclude,icase,glob)**/' + x)], { cwd: Raíz, encoding: 'utf8' });
	for (const archivo of new Set(archivos.split('\0').filter(Boolean))) {

		const origen = path.join(Raíz, archivo);
		if (!fs.existsSync(origen)) continue;
		const copia = path.join(plantilla, archivo);
		fs.mkdirSync(path.dirname(copia), { recursive: true });
		if (archivo === 'AGENTS.md') {
			const texto = fs.readFileSync(origen, 'utf8');
			fs.writeFileSync(copia, texto.slice(texto.indexOf('# Proyecto basado en Web Core')));
		} else fs.copyFileSync(origen, copia);

	}
	execFileSync('git', ['init', '--quiet'], { cwd: plantilla });
	const generados = path.join(plantilla, path.basename(process.cwd()), '.cloudflare');
	fs.mkdirSync(generados, { recursive: true });
	fs.writeFileSync(path.join(generados, 'prueba.txt'), 'No se copia.');
	if (permisosLocales !== undefined) {
		fs.mkdirSync(path.join(destino, '.claude'), { recursive: true }); // Simula la conversación abierta en la carpeta del sitio antes de usar el generador.
		fs.writeFileSync(path.join(destino, '.claude/settings.local.json'), permisosLocales);
	}
	execFileSync(process.execPath, [Generador, '--destino', destino, '--nombre', 'faro', '--nombre-correcto', 'Faro', '--dominio', 'faro.test', '--correo-administrador', 'equipo@oficina.test', '--numero-proyecto', '7034', '--id-base-de-datos', IdentificadorBase, ...(ingreso ? ['--ingreso', ingreso] : [])], { cwd: plantilla });
	const sitio = path.join(destino, 'faro-worker');
	const configuración = path.join(sitio, 'src/configuracion.ts');
	const original = fs.readFileSync(configuración, 'utf8');
	const modificado = original.replace(/(DominioProducción\s*=\s*['"])faro\.test/, '$1' + DominioNuevo); // Solo cambia el dominio, sin retocar remitente, administrador ni recursos.
	assert.notEqual(modificado, original);
	fs.writeFileSync(configuración, modificado);
	return sitio;

}


export function EntornoPruebas(carpeta: string): NodeJS.ProcessEnv { // Mantiene los comandos locales separados del perfil y de la cuenta de Cloudflare del creador.
	const entorno = { ...process.env, npm_config_offline: 'true', LOCALAPPDATA: carpeta, USERPROFILE: carpeta, HOME: carpeta, XDG_CONFIG_HOME: carpeta, APPDATA: carpeta };
	for (const clave of Object.keys(entorno)) if (/^(CLOUDFLARE|CF)_/.test(clave)) Reflect.deleteProperty(entorno, clave);
	return { ...entorno, CF_SEND_TELEMETRY: 'false' };
}


export function EjecutarNpm(carpeta: string, comando: 'build' | 'predev' | 'simular-publicacion'): void {
	execSync('npm run ' + comando, { cwd: carpeta, stdio: 'pipe', env: EntornoPruebas(carpeta) });
}
