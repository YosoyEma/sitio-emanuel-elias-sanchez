// Plantillas del contenido que sale de la base (src/obras.json) y se escribe al armar el sitio.
// Las páginas se leen enteras sin JavaScript; los scripts de public/js/ solo filtran, despliegan y mueven.
import O from '../obras.json';
import IMP from '../impresos.json';
import REVISION from '../revision.json';
import { fino } from './texto.mjs';
import { FIRMA, ciclo, relacionadas } from './relacionadas.mjs';
import { LIBROS, chica, NIVELES, GENEROS, ENLACES, MESES, color, donde, enPlural, esLibro, fecha, ruta, sinLugar } from './sitio.mjs';

export const esc = (s) => fino(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Fragmento: la raya de diálogo no se separa de su palabra al cambiar de renglón
export const cita = (s) => esc(s).replace(/\S*—\S*/g, '<span class="raya">$&</span>');
// Título de la obra, solo para el lector de pantalla: distingue los enlaces que se llaman igual («Ver el fallo, Talle único»)
const oculto = (o) => `<span class="sr">, <span${LANG(o)}>${esc(o.t)}</span></span>`;
const LANG = (o) => (o.lang ? ` lang="${o.lang}"` : '');
const mes = (f) => MESES[+f.slice(5, 7) - 1];
const mes3 = (f) => mes(f).slice(0, 3);
const cuenta = (f) => O.filter(f).length;
const paisesDe = (xs) => new Set(xs.map((o) => o.pais).filter((p) => p && p !== 'Sin dato'));
const pl = (n, s, p) => n + '\u00a0' + (n === 1 ? s : p);
// La etiqueta «Nuevo» depende del día de la visita: la muestra motion.js si pasaron 14 días o menos
const nuevo = (f) => `<span class="new" data-f="${f}" hidden>Nuevo</span>`;

// Cada función devuelve el HTML de las partes de una página que salen de la base.
export const fragmento = (id) => {
  const o = O.find((x) => x.id === id);
  if (!o?.frag) throw new Error(`Falta el fragmento de ${id}`);
  return cita(o.frag);
};

/* ---------- Inicio ---------- */
export function inicio(picks) {
  const pais = new Map();
  for (const o of O) if (o.pais !== 'Sin dato') pais.set(o.pais, (pais.get(o.pais) || 0) + 1);
  return {
    cifras: [[O.length, 'obras'], [paisesDe(O).size, 'países'], [cuenta((o) => o.n !== 'Publicación'), 'premios, menciones y finales'], [cuenta((o) => o.n === 'Primer premio'), 'de ellos, primeros premios']]
      .map(([b, s]) => `<li${s === 'de ellos, primeros premios' ? ' class="n1"' : ''}><b>${b}</b><span>${s}</span></li>`).join(''),
    paises: [...pais].sort((a, b) => b[1] - a[1]).map(([p, n]) => `<li><a href="/mapa?pais=${encodeURIComponent(p)}">${esc(p)} <b>${n}</b></a></li>`).join(''),
    fragmentos: picks.map((id) => O.find((o) => o.id === id)).map((o) => `<article class="pick"><a href="/obras/${o.id}"><blockquote class="frag">${cita(o.frag).replace(/\n\n/g, '<span class="aire"></span>')}</blockquote><h3>${esc(o.t)}</h3></a><p>${esc(o.r)} · ${esc(o.lugar || o.pais)}${o.ut === 'obra' ? ' · se\u00a0lee en\u00a0línea' : ''}</p></article>`).join(''),
    // Las cuatro últimas de la página Novedades; si una obra salió dos veces, va lo más nuevo
    novedades: eventos().filter((e, i, E) => !e.mes && E.findIndex((x) => x.href === e.href) === i).slice(0, 4).map((e) => `<li class="${color(e.n)}"><time datetime="${e.f}">${+e.f.slice(8)} ${mes3(e.f)} ${e.f.slice(0, 4)}</time> ${nuevo(e.f)} <a href="${e.href}"${LANG(e)}>${esc(e.t)}</a><p><span class="${color(e.n)}">${esc(e.corto || e.what)}</span> · ${esc((e.donde || e.p).replace(/\.$/, ''))}</p></li>`).join(''),
  };
}

/* ---------- Autor ---------- */
export const autor = () => ({
  cifras: [[O.length, 'obras'], [paisesDe(O).size, 'países'], [cuenta((o) => o.n === 'Primer premio'), 'primeros premios'], [cuenta((o) => o.url && o.ut === 'obra'), 'para leer en línea']]
    .map(([b, s]) => `<li${s === 'primeros premios' ? ' class="n1"' : ''}><b>${b}</b><span>${s}</span></li>`).join(''),
});

/* ---------- Notas ---------- */
export function notas() {
  const ob = (k) => `${k} ${k === 1 ? 'obra' : 'obras'}`;
  const L = [['obra', 'La obra', 'el texto publicado, para leerlo'], ['publicacion', 'La publicación', 'la revista o el libro, cuando el texto no está abierto'], ['fallo', 'El fallo', 'el acta o el anuncio de resultados del certamen'], ['organizador', 'El organizador', 'el sitio o la red de quien convocó, cuando el resultado se comunicó en privado']];
  const F = [['fallo', 'Fallo', 'la fecha del acta o del fallo publicado por el certamen'], ['aviso', 'Resultado', 'el día en que el organizador comunicó el resultado'], ['seleccion', 'Selección', 'el aviso de que la obra fue seleccionada para una antología, una revista o un certamen'], ['publicacion', 'Publicación', 'el día en que la revista comunicó que el texto ya se podía leer'], ['entrega', 'Entrega de premios', 'el acto público de premiación, cuando el puesto se conoció ahí']];
  const def = (xs, campo) => xs.map(([k, t, d]) => `<dt>${t}</dt><dd>${d} <span>· ${ob(cuenta((o) => o[campo] === k))}</span></dd>`).join('');
  const sin = O.filter((o) => !o.url && !o.cert), ded = cuenta((o) => o.ded), prov = cuenta((o) => !o.preciso && o.lat != null && o.lugar), nada = cuenta((o) => o.lat == null);
  return {
    cifras: [[O.length, 'obras en la base'], [paisesDe(O).size, 'países'], [cuenta((o) => o.url), 'con enlace público'], [cuenta((o) => o.ff), 'con fecha del resultado']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join(''),
    enlaces: def(L, 'ut'),
    fechas: def(F, 'ft'),
    sinRespaldo: `${cuenta((o) => o.cert)} fichas muestran certificado. ${sin.length === 0 ? 'Todas las obras tienen algún respaldo.' : `${sin.length} obras todavía no tienen enlace ni certificado: ${sin.map((o) => esc(o.t)).join(', ')}.`}`,
    lugares: `<li>${cuenta((o) => o.preciso)} obras tienen la localidad exacta de la sede.</li><li>${cuenta((o) => !o.preciso && o.lat != null && !o.lugar)} tienen solo el país, porque la institución no declara ciudad: el punto va al centro aproximado del país y la ficha no nombra una ciudad.</li>${prov ? `<li>${prov} ${prov === 1 ? 'tiene' : 'tienen'} solo la provincia: el punto va a la capital.</li>` : ''}${nada ? `<li>${nada} no ${nada === 1 ? 'tiene' : 'tienen'} lugar conocido y no ${nada === 1 ? 'lleva' : 'llevan'} punto.</li>` : ''}${ded ? `<li>En ${ded} ${ded === 1 ? 'obra' : 'obras'}, la ubicación se dedujo de la institución organizadora, y la ficha lo indica.</li>` : ''}`,
    sinFecha: `Esas obras no aparecen en Novedades, pero sí en el mapa. Hoy son ${cuenta((o) => !o.ff)}.`,
    participacion: `Hoy ${cuenta((o) => o.part)} fichas muestran esa cifra.`,
    revision: `Última revisión de la base: ${fecha(REVISION.fecha)}.`,
  };
}

/* ---------- Cyber Náufrago ---------- */
export function cyber() {
  const ORDER = ['despertar', 'nueva-venecia', 'actualizacion-4-7', 'lo-que-no-puedo-borrar', 'ciclo-de-lavado', 'republica-olvidada', 'el-ojo-que-parpadea', 'arqueologia-recursiva', 'agua-a-la-cabeza', 'el-peso-de-la-galena'];
  const NOVELA = new Set(['despertar', 'nueva-venecia', 'arqueologia-recursiva', 'lo-que-no-puedo-borrar']);
  const PARALELO = new Set(['el-peso-de-la-galena']);
  const REC = { 'Antología': 'Publicado en antología', Revista: 'Publicado en revista' };
  const by = Object.fromEntries(O.map((o) => [o.id, o]));
  const where = (o) => (o.lugar ? `${o.lugar}, ${o.pais}` : o.pais);
  const item = (o, n) => `<li><span class="n" aria-hidden="true">${n ? String(n).padStart(2, '0') : '··'}</span><div>
    <p class="log">${n ? `Registro ${String(n).padStart(2, '0')}` : 'Registro suelto'} · archivado <b>${o.ff ? `${mes3(o.ff)} ${o.ff.slice(0, 4)}` : o.anio}</b></p>
    <h3><a href="/obras/${o.id}">${esc(o.t)}</a></h3>
    <p class="meta"><span class="k ${color(o.n)}">${esc(o.prev && o.r === 'Antología' ? 'Seleccionado para antología' : REC[o.r] || o.r)}</span> · ${esc(o.cer)}${o.inst ? `, ${esc(o.inst)}` : ''}${sinLugar(o) ? '' : ` · ${esc(where(o))}`}</p>
    ${o.frag ? `<blockquote class="frag">${cita(o.frag)}</blockquote>` : ''}
    <div class="row">
      ${NOVELA.has(o.id) ? '<a class="tag" href="/libros/sector-de-solo-lectura">Reelaborado en la novela</a>' : ''}
      ${PARALELO.has(o.id) ? '<span class="tag">En un universo paralelo</span>' : ''}
      <a href="/obras/${o.id}">Página de la obra${oculto(o)} →</a>
      ${o.url ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">${ENLACES[o.ut] || 'Ver enlace'}${oculto(o)} ↗</a>` : ''}
    </div></div></li>`;
  const arc = ORDER.map((id) => by[id]), nov = by['sector-de-solo-lectura'];
  const extra = O.filter((o) => o.cn && !ORDER.includes(o.id) && o.id !== nov.id);
  const rest = extra.filter((o) => !FIRMA.has(o.id)), firma = extra.filter((o) => FIRMA.has(o.id));
  const all = [...arc, ...rest];
  return {
    orden: arc.map((o, i) => item(o, i + 1)).join(''),
    novela: `${esc(nov.r)} · ${esc(nov.cer)}`,
    ciclo: rest.map((o) => item(o)).join(''),
    firma: firma.map((o) => item(o)).join(''),
    // Relato del ciclo que se abre en su página del visor
    ahora: ((l) => `<span><b>Para empezar ahora:</b> <a href="${ruta(l.o.id)}">${esc(l.o.t)}</a></span> <a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="Leer ${esc(l.o.t)} (se abre en otra pestaña)">Leer ↗</a> <small>${dura(l)} · ${esc(l.fmt)}</small>`)(una('ciclo-de-lavado')),
    datos: `<dt>Relatos</dt><dd>${arc.length} en orden de lectura${rest.length ? ` y ${rest.length} más` : ''}</dd><dt>Novela</dt><dd>Sector de sólo lectura (en edición)</dd><dt>Premios</dt><dd>${all.filter((o) => /premio|puesto/i.test(o.r)).length} relatos premiados; el resto, finalistas, seleccionados o publicados</dd><dt>Países</dt><dd>${[...paisesDe(all)].join(', ')}</dd>`,
  };
}

/* ---------- Lecturas: qué se abre y cuánto dura ---------- */
const GRUPO = (g) => (/libro|poemario|novela/i.test(g) ? 'Libro' : /cuento/i.test(g) ? 'Cuento' : /poes/i.test(g) ? 'Poesía' : /ensayo/i.test(g) ? 'Ensayo' : 'Formas breves');
const LEER = { 'hijos-de-algo': 'https://ri.uaemex.mx/bitstream/handle/20.500.11799/144659/Hijos%20de%20algo.pdf?sequence=1&isAllowed=y' };
// Qué se abre al tocar «Leer». Lo que no se deduce de la dirección va en FORMATO (página: src/impresos.json o la nota de enlaces.tsv).
const FORMATO = { 'el-que-volvio-del-continente': 'descarga gratuita', 'el-ojo-que-parpadea': 'descarga en PDF, 67 MB', antoce: 'PDF, p. 115', 'ruidos-molestos': 'PDF, p. 43', bye: 'PDF, desde la página del concurso', 'es-marzo': 'tercer poema de la página', apagon: 'visor digital, p. 28', 'para-toda-ocasion-y-mejoria': 'visor digital, pp. 5 y 6', 'el-primer-borrador': 'visor digital, p. 5', endoparasito: 'visor digital, p. 16' };
const fmt = (o, u) => FORMATO[o.id] || (/calameo|heyzine|cochayuyo/.test(u) ? 'visor digital' : /\.pdf|dropbox|bitstream/.test(u) ? 'PDF' : /instagram/.test(u) ? 'Instagram' : 'página web');
// Primero lo que se lee sin pasos intermedios; después visores y redes; al final, lo que hay que bajar.
const PASO = (f) => (/PDF|descarga/.test(f) ? 2 : /visor|Instagram/.test(f) ? 1 : 0);
// Minutos de lectura de los cuentos: palabras del original de Ema, a 200 por minuto, redondeado. Si falta, no se muestra nada.
const MINUTOS = { 'el-verde-que-quedo-ciego': 5, 'ciclo-de-lavado': 5, 'latencia': 6, 'memoria-muscular': 6, 'el-jardin-de-las-plantas-sin-nombre': 6, 'ruidos-molestos': 7, 'el-idioma-de-los-perros': 7, 'el-ojo-que-parpadea': 9, antoce: 12, apagon: 13, 'el-que-volvio-del-continente': 13 };
// Dirección, formato y duración de una obra que se puede leer en línea
const lectura = (o) => { const url = LEER[o.id] || o.url; return { url, fmt: fmt(o, url), min: MINUTOS[o.id] }; };
const una = (id) => {
  const o = O.find((x) => x.id === id);
  if (o?.ut !== 'obra' || !o.url) throw new Error(`${id} no se puede leer en línea: elegir otra obra`);
  return { o, ...lectura(o) };
};
const QUE = { Cuento: 'Un cuento', 'Poesía': 'Un poema', Microrrelato: 'Un microrrelato', 'Libro de relatos': 'Un libro de relatos' };
const dura = (l) => (l.min ? `${l.min}\u00a0min` : LIBROS.find((b) => b.id === l.o.id)?.ficha.numberOfPages ? `${LIBROS.find((b) => b.id === l.o.id).ficha.numberOfPages}\u00a0páginas` : '');

/* ---------- Inicio: «Empezá por acá» ---------- */
export const empeza = (ids) => ids.map(una).map((l) => `<li><p class="q">${[QUE[l.o.g] || l.o.g, dura(l), l.fmt === 'página web' ? '' : esc(l.fmt.replace(/^tercer poema/, 'el tercero'))].filter(Boolean).join(' · ')}</p>
  <h3><a href="${ruta(l.o.id)}">${esc(l.o.t)}</a></h3>
  <p class="r"><span class="${color(l.o.n)}">${esc(l.o.r)}</span> · ${esc(l.o.lugar || l.o.pais)}</p>
  <a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="Leer ${esc(l.o.t)} (se abre en otra pestaña)">Leer ↗</a></li>`).join('');

/* ---------- Fichas: qué leer completo ---------- */
// Textos que se abren directo, en una página web. En las fichas del ciclo, un relato del ciclo. Se reparten entre las fichas en el orden de la base.
const SALIDA = {
  cuento: ['el-verde-que-quedo-ciego', 'el-idioma-de-los-perros', 'el-jardin-de-las-plantas-sin-nombre'],
  poema: ['es-marzo', 'a-contraluz'],
  ciclo: ['ciclo-de-lavado', 'el-ojo-que-parpadea'],
};
const turno = { cuento: 0, poema: 0 };
const SALE = new Map(O.map((o) => {
  if (ciclo(o)) return [o.id, SALIDA.ciclo.find((id) => id !== o.id)];
  const k = /poes|haiku|poemario/i.test(o.g) ? 'poema' : 'cuento', rel = new Set(relacionadas(o.id).map((x) => x.id));
  const otras = SALIDA[k].filter((id) => id !== o.id), nuevas = otras.filter((id) => !rel.has(id)), xs = nuevas.length ? nuevas : otras; // mejor una que no esté ya entre las relacionadas
  return [o.id, xs[turno[k]++ % xs.length]];
}));
export function salida(o) {
  const l = una(SALE.get(o.id));
  return { id: l.o.id, t: l.o.t, url: l.url, dato: [l.o.r, dura(l), l.fmt === 'página web' ? '' : l.fmt].filter(Boolean), que: ((q) => (o.ut === 'obra' && o.g === l.o.g ? q.replace(/^Un /, 'Otro ') : q))(ciclo(o) ? 'Un relato del ciclo' : QUE[l.o.g]) };
}

// Lo que se abre con «Leer la obra» en la ficha de una obra que está en línea
export const comoSeLee = (o) => (o.ut === 'obra' && o.url ? ((l) => [dura(l), l.fmt === 'página web' ? '' : l.fmt].filter(Boolean))({ o, ...lectura(o) }) : []);

/* ---------- Leer en línea ---------- */
// Una fila por obra: tapa, dónde salió, fragmento y botón. Los cuentos, del más corto al más largo; el resto, primero lo que se abre directo
const TAPA = (o) => {
  const libro = LIBROS.find((l) => l.id === o.id), bs = IMP.filter((b) => b.obras.some((x) => x.id === o.id));
  return libro ? chica(libro.tapa) : (bs.find((b) => b.link?.href === o.url) || bs[0])?.mini; // si salió en dos números, la tapa del que se abre
};
export function leer() {
  const PUB = { 'hijos-de-algo': 'Editorial de la UAEMéx · repositorio institucional', 'inventario-de-lo-que-permanece': 'Sporting Club de les Lletres · edición completa', 'ciclo-de-lavado': '«Mundos de aquí y de allá» · Ghazal Editorial' };
  const rows = O.filter((o) => o.ut === 'obra' && o.url).map((o) => ({ o, ...lectura(o), g: GRUPO(o.g) }));
  // Dos obras del mismo número de una revista cuentan como una publicación
  const salidas = new Set(rows.map(({ o }) => o.url.replace(/(#flipbook-[^/]+)\/\d+\/$/, '$1'))).size;
  const verso = (f) => /\n/.test(f) && !/\n\n/.test(f);
  const item = (l) => {
    const { o } = l, tapa = TAPA(o), d = dura(l);
    return `<li${tapa ? '' : ' class="sin"'}>${tapa ? `<a class="ta" href="${ruta(o.id)}" tabindex="-1" aria-hidden="true"><img src="${tapa}" alt="" width="76" height="108" loading="lazy"></a>` : ''}
      <div class="q"><h3><a href="${ruta(o.id)}">${esc(o.t)}</a></h3><p>${esc(PUB[o.id] || o.cer)} · ${esc(o.pais)}<br>${esc(l.fmt)}</p></div>
      <blockquote${verso(o.frag) ? ' class="v"' : ''}>${o.frag.split(/\n+/).map((x) => `<span>${cita(x)}</span>`).join('')}</blockquote>
      <div class="d">${d ? `<b>${d}</b>` : ''}<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener" aria-label="Leer ${esc(o.t)} (se abre en otra pestaña)">Leer ↗</a></div></li>`;
  };
  const GRUPOS = [['Cuento', 'Cuentos', 'del más corto al más largo'], ['Poesía', 'Poemas', ''], ['Formas breves', 'Formas breves', 'microrrelatos y haikus'], ['Ensayo', 'Ensayo', ''], ['Libro', 'Libros completos', '']];
  return {
    bajada: `${rows.length} obras completas, en ${salidas} publicaciones de ${new Set(rows.map(({ o }) => o.pais)).size} países. Primero los cuentos; al final, los libros.`,
    total: rows.length,
    grupos: GRUPOS.map(([g, t, nota], i) => {
      const xs = rows.filter((l) => l.g === g).sort((a, b) => (a.min || 999) - (b.min || 999) || PASO(a.fmt) - PASO(b.fmt) || (b.o.ff || '').localeCompare(a.o.ff || ''));
      return xs.length ? `<section class="ix" aria-labelledby="h-g${i}"><h2 id="h-g${i}">${t}</h2>${nota ? `<p class="nota">${nota}</p>` : ''}<ul class="list">${xs.map(item).join('')}</ul></section>` : '';
    }).join(''),
  };
}

