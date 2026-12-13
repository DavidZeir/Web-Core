# Investigar problemas

Guía para el agente de IA. Identifica qué hizo el usuario, qué ocurrió y si el problema aparece en el computador o en el sitio publicado. Si ocurrió una sola vez, averigua la hora aproximada y la zona horaria para localizar la solicitud.

## Encontrar el fallo

Si puedes reproducirlo en el navegador, revisa la consola y la pestaña **Red**. Identifica qué solicitud falló o tardó más de lo esperado. Si la respuesta llegó rápido y la página tardó en mostrarse, revisa los recursos y el JavaScript del navegador.

- **En el computador**, consulta `Temporal/aplicacion.log` si iniciaste el sitio con `npm run iniciar`, o la salida de la terminal si usaste `npm run dev`. Para comprobar qué se guardó en la base local, usa [Local Explorer](https://developers.cloudflare.com/workers/local-development/local-explorer/).
- **En el sitio publicado**, busca los registros del Worker en la cuenta autorizada. Si la alerta incluye un identificador de solicitud, úsalo para reunir los eventos de esa misma operación.

## Consultar los registros de Cloudflare

Ejecuta los comandos desde la carpeta del Worker. Sustituye `CUENTA` por el identificador de la cuenta y `NOMBRE` por el nombre del Worker publicado.

Consulta las columnas disponibles en los [registros de Workers](https://developers.cloudflare.com/analytics/sql-api/datasets/#log-datasets).

```sh
npx cf sql datasets --account-tag CUENTA --dataset-name logs.workersLogs
```

Este ejemplo muestra la hora y el tipo de hasta 50 eventos de los últimos 15 minutos. Ajusta el intervalo al momento del fallo y añade al `SELECT` las columnas que necesites para encontrar la solicitud y leer sus mensajes.

```sh
npx cf sql query "SELECT timestamp, logType FROM logs.workersLogs WHERE accountTag = 'CUENTA' AND scriptName = 'NOMBRE' AND timestamp >= NOW() - INTERVAL '15' MINUTE ORDER BY timestamp DESC LIMIT 50"
```

## Localizar una demora en el servidor

Si los registros no bastan, mide por separado los pasos que podrían explicar la espera, como una consulta a D1 y una llamada a un proveedor de IA.

Usa `RegistrarEventoConPrefijo()` de `src/nucleo/global.ts`. Pásale el contexto de la solicitud para que incluya `idSolicitud` y guarda la duración de cada paso en milisegundos en los metadatos. Omite claves y datos personales.

Compara los tiempos de varias solicitudes, agrupando los eventos por `idSolicitud`. Si corriges el problema, repite la misma operación y compara los resultados. Publica cambios solo si el Director lo pide.
