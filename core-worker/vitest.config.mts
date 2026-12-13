import { configDefaults, defineConfig } from 'vitest/config';
import { cloudflareTest, readD1Migrations } from '@cloudflare/vitest-plugin';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DirectorioActual = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
	test: {
		maxWorkers: 1, // Los archivos se ejecutan por turnos para evitar que las pruebas con D1 local compitan por el disco.
		exclude: [...configDefaults.exclude, 'test-results/**'], // Los resultados y archivos temporales de Playwright no son pruebas del Worker.
	},
	plugins: [cloudflareTest(async () => {
		const migraciones = await readD1Migrations(path.join(DirectorioActual, 'migrations'));
		return {
			config: './cloudflare.config.ts',
			remoteBindings: false, // Las pruebas usan recursos locales independientes de la cuenta de Cloudflare.
			miniflare: { bindings: { MIGRACIONES_PRUEBAS: migraciones } }, // Las pruebas de autenticación aplican las migraciones reales a su D1 local.
		};
	}), {
		name: 'html-como-texto', // También transforma las importaciones de HTML al buscar las pruebas relacionadas con un archivo.
		transform(código, ruta) {
			return ruta.endsWith('.html') ? { code: `export default ${JSON.stringify(código)};`, map: null } : null; // JSON.stringify escapa las comillas, los saltos de línea y las barras del HTML, para que el texto llegue igual que en el archivo. Las rutas con consulta, como un .html?raw, no terminan en .html y siguen con el manejo normal de Vite.
		},
	}],
});
