# Manual del sitio

Dónde está cada cosa y cómo se trabaja. La presentación del proyecto está en el [README](../README.md). El sitio se publica en https://errordelectura.com (Vercel; cada cambio en `main` se publica solo).

## Comandos
- `npm install` (o `npm ci`): instala las dependencias.
- `npm run dev`: abre el sitio en la computadora para probarlo.
- `npm run build`: revisa los datos, arma el sitio final en `dist/` y revisa el resultado. Si hay un error, se corta.
- `python3 tools/datos/datos.py`: regenera la base de obras (ver abajo).
- `python3 tools/pruebas/pruebas.py --contra main`: prueba el sitio armado en un navegador y lo compara, página por página, con lo publicado. Tarda unos seis minutos. Requiere `pip install -r tools/requirements.txt`.
- `bash tools/respaldo.sh`: guarda una copia completa, con el historial.

**Para cargar o corregir una obra:** [cargar-una-obra.md](cargar-una-obra.md).

## Dónde está cada cosa
- `src/obras.json` y `public/obras.json`: la base de obras. Las genera `tools/datos/datos.py`; el campo `cert` lleva `/` adelante.
- `tools/datos/`: lo que arma la base.
  - `datos.py`: obras, lugares, géneros y reconocimientos.
  - `picks.py`: el fragmento de cada obra.
  - `enlaces.tsv`: el enlace de cada ficha (orden: obra, publicación, fallo, organizador).
  - `certificados.tsv`: qué ficha muestra «Ver el certificado».
  - `previstas.tsv`: publicaciones anunciadas que todavía no consta que hayan salido; la ficha lo dice entre los datos. Al salir, se borra la línea.
  - `notas.tsv`: aclaraciones de la ficha. «fecha» reemplaza la frase de la fecha; «suma» se agrega al final de los datos; «pub» es la frase de la publicación, cuando el certamen y el libro se llaman distinto.
  - `certamenes.py`: certamen, institución, fecha del resultado y participación pública. La columna de cifras que solo figuran en correos va vacía: el repositorio es público.