/* ---------- Novedades ---------- */
// Salidas de libros y revistas (carga manual). mes: true = solo se conoce el mes.
const EXTRA = [
  { f: '2026-12-27', tipo: 'pub', n: 'Publicación', t: 'Ciclo de lavado', what: 'Publicado en antología', p: '«Mundos de aquí y de allá», Ghazal Editorial (Colombia). Edición digital e impresa.', href: '/obras/ciclo-de-lavado', out: 'https://heyzine.com/flip-book/08ea3bc223.html#page/129', outl: 'Leer la obra' },
  { f: '2026-12-17', tipo: 'pub', n: 'Publicación', t: 'Talle único', what: 'Publicado en revista', p: 'Revista Explorando Arte y Cultura de Latinoamérica n.º 3, «Horizontes que nos unen» (Cali, Colombia).', href: '/obras/talle-unico', out: 'https://heyzine.com/flip-book/0bf09ecd19.html#page/92', outl: 'Leer la obra' },
  { f: '2026-10-12', tipo: 'pub', n: 'Publicación', big: true, t: 'Hijos de algo', what: 'Sale el libro', p: 'Editorial de la UAEMéx, primera edición. Se puede descargar gratis desde el repositorio institucional.', href: ruta('hijos-de-algo'), out: 'https://ri.uaemex.mx/bitstream/handle/20.500.11799/144659/Hijos%20de%20algo.pdf?sequence=1&isAllowed=y', outl: 'Descargar el PDF' },
  { f: '2026-09-01', mes: true, tipo: 'pub', n: 'Publicación', big: true, t: 'Inventario de lo que permanece', what: 'Sale el libro', p: 'Edición impresa de Sporting Club de les Lletres (Valencia).', href: ruta('inventario-de-lo-que-permanece'), out: '/lecturas/inventario-de-lo-que-permanece.pdf', outl: 'Leer el libro' },
];
const ABIERTOS = 3; // meses que van desplegados; el mismo número está en public/js/novedades.js
// Resultados con fecha de la base y salidas de EXTRA, de lo más nuevo a lo más viejo
function eventos() {
  const verbo = (o) => (o.ft === 'publicacion' ? 'Publicado en revista' : o.ft === 'seleccion' && o.r !== 'Seleccionado' ? (o.r === 'Revista' ? 'Seleccionado para la revista' : 'Seleccionado para la antología') : o.n === 'Finalista' ? 'Finalista' : o.r);
  return O.filter((o) => o.ff).map((o) => ({
    f: o.ff, tipo: o.ft === 'seleccion' || o.ft === 'publicacion' ? 'pub' : 'premio', big: esLibro(o.id) && o.n === 'Primer premio', t: o.t, n: o.n, lang: o.lang, what: enPlural(o.id, verbo(o)), corto: o.ft === 'seleccion' ? enPlural(o.id, 'Seleccionado ').trim() : o.ft === 'publicacion' ? 'Publicado' : o.r, donde: o.cer,
    p: `${o.cer}${o.inst && o.n !== 'Publicación' ? `, ${o.inst}` : ''}${sinLugar(o) ? '' : ` · ${o.lugar ? o.lugar + ', ' : ''}${o.pais}`}`, href: ruta(o.id), out: o.url, outl: ENLACES[o.ut] || 'Ver enlace',
  })).concat(EXTRA).sort((a, b) => b.f.localeCompare(a.f) || (!!b.big - !!a.big));
}
export function novedades() {
  const E = eventos();
  const fila = (e) => `<li class="ev ${color(e.n)}${e.big ? ' big' : ''}" data-tipo="${e.tipo}">
    <span class="d"><span class="sr">${e.mes ? 'En el mes' : 'Día ' + +e.f.slice(8)}: </span><span aria-hidden="true">${e.mes ? '·' : +e.f.slice(8)}</span></span>
    <p class="t"><a href="${e.href}"${LANG(e)}>${esc(e.t)}</a>${e.mes ? '' : ' ' + nuevo(e.f)}</p>
    <p class="m"><span class="${color(e.n)}">${esc(e.what)}</span>${e.p ? ` · ${esc(e.p)}` : ''}${e.out ? ` <a class="x" href="${esc(e.out)}" target="_blank" rel="noopener">${esc(e.outl)}${oculto(e)} ↗</a>` : ''}</p></li>`;
  const resumen = (evs) => { const pr = evs.filter((e) => e.tipo === 'premio').length, pu = evs.length - pr; return [pr && pl(pr, 'premio o final', 'premios y finales'), pu && pl(pu, 'publicación', 'publicaciones')].filter(Boolean).join(' · '); };
  const groups = new Map();
  for (const e of E) { const k = e.f.slice(0, 7); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
  const ult = E[E.length - 1].f;
  return {
    bajada: `De lo más reciente a lo más antiguo. ${E.length} novedades desde ${mes(ult)} de ${ult.slice(0, 4)}.`,
    filtros: [['', 'Todo'], ['premio', 'Premios y finales'], ['pub', 'Publicaciones']].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === ''}">${t}</button>`).join(''),
    meses: [...groups].map(([k, evs], i) => {
      const m = mes(k), an = k.slice(0, 4), pleg = i >= ABIERTOS;
      return `<section class="month${pleg ? ' cerrado' : ''}" data-k="${k}" data-label="${m} de ${an}"><h2>${m} ${an}</h2><div><button class="desp" type="button" aria-expanded="${!pleg}" aria-controls="ev-${k}"${pleg ? '' : ' hidden'}><span class="sr">${m} de ${an}: </span><span class="res">${resumen(evs)}</span></button><ol id="ev-${k}"${pleg ? ' hidden' : ''}>${evs.map(fila).join('')}</ol></div></section>`;
    }).join(''),
  };
}

