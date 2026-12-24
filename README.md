# Sitio de autor · Emanuel Elías Sánchez

Sitio estático hecho con Astro.

## Comandos
- `npm install`: instala las dependencias (una sola vez).
- `npm run dev`: abre el sitio en la computadora para probarlo.
- `npm run build`: arma el sitio final en `dist/`.

## Dónde está cada cosa
- `src/obras.json` y `public/obras.json`: la base de obras (104). Se generan con `datos.py` del demo; el campo `cert` lleva `/` adelante.
- `src/pages/obras/[id].astro`: molde de la página de cada obra (`/obras/ajo-blando`).
- `src/pages/libros.astro` y `src/pages/libros/*.astro`: la página de Libros y una por libro.
- `src/layouts/Base.astro`: cabecera, menú, pie y datos para buscadores, comunes a todas las páginas.
- `public/`: estilos (`estilo.css`), scripts (`motion.js`, `cubierta.js`), fotos, tapas, certificados, contornos del mapa.
- `astro.config.mjs`: la dirección del sitio (`SITE`) para el mapa del sitio; cambiarla cuando haya dominio.
- `vercel.json`: direcciones limpias, sin `.html`.

## Notas
- `tools/convertir.py` se usó una vez para pasar el demo a Astro. No volver a correrlo: pisa los cambios hechos en `src/pages`.
- `tools/preview.py` arma `preview/`, una copia con rutas relativas para ver el sitio como artifact.
