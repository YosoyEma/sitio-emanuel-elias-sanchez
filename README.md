# Error de lectura

Sitio de autor de Emanuel Elías Sánchez, escritor de Merlo, Buenos Aires: **[errordelectura.com](https://errordelectura.com)**

[![Inicio del sitio](docs/imagenes/inicio.webp)](https://errordelectura.com)

## Qué es
El catálogo de su obra. Cada cuento, poema o libro tiene una página con un fragmento, el enlace para leerlo cuando está en línea y el reconocimiento que recibió.

- **Mapa de obra:** un globo con el lugar del mundo de cada publicación o premio.
- **Leer en línea:** los textos completos, con los minutos de lectura.
- **Cyber Náufrago:** el ciclo de relatos de ciencia ficción, en su orden de lectura.
- **Novedades, Publicaciones y Prensa.**

## Cómo está hecho
- **Astro 7**, sin servidor: todas las páginas salen armadas de una sola base de obras (`src/obras.json`), generada con Python.
- **Se lee sin JavaScript.** Los scripts solo suman interacción: el globo, los filtros y el movimiento.
- **Revisión automática en cada armado:** datos, enlaces internos, imágenes, textos alternativos y datos personales. Si algo falla, no se publica.
- **Pruebas en navegador:** compara cada página con la versión publicada, en texto y en imagen, y controla accesibilidad y velocidad.
- **Presupuesto de velocidad:** 300 KB por página, salvo las que muestran tapas (550) y el Mapa (775).
- **Sin servicios externos de fuentes ni mapas**, y con política de seguridad de contenido.

## Quién hizo qué
- **Emanuel Elías Sánchez:** los textos, los datos y las decisiones de contenido, diseño y publicación.
- **Claude** (Anthropic): el código y las pruebas, a partir de esas decisiones.
- **Fotógrafo:** Luis Quiroz.

## Para trabajar en el sitio
Requiere Node 26.

```
npm ci
npm run dev
npm run build
```

- [Manual](docs/manual.md): dónde está cada cosa y cómo se publica.
- [Cargar o corregir una obra](docs/cargar-una-obra.md).

## Licencia
Todos los derechos reservados: ver [`LICENSE`](LICENSE). El repositorio es público para consultarlo; eso no autoriza a copiarlo ni a distribuirlo.
