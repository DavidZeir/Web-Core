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

Una cuenta gratuita de Cloudflare basta para publicar un sitio básico en `workers.dev` o con tu propio dominio. El registro y la renovación del dominio se pagan aparte.

1. Crea una carpeta para tu proyecto o usa la que ya tienes. La IA creará el sitio en la subcarpeta `Web/`, salvo que le indiques otra ubicación.
2. En tu programa de IA, abre esa carpeta como proyecto e inicia una conversación allí. Así podrás ver los archivos y revisar los cambios a medida que la IA trabaja.
3. Pega este mensaje en esa conversación.

> Sigue esta guía y crea un sitio nuevo con Web Core. https://raw.githubusercontent.com/DavidZeir/Web-Core/main/Crear%20un%20sitio.md
