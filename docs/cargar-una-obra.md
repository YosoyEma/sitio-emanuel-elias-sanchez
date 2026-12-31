# Cómo cargar o corregir una obra

La base se escribe en `tools/datos/` y de ahí salen `src/obras.json` y `public/obras.json`. **Esos dos no se tocan a mano.**

## Antes
- Cada dato necesita una fuente: acta, fallo, publicación, página del certamen o correo del organizador.
- Las cifras de participación que solo figuran en correos no van, ni siquiera en un comentario: el repositorio es público. Tampoco nombres de terceros sacados de correos.

## Obra nueva
El **id** es el título en minúsculas, sin tildes ni signos y con guiones: «En cómodas cuotas» es `en-comodas-cuotas`. Es también su dirección (`/obras/en-comodas-cuotas`): una vez publicada, no conviene cambiar el título.

1. **`tools/datos/datos.py`, lista `O`.** Una línea junto a las de su tipo:
   ```python
   ("Título","Género",FI,"Finalista","Certamen · institución.","Ciudad","Narrativa",0,""),
   ```
   | Lugar | Qué va |
   |---|---|
   | 1 | Título. Si se repite, con aclaración: «Fe de erratas (Trazo Lunar)» |
   | 2 | Género: Libro de relatos, Novela, Poemario, Cuento, Microrrelato, Poesía, Haiku y formas breves, Ensayo, Otras formas |
   | 3 | Nivel: `P1` primer premio, `PR` otro premio, `ME` mención, `FI` finalista, `PU` publicación |
   | 4 | Reconocimiento, como se lee: «2.º premio». En publicaciones: «Antología» o «Revista» |
   | 5 | Descripción completa del certamen |
   | 6 | Ciudad o país, tal como está en `L`. Vacío si no se sabe |
   | 7 | Sección: Libros, Premios, Cyber Náufrago, Narrativa, Poesía o Ensayo |
   | 8 | `CN` si es del ciclo o va firmada como Cyber Náufrago; si no, `0` |
   | 9 | Vacío: el enlace va en `enlaces.tsv` |
2. **Lugar nuevo:** agregarlo en `L`, arriba en el mismo archivo: latitud, longitud, país y `1` si es la ciudad exacta o `0` si solo se conoce el país. Si se dedujo, sumar el id a `DED`.
3. **`tools/datos/picks.py`:** el fragmento, copiado tal cual de la obra. El título tiene que ser idéntico al del paso 1.
   ```python
   add("Título","","""Texto del fragmento.""")
   ```
4. **`tools/datos/certamenes.py`:** obligatorio, aunque falten datos.
   ```python
   "id": ("Certamen", "Institución", "2027-01-15", "aviso", "", None),
   ```
   La fecha es la del resultado, y el tipo dice de dónde sale: `fallo`, `aviso`, `seleccion`, `publicacion` (la revista avisó que el texto ya salió) o `entrega`. Si hace falta aclarar algo en la ficha, va en `notas.tsv`. Si la obra sale en la antología de un certamen, la frase completa va ahí, con el tipo `pub`: «Publicado en la antología «X», del I Concurso…». «Publicado» solo si ya salió; si no, «Seleccionado para…» o «En…». Al salir, cambiarla. Sin fecha, van las dos vacías. El quinto dato es la participación, solo si es pública. El último queda siempre en `None`.
5. **`tools/datos/enlaces.tsv`:** un solo enlace, el mejor que haya: `obra`, `publicacion`, `fallo` u `organizador`, en ese orden. Cuatro columnas separadas por tabulador: id, tipo, dirección y nota (de dónde salió). Si el texto está alojado en el sitio, con permiso de quien lo editó, la dirección es `/lecturas/archivo.pdf`. Si es un visor, enlazar a la página de la obra (`#page/92`, `/29/`) y comprobarlo: a veces el visor cuenta la tapa y el número no coincide con el impreso.
6. **Certificado, si hay:** imagen en `public/certificados/` y una línea en `certificados.tsv`. Tapar antes correos, domicilios y teléfonos.
7. **Tapa o páginas, si salió impresa:** ver abajo.

El año sale de la fecha. Si la obra no tiene fecha y no es de 2026, anotarlo en `ANIO`, en `datos.py`.

La fecha de la última revisión, en Notas, se actualiza sola.

