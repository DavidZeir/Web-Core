# Crear un sitio con Web Core

Guía para el agente de IA. El Director es quien te pide crear el sitio y toma las decisiones. Ejecuta tú los comandos. Háblale en lenguaje sencillo y pídele solo los datos que falten, las decisiones y los trámites que le correspondan. Al volver de cada trámite, comprueba el resultado y sigue donde ibas.

Todo sitio nuevo requiere una cuenta de Cloudflare y una base de datos D1 en esa cuenta. El dominio propio, el ingreso y las funciones de IA son opcionales. El Director revisa el sitio en su computador antes de decidir si lo publica.

## Antes de continuar

Comprueba que esta conversación esté en el proyecto correcto del programa de IA. La carpeta abierta puede ser la del sitio o la del proyecto que lo contiene. Cambiar de carpeta en la terminal por sí solo no vincula el chat al proyecto.

- **Si no puedes comprobarlo**, pregunta al Director en qué proyecto abrió esta conversación y qué carpeta seleccionó. Espera su confirmación.
- **Si estás en un chat general, en la plantilla o en otro proyecto**, detente. No ejecutes comandos ni crees archivos. Ayúdalo a [pasar la conversación al proyecto del sitio](#cómo-pasar-la-conversación-al-proyecto-del-sitio).
- **Si el sitio es nuevo**, [reúne los datos](#elegir-qué-configurar) y [crea el proyecto](#crear-el-proyecto).
- **Si ya existe**, lee su [AGENTS.md](AGENTS.md). Conserva sus archivos y recursos. Puedes [preparar otro computador](#preparar-un-sitio-existente-en-otro-computador), [conectar servicios opcionales](#conectar-servicios-opcionales) o [publicar](#publicar-el-sitio) sin volver a ejecutar el generador.

### Cómo pasar la conversación al proyecto del sitio

Explícale que así podrá ver los archivos y revisar los cambios mientras trabajas. Dale estas instrucciones con la ruta que eligió.

1. Si empiezas desde cero, crea una carpeta vacía fuera de la plantilla de Web Core. Si ya tienes un proyecto para el sitio, usa la carpeta de ese proyecto.
2. En tu programa de IA, abre esa carpeta como proyecto e inicia una conversación allí.
3. Pega allí el mensaje que te dejo para continuar.

Dale un mensaje listo para copiar con el enlace a [esta guía](https://raw.githubusercontent.com/DavidZeir/Web-Core/main/Crear%20un%20sitio.md), la ruta, el nombre y las decisiones ya tomadas. Omite las claves. Termina ahí tu respuesta. La nueva conversación debe comprobar la carpeta antes de continuar.

## Elegir qué configurar

Confirma el nombre del sitio y pregunta si el Director prefiere usar la dirección incluida en `workers.dev`, conectar un dominio que ya tiene o registrar uno nuevo.

Pide un solo **correo de contacto**. «¿Cuál es tu correo electrónico? Allí recibirás los avisos importantes del sitio. Si activas el inicio de sesión, podrás entrar con ese correo para administrar tu sitio. Eso te dará acceso a funciones reservadas, como bloquear usuarios o moderar comentarios cuando tu sitio incluya esas opciones. Usa una dirección personal a la que solo tú tengas acceso».

Aclara que el dominio y el correo de contacto quedarán en el código del proyecto. Usa ese correo en `--correo-administrador` del generador para los avisos de errores. Usa la misma dirección para el reenvío de correos del dominio y las alertas de consumo de Cloudflare cuando se configuren.

Ofrece las siguientes opciones de ingreso y la posibilidad de combinar Google con un proveedor de correo. [Comprueba los precios](#costos-y-topes-de-workers) en ese momento y explícale qué necesita cada opción antes de que elija.

| Ingreso | Qué necesita | Valor de `--ingreso` |
| --- | --- | --- |
| Dejarlo para después | Ningún trámite ni gasto. Se oculta **Entrar**. | `ninguno` |
| Correo con [Zoho CPaaS](https://www.zoho.com/cpaas/pricing.html) | Cuenta de Zoho, dominio remitente verificado y créditos de envío. Muestra el precio local, los mensajes incluidos y la vigencia de cada crédito. | `zoho-cpaas` |
| Correo con [Cloudflare](https://developers.cloudflare.com/email-service/platform/pricing/) | Dominio remitente verificado y Workers Paid para enviar a cualquier usuario. Comprueba las tarifas de referencia de 5 USD al mes por el plan, con 3.000 mensajes incluidos por cuenta y 0,35 USD por cada mil adicionales. | `cloudflare` |
| [Google](https://developers.google.com/identity/openid-connect/openid-connect) | Proyecto y credenciales de Google para el ingreso básico. Confirma si hay cargos. Para publicar necesita una portada en un dominio verificado y enlaces a los documentos del sitio. | `google` |
| Ambos | Los requisitos y costos de las dos opciones elegidas. | `google+zoho-cpaas` o `google+cloudflare` |

Con o sin ingreso, pregunta «¿Necesitas IA para alguna función de tu sitio?». El sitio puede atender a los visitantes con un chatbot, clasificar mensajes de un formulario o tener un buscador inteligente que encuentre productos a partir de una frase como «Quiero unos zapatos para caminar mucho durante un viaje».

El Director puede [conectar la IA al sitio ahora](#ia-en-el-sitio) o dejarlo para después. En ambos casos puede seguir trabajando contigo para programar el sitio o preparar su contenido.

## Crear el proyecto

1. Usa la subcarpeta `Web/` del proyecto sin pedir confirmación, incluso si el proyecto está vacío. Si el Director indicó otra ubicación, úsala en su lugar. Pasa al generador la ruta absoluta del destino.
   - Si el destino ya existe, debe estar vacío, salvo por `.claude/settings.local.json` si Claude Code guardó permisos locales. Consérvalos.
   - Si contiene otros archivos, detente y acuerda otra ubicación con el Director sin borrar ni sobrescribir nada.
2. Comprueba Git, npm y Node.js. Clona la [plantilla pública](https://github.com/DavidZeir/Web-Core) con `git clone --depth 1 https://github.com/DavidZeir/Web-Core.git RUTA_TEMPORAL` en otra carpeta, fuera del destino. Comprueba `engines.node` en el `package.json` de la carpeta que termina en `-worker`. Usa una versión compatible.
3. Deriva un nombre corto que empiece por una letra y use solo letras inglesas minúsculas, números y guiones. Evita `core`. Asigna un número de proyecto positivo distinto de `9999`. [Conecta la cuenta y obtén el identificador definitivo de D1](#conectar-cloudflare). Si falta autorización, ayuda al Director a completarla y retoma aquí antes de generar el sitio.
4. Confirma la dirección del sitio según [Dominio y reenvío](#dominio-y-reenvío). Desde la raíz de la plantilla, ejecuta el generador con los datos del proyecto.

**Faro es un ejemplo ficticio.** Sustituye la ruta, los nombres, el dominio, el correo, el número del proyecto y `ID_REAL_DE_D1` por los datos del sitio. Usa el valor de `--ingreso` que corresponda a la elección del Director.

```sh
node Programas/crear-proyecto.mts --destino "RUTA_ABSOLUTA" --nombre faro --nombre-correcto "Faro" --dominio faro-worker.ejemplo.workers.dev --correo-administrador contacto@example.com --numero-proyecto 1004 --id-base-de-datos ID_REAL_DE_D1 --ingreso ninguno
```

Continúa en la carpeta de destino. Esa es la raíz del sitio para los siguientes pasos, aunque sea una subcarpeta del proyecto. Lee su [AGENTS.md](AGENTS.md). La carpeta del Worker, el programa que atiende las solicitudes del sitio, termina en `-worker`. Las rutas `src/` y `cloudflare.config.ts` parten de esa carpeta. El generador solo viene en la plantilla.

## Preparar el primer arranque

- Desde la raíz del sitio, comprueba con `git rev-parse --show-toplevel` si ya pertenece a un repositorio de Git. Si es así, usa ese repositorio. Solo si el sitio está fuera de un repositorio, ejecuta `git init` en la raíz del sitio.
- Solo si acabas de generar el sitio, confirma la instalación antes de personalizarlo.
  1. Comprueba `git config user.name` y `git config user.email`. Si ambos tienen valor, continúa sin preguntar. Configura solo lo que falte y solo en este repositorio.
     - Si el proyecto está conectado a GitHub, identifica la cuenta con `git credential-manager github list`. Si hay varias, pregunta cuál usar. Si no puedes identificarla, pide el usuario de GitHub. Consulta `https://api.github.com/users/<usuario>` y usa el nombre público o el usuario y el correo `<id>+<usuario>@users.noreply.github.com`.
     - Sin GitHub, pide un nombre para identificar los cambios solo si falta. Usa `local+<nombre-en-minúsculas-sin-espacios>@users.noreply.github.com` si falta el correo.
  2. Prepara solo los archivos que creó el generador y que Git no ignore. Confírmalos automáticamente con `git commit --only -m "Instalación inicial de Web Core" -- <rutas de esos archivos>`. Así conservas lo que el Director ya tenía preparado. Deja las personalizaciones sin preparar y no subas la confirmación.
- En la carpeta del Worker, ejecuta `npm ci`. Comprueba que Playwright tenga los navegadores habilitados en `playwright.config.ts`. Si faltan navegadores, usa `npx playwright install` con los nombres de los que falten. Si las reglas del equipo reservan la instalación de herramientas al Director, dale el comando completo para que lo ejecute en esa carpeta desde una terminal sin permisos de administrador. Repite la comprobación cuando cambie la versión de Playwright.
- Para un sitio nuevo, [prepara las tablas en Cloudflare](#preparar-las-tablas-en-cloudflare) antes de iniciar el servidor local. Si el sitio ya existe y solo cambias de computador, omite este paso.
- El generador deja en la carpeta del Worker un archivo local `.dev.vars` vacío y excluido de Git. En un sitio nuevo, [configura los servicios elegidos](#conectar-servicios-opcionales). Si falta la dirección local para Google, registra el regreso al conocer el puerto.
- En la raíz del sitio ejecuta `npm run iniciar`. Aplica las migraciones de D1 en el computador y devuelve la dirección local y el proceso del servidor. Abre la dirección, comprueba la portada y sigue con [las pruebas y la entrega](#probar-y-entregar-el-sitio-local).

## Preparar un sitio existente en otro computador

Trabaja en la carpeta donde el Director descargó su sitio. Comprueba Git, npm y la versión de Node.js indicada en `engines.node` del Worker. Conserva la configuración. Evita el generador y los cambios en Cloudflare.

Sigue el [primer arranque](#preparar-el-primer-arranque) con los servicios ya elegidos. Después de instalar las dependencias del Worker, [comprueba la sesión de Cloudflare](#sesión-y-permisos) en este computador. Si usa claves, indica al Director dónde guardar o enlazar su archivo local. Si no usa claves y falta el archivo, basta con uno vacío. Las migraciones crean las tablas locales. Los datos del otro computador y del sitio publicado se mantienen aparte.

## Conectar Cloudflare

Explícale al Director que puede publicar un sitio básico en `workers.dev` o con [su propio dominio](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) con el [plan gratuito de Workers](https://developers.cloudflare.com/workers/platform/pricing/). El plan incluye D1 y tiene límites de uso. El registro y la renovación del dominio se pagan aparte. Usar un dominio propio no requiere Workers Paid.

Si aún no tiene una cuenta, guíalo para [abrirla y verificar su correo](https://developers.cloudflare.com/fundamentals/account/create-account/).

### Sesión y permisos

Antes de generar el sitio necesitas tener Cloudflare CLI (`cf`) disponible. Para prepararlo, consulta la [guía oficial para agentes](https://developers.cloudflare.com/agent-setup/prompt.md). Después de instalar las dependencias con `npm ci`, usa `npx cf` desde la carpeta del Worker para ejecutar la versión del proyecto.

Determina qué permisos requieren las tareas que el Director eligió y comprueba la sesión con `cf auth whoami`. Si falta la sesión, solicita esos permisos juntos al iniciar sesión con `cf auth login` cuando sea posible. Si ya hay una sesión, comprueba qué permisos tienes y solicita solo los que falten.

Cuando Cloudflare requiera autorización, abre la página en el navegador y dile al Director en una frase para qué es y qué botón pulsar. Espera a que autorice el acceso, comprueba que funciona y continúa. No le pidas capturas de pantalla ni que ejecute comandos o elija permisos técnicos. Pide su autorización antes de ampliar el alcance o contratar servicios de pago.

### Cuenta y base de datos

1. Busca cada operación con `cf cli search "descripción de la tarea"` sin datos del sitio, comprueba sus argumentos con `--help` y su petición con `cf schema`. Para dudas, usa `cf docs search`. Antes de afectar un sitio publicado, revisa el ensayo con `--dry-run` cuando exista y explica cualquier decisión pendiente.
2. Consulta las cuentas disponibles con `cf accounts list`. Si hay una, úsala. Si hay varias, pide que elija. [Selecciona esa cuenta](https://developers.cloudflare.com/cf/get-started/#select-an-account) para los comandos del proyecto con `CLOUDFLARE_ACCOUNT_ID`. Comprueba que coincida con los recursos del sitio. Revisa [los costos y topes](#costos-y-topes-de-workers).
3. Comprueba que el nombre `NOMBRE-worker` esté disponible o pertenezca a este sitio. Recorre las páginas de `cf workers list`. Para cada uno de los demás Workers, usa `cf workers deployments list --worker NOMBRE_DEL_WORKER`. El [primer despliegue de la lista](https://developers.cloudflare.com/api/workers/deployments/methods/list/) es el activo. Consulta cada versión que recibe tráfico con `cf workers versions get VERSION --worker NOMBRE_DEL_WORKER`. Extrae solo los identificadores de [los limitadores](https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/#configuration). Compara ambos valores, `NúmeroProyecto` seguido de `01` para el correo y de `02` para la IP. Si alguno coincide, elige otro número para el sitio nuevo y comprueba ambos de nuevo. Si falta acceso, resuélvelo antes de publicar.
4. Busca la D1 del sitio con `cf d1 list` y el identificador configurado, si lo hay. Reutilízala al retomar. Si no existe, crea una sola con `cf d1 create --name bd-NOMBRE`. Sustituye `NOMBRE` por el nombre corto. Si encuentras una base del mismo nombre sin poder confirmar que sea la del sitio, acláralo antes de usarla. Si estás creando el sitio, vuelve al paso 4 de [Crear el proyecto](#crear-el-proyecto) y pasa el identificador definitivo al generador.

### Preparar las tablas en Cloudflare

En la carpeta del Worker, comprueba que `BASE_DE_DATOS` en `cloudflare.config.ts` tenga el identificador de la D1 del sitio. Revisa las migraciones con `cf d1 migrations list ID`. Tras confirmar la cuenta y la base, aplica las pendientes con `cf d1 migrations apply ID` y comprueba que existen `Usuarios`, `Identidades`, `Sesiones` y `EnlacesMágicos`. Sustituye `ID` por el identificador definitivo.

Estos comandos actúan en Cloudflare. Para operaciones en el computador agrega siempre `--local`. Los datos de desarrollo no se copian a Cloudflare.

### Costos y topes de Workers

Consulta la tarifa vigente de cada servicio para la cuenta y el país. Explica el precio, qué incluye y qué se cobra aparte. Pide aprobación antes de comprar, contratar o activar un plan de pago. Si se necesita [Workers Paid](https://developers.cloudflare.com/workers/platform/pricing/), puedes [activarlo con cf](https://developers.cloudflare.com/changelog/post/2026-11-25-activate-pay-as-you-go-cli-mcp/) tras la aprobación. Si falta verificar el correo o agregar un medio de pago, guía al titular en Cloudflare y retoma después de comprobar el trámite.

En toda cuenta con Workers Paid, consulta `cf billing spend-policies list`. El [tope de Workers](https://developers.cloudflare.com/workers/platform/spend-management/) cubre las solicitudes y el tiempo de procesador adicionales de **todos los Workers de la cuenta**. Un pico en un sitio puede pausar los demás. Hay demoras al contabilizar y bloquear el consumo. La mensualidad y otros cargos, como D1, correo, búsquedas o IA, quedan fuera.

- **Con un tope activo**, consérvalo e informa del monto y los sitios que abarca. Conserva también las alertas existentes.
- **Sin tope activo**, averigua el consumo adicional de Workers en el ciclo mensual actual. Si no lo puedes confirmar, guía al titular a **Billing** y **Spend Management**. Espera el dato antes de actuar.
  - **Menos de 15 USD adicionales**. Aplica automáticamente el tope de 15 USD por ciclo. En `cf billing spend-policies create` usa `--product-id workers --enabled true --action usage_block --threshold-cents 1500` y un nombre descriptivo con `--name`.
  - **15 USD adicionales o más**. Muestra el gasto. Explica que el tope de 15 USD podría pausar de inmediato todos los sitios de la cuenta que usan Workers. Espera la decisión del Director.
- **Con el tope predeterminado de 15 USD**, conserva las alertas existentes y comprueba si ya hay una equivalente para el destinatario. Si falta, crea una [alerta independiente](https://developers.cloudflare.com/billing/manage/spend-management/cli/) con el mismo producto, activa, con su propio nombre, `--notification-email` para el correo de contacto y `--action notification --threshold-cents 625`. El primer aviso llega al 80 % de 6,25 USD, es decir, a los 5 USD adicionales. La alerta por sí sola no detiene el consumo.

Vuelve a consultar las políticas. Confirma en el chat los topes y avisos activos y su alcance.

### Dominio y reenvío

- **Sin dominio propio**, [confirma el subdominio de la cuenta](https://developers.cloudflare.com/workers/configuration/routing/workers-dev/) o guía al Director para registrarlo si falta y usa la dirección real `NOMBRE-worker.SUBDOMINIO.workers.dev` como `--dominio` al generar el sitio o como `DominioProducción` en `src/configuracion.ts` si ya existe, sin protocolo ni ruta. La configuración ya habilita `workersDev`. Omite los cambios de dominio y de recepción. Aplaza las funciones que necesiten un dominio verificado si no lo hay.
- **Con un dominio nuevo**, consulta la disponibilidad y el precio de registro y renovación con `cf registrar registrations check` y [Cloudflare Registrar](https://developers.cloudflare.com/registrar/). Muestra el importe y el plazo. Regístralo solo tras la aprobación del Director y acompaña los trámites del titular.
- **Con un dominio existente**, haz una lista de sus registros DNS, incluidos correo, verificaciones y subdominios. Conserva los servicios activos. Si hace falta cambiar los servidores DNS, compara los registros y comprueba que la firma anterior del dominio no impida la migración antes de guiar al titular según la [configuración oficial](https://developers.cloudflare.com/dns/zone-setups/full-setup/setup/). Comprueba que la zona quede activa y los servicios sigan funcionando.

Solo si el dominio está registrado en **Cloudflare Registrar**, activa [DNSSEC](https://developers.cloudflare.com/dns/dnssec/) automáticamente cuando la zona esté activa. Cloudflare publica el registro necesario. Si sigue pendiente, distingue la activación solicitada de la verificación final. Con otros registradores, omite este paso sin ofrecérselo al Director.

Con dominio propio, usa el dominio principal sin `www`, protocolo ni ruta. Pásalo al generador con `--dominio` o actualiza `DominioProducción` en `src/configuracion.ts` si el sitio ya existe. El Worker lo toma de ahí al publicar. Si el cambio sustituye un sitio o entra en conflicto con otro servicio, explica qué se afectaría y espera la decisión antes de aplicarlo.

Prepara un registro de `www` que pase por Cloudflare y comprueba los certificados de ambos nombres. Reutiliza las redirecciones equivalentes que ya existan.

- Activa [**Always Use HTTPS**](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/always-use-https/) cuando el dominio y todos sus subdominios web admitan HTTPS. Si alguno depende de HTTP, resuélvelo con el Director antes de activar la opción y publicar.
- Crea una [redirección permanente 301](https://developers.cloudflare.com/rules/url-forwarding/) de `https://www.DOMINIO` a `https://DOMINIO` para todas las rutas. Conserva la ruta y los parámetros.

Al registrar un dominio nuevo, configura directamente [**Allow (do not block)**](https://developers.cloudflare.com/bots/additional-configurations/block-ai-bots/) para **Search**, **Training**, **Agents** y **Personal Agents**, incluidas las excepciones de cada agente personal. Si conectas un dominio existente, revisa primero sus políticas y consulta al Director antes de quitar restricciones. Conserva las que decida mantener y aplica **Allow (do not block)** al resto.

Evita **Block** en **Training** porque también puede bloquear a los buscadores y perjudicar el posicionamiento del sitio. Si el Director quiere excluir el entrenamiento, puede elegir **Disallow** en **Training** o pedirte que lo hagas.

Activa [**Bot Preference Sync**](https://developers.cloudflare.com/bots/additional-configurations/managed-robots-txt/) para que Cloudflare refleje las restricciones en `robots.txt` cuando las haya. Activa [**Share site and page insights**](https://developers.cloudflare.com/agent-readiness/features/page-insights/) para compartir con buscadores y servicios de IA datos como las direcciones de las páginas y cuándo cambiaron. Si el Director había desactivado alguna opción expresamente, respeta su decisión.

Al conectar el dominio principal, revisa [DMARC](https://developers.cloudflare.com/email-service/configuration/domains/#sending-records) antes de activar el envío. Si falta, crea un registro TXT en `_dmarc` con el valor `v=DMARC1; p=none`. Si ya existe una política, consérvala.

Comprueba la **recepción de correo** del dominio, aunque no haya ingreso ni envío.

1. Revisa los [registros MX](https://developers.cloudflare.com/email-service/configuration/domains/) y `cf email-routing rules catch-all get`. Si otro proveedor recibe el correo o hay una regla general activa, conserva la configuración e informa al Director.
2. En caso contrario, verifica en Cloudflare el correo de contacto que devuelve `ObtenerCorreoAdministrador()`. Debe ser accesible sin depender del reenvío. Si falta verificarlo, guía al Director para abrir el enlace de Cloudflare.
3. Con el Worker del sitio ya publicado, activa sin preguntar [Email Routing y su regla general](https://developers.cloudflare.com/email-service/configuration/email-routing-addresses/#catch-all-rule). Usa **Send to a Worker** con el Worker del sitio como destino en `cf email-routing rules catch-all update`. Conserva las reglas específicas, que tienen prioridad. El Worker reenvía todo al correo de contacto por defecto. Si el sitio personaliza el procesamiento, reenvía los mensajes que queden sin atender.
4. Para probar el nuevo reenvío, guía al Director para enviar desde otro buzón un mensaje a una dirección inventada del dominio sin regla propia. Pídele que confirme la llegada al correo de contacto.

### Reglas y estadísticas del sitio

Con dominio propio, comprueba que HTTP/2, HTTP/3, Brotli e IPv6 estén activos y que **Rocket Loader** esté desactivado. En un dominio sin otros servicios, ajusta lo que falte si el plan lo permite. Si el cambio puede afectar a otro servicio, explica el efecto y consulta al Director antes de aplicarlo.

Con dominio propio, configura [**Minimum TLS Version**](https://developers.cloudflare.com/ssl/edge-certificates/additional-options/minimum-tls/) en **TLS 1.2** y mantén **TLS 1.3** activo. Conserva un mínimo más estricto si ya existe.

En dominios nuevos o registrados anteriormente que aún no tengan servicios activos, configura [**Full (strict)**](https://developers.cloudflare.com/ssl/origin-configuration/ssl-modes/full-strict/) en **SSL/TLS**. Si el dominio ya tiene servicios detrás de Cloudflare, comprueba primero que cada servidor de origen acepte HTTPS y presente un certificado vigente, de confianza para Cloudflare y válido para el nombre correspondiente. Si no puedes confirmarlo, conserva el modo actual e informa al Director.

Web Core ya envía **HSTS** durante un año con `includeSubDomains` desde `src/nucleo/respuestas.ts`. Evita duplicarlo en Cloudflare. Antes de publicar en un dominio existente, comprueba que sus subdominios web también funcionen por HTTPS. Si alguno depende de HTTP, resuélvelo con el Director antes de publicar.

Con dominio propio, revisa las reglas de Cloudflare y agrega las que falten. Reutiliza las equivalentes. Si una regla existente entra en conflicto o el cambio afecta a otros sitios del dominio, explica el alcance al Director antes de sustituirla o extenderla.

- **[Límite de solicitudes](https://developers.cloudflare.com/waf/rate-limiting-rules/).** Aplícalo a todas las rutas del sitio. Si una misma IP supera 1.000 solicitudes en 10 segundos en un centro de datos de Cloudflare, bloquéala durante 10 segundos. Conserva los dos límites propios del ingreso por correo.
- **[Caché](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/).** Para la ruta exacta `/salud`, selecciona **Bypass cache** y comprueba que ninguna regla posterior vuelva a activar la caché.

Configura [Cloudflare Web Analytics](https://developers.cloudflare.com/web-analytics/get-started/) en cada sitio. Usa la instalación automática con dominio propio. Si solo usa `workers.dev`, registra el nombre público en Web Analytics y, si requiere instalación manual, agrega el script que proporciona Cloudflare en `static/html/marco.html` antes de compilar. Al cambiar de dominio, revisa que se mida la dirección nueva y que el script se cargue una sola vez.

## Conectar servicios opcionales

Al retomar en otro chat, revisa `src/configuracion.ts` y `cloudflare.config.ts` del sitio. Configura solo lo pedido. Mantén los demás servicios y las claves existentes. Después [prueba el resultado](#probar-y-entregar-el-sitio-local). Publica cambios solo con autorización del Director.

### Guardar las claves

En `cloudflare.config.ts`, dentro de `worker.env`, declara solo los nombres necesarios con `bindings.secret()`. El ingreso y el proveedor de correo ya los declaran automáticamente al activarlos. Con cualquier método de ingreso prepara `CLAVE_HMAC` y `CLAVE_IDENTIDAD_USUARIO_CLIENTE`. Usa un generador criptográfico para crear 32 bytes aleatorios distintos por clave y entorno. Codifícalos como texto hexadecimal. Guárdalas directamente en un destino privado, sin mostrarlas ni reemplazar las que ya existan.

- **En local**, da al Director la ruta absoluta a `.dev.vars` en el Worker para que guarde las credenciales externas, una por línea con el formato `NOMBRE=valor`. El archivo queda fuera de Git.
- **En Cloudflare**, indica al Director el Worker y los nombres exactos. Guíalo a **Settings**, **Variables and Secrets** y el tipo **Secret**. Guardar cambios puede crear una versión publicada. Hazlo con su autorización de publicación. Si el Worker aún no existe, prepara los [secretos de la primera publicación](https://developers.cloudflare.com/cf/projects/#deploy) en un archivo privado de producción en formato JSON o de variables, fuera del repositorio. El Director completa allí las credenciales externas. Sube los secretos junto con la versión autorizada y comprueba sus nombres en el panel. Mantén separados los valores de producción y los de prueba. Si se creó una copia temporal para la publicación, confirma con el Director que conserva las claves en un lugar seguro y acuerda con él eliminar solo esa copia.

Nunca solicites ni muestres valores en el chat, los comandos, el código, las capturas ni los registros. Pide solo confirmación de que se guardaron. Reinicia el servidor local si cambian las claves y prueba la función.

### Ingreso y envío de correo

Al activar el ingreso, ahora o más adelante, si aún no hay un administrador, usa el correo de contacto guardado en `CorreoAdministrador` de `src/configuracion.ts` para [habilitar al primero](#probar-el-ingreso-y-habilitar-al-primer-administrador) sin volver a pedirlo. Si el Director indica otra dirección para administrar el sitio, conserva la de contacto para los avisos y reenvíos.

Para activarlos más tarde, cambia en `src/configuracion.ts` solo las opciones necesarias. Usa `true` o `false` en `IngresoConGoogle` e `IngresoPorCorreo`. Este último requiere `ServicioCorreoActivo` con el valor `'ZohoCPaaS'` o `'CloudflareEmail'`. Para enviar solo avisos, elige el servicio y deja `IngresoPorCorreo` en `false`. Sin envío, usa `null`. Revisa [las claves](#guardar-las-claves) y [los costos](#costos-y-topes-de-workers).

El remitente es `entrar@` seguido de `DominioProducción`. Verifica el dominio antes de enviar.

- **Zoho CPaaS**. Guía al Director para abrir su cuenta de Zoho, crear o elegir el agente de envío y [verificar los registros DNS del remitente](https://www.zoho.com/cpaas/help/domains.html). Confirma que la [dirección de envío de Zoho](https://www.zoho.com/cpaas/help/api/email-sending.html) para la región de la cuenta coincida con `https://cpaas.zoho.com/v1.1/email`. Si difiere, resuelve la diferencia con el Director antes de conectar la clave. En `TOKEN_ENVIO_ENLACES` debe guardar el valor completo de `Authorization`, incluido el prefijo `Zoho-enczapikey` y un espacio antes de la clave.
- **Cloudflare Email Sending**. Prepara [el dominio de envío](https://developers.cloudflare.com/email-service/get-started/send-emails/) con `cf`. Revisa primero los registros requeridos con `cf email-sending subdomains preview`, habilita el envío y comprueba que Cloudflare verifique el dominio. Conserva la recepción existente. El Worker usa `CORREO` sin clave externa. En el plan gratuito solo se puede enviar a destinos verificados de la cuenta. Para enlaces a cualquier usuario se requiere Workers Paid.
- **Google**. Sigue la [configuración del ingreso](#entrar-con-google) solo si está elegido.

### Entrar con Google

1. Guía al Director en [Google Cloud](https://console.cloud.google.com/auth/overview) con proyectos separados para pruebas y producción. En **Google Auth Platform** configura la pantalla de consentimiento, el nombre, el correo de asistencia, el público, los usuarios de prueba cuando corresponda y los permisos `openid email`. Crea un cliente OAuth de tipo **Aplicación web** en cada entorno. Las credenciales son `ID_CLIENTE_GOOGLE` y `CLAVE_CLIENTE_GOOGLE`.
2. Registra como dirección de regreso el origen más `/entrar-con-google/entrando`, sin prefijo de idioma. En pruebas usa la dirección exacta de `npm run iniciar`, con su protocolo, dirección y puerto. Si cambia, actualízala. En producción usa `https://DOMINIO/entrar-con-google/entrando` con el dominio principal.
3. Solo si el Director elige Google, con o sin correo, ofrece los modelos opcionales de [privacidad](Modelo%20de%20privacidad.md) y [términos de uso](Modelo%20de%20términos%20de%20uso.md). El Director puede usar sus documentos. Completa los modelos que elija con las prácticas reales del sitio y muéstraselos para revisión. No se publican por defecto.
4. Antes de habilitar el acceso público, comprueba las [políticas de Google](https://developers.google.com/identity/protocols/oauth2/policies). La portada debe describir el servicio y enlazar a los dos documentos aprobados en un dominio verificado. Configura las direcciones públicas en Google y guía la verificación y el paso a producción que correspondan. Si falta algo, mantén la prueba separada de la publicación.

### IA en el sitio

1. Muestra los modelos disponibles para la función solicitada, agrupados por proveedor. Usa `ConectoresIA` en `src/configuracion.ts` y presenta los precios registrados en `Precios` como referencia. Solo si el Director pide una comparación o recomendación, consulta las tarifas vigentes de los modelos que estés considerando en la documentación de sus proveedores.
2. Pregunta cuáles quiere usar. Puede elegir uno o varios, o proponer otro modelo o proveedor. Si falta en Web Core, comprueba si es compatible y explica qué habría que adaptar antes de ofrecerlo como disponible.
3. Configura solo lo elegido. Si la moderación o el respaldo necesitan otro proveedor, explica por qué y deja que el Director decida si lo incluye antes de pedir otra clave. Para cada proveedor elegido, muestra dónde controlar el gasto y si el tope detiene el consumo o solo genera un aviso. El Director elige el monto y lo configura allí. Pide aprobación antes de activar servicios de pago o hacer consultas que puedan generar cargos.
4. Solicita únicamente las claves necesarias para los modelos elegidos. Si varios usan la misma, basta una. Consulta su nombre en `ProveedoresIA[proveedor].Clave`. En `cloudflare.config.ts` activa `DeclararClaveOpenAI` o `DeclararClaveDeepInfra` si corresponde. Si no hay una opción, agrega a `worker.env` la declaración del nombre exacto, por ejemplo `CLAVE_GOOGLE: bindings.secret()` para Gemini. Guía al titular para crear la clave en el panel del proveedor y [guardarla](#guardar-las-claves). Ejecuta `npm run typecheck` en el Worker.
5. Workers AI usa el recurso `IA` sin clave externa. Para probarlo con autorización, inicia sesión y ejecuta `npm run dev -- --mode ia-remota` en el Worker. D1 sigue siendo local. El arranque habitual no conecta Workers AI.
6. Prueba una consulta breve sin datos personales con cada modelo elegido y comprueba qué proveedor respondió. Puedes usar `/ejemplo-ia` con una cuenta de administrador. Si no hay ingreso, prueba la conexión desde el servidor sin exponer una ruta pública de prueba ni quitar los controles de acceso. Para datos de usuarios usa las funciones protegidas de `src/nucleo/ia.ts`.

### Probar el ingreso y habilitar al primer administrador

Hazlo por separado en el computador y, después de publicar, en el sitio real. Si el servicio envía mensajes reales, acuerda antes la prueba y el destinatario con el Director.

1. Pide al Director que entre por cada método activo con el correo de contacto, salvo que haya indicado otro para administrar el sitio. Con Google comprueba que vuelva al sitio. Por correo, pídele confirmar que recibió el enlace y completar la verificación en `/entrar-con-correo/verificar`, que puede llevar un prefijo de idioma. Nunca pidas que te pegue el enlace.
2. **En local**, [Cloudflare simula la entrega](https://developers.cloudflare.com/email-service/observability/local-development/sending/). Guía al Director para abrir el mensaje guardado por el simulador en su computador. Esa prueba solo vale para el entorno local. Zoho CPaaS puede enviar correos reales incluso en local. Usa solo un buzón de prueba acordado y comprueba la recepción con su titular.
3. Comprueba la D1 y el correo indicado, sin espacios exteriores y en minúsculas. En local usa [Local Explorer](https://developers.cloudflare.com/workers/local-development/local-explorer/) y `cf d1 raw ID --local`. Para el sitio publicado verifica la cuenta y el identificador de D1 antes de usar `cf d1 raw ID` sin `--local`. No copies datos de prueba a producción.
4. Una cuenta nueva recibe el rol `Usuario`. Busca un único usuario activo con el correo del paso 1 y una identidad verificada con esa misma dirección. Si falta o no coincide, detente. Si ya es administrador, conserva el rol. Para habilitarlo usa una consulta con parámetros como esta. En `cf d1 raw`, pasa la consulta en una sola línea con `--sql` para que Windows conserve los argumentos. Indica con `--params`, en orden, la fecha actual en formato ISO, el identificador comprobado y el correo confirmado.

```sql
UPDATE Usuarios SET Rol = 'Administrador', FechaHoraActualizado = ?
WHERE IdUsuario = ? AND Correo = ? AND Estado = 'Activo' AND Rol = 'Usuario'
  AND EXISTS (
    SELECT 1 FROM Identidades
    WHERE IdUsuario = Usuarios.IdUsuario AND Correo = Usuarios.Correo AND CorreoVerificado = 1
  )
```

Si hiciste el cambio, comprueba que se actualizó una sola fila y vuelve a leer su rol. Si el resultado difiere, investiga antes de continuar. Pide al Director salir y volver a entrar para renovar la sesión. En local puede comprobar el rol en `/inicio`. En ambos entornos puede abrir `/ejemplo-ia`, reservada al administrador, sin hacer consultas ni configurar una clave de IA.

## Probar y entregar el sitio local

- Comprueba la portada en los idiomas disponibles. Para verificar directamente los códigos HTTP, usa solicitudes sin cookies y con el idioma predeterminado en `Accept-Language` (`es` en la plantilla). Así evitas la redirección a otro idioma. Sin ingreso, verifica que se oculte **Entrar**. Si se activó, verifica que aparezcan solo los métodos elegidos y [prueba el acceso](#probar-el-ingreso-y-habilitar-al-primer-administrador). Las rutas de los métodos desactivados deben responder con 404 aun al abrirlas directamente.
- Prueba también los demás servicios elegidos. Si una prueba necesita un trámite, una clave o un servicio real que todavía no está disponible, distingue qué funcionó y qué quedó pendiente.
- Ejecuta `npm run verificador completo` en la raíz y `npm run simular-publicacion` en el Worker. Si algo falla, sigue [Investigar problemas](Investigar%20problemas.md). El ensayo comprueba la compilación y la preparación del sitio sin subirlo.
- Deja el servidor local en marcha. Sigue la [lista de comprobación final](#lista-de-comprobación-final) para entregar la dirección local y el resultado de las pruebas. Para un sitio nuevo, explica que aún conserva el diseño y el contenido de ejemplo.

## Publicar el sitio

Al terminar la creación, muestra la dirección pública prevista y pregunta «¿Quieres que publique ahora tu sitio en internet o prefieres dejarlo para después?». Si lo aplaza, conserva el proyecto y su base D1 para retomarlo en otra conversación. Publica solo con su autorización y únicamente desde el proyecto del sitio.

1. Comprueba la cuenta, el Worker, la D1 y sus [migraciones](#preparar-las-tablas-en-cloudflare), los dos limitadores, el correo de contacto, [el dominio](#dominio-y-reenvío), los servicios elegidos y los nombres de sus secretos. Configura las [reglas y estadísticas del sitio](#reglas-y-estadísticas-del-sitio). Si algo cambió desde la comprobación local, repite las pruebas y el ensayo con la configuración definitiva.
2. En el Worker ejecuta `npm run deploy`. Si el primer despliegue requiere secretos, usa en su lugar `npm run deploy -- --secrets-file "RUTA_PRIVADA"` con el archivo de producción preparado. Revisa el resultado y confirma qué versión quedó activa.
3. Con dominio propio, completa el [reenvío por el Worker](#dominio-y-reenvío). Abre la dirección pública y verifica el contenido. Comprueba en el navegador que Web Analytics se carga una sola vez y envía la medición. Con dominio propio prueba HTTP y HTTPS, con y sin `www`, usando una ruta y parámetros, sin cookies y con el idioma predeterminado del sitio. Comprueba que se llegue a HTTPS sin `www` con esos mismos datos y sin ciclos.
4. Solicita dos veces `/salud` por HTTPS en el dominio principal sin usar caché. Si el sitio tiene varios idiomas, pide otro en la segunda solicitud con `Accept-Language`. Ambas deben responder directamente con HTTP 200, cuerpo `ok` y `Cache-Control: no-store`, sin redirigir por idioma. Descarta una respuesta de caché y revisa cualquier error. Localiza en [los registros del Worker](Investigar%20problemas.md#consultar-los-registros-de-cloudflare) una solicitud de prueba mediante `cf sql query`, con su hora, Worker y ruta. Si no aparece, comprueba la cuenta y el intervalo.
5. [Comprueba la indexación](#buscadores-y-agentes-de-ia). Si hay ingreso, [pruébalo con el Director y verifica su acceso de administrador](#probar-el-ingreso-y-habilitar-al-primer-administrador) en la D1 publicada. Para los envíos activos y cualquier reenvío nuevo pídele confirmar la recepción en el buzón correcto. Revisa la [lista de comprobación final](#lista-de-comprobación-final) antes de entregar la dirección pública.

### Buscadores y agentes de IA

Compara `/sitemap.xml` con `MapaSeo`, `RutasExcluidasDeSitemap` y `AgregarPáginasDinámicasAlSitemap` de `src/rutas.ts`. Debe incluir todas y solo las páginas públicas declaradas indexables, en cada idioma publicado. Revisa en su HTML títulos, descripciones, direcciones canónicas y alternativas de idioma. En `/robots.txt` comprueba la dirección del mapa y `Content-signal: search=yes`. La plantilla deja la preferencia de entrenamiento en manos de Cloudflare. Si aparecen reglas adicionales, comprueba que coincidan con las preferencias del dominio.

Con el dominio en la cuenta, activa [Search for Agents](https://developers.cloudflare.com/ai-search/how-to/search-for-agents/) si lo permiten [los límites y el presupuesto autorizado](https://developers.cloudflare.com/ai-search/platform/limits-pricing/). Sin dominio compatible o sin presupuesto, deja el sitio operativo con su mapa y su HTML y explica qué se aplazó.

Usa [`discover`](https://developers.cloudflare.com/ai-search/configuration/data-source/website/parse-types/) para que AI Search consulte el mapa y siga los enlaces públicos. Comprueba que `/robots.txt` excluya las páginas de ingreso en los idiomas del sitio. Espera la indexación y corrige cualquier inclusión de contenido ajeno o privado antes de vincular la instancia al dominio principal. Activa `search_for_agents` y comprueba que una consulta en `/.well-known/search?q=CONSULTA` devuelva contenido público pertinente. No cambies una vinculación existente de otro servicio sin consultar.

## Lista de comprobación final

Usa esta lista internamente en cada entrega. Compara lo que eligió el Director con la configuración real y los resultados de las pruebas. Distingue lo comprobado, lo pendiente y lo que no aplica a esta entrega. Si omitiste un paso, vuelve a la sección correspondiente y complétalo dentro de lo autorizado.

- [ ] El proyecto está en la carpeta prevista y usa los datos del sitio.
- [ ] La cuenta de Cloudflare es la correcta y los identificadores de los dos limitadores están verificados.
- [ ] La base D1 está conectada y tiene las tablas del sitio.
- [ ] La dirección de `workers.dev` o el dominio propio está configurado. Con dominio propio, las redirecciones están preparadas.
- [ ] Solo con Cloudflare Registrar, se comprobó el estado de DNSSEC.
- [ ] Con dominio propio, se verificaron el mínimo de TLS 1.2 o superior, TLS 1.3 activo y **Full (strict)** o el motivo para conservar el modo anterior.
- [ ] Con dominio propio, se revisaron HTTP/2, HTTP/3, Brotli e IPv6 activos y Rocket Loader desactivado.
- [ ] Con dominio propio, se comprobó la política DMARC y se configuró `p=none` si faltaba.
- [ ] La portada publicada por HTTPS devuelve `Strict-Transport-Security: max-age=31536000; includeSubDomains`.
- [ ] Con dominio propio, se comprobó que Cloudflare permite el acceso a los rastreadores de búsqueda y entrenamiento, a los agentes y a los agentes personales, salvo las restricciones que el Director decidió conservar.
- [ ] Con dominio propio, se verificó que **Bot Preference Sync** y **Share site and page insights** están activos, salvo que el Director haya decidido desactivarlos.
- [ ] Con dominio propio, se verificaron el límite general de solicitudes y la exclusión de `/salud` de la caché.
- [ ] Se conservó la recepción existente o se activó el reenvío por el Worker y el Director confirmó la llegada del mensaje de prueba.
- [ ] Si se publicó, Web Analytics registró la visita de prueba sin duplicarla.
- [ ] Se revisaron las alertas y los topes de gasto que corresponden al plan.
- [ ] Funcionan los métodos de ingreso elegidos y solo se ofrecen los que están activos.
- [ ] Si hay ingreso, el Director comprobó su acceso de administrador.
- [ ] Se probó cada modelo de IA elegido con su proveedor.
- [ ] El sitio funciona en el computador del Director.
- [ ] Pasaron el Verificador completo y la simulación de publicación.
- [ ] En la primera entrega local, si las comprobaciones pasaron, [ofrece publicar el sitio](#publicar-el-sitio).
- [ ] Si se publicó, se comprobaron la dirección pública, las redirecciones aplicables, `/salud`, los registros, la indexación y los servicios activos en el sitio publicado.

Entrega al Director un resumen breve con los enlaces, lo que funciona, los gastos autorizados y cualquier pendiente con el siguiente paso para resolverlo.