- `public/lecturas/`: libros completos en PDF, solo con autorización de la editorial (*Inventario de lo que permanece*, 27/12/2026). Tienen su propia política de seguridad en `vercel.json`, para que el navegador pueda mostrarlos.
- `marca/`: el logo en SVG y PNG para imprenta, prensa y redes (cuándo usar cada uno, en `LEEME.txt`). Lo genera `tools/marca/marca.py` desde `src/components/Marca.astro`. No se publica en el sitio.
- `src/impresos.json`: las antologías impresas y las revistas (tapa y su color, contratapa, editorial, datos legales, páginas por obra, enlaces). De ahí salen también las tapas de Leer en línea. Imágenes en `public/impresos/`.
- `src/pages/obras/[id].astro`: molde de la página de cada obra (`/obras/ajo-blando`), con el fragmento en cuerpo grande (el tamaño sale solo, según el largo y si es verso o prosa), los datos en oraciones, la franja con el color de la tapa, el visor de tapas y páginas y, al pie, otro texto para leer completo y una línea sobre el autor.
- `src/pages/libros.astro` y `src/pages/libros/*.astro`: la página de Publicaciones (con «En antologías» y «En revistas», que salen de `src/impresos.json`) y una por libro.
- `src/pages/prensa.astro`: bios para copiar y las cuatro fotos de Luis Quiroz en alta.
- `src/lib/plantillas.mjs`: arma, al construir el sitio, todo lo que sale de la base (Inicio, Autor, Notas, Mapa, Leer en línea, Novedades, Cyber Náufrago y los fragmentos de los libros). Las salidas de libros que no están en la base se cargan a mano en `EXTRA`. Las páginas se leen enteras aunque no corra ningún script.
- `src/lib/archivos.mjs`: sirve `estilo.css` y los scripts desde `/assets/`, con una huella del contenido en el nombre, para que el navegador los guarde y no vuelva a preguntar por ellos en cada página. Se editan en `public/`, como siempre; en las páginas se nombran con `version('/js/…')`.
- `src/middleware.js`: al armar, escribe la flecha ↗ y el aviso oculto «se abre en otra pestaña» en los enlaces que abren otra pestaña. En las páginas alcanza con `target="_blank" rel="noopener"`.
- `public/js/`: los scripts, que solo suman interacción. `motion.js` (movimientos, menú, cartel «Nuevo» durante 14 días) y `visita.js` (reconoce la primera página de la visita) van en todas las páginas; `mapa.js`, `nivel.js` (Cyber Náufrago), `novedades.js`, `prensa.js`, `ficha.js` y `cubierta.js`, cada uno en la suya; `comun.js` tiene `esc`, que escapa el texto que el Mapa y las tapas insertan como HTML.
- `src/pages/*.astro`: cada página, con su texto a la vista. Los textos se corrigen ahí. `src/layouts/Base.astro` es el molde común y `Libro.astro`, el de los cuatro libros. `src/components/OtrosLibros.astro` es el pie de esas cuatro páginas.
- `src/lib/`: `relacionadas.mjs` (obras relacionadas de cada ficha), `color.mjs` (texto claro u oscuro sobre la franja de cada publicación) y `texto.mjs` (espacios que no se cortan).
- `src/layouts/Base.astro`: cabecera, menú, pie y datos para buscadores, comunes a todas las páginas.
- `public/`: estilos (`estilo.css`), fotos, tapas, certificados, contornos del mapa.
- `public/documentos/`: la semblanza en PDF que se descarga desde Prensa. Se rehace con cada versión nueva, sin el Anexo ni las convocatorias periódicas.
- La etiqueta `google-site-verification` de `Base.astro` mantiene el acceso a Google Search Console: no borrarla.
- `tools/tapas/tapas.py`: dibuja las tapas provisorias de los libros en edición (`public/tapas/*-provisoria.jpg`). Cuando salga la tapa definitiva, reemplazar la imagen en `src/lib/sitio.mjs` (Inicio y Publicaciones), Cyber Náufrago y la página del libro.
- `tools/tapas/livianas.py`: hace las versiones livianas (`.webp`) que muestran las páginas: tapas de libros (760 y 520 px), miniaturas de antologías y fotos. Los `.jpg` quedan como originales y para descargar en Prensa. Correrla al sumar una imagen; si cambió una que ya estaba, pasarle parte del nombre.
- `tools/tapas/compartir.py`: hace la imagen de cada libro para compartir en WhatsApp y redes (`public/compartir/`). Correrla al cambiar una tapa.
- `src/lib/librerias.mjs`: las librerías del globo y del mapa plano. Se toman de los paquetes al armar el sitio y se sirven desde `/vendor/`, sin servicios externos. Las licencias están en `public/vendor/LICENCIAS.txt`.
- Tamaños de letra: siete, `--t1` a `--t7`, en `estilo.css` (13, 15, 17, 21, 28, 40 y 72 px; los tres últimos se achican en el celular). Se escriben en `rem` (1 rem = 16 px), para respetar a quien agranda la letra en su navegador. Los anchos de los párrafos van en `em`, no en `ch`. No sumar otros. Fuera de la escala: los fragmentos de las fichas, la primera pantalla del Inicio y el título de Cyber Náufrago.
- Colores de los reconocimientos (`--n1`, `--n2`, `--n3` en `estilo.css`): ámbar, solo para primeros premios; verde agua, premio, mención o final; gris, publicación. Única excepción: en la primera pantalla del Inicio, la barra del fragmento y «Más sobre el autor» van en ámbar.
- Partes comunes en `estilo.css`: `.cab` es la cabecera de Leer en línea, Publicaciones, Novedades, Prensa y Notas; `.franja` (color `--band`), el fondo de «Últimas novedades» y «En revistas». Botón relleno (`.btn`) para leer; en las fichas, los demás van con borde (`.btn ghost`).
- Letras: solo el juego latino, que cubre el español y el italiano. Si una obra trae otra letra (ł, ő, ā…), la revisión avisa cuál falta.
- Mapa: el menú carga antes que el globo (`menuPrimero`, en `Base.astro`). En el mapa plano, un dedo o la rueda bajan la página; con dos dedos, o con Ctrl y la rueda, se acerca. Si el mapa no carga, aparece un aviso (`#falla`) y queda la lista.
- `/mapa?pais=España` abre el Mapa con el país ya elegido; así enlazan los países del Inicio.
- Las animaciones no se sacan ni se reducen: si una da problemas, se arregla conservándola (decisión de Ema, 30/12/2026).
- Movimiento: `public/js/motion.js` y la parte «Micro movimientos» de `estilo.css`. Los bloques que aparecen al bajar arrancan atenuados (55 %), nunca invisibles, y al imprimir van completos. El valor `--prog` se guarda solo en el índice de Novedades: en la raíz traba el desplazamiento.
- «El corte» (la pieza de la E que se corre): en la cabecera, solo en la primera página de cada visita (`public/js/visita.js` pone la clase `.primera`), y en la 404, con la E grande. «El nivel» (regla de agua de Cyber Náufrago): `public/js/nivel.js`.
- El globo se pausa cuando no se ve (`mapa.js`) y, con «reducir movimiento», va directo al lugar elegido.
- `src/lib/sitio.mjs`: los datos fijos, escritos una sola vez: dirección del sitio, correo, Instagram, los libros con su tapa, los manuscritos libres (`DISPONIBLES` y `MANUSCRITOS`) y los géneros, reconocimientos y tipos de enlace. Si cambia el dominio, se cambia `direccion` ahí y las redirecciones de las direcciones viejas en `vercel.json`; si no coinciden, la revisión corta el armado.
- `vercel.json`: direcciones limpias, sin `.html`; redirecciones (las dos direcciones viejas de Vercel, que van a errordelectura.com, y las fichas de los cuatro libros, que van a `/libros/…`); encabezados de seguridad y caché. Si se suma un servicio externo (video, mapa, fuente), hay que habilitarlo en `Content-Security-Policy` o el navegador lo bloquea.
- No se admiten scripts escritos en la página: van en `public/js/`. La única excepción es la línea del comienzo de `src/layouts/Base.astro`, autorizada en `vercel.json` por su huella. Si esa línea cambia, la huella nueva se calcula con `printf '%s' "document.documentElement.classList.add('js')" | openssl dgst -sha256 -binary | base64`.
- Las visitas se cuentan con Vercel Web Analytics (`src/layouts/Base.astro`); se ven en el panel de Vercel.