/* ---------- Mapa ---------- */
// La lista sale escrita con enlaces a cada ficha; public/js/mapa.js la reemplaza por la versión con filtros.
export function mapa() {
  const chips = (vs) => vs.map((v) => `<button class="chip" type="button" aria-pressed="false" data-v="${esc(v)}">${esc(v)}</button>`).join('');
  const faltan = O.filter((o) => !GENEROS.includes(o.g) || !NIVELES.includes(o.n));
  if (faltan.length) throw new Error(`Mapa: género o reconocimiento sin filtro en ${faltan.map((o) => o.id).join(', ')}`);
  const COL = { n1: '--n1', n2: '--n2', n3: '--soft' };
  const lugares = new Set(O.filter((o) => o.lat != null).map((o) => o.lat + ',' + o.lon));
  return {
    cuenta: `<b>${O.length}</b> de ${O.length} obras · ${pl(lugares.size, 'lugar', 'lugares')} · ${pl(paisesDe(O).size, 'país', 'países')}`,
    niveles: chips(NIVELES),
    generos: chips(GENEROS),
    paises: [...paisesDe(O)].sort((a, b) => a.localeCompare(b, 'es')).map((p) => `<option>${esc(p)}</option>`).join('') + '<option value="Sin dato">Sin lugar declarado</option>',
    anios: [...new Set(O.map((o) => o.anio))].sort((a, b) => b - a).map((y) => `<option>${y}</option>`).join(''),
    lista: [...O].sort((a, b) => NIVELES.indexOf(a.n) - NIVELES.indexOf(b.n)).map((o) => `<li id="o-${o.id}">
    <a class="f" href="${ruta(o.id)}">
      <span class="dot" style="background:var(${COL[color(o.n)]})"></span>
      <span class="t"${LANG(o)}>${esc(o.t)}</span><span class="w${o.r.length > 16 ? ' largo' : ''}">${esc(o.r)}</span>
      <span class="m">${esc(o.g)} · ${esc(donde(o))}</span>
    </a></li>`).join(''),
  };
}
