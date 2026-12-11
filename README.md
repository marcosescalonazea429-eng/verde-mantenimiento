# Verde Mantenimiento — Sitio web

Sitio de una página para **Verde Mantenimiento** (jardinería, albercas, filtrado,
bombas de calor y fumigación) en Cuautla, Morelos.

## Cómo editar el sitio (sin tocar código)

1. Entra a <https://app.pagescms.org> e inicia sesión con la cuenta de GitHub del proyecto.
2. Elige el repositorio **verde-mantenimiento**.
3. Abre **Contenido del sitio**.
4. Edita los campos y pulsa **Guardar**.
5. El cambio se publica automáticamente en Netlify en 1–2 minutos.

Se pueden editar:

- **Datos del negocio**: teléfono visible, teléfono para enlaces (solo números), correo, ubicación, horario y localidades atendidas.
- **Portada**: texto superior, título, introducción, fotografía y frase de apoyo.
- **Servicios**: las tres áreas (jardines, albercas y fumigación), con qué incluye, para quién es, cómo pedir una visita y fotografía.
- **Así trabajamos**: los cuatro pasos del servicio.
- **Consejos**: recomendaciones de jardín y alberca.
- **Preguntas frecuentes**: pregunta y respuesta.

> Importante: en **Teléfono para enlaces (solo números)** escribe el número sin
> espacios ni el signo `+`. Ejemplo: `5631795392`.

## Publicación

- **Sitio principal:** <https://verdemantenimiento.netlify.app/>
- El código vive en GitHub: <https://github.com/marcosescalonazea429-eng/verde-mantenimiento>
- Publicación automática: cada push a `main` (incluidos los cambios del editor visual)
  se despliega en Netlify con el flujo `.github/workflows/netlify.yml`.
- Copia de respaldo en GitHub Pages: <https://marcosescalonazea429-eng.github.io/verde-mantenimiento/>
- No hay que compilar nada; el sitio es HTML, CSS y JavaScript estáticos.

## Formulario de cotización

El formulario se envía con Netlify Forms (nombre del formulario: `cotizacion`).
Las respuestas se consultan en el panel de Netlify, en **Forms**.
Si JavaScript está desactivado, el envío muestra la página `gracias.html`.

## Estructura

```
index.html               Página principal
privacidad.html          Aviso de privacidad
gracias.html             Confirmación para envíos sin JavaScript
content/site.json        Textos e imágenes editables (lo usa el editor visual)
.pages.yml               Configuración del editor visual (Pages CMS)
netlify.toml             Configuración de publicación en Netlify
assets/css/styles.css    Estilos
assets/js/content.js     Carga content/site.json y actualiza la página
assets/js/main.js        Menú, navegación y formulario
assets/img/              Logo e imágenes locales
robots.txt               Indexación en buscadores
```

## Notas

- Si abres `index.html` con doble clic, el navegador no permite leer
  `content/site.json` por seguridad, así que verás el contenido estático de
  respaldo. En internet (http/https) sí se aplican los cambios.
- Las fotografías actuales son imágenes de referencia. Sustitúyelas por fotos
  reales de trabajos desde el editor visual antes de difundir el sitio.
- El sitio no publica precios, años de experiencia, garantías ni opiniones que
  no estén confirmados por el negocio.