## Presupuesto de velocidad
Primera visita a 390 px, con mala señal (1,6 Mb/s y procesador 6 veces más lento). Lo mide `tools/pruebas/pruebas.py`:
- Peso: 300 KB por página; Leer en línea y Publicaciones, 550; Mapa, 775. Si se pasa, la prueba falla.
- Lo principal a la vista en 2,5 s y el menú en 1,5 s. Solo avisa, porque depende de la computadora.
- Corrimiento al cargar: 0,10 como máximo, en celular y en computadora. Si se pasa, la prueba falla.

## Revisión automática
- `tools/revisar.mjs` corre en cada armado, también en Vercel. Si encuentra un problema, no se publica nada y el sitio sigue como estaba.
- Datos: ids, campos obligatorios, fechas, tipos de enlace, certificados e imágenes de antologías que falten.
- Sitio: enlaces internos y secciones, imágenes, textos alternativos, títulos, scripts no autorizados, y que no se cuelen teléfonos, códigos postales, correos ajenos ni claves. No prueba si los enlaces a otros sitios siguen abiertos.
- Si aparece un género, un reconocimiento o un tipo de enlace nuevo, hay que sumarlo en `src/lib/sitio.mjs`.
- Node 26, fijado en `package.json` y `.nvmrc`. Vercel toma la versión de `package.json`.
- `.github/dependabot.yml`: una vez por mes GitHub propone las actualizaciones de las librerías. No usar `npm audit fix --force`. En `package.json`, `overrides` obliga a `svgo` a usar versiones corregidas de `css-select`, `css-what` y `domutils`; sacarlo cuando `svgo` ya las traiga.
- Para volver a una versión anterior: `git revert`, o Vercel › Deployments (ver [cargar-una-obra.md](cargar-una-obra.md)).
- Los cambios se suben primero a la rama `muestra`; cuando Vercel la da por buena, el mismo commit pasa a `main`.

## Reglas
- Domicilio, teléfonos y nombres de terceros que salgan de correos no van ni en el sitio ni en el repositorio.
- Seudónimo público: solo Cyber Náufrago.
- Crédito de las fotos: «Fotógrafo: Luis Quiroz».

## Notas
- `tools/preview.py` arma `preview/`, una copia con rutas relativas para ver el sitio como artifact.

## Licencia
Todos los derechos reservados: ver [`LICENSE`](../LICENSE).
