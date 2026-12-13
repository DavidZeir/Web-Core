# Crear un sitio con Web Core

Guía para el agente de IA. Ejecuta tú los comandos y pide por el chat solo los datos que falten. El creador puede probar el sitio con el contenido de ejemplo sin cuenta de Cloudflare ni claves de servicios externos.

## Antes de continuar

Confirma el nombre del sitio y dónde quiere guardarlo el creador. Comprueba que esta conversación pertenezca a un proyecto de su programa de IA y que ese proyecto tenga abierta la carpeta del sitio. Cambiar de carpeta en la terminal por sí solo no vincula el chat al proyecto.

- **Si estás en el proyecto correcto**, pasa a [Crear el proyecto](#crear-el-proyecto) si el sitio es nuevo. Si ya existe, conserva su configuración y ve a [Preparar un sitio existente en otro computador](#preparar-un-sitio-existente-en-otro-computador) o a la sección que necesites.
- **Si no puedes comprobarlo**, pregunta al creador si abrió esta conversación dentro del proyecto del sitio y qué carpeta seleccionó. Espera su confirmación.
- **Si estás en un chat general, en la carpeta de la plantilla o en otro proyecto**, detén la instalación. Solo guía al creador para que abra la conversación correcta. No crees archivos ni ejecutes comandos en este chat.

### Cómo pasar la conversación al proyecto del sitio

Explícale al creador que así podrá ver los archivos y revisar los cambios a medida que trabajas. Dale estas instrucciones con la ruta que eligió.

1. Si el sitio es nuevo, crea una carpeta vacía fuera de la carpeta de Web Core. Si ya tienes la carpeta del sitio, úsala.
2. En tu programa de IA, crea o abre un proyecto que apunte a la carpeta de tu sitio. Abre una conversación dentro de ese proyecto.
3. Comparte allí el enlace a esta guía o adjúntala desde la plantilla. Pega el mensaje que te dejo para continuar.

Prepara un mensaje listo para copiar con el nombre del sitio, la ruta de la carpeta y las decisiones que el creador ya tomó. Incluye la referencia a esta guía y omite las claves. Termina ahí tu respuesta. La nueva conversación debe comprobar la carpeta antes de continuar.

## Crear el proyecto

1. Usa la [plantilla pública de Web Core](https://github.com/DavidZeir/Web-Core) desde una carpeta aparte. El generador está en `Programas/crear-proyecto.mts` y se ejecuta desde la raíz de la plantilla. Las copias de sitios ya creados no traen el generador.
2. Comprueba que estén disponibles Git, Node.js y npm. Consulta las versiones compatibles de Node.js en `engines.node` del `package.json` de la carpeta que termina en `-worker`.
3. Usa como `--destino` la ruta absoluta de la carpeta abierta en el proyecto. No crees otra carpeta para el sitio dentro de ella. Deriva del nombre visible un nombre corto en minúsculas, sin espacios ni tildes.
   - La carpeta debe estar fuera de la plantilla y vacía, salvo los permisos locales que Claude Code haya guardado en `.claude/settings.local.json`. Consérvalos.
   - Si hay otros archivos, detente sin borrarlos. Explica qué encontraste y guía al creador para [abrir otra carpeta vacía](#cómo-pasar-la-conversación-al-proyecto-del-sitio).
4. Usa el dominio y el correo de administración que indique el creador. Si todavía no los ha elegido, usa direcciones provisionales terminadas en `.test` para la prueba local. Asigna tú el número de proyecto. El `9999` está reservado para Web Core.
5. Ejecuta el generador con los datos del proyecto. Siempre que sea posible, usa el identificador definitivo de D1 desde el primer arranque local. Si todavía no hay una base D1 en Cloudflare, usa `--id-base-de-datos pendiente`. Antes de sustituir ese identificador provisional, avisa al creador que el sitio abrirá otra base local. Los datos de prueba anteriores siguen en la base asociada al identificador provisional.

Por ejemplo, si la conversación está abierta en `C:\Sitios\Faro`, ejecuta desde la plantilla el siguiente comando.

```sh
node Programas/crear-proyecto.mts --destino "C:\Sitios\Faro" --nombre faro --nombre-correcto "Faro" --dominio faro.test --correo-administrador admin@faro.test --numero-proyecto 1004 --id-base-de-datos pendiente
```

## Preparar el primer arranque

- En la carpeta del sitio, lee su [AGENTS.md](AGENTS.md). Comprueba si ya pertenece a un repositorio de Git. Si falta, el Verificador requiere que se inicialice uno local en la raíz del sitio.
- Ejecuta `npm ci` en la carpeta que termina en `-worker`. Se instalan [Cloudflare CLI](https://developers.cloudflare.com/cf/projects/) y Vite con las demás dependencias. Para las pruebas de interfaz comprueba también que Playwright tenga Chromium y WebKit.
- En un sitio nuevo, el generador deja un archivo `.dev.vars` vacío en la carpeta del Worker. Git lo excluye. En otro computador, si el sitio usa claves, indica al creador dónde enlazar o guardar su archivo local sin pedirle los valores en el chat. Si todavía no usa claves y falta el archivo, basta con uno vacío para `npm run dev`.
- Desde la raíz del sitio, ejecuta `npm run iniciar`. El comando prepara la base local. Abre la dirección que devuelve y comprueba que cargue la portada.

## Conectar servicios opcionales

El creador puede dejar estas decisiones para después. Para cada servicio elegido, declara solo los nombres de las claves en `cloudflare.config.ts` con `bindings.secret()`. Indica al creador cuáles necesita y dónde guardarlas en `.dev.vars` para las pruebas y en los secretos del Worker para producción. Nunca le pidas que pegue los valores en el chat.

- **Ingreso por correo.** Para ZeptoMail, activa `DeclararClavesZeptoMail`. Guía al creador para verificar el dominio remitente y confirmar que recibe el enlace de ingreso.
- **Ingreso con Google.** Activa `DeclararClavesGoogle`. Para registrar la dirección de regreso en Google Cloud, añade `/entrar-con-google/entrando` a la dirección que mostró el servidor local. Si cambia la dirección o el puerto, registra también la nueva dirección completa.
- **IA en el sitio.** Para los ejemplos de moderación, activa `DeclararClaveOpenAI` o `DeclararClaveDeepInfra` según los proveedores elegidos. Al configurar una clave, muestra al creador dónde controlar el gasto con ese proveedor y aclara si el límite detiene el consumo o solo envía una alerta.

Las cuatro opciones vienen desactivadas en los sitios nuevos. Si activas el ingreso, guía al creador para probarlo en el navegador.

## Entregar el sitio

Ejecuta `npm run verificador completo` desde la raíz del sitio y `npm run simular-publicacion` desde el Worker. Entrega al creador el enlace local, explica qué comprobaste e indica qué datos siguen siendo provisionales. Publica solo si el creador lo pide.

Antes de la primera publicación, confirma el dominio y el correo de administración en `src/configuracion.ts`. Comprueba que el identificador de D1 en `cloudflare.config.ts` corresponda a la base del sitio y que los identificadores de los limitadores de correo derivados de `NúmeroProyecto` sean únicos en la cuenta.

## Preparar un sitio existente en otro computador

Trabaja en la carpeta donde el creador descargó el repositorio del sitio. Conserva su configuración. No ejecutes el generador ni vuelvas a configurar los servicios de Cloudflare.

Comprueba que estén disponibles Git, npm y una versión de Node.js compatible con `engines.node` del `package.json` del Worker. Sigue los pasos del [primer arranque](#preparar-el-primer-arranque) y entrega la dirección local.

La base local se crea con las tablas y los datos iniciales que definen las migraciones del proyecto. Los datos del otro computador y del sitio publicado se mantienen aparte.
