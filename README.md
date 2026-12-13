# Web Core

Web Core es una base para crear sitios y aplicaciones web con ayuda de IA, incluso si es tu primer proyecto.

La plantilla ya incluye muchas funcionalidades útiles e instrucciones para tu IA para construir tu sitio web sobre ellas. Así puedes concentrarte en lo que quieres construir sin tener que conocer los detalles técnicos.

## Qué incluye

- Inicio de sesión con Google o enlaces por correo, con gestión de sesiones y roles.
- Soporte para varios idiomas y temas de color.
- Implementación de SEO.
- API de consulta a IAs de varios proveedores, con respuestas en tiempo real, moderación de contenido, búsqueda web y alternativas si un servicio falla.
- Generación de voz desde texto con distintas voces e idiomas.
- Manejo de dinero y cantidades con precisión decimal controlada.
- Envío y procesamiento de correos, y alertas de errores.
- Reglas y pruebas para cuidar el funcionamiento, el diseño y la accesibilidad.

## Forma de trabajo

Tú defines lo que necesita el proyecto y tomas las decisiones. La IA configura el sitio en Cloudflare y hace los cambios en el código. Las instrucciones para trabajar con Web Core están en [AGENTS.md](AGENTS.md).

Está construido con TypeScript, HTML y HTMX sobre Cloudflare Workers. Cada proyecto recibe su propia copia del núcleo y puede adaptarla a sus necesidades.

## Instalación

Puedes probar tu sitio en tu computador sin una cuenta de Cloudflare.

1. Crea una carpeta vacía para tu sitio en tu computador.
2. En tu programa de IA, crea un proyecto, selecciona la carpeta de tu sitio y abre una conversación dentro del proyecto. Así podrás ver los archivos y revisar los cambios a medida que la IA trabaja.
3. En esa conversación, comparte el enlace a [Crear un sitio](Crear%20un%20sitio.md) o adjunta la guía y pega este mensaje.

> Sigue esta guía y crea un sitio nuevo con Web Core en la carpeta de este proyecto. Pregúntame los datos que necesites y dame el enlace para probarlo en mi computador sin publicarlo.
