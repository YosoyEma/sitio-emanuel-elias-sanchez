// Datos fijos del sitio. Se escriben una sola vez, acá.
export const SITIO = {
  direccion: 'https://errordelectura.com', // al cambiarla, cambiar también la primera redirección de vercel.json (la revisión lo controla)
  nombre: 'Error de lectura',
  autor: 'Emanuel Elías Sánchez',
  correo: 'emanueldejuncal@gmail.com',
  instagram: 'https://www.instagram.com/yosoyelprincipemestizo/',
};

// Libros con página propia en /libros/. El orden es el de Inicio y Publicaciones.
// Cada uno necesita su página en src/pages/libros/, su redirección en vercel.json y su imagen para compartir
// (public/compartir/<id>.jpg, la hace tools/tapas/compartir.py). «ficha»: datos de la edición para buscadores; en los libros sin publicar no va fecha ni ISBN.
export const LIBROS = [
  { id: 'hijos-de-algo', t: 'Hijos de algo', tapa: '/tapas/hijos-de-algo.webp', alt: 'Tapa de Hijos de algo, edición de la UAEMéx', linea: 'Relatos · Premio Internacional de Narrativa «Ignacio Manuel Altamirano» · Editorial de la UAEMéx, 2026',
    ficha: { genre: 'Libro de relatos', isbn: '978-968-9796-11-4', numberOfPages: 130, datePublished: '2026-10', publisher: 'Editorial de la Universidad Autónoma del Estado de México', license: 'https://creativecommons.org/licenses/by-nc-nd/4.0/', sameAs: 'https://hdl.handle.net/20.500.11799/144659' } },
  { id: 'inventario-de-lo-que-permanece', t: 'Inventario de lo que permanece', tapa: '/tapas/inventario-de-lo-que-permanece.webp', alt: 'Tapa de Inventario de lo que permanece', linea: 'Poesía experimental · Premio «Sporting Club Russafa – Carlos Moreno Mínguez» · 2026',
    ficha: { genre: 'Poemario', isbn: '978-84-09-89142-9', numberOfPages: 90, datePublished: '2026', publisher: 'Sporting Club de les Lletres', sameAs: 'https://www.todostuslibros.com/libros/inventario-de-lo-que-permanece_978-84-09-89142-9' } },
  { id: 'sector-de-solo-lectura', t: 'Sector de sólo lectura', tapa: '/tapas/sector-de-solo-lectura-provisoria.webp', alt: 'Tapa provisoria de Sector de sólo lectura', medidas: [800, 1200], linea: 'Novela del ciclo Cyber Náufrago · Concurso Internacional «Latinoamérica Escribe»\u00a0· En\u00a0edición',
    ficha: { genre: 'Novela', publisher: 'Artes Multicap Editorial' } },
  { id: 'siete-dias-para-no-ser-lobizon', t: 'Siete días para no ser lobizón', tapa: '/tapas/siete-dias-para-no-ser-lobizon-provisoria.webp', alt: 'Tapa provisoria de Siete días para no ser lobizón', medidas: [800, 1200], linea: 'Novela breve infantil · I Premio Lumpi de Literatura Infantil\u00a0· En\u00a0edición',
    ficha: { genre: 'Novela breve infantil', publisher: 'Lumpi Press' } },
];
// Tapa de 520 px de ancho, para donde se ve chica (la hace tools/tapas/livianas.py)
export const chica = (tapa) => tapa.replace(/\.webp$/, '-520.webp');
// Manuscritos que Ema confirmó libres para publicar. Si uno se compromete, sacar el id. La daga de Tugia salió el 1/1/2027 por decisión de Ema.
export const DISPONIBLES = new Set(['errores-de-redondeo']);
// Sinopsis y extensión de los manuscritos, aprobadas por Ema (30/12/2026). La extensión sale de los archivos V7 de Drive.
export const MANUSCRITOS = {
  'la-daga-de-tugia': { extension: 'Unas 99.000 palabras, 30 capítulos', sinopsis: 'En el siglo IV a.\u00a0C., una herrera ibera forja en secreto una daga con el hierro de un meteorito, y el mérito se lo lleva otro. En 1809, durante el sitio de Gerona, el arma llega a manos del capitán Quesada, y un agente de Napoleón la quiere para París. Dos siglos después, sus descendientes todavía la guardan en un arcón.' },
  'errores-de-redondeo': { extension: '66 poemas', sinopsis: 'Sesenta y seis poemas sobre una pareja que se separa y una familia que calla sus deudas. Se reparten los cubiertos, la casa y una botella de aceite que no se puede partir. Al comienzo, la balanza de un aeropuerto le borra cuatrocientos gramos a una valija; cerca del final, los deja.' },
};
export const consulta = (titulo) => `mailto:${SITIO.correo}?subject=${encodeURIComponent(titulo)}`;
const IDS = new Set(LIBROS.map((l) => l.id));
export const esLibro = (id) => IDS.has(id);
export const ruta = (id) => (esLibro(id) ? '/libros/' : '/obras/') + id; // dirección de la página de una obra

// Valores posibles de la base, en el orden en que se muestran
export const NIVELES = ['Primer premio', 'Premio', 'Mención', 'Finalista', 'Publicación'];
export const GENEROS = ['Libro de relatos', 'Novela', 'Poemario', 'Cuento', 'Microrrelato', 'Poesía', 'Haiku y formas breves', 'Ensayo', 'Otras formas'];
export const ENLACES = { obra: 'Leer la obra', publicacion: 'Ver la publicación', fallo: 'Ver el fallo', organizador: 'Sitio del organizador' };
export const FECHAS = { fallo: 'Fallo', aviso: 'Resultado', seleccion: 'Selección', publicacion: 'Publicación', entrega: 'Entrega de premios' };
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

// Color de cada nivel: n1 ámbar, n2 verde agua, n3 gris
export const color = (nivel) => (nivel === 'Primer premio' ? 'n1' : nivel === 'Publicación' ? 'n3' : 'n2');
export const donde = (o) => (o.lugar ? o.lugar + (o.lugar.includes(o.pais) ? '' : ', ' + o.pais) : o.pais === 'Sin dato' ? 'Lugar sin dato' : o.pais + ' (sin ciudad declarada)');
// Entradas que reúnen varios poemas: la ficha y Novedades hablan en plural («Publicados en…»)
export const VARIOS = new Set(['para-toda-ocasion-y-mejoria', 'telegrama-de-renuncia-y-las-paralelas', 'tres-haikus-en-poemas-en-espera', 'tres-poemas-en-gritos-en-susurros', 'diez-poemas']);
export const enPlural = (id, s) => (VARIOS.has(id) ? s.replace(/^(Publicado|Seleccionado)(?= )/, '$1s') : s);
export const sinLugar = (o) => !o.lugar && o.pais === 'Sin dato'; // no se sabe la sede: fuera del Mapa no se muestra la línea del lugar
export const fecha = (f) => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