Con la fecha cargada, la obra aparece sola en su ficha, el Mapa, Novedades, las cifras y, si se puede leer, en Leer en línea.

## Qué hay que mirar a mano
- **Novedades:** la salida de un libro o de un número de revista no es un resultado; se carga en `EXTRA`, en `src/lib/plantillas.mjs`. De ahí pasa a Novedades y a «Últimas novedades» del Inicio.
- **Leer en línea:** si la obra se puede leer, mirar en `leer()` (`plantillas.mjs`) que diga bien qué se abre (página web, visor, PDF, descarga); si no, corregirlo en `FORMATO`. Es lo mismo que muestra la ficha al lado de «Leer la obra». En los cuentos, sumar los minutos en `MINUTOS`: palabras del original, a 200 por minuto; sin ese dato, el cuento queda al final de su grupo. La tapa sale sola de `src/impresos.json`.
- **Inicio y fichas:** el fragmento de la primera pantalla, los tres textos de «Empezá por acá» y los «Tres fragmentos» se eligen en `src/pages/index.astro`; los que ofrece cada ficha, en `SALIDA` (`plantillas.mjs`). Si una de esas obras deja de poder leerse, el armado avisa.
- **Manuscritos libres:** los que se ofrecen a editoriales están en `DISPONIBLES` (`src/lib/sitio.mjs`), y su sinopsis y extensión, en `MANUSCRITOS`, en el mismo archivo. Al firmar un contrato, sacar el id de `DISPONIBLES`.
- **Cyber Náufrago:** entra en «También del ciclo». Para sumarla al orden de lectura, va en `ORDER` (`plantillas.mjs`). Si solo lleva la firma, en `FIRMA` (`src/lib/relacionadas.mjs`).
- **Biografías** de Autor y Prensa: si cambia la lista de países o de premios.
- **Género o nivel nuevo:** sumarlo en `src/lib/sitio.mjs`.

## Tapa y páginas de una antología o revista
En `src/impresos.json`, copiar una entrada parecida. Campos: `id`, `color` (el dominante de la tapa, `#RRGGBB`; pinta la franja de la ficha y la revisión avisa si el texto no se lee encima), `tipo` (`antologia` o `revista`; sin él es una antología escaneada, con «Edición impresa»), `t` título, `sub`, `ed` editorial, `extra` edición e ISBN, `tapa`, `mini`, `contra`, `contraMini`, `link` y `obras` (id de cada obra, página e imágenes).
Imágenes en `public/impresos/`: unos 800 px de ancho la tapa y 360 la miniatura (`-mini`). Después, correr `python3 tools/tapas/livianas.py`, que hace la versión `-mini.webp` de cada miniatura: en `src/impresos.json`, `mini` y `contraMini` llevan esa.

## Un libro nuevo
Además de lo anterior:
1. Sumarlo a `LIBROS`, en `src/lib/sitio.mjs`, con su tapa y su línea. Con eso aparece en Inicio y en Publicaciones.
2. Crear su página en `src/pages/libros/`, copiando la de otro libro.
3. Agregar en `vercel.json` la redirección de `/obras/…` a `/libros/…`. Si falta, la revisión avisa.
4. Sumarlo a mano en la lista de Autor (`src/pages/autor.astro`) y, si corresponde, en Prensa.

## Corregir una obra
Se cambia en el archivo que corresponda de `tools/datos/` y se sigue igual. Si se corrige el título, también en `picks.py`, y revisar si cambió el id: aparece además en `certamenes.py`, `enlaces.tsv`, `certificados.tsv` e `impresos.json`, y la dirección vieja necesita una redirección en `vercel.json`.

## Publicar
```
python3 tools/datos/datos.py      # arma la base
npm run build                     # la revisa, arma el sitio y lo revisa
git checkout -B muestra && git add -A && git commit -m "…" && git push -f origin muestra
```
Mirar la muestra en Vercel. Cuando está en verde:
```
git checkout main && git merge --ff-only muestra && git push origin main
```
Si cambió el código o el diseño, y no solo los datos, correr antes `python3 tools/pruebas/pruebas.py --contra main`.

## Volver atrás
Para deshacer un cambio: `git revert <commit>` y publicar como siempre. Si hay apuro, en Vercel › Deployments se puede volver a la publicación anterior con un botón.
