import { bindings, defineConfig, triggers } from 'cf/config'; // bindings.secret() declara solo el nombre de cada clave. Guarda los valores en .dev.vars para desarrollo y en los secretos del Worker para producción.
import { DominioProducción, NombreProyecto, NúmeroProyecto } from './src/configuracion.ts'; // Cada sitio de la cuenta necesita un número distinto. Los sufijos '01' y '02' separan los contadores de solicitudes por correo y por IP.


const DeclararClavesGoogle = true; // Usa true solo para los servicios que necesita el sitio. Esta opción exige las credenciales de inicio de sesión con Google.

const DeclararClavesZeptoMail = true; // Exige la clave de ZeptoMail para enviar enlaces de inicio de sesión por correo.

const DeclararClaveOpenAI = true; // El ejemplo de moderación consulta primero a OpenAI.

const DeclararClaveDeepInfra = true; // Si OpenAI falla, el ejemplo intenta moderar el contenido con Llama Guard en DeepInfra.


export default defineConfig({ // Cloudflare CLI usa esta configuración al desarrollar y publicar el sitio. Opciones disponibles en https://developers.cloudflare.com/cf/projects/config-explorer/
	worker: { // El Worker es el programa que Cloudflare ejecuta para atender las solicitudes del sitio.
		name: NombreProyecto + '-worker', // Nombre con el que aparece en la cuenta de Cloudflare.
		compatibilityDate: '2026-03-10', // Define qué cambios de comportamiento de Cloudflare adopta el Worker. Al actualizar la fecha, revisa los cambios y prueba el sitio.
		compatibilityFlags: ['enable_request_signal'], // Si el navegador se desconecta, el Worker recibe una señal para cancelar las consultas de IA que lo permitan y evitar intentos con otros proveedores.
		entrypoint: 'src/inicio.ts', // Cloudflare llama a este archivo para atender solicitudes web, recibir correos y ejecutar tareas programadas.
		workersDev: true, // Mantiene el sitio accesible en su dirección de workers.dev aunque tenga dominio propio. Con false se desactiva esa dirección.
		domains: DominioProducción.endsWith('.workers.dev') ? [] : [DominioProducción], // Conecta el dominio propio al Worker. Cloudflare ya asigna la dirección de workers.dev.
		observability: { enabled: true }, // Guarda registros de las solicitudes, los mensajes del Worker y los errores para investigar problemas del sitio publicado.
		triggers: [triggers.scheduled({ schedule: '0 3 * * *' })], // Todos los días a las 03:00 UTC elimina de D1 las sesiones y los enlaces de ingreso que superan su plazo de conservación.
		env: { // Recursos y claves que el Worker recibe de Cloudflare. El código del sitio accede a ellos mediante contexto.Entorno.
			BASE_DE_DATOS: bindings.d1({ name: 'bd-' + NombreProyecto, id: '00000000-0000-4000-8000-000000000000' }), // Para desarrollar basta el identificador ficticio de la plantilla. Al publicar, id debe identificar la base D1 del sitio. La base local sigue siendo independiente.
			IA: bindings.ai({}), // Permite consultar los modelos de Workers AI. En desarrollo solo se conecta a Cloudflare en el modo 'ia-remota', que puede generar cargos.
			LIMITADOR_CORREO_ENLACE_MAGICO: bindings.rateLimit({ namespace: NúmeroProyecto + '01', simple: { period: 60, limit: 1 } }), // Limita las solicitudes de enlaces de ingreso a una por minuto para cada dirección de correo.
			LIMITADOR_IP_ENLACE_MAGICO: bindings.rateLimit({ namespace: NúmeroProyecto + '02', simple: { period: 60, limit: 5 } }), // Cinco solicitudes por minuto por IP porque varias personas de una casa u oficina pueden compartir la misma conexión.
			RECURSOS: bindings.assets(), // Permite al Worker leer archivos estáticos del sitio, como las traducciones de cada idioma.
			...(DeclararClavesGoogle || DeclararClavesZeptoMail ? { // Ambos métodos de ingreso necesitan estas dos claves internas del sitio.
				CLAVE_HMAC: bindings.secret(), // Permite verificar el regreso desde Google y limitar las solicitudes de enlaces sin revelar el correo ni la IP a los limitadores.
				CLAVE_IDENTIDAD_USUARIO_CLIENTE: bindings.secret(), // Firma y verifica la cookie de sesión.
			} : {}),
			...(DeclararClavesGoogle ? { ID_CLIENTE_GOOGLE: bindings.secret(), CLAVE_CLIENTE_GOOGLE: bindings.secret() } : {}),
			...(DeclararClavesZeptoMail ? { TOKEN_ENVIO_ENLACES: bindings.secret() } : {}),
			...(DeclararClaveOpenAI ? { CLAVE_OPENAI: bindings.secret() } : {}),
			...(DeclararClaveDeepInfra ? { CLAVE_DEEPINFRA: bindings.secret() } : {}),
		},
	},
});
