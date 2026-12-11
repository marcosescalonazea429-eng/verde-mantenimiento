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

- **Datos del negocio**: teléfono visible, teléfono para enlaces (solo números), correo, ubicación y horario.
- **Portada**: texto superior, título y párrafo de introducción.
- **Servicios**: nombre y descripción de cada uno (9 tarjetas).
- **Opiniones**: texto, nombre, lugar y iniciales (5).
- **Preguntas frecuentes**: pregunta y respuesta (8).
- **Galería**: categoría, texto, descripción, imagen y texto alternativo (9 fotos).

> Importante: en **Teléfono para enlaces (solo números)** escribe el número sin
> espacios ni el signo `+`. Ejemplo: `5631795392`.

## Publicación

- **Sitio principal:** <https://verdemantenimiento.netlify.app/>
- El código vive en GitHub: <https://github.com/marcosescalonazea429-eng/verde-mantenimiento>
- Publicación automática: cada push a `main` (incluidos los cambios del editor visual)
  se despliega en Netlify con el flujo `.github/workflows/netlify.yml`.
- Copia de respaldo en GitHub Pages: <https://marcosescalonazea429-eng.github.io/verde-mantenimiento/>
- No hay que compilar nada; el sitio es HTML, CSS y JavaScript estáticos.

## Estructura

```
index.html               Página principal
content/site.json        Textos e imágenes editables (lo usa el editor visual)
.pages.yml               Configuración del editor visual (Pages CMS)
netlify.toml             Configuración de publicación en Netlify
assets/css/styles.css    Estilos
assets/js/content.js     Carga content/site.json y actualiza la página
assets/js/main.js        Menú, cotizador, galería, carrusel, formularios
assets/img/              Logo e imágenes locales
robots.txt               Indexación en buscadores
```

## Notas

- Si abres `index.html` con doble clic, el navegador no permite leer
  `content/site.json` por seguridad, así que verás el contenido estático de
  respaldo. En internet (http/https) sí se aplican los cambios.
- Los **precios del cotizador** están en `assets/js/main.js` (constantes
  `SERVICES` y `EXTRAS`). Cambiarlos requiere editar código.
- Las fotos actuales de la galería son de Unsplash como referencia. Sustitúyelas
  por fotos reales desde el editor.
