import { cpSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig, normalizePath, type ViteDevServer } from 'vite';
import { bindings } from 'cf/config';
import { DominioProducción } from './src/configuracion.ts';


export default defineConfig(({ command, isPreview, mode }) => {

	const rutaMarco = 'static/html/marco.html';
	const archivoMarco = normalizePath(join(import.meta.dirname, rutaMarco));
	let marcoCompilado: string | undefined;
	let servidor: ViteDevServer | undefined;
	const carpetaPruebas = mode === 'pruebas' ? process.env.CARPETA_DATOS_PRUEBAS_INTERFAZ : undefined;
	if (mode === 'pruebas' && !carpetaPruebas) throw new Error('Falta la carpeta de datos de las pruebas de interfaz.');
	const estáticos = join(import.meta.dirname, 'static'); // La raíz de Vite puede ser la de un sitio generado, distinta de la carpeta del proceso.
	const generarRobots = () => readFileSync(join(estáticos, 'robots.txt'), 'utf8').replace('[[dominio]]', DominioProducción); // La misma plantilla se sirve en desarrollo y se publica como archivo estático.
	return {
		publicDir: 'static',
		server: { allowedHosts: ['assets.local'] }, // El Worker pide las traducciones a RECURSOS con este nombre local.
		plugins: [
			{
				name: 'marco-del-sitio',
				sharedDuringBuild: true, // Las dos compilaciones comparten esta instancia para pasar el HTML al Worker en memoria.
				enforce: 'pre',
				configureServer(instancia) { servidor = instancia; },
				async buildApp(compilador) {
					const cliente = compilador.environments.client;
					if (!cliente.isBuilt) await compilador.build(cliente); // El Worker importa el marco compilado. Cloudflare omite el cliente si Vite ya lo preparó.
				},
				generateBundle: {
					order: 'post', // Vite ya insertó las direcciones finales del CSS y de los módulos en el HTML.
					handler(_, archivos) {
						if (this.environment.name !== 'client') return;
						const salida = archivos[rutaMarco];
						if (salida?.type !== 'asset' || typeof salida.source !== 'string') throw new Error('Vite no produjo el marco.');
						marcoCompilado = salida.source;
						delete archivos[rutaMarco]; // El marco solo se sirve dentro de las respuestas del Worker, nunca como una página independiente.
					},
				},
				async load(ruta) {
					if (this.environment.name !== 'worker' || ruta !== archivoMarco + '?raw') return null;
					const html = servidor
						? await servidor.transformIndexHtml('/' + rutaMarco, readFileSync(archivoMarco, 'utf8')) // En desarrollo, Vite resuelve los módulos y agrega su cliente de actualización.
						: marcoCompilado;
					if (!html) throw new Error('No se preparó el marco para el Worker.');
					return 'export default ' + JSON.stringify(html); // La importación del Worker recibe el HTML como una cadena.
				},
			},
			{
				name: 'fuentes-del-worker',
				applyToEnvironment: entorno => entorno.name === 'worker',
				enforce: 'pre',
				resolveId(origen, desde, opciones) {
					if (!origen.endsWith('.html')) return null;
					if ('scan' in opciones && opciones.scan) return { id: origen, external: true }; // Las plantillas no importan paquetes. Cloudflare las registraría como módulos que reinician el servidor.
					return this.resolve(origen + '?raw', desde); // El Worker recibe cada plantilla como texto.
				},
				load(ruta) {
					return ruta === normalizePath(join(import.meta.dirname, 'src/configuracion.ts')) ? readFileSync(ruta, 'utf8') : null; // Cloudflare bloquea el acceso web a las dependencias de su configuración. El Worker sí necesita importar los datos del sitio.
				},
			},
			cloudflare({
				config(configuración) {
					const entorno = configuración.worker.env!;
					if (command === 'serve' && !isPreview) {
						entorno.MODO_EJECUCION = bindings.text('local');
						if (carpetaPruebas) entorno.CLAVE_IDENTIDAD_USUARIO_CLIENTE = bindings.text(crypto.randomUUID()); // Para firmar las sesiones de prueba sin depender de credenciales del creador.
					}
					return configuración;
				},
				remoteBindings: command === 'serve' && !isPreview && mode === 'ia-remota', // Solo este modo permite probar Workers AI, que no se simula. La D1 sigue siendo local.
				inspectorPort: false, // Las copias pueden iniciarse al mismo tiempo.
				persistState: carpetaPruebas ? { path: carpetaPruebas } : true,
				viteEnvironment: { name: 'worker' },
			}),
			{
				name: 'recursos-estáticos',
				enforce: 'pre',
				applyToEnvironment: entorno => entorno.name === 'client',
				hotUpdate({ file: archivo, server: servidor }) {
					if (archivo.endsWith('.html')) servidor.ws.send({ type: 'full-reload' }); // Las páginas no tienen extensión. Un fragmento puede usarse en cualquiera de ellas.
				},
				configureServer(servidor) {
					servidor.middlewares.use((solicitud, respuesta, siguiente) => {
						if (solicitud.url?.split('?')[0] === '/robots.txt' && (solicitud.method === 'GET' || solicitud.method === 'HEAD')) {
							respuesta.setHeader('Content-Type', 'text/plain; charset=utf-8');
							respuesta.end(generarRobots()); // En desarrollo Vite sirve el resultado sin sobrescribir la plantilla ni pasar por el Worker.
						} else siguiente();
					});
				},
				writeBundle(salida) {
					if (!salida.dir) throw new Error('Falta la carpeta de salida del cliente.');
					cpSync(estáticos, salida.dir, {
						recursive: true,
						filter: origen => normalizePath(origen) !== archivoMarco && origen !== join(estáticos, 'min'), // Excluye la plantilla sin procesar y los archivos generados localmente, incluidos sus mapas de código.
					});
					writeFileSync(join(salida.dir, 'robots.txt'), generarRobots());
				},
			},
		],
		environments: {
			worker: { build: { sourcemap: true } }, // Cloudflare usa estos mapas al mostrar los errores del Worker.
			client: {
				build: {
					copyPublicDir: false, // El complemento de recursos estáticos copia solo lo que se publica.
					rolldownOptions: { input: archivoMarco }, // Vite sigue las etiquetas del marco para descubrir los módulos y las hojas de estilo.
				},
			},
		},
	};
});
