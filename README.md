# Sitio de autor · Emanuel Elías Sánchez

Sitio estático hecho con Astro 7. Publicado en https://yosoyema.vercel.app (Vercel; cada cambio en `main` se publica solo).

## Comandos
- `npm install` (o `npm ci`): instala las dependencias.
- `npm run dev`: abre el sitio en la computadora para probarlo.
- `npm run build`: arma el sitio final en `dist/` (117 páginas).
- `python3 tools/datos/datos.py`: regenera la base de obras (ver abajo).

## Dónde está cada cosa
- `src/obras.json` y `public/obras.json`: la base de obras (107). Las genera `tools/datos/datos.py`; el campo `cert` lleva `/` adelante.
- `tools/datos/`: lo que arma la base.
  - `datos.py`: obras, lugares, géneros y reconocimientos.
  - `picks.py`: el fragmento de cada obra.
  - `enlaces.tsv`: el enlace de cada ficha (orden: obra, publicación, fallo, organizador).
  - `certificados.tsv`: qué ficha muestra «Ver el certificado».
  - `certamenes.py`: certamen, institución, fecha del resultado y participación pública. La columna de cifras que solo figuran en correos va vacía: el repositorio es público.
- `src/impresos.json`: las antologías impresas (tapa, contratapa, editorial, datos legales, páginas por obra, enlaces). Imágenes en `public/impresos/`.
- `src/pages/obras/[id].astro`: molde de la página de cada obra (`/obras/ajo-blando`), con el fragmento, los datos, el bloque de la publicación a todo el ancho y el visor de tapas y páginas.
- `src/pages/libros.astro` y `src/pages/libros/*.astro`: la página de Publicaciones (con «En antologías» y «En revistas», que salen de `src/impresos.json`) y una por libro.
- `src/pages/prensa.astro`: bios para copiar y las cuatro fotos de Luis Quiroz en alta.
- `src/lib/plantillas.mjs`: escribe en cada página, al armar el sitio, todo lo que sale de la base (Inicio, Autor, Notas, Mapa, Leer en línea, Novedades, Cyber Náufrago y los fragmentos de los libros). Las salidas de libros que no están en la base se cargan a mano en `EXTRA`. Las páginas se leen enteras aunque no corra ningún script.
- `public/js/`: los scripts, que solo suman interacción. `motion.js` (movimientos, menú, cartel «Nuevo» durante 14 días) va en todas las páginas; `mapa.js`, `novedades.js`, `leer.js`, `prensa.js`, `ficha.js` y `cubierta.js`, cada uno en la suya; `comun.js` tiene `esc`, que escapa el texto que el Mapa y las tapas insertan como HTML.
- `src/lib/`: `relacionadas.mjs` (obras relacionadas de cada ficha), `minimapa.mjs` (mapa chico, dibujado al armar el sitio en `/mapa-chico.svg`) y `texto.mjs` (espacios que no se cortan).
- `src/layouts/Base.astro`: cabecera, menú, pie y datos para buscadores, comunes a todas las páginas.
- `public/`: estilos (`estilo.css`), fotos, tapas, certificados, contornos del mapa.
- `tools/tapas/tapas.py`: dibuja las tapas provisorias de los libros en edición (`public/tapas/*-provisoria.jpg`). Cuando salga la tapa definitiva, reemplazar la imagen en Inicio, Publicaciones, Cyber Náufrago y la página del libro.
- `public/vendor/`: librerías del globo y del mapa plano, alojadas en el sitio, con sus licencias.
- Colores de los reconocimientos (`--n1`, `--n2`, `--n3` en `estilo.css`): ámbar, primer premio; verde agua, premio, mención o final; gris, publicación.
- `astro.config.mjs` y `public/robots.txt`: la dirección del sitio (`SITE`). Cambiarla en los dos cuando haya dominio propio.
- `vercel.json`: direcciones limpias, sin `.html`; redirecciones (la dirección vieja y las fichas de los cuatro libros, que van a `/libros/…`); encabezados de seguridad y caché. Si se suma un servicio externo (video, mapa, fuente), hay que habilitarlo en `Content-Security-Policy` o el navegador lo bloquea.
- No se admiten scripts escritos en la página: van en `public/js/`. La única excepción es la línea del comienzo de `src/layouts/Base.astro`, autorizada en `vercel.json` por su huella. Si esa línea cambia, la huella nueva se calcula con `printf '%s' "document.documentElement.classList.add('js')" | openssl dgst -sha256 -binary | base64`.
- Las visitas se cuentan con Vercel Web Analytics (`src/layouts/Base.astro`); se ven en el panel de Vercel.

## Reglas
- Domicilio, teléfonos y nombres de terceros que salgan de correos no van ni en el sitio ni en el repositorio.
- Seudónimo público: solo Cyber Náufrago.
- Crédito de las fotos: «Fotógrafo: Luis Quiroz».

## Notas
- `tools/preview.py` arma `preview/`, una copia con rutas relativas para ver el sitio como artifact.

## Licencia
Todos los derechos reservados: ver `LICENSE`.
