// Plantillas del contenido que sale de la base (src/obras.json) y se escribe al armar el sitio.
// Las páginas se leen enteras sin JavaScript; los scripts de public/js/ solo filtran, despliegan y mueven.
import O from '../obras.json';
import { fino } from './texto.mjs';
import { FIRMA } from './relacionadas.mjs';

export const esc = (s) => fino(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NV = (n) => (n === 'Primer premio' ? 'n1' : n === 'Publicación' ? 'n3' : 'n2');
const LANG = (o) => (o.lang ? ` lang="${o.lang}"` : '');
const LIBROS = new Set(['hijos-de-algo', 'inventario-de-lo-que-permanece', 'sector-de-solo-lectura', 'siete-dias-para-no-ser-lobizon']);
const href = (id) => (LIBROS.has(id) ? '/libros/' : '/obras/') + id;
const LBL = { obra: 'Leer la obra', publicacion: 'Ver la publicación', fallo: 'Ver el fallo', organizador: 'Sitio del organizador' };
const MES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const mes = (f) => MES[+f.slice(5, 7) - 1];
const mes3 = (f) => mes(f).slice(0, 3);
const cuenta = (f) => O.filter(f).length;
const paisesDe = (xs) => new Set(xs.map((o) => o.pais).filter((p) => p && p !== 'Sin dato'));
const pl = (n, s, p) => n + '\u00a0' + (n === 1 ? s : p);
// La etiqueta «Nuevo» depende del día de la visita: la muestra motion.js si pasaron 14 días o menos
const nuevo = (f) => `<span class="new" data-f="${f}" hidden>Nuevo</span>`;

// Pone contenido en los elementos de una página, por id: reemplaza el texto, o lo suma al final si la clave empieza con «+».
// Si falta un elemento, el armado se detiene.
export function rellena(html, piezas) {
  for (const [clave, contenido] of Object.entries(piezas)) {
    const suma = clave[0] === '+', id = clave.replace('+', '');
    const re = new RegExp(`(<(\\w+)\\b[^>]*\\bid="${id}"[^>]*>)([^<]*(?:<(?:span|option)\\b[^>]*>[^<]*</(?:span|option)>)?)(</\\2>)`, 'g');
    const n = [...html.matchAll(re)].length;
    if (n !== 1) throw new Error(`rellena: #${id} aparece ${n} veces`);
    html = html.replace(re, (_, a, _t, v, b) => a + (suma ? v : '') + contenido + b);
  }
  return html;
}
export const fragmento = (id) => {
  const o = O.find((x) => x.id === id);
  if (!o?.frag) throw new Error(`Falta el fragmento de ${id}`);
  return esc(o.frag);
};

/* ---------- Inicio ---------- */
export function inicio(picks) {
  const pais = new Map();
  for (const o of O) if (o.pais !== 'Sin dato') pais.set(o.pais, (pais.get(o.pais) || 0) + 1);
  return {
    countries: [...pais].sort((a, b) => b[1] - a[1]).map(([p, n]) => `<li>${esc(p)}<b>${n}</b></li>`).join(''),
    picks: picks.map((id) => O.find((o) => o.id === id)).map((o) => `<article class="pick"><a href="/obras/${o.id}"><blockquote class="frag">${esc(o.frag)}</blockquote><h3>${esc(o.t)}</h3></a><p>${esc(o.r)} · ${esc(o.lugar || o.pais)}</p></article>`).join(''),
    news: O.filter((o) => o.ff).sort((a, b) => b.ff.localeCompare(a.ff)).slice(0, 4).map((o) => `<li class="${NV(o.n)}"><time datetime="${o.ff}">${+o.ff.slice(8)} ${mes3(o.ff)} ${o.ff.slice(0, 4)}</time> ${nuevo(o.ff)} <a href="${href(o.id)}"${LANG(o)}>${esc(o.t)}</a><p><span class="${NV(o.n)}">${esc(o.ft === 'seleccion' ? 'Seleccionado' : o.r)}</span> · ${esc(o.cer)}</p></li>`).join(''),
  };
}

/* ---------- Autor ---------- */
export const autor = () => ({
  nums: [[O.length, 'obras'], [paisesDe(O).size, 'países'], [cuenta((o) => o.n === 'Primer premio'), 'primeros premios'], [cuenta((o) => o.url && o.ut === 'obra'), 'para leer en línea']]
    .map(([b, s]) => `<li${s === 'primeros premios' ? ' class="n1"' : ''}><b>${b}</b><span>${s}</span></li>`).join(''),
});

/* ---------- Notas ---------- */
export function notas() {
  const ob = (k) => `${k} ${k === 1 ? 'obra' : 'obras'}`;
  const L = [['obra', 'La obra', 'el texto publicado, para leerlo'], ['publicacion', 'La publicación', 'la revista o el libro, cuando el texto no está abierto'], ['fallo', 'El fallo', 'el acta o el anuncio de resultados del certamen'], ['organizador', 'El organizador', 'el sitio o la red de quien convocó, cuando el resultado se comunicó en privado']];
  const F = [['fallo', 'Fallo', 'la fecha del acta o del fallo publicado por el certamen'], ['aviso', 'Resultado', 'el día en que el organizador comunicó el resultado'], ['seleccion', 'Selección', 'el aviso de selección para una antología o revista'], ['entrega', 'Entrega de premios', 'el acto público, cuando no hay otra fecha']];
  const def = (xs, campo) => xs.map(([k, t, d]) => `<dt>${t}</dt><dd>${d} <span>· ${ob(cuenta((o) => o[campo] === k))}</span></dd>`).join('');
  const sin = O.filter((o) => !o.url && !o.cert), ded = cuenta((o) => o.ded);
  return {
    nums: [[O.length, 'obras en la base'], [paisesDe(O).size, 'países'], [cuenta((o) => o.url), 'con enlace público'], [cuenta((o) => o.ff), 'con fecha del resultado']].map(([b, s]) => `<div><b>${b}</b><span>${s}</span></div>`).join(''),
    links: def(L, 'ut'),
    ft: def(F, 'ft'),
    sin: `${cuenta((o) => o.cert)} fichas muestran certificado. ${sin.length === 0 ? 'Todas las obras tienen algún respaldo.' : `${sin.length} obras todavía no tienen enlace ni certificado: ${sin.map((o) => esc(o.t)).join(', ')}.`}`,
    lug: `<li>${cuenta((o) => o.preciso)} obras tienen la localidad exacta de la sede.</li><li>${cuenta((o) => !o.preciso && o.lat != null)} solo tienen el país, porque la institución no declara ciudad: el punto va al centro aproximado del país y la ficha no nombra una ciudad.</li>${ded ? `<li>${ded} ${ded === 1 ? 'tiene' : 'tienen'} la ubicación deducida de la institución organizadora, y la ficha lo indica.</li>` : ''}`,
    part: `Hoy ${cuenta((o) => o.part)} fichas muestran esa cifra.`,
    upd: 'Última revisión de la base: 25 de diciembre de 2026.',
  };
}

/* ---------- Cyber Náufrago ---------- */
export function cyber() {
  const ORDER = ['despertar', 'nueva-venecia', 'actualizacion-4-7', 'lo-que-no-puedo-borrar', 'republica-olvidada', 'el-ojo-que-parpadea', 'arqueologia-recursiva', 'el-peso-de-la-galena'];
  const NOVELA = new Set(['despertar', 'nueva-venecia', 'arqueologia-recursiva', 'lo-que-no-puedo-borrar']);
  const REC = { 'Antología': 'Publicado en antología', Revista: 'Publicado en revista' };
  const by = Object.fromEntries(O.map((o) => [o.id, o]));
  const where = (o) => (o.lugar ? `${o.lugar}, ${o.pais}` : o.pais);
  const item = (o, n) => `<li><span class="n" aria-hidden="true">${n ? String(n).padStart(2, '0') : '··'}</span><div>
    <p class="log">${n ? `Registro ${String(n).padStart(2, '0')}` : 'Registro suelto'} · archivado <b>${o.ff ? `${mes3(o.ff)} ${o.ff.slice(0, 4)}` : o.anio}</b></p>
    <h3><a href="/obras/${o.id}">${esc(o.t)}</a></h3>
    <p class="meta"><span class="k ${NV(o.n)}">${esc(REC[o.r] || o.r)}</span> · ${esc(o.cer)}${o.inst ? `, ${esc(o.inst)}` : ''} · ${esc(where(o))}</p>
    ${o.frag ? `<blockquote class="frag">${esc(o.frag)}</blockquote>` : ''}
    <div class="row">
      ${NOVELA.has(o.id) ? '<span class="tag">Reelaborado en la novela</span>' : ''}
      <a href="/obras/${o.id}">Página de la obra →</a>
      ${o.url ? `<a href="${esc(o.url)}" target="_blank" rel="noopener">${LBL[o.ut] || 'Ver enlace'} ↗</a>` : ''}
    </div></div></li>`;
  const arc = ORDER.map((id) => by[id]), nov = by['sector-de-solo-lectura'];
  const extra = O.filter((o) => o.cn && !ORDER.includes(o.id) && o.id !== nov.id);
  const rest = extra.filter((o) => !FIRMA.has(o.id)), firma = extra.filter((o) => FIRMA.has(o.id));
  const all = [...arc, ...rest];
  return {
    arc: arc.map((o, i) => item(o, i + 1)).join(''),
    'nov-rec': `${esc(nov.r)} · ${esc(nov.cer)}`,
    'also-list': rest.map((o) => item(o)).join(''),
    'firm-list': firma.map((o) => item(o)).join(''),
    facts: `<dt>Relatos</dt><dd>${arc.length} en orden de lectura${rest.length ? ` y ${rest.length} más` : ''}</dd><dt>Novela</dt><dd>Sector de sólo lectura (en edición)</dd><dt>Premios</dt><dd>${all.filter((o) => /premio|puesto/i.test(o.r)).length} relatos premiados; el resto, finalistas o publicados</dd><dt>Países</dt><dd>${[...paisesDe(all)].join(', ')}</dd>`,
  };
}

/* ---------- Leer en línea ---------- */
export function leer() {
  const GRUPO = (g) => (/libro|poemario|novela/i.test(g) ? 'Libro' : /cuento/i.test(g) ? 'Cuento' : /poes/i.test(g) ? 'Poesía' : 'Formas breves');
  const ORDEN = ['Libro', 'Cuento', 'Poesía', 'Formas breves'];
  const LEER = { 'hijos-de-algo': 'https://ri.uaemex.mx/bitstream/handle/20.500.11799/144659/Hijos%20de%20algo.pdf?sequence=1&isAllowed=y' };
  const PUB = { 'hijos-de-algo': 'Editorial de la UAEMéx · repositorio institucional', 'inventario-de-lo-que-permanece': 'Sporting Club de les Lletres · edición completa' };
  const fmt = (u) => (/calameo|heyzine/.test(u) ? 'visor digital' : /\.pdf|dropbox|bitstream/.test(u) ? 'PDF' : 'página web');
  const rows = O.filter((o) => o.ut === 'obra' && o.url), by = new Map();
  for (const o of rows) {
    if (!by.has(o.url)) by.set(o.url, { url: o.url, pub: PUB[o.id] || o.cer.replace(/ \(antología\)$/, ''), obras: [], grupos: new Set() });
    const g = by.get(o.url); g.obras.push(o); g.grupos.add(GRUPO(o.g));
  }
  const G = [...by.values()].sort((a, b) => ORDEN.indexOf(GRUPO(a.obras[0].g)) - ORDEN.indexOf(GRUPO(b.obras[0].g)) || (b.obras[0].ff || '').localeCompare(a.obras[0].ff || ''));
  return {
    lead: `${rows.length} obras que se pueden leer enteras en internet, en ${by.size} publicaciones de ${new Set(rows.map((o) => o.pais)).size} países: revistas, antologías y sitios donde salieron.`,
    bar: ['', ...ORDEN.filter((x) => G.some((g) => g.grupos.has(x)))].map((x) => `<button type="button" data-g="${x}" aria-pressed="${x === ''}">${x || 'Todo'}</button>`).join(''),
    count: `${G.length} ${G.length === 1 ? 'publicación' : 'publicaciones'} · ${rows.length} ${rows.length === 1 ? 'obra' : 'obras'}`,
    list: G.map((g) => {
      const o = g.obras[0], url = LEER[o.id] || g.url;
      return `<li data-g="${[...g.grupos].join('|')}" data-n="${g.obras.length}">
      <p class="pub">${esc(g.pub)} · ${esc(o.pais)}</p>
      <ul class="ts">${g.obras.map((x) => `<li><a href="${href(x.id)}">${esc(x.t)}</a><small>${esc(x.g)}</small></li>`).join('')}</ul>
      ${o.frag ? `<blockquote class="frag">${esc(o.frag).replace(/\n\n/g, '<span class="aire"></span>')}</blockquote>` : ''}
      <div class="row">
        <a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Leer ↗</a>
        <span class="key">${fmt(url)}</span>
      </div></li>`;
    }).join(''),
  };
}

/* ---------- Novedades ---------- */
// Salidas de libros y revistas (carga manual). mes: true = solo se conoce el mes.
const EXTRA = [
  { f: '2026-12-17', tipo: 'pub', n: 'Publicación', t: 'Talle único', what: 'Publicado en revista', p: 'Revista Explorando Arte y Cultura de Latinoamérica n.º 3, «Horizontes que nos unen» (Cali, Colombia).', href: '/obras/talle-unico', out: 'https://heyzine.com/flip-book/0bf09ecd19.html#page/92', outl: 'Leer la obra' },
  { f: '2026-10-12', tipo: 'pub', n: 'Publicación', big: true, t: 'Hijos de algo', what: 'Sale el libro', p: 'Editorial de la UAEMéx, primera edición. Se puede descargar gratis desde el repositorio institucional.', href: href('hijos-de-algo'), out: 'https://ri.uaemex.mx/bitstream/handle/20.500.11799/144659/Hijos%20de%20algo.pdf?sequence=1&isAllowed=y', outl: 'Descargar el PDF' },
  { f: '2026-09-01', mes: true, tipo: 'pub', n: 'Publicación', big: true, t: 'Inventario de lo que permanece', what: 'Sale el libro', p: 'Edición impresa de Sporting Club de les Lletres (València).', href: href('inventario-de-lo-que-permanece'), out: '/lecturas/inventario-de-lo-que-permanece.pdf', outl: 'Leer el libro' },
];
const ABIERTOS = 3; // meses que van desplegados; el mismo número está en public/js/novedades.js
export function novedades() {
  const verbo = (o) => (o.ft === 'seleccion' ? (o.r === 'Revista' ? 'Seleccionado para la revista' : 'Seleccionado para la antología') : o.n === 'Finalista' ? 'Finalista' : o.r);
  const E = O.filter((o) => o.ff).map((o) => ({
    f: o.ff, tipo: o.ft === 'seleccion' ? 'pub' : 'premio', big: LIBROS.has(o.id) && o.n === 'Primer premio', t: o.t, n: o.n, lang: o.lang, what: verbo(o),
    p: `${o.cer}${o.inst && o.n !== 'Publicación' ? `, ${o.inst}` : ''} · ${o.lugar ? o.lugar + ', ' : ''}${o.pais === 'Sin dato' ? 'lugar sin dato' : o.pais}`, href: href(o.id), out: o.url, outl: LBL[o.ut] || 'Ver enlace',
  })).concat(EXTRA).sort((a, b) => b.f.localeCompare(a.f) || (!!b.big - !!a.big));
  const fila = (e) => `<li class="ev ${NV(e.n)}${e.big ? ' big' : ''}" data-tipo="${e.tipo}">
    <span class="d"><span class="sr">${e.mes ? 'En el mes' : 'Día ' + +e.f.slice(8)}: </span><span aria-hidden="true">${e.mes ? '·' : +e.f.slice(8)}</span></span>
    <p class="t"><a href="${e.href}"${LANG(e)}>${esc(e.t)}</a>${e.mes ? '' : ' ' + nuevo(e.f)}</p>
    <p class="m"><span class="${NV(e.n)}">${esc(e.what)}</span>${e.p ? ` · ${esc(e.p)}` : ''}${e.out ? ` <a class="x" href="${esc(e.out)}" target="_blank" rel="noopener">${esc(e.outl)} ↗</a>` : ''}</p></li>`;
  const resumen = (evs) => { const pr = evs.filter((e) => e.tipo === 'premio').length, pu = evs.length - pr; return [pr && pl(pr, 'premio o final', 'premios y finales'), pu && pl(pu, 'publicación', 'publicaciones')].filter(Boolean).join(' · '); };
  const groups = new Map();
  for (const e of E) { const k = e.f.slice(0, 7); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); }
  const ult = E[E.length - 1].f;
  return {
    lead: `De lo más reciente a lo más antiguo. ${E.length} novedades desde ${mes(ult)} de ${ult.slice(0, 4)}. ${cuenta((o) => !o.ff)} obras de la base no tienen fecha y por eso no aparecen acá; están en el mapa.`,
    bar: [['', 'Todo'], ['premio', 'Premios y finales'], ['pub', 'Publicaciones']].map(([k, t]) => `<button type="button" data-k="${k}" aria-pressed="${k === ''}">${t}</button>`).join(''),
    feed: [...groups].map(([k, evs], i) => {
      const m = mes(k), an = k.slice(0, 4), pleg = i >= ABIERTOS;
      return `<section class="month${pleg ? ' cerrado' : ''}" data-k="${k}" data-label="${m} de ${an}"><h2>${m} ${an}</h2><div><button class="desp" type="button" aria-expanded="${!pleg}" aria-controls="ev-${k}"${pleg ? '' : ' hidden'}><span class="sr">${m} de ${an}: </span><span class="res">${resumen(evs)}</span></button><ol id="ev-${k}"${pleg ? ' hidden' : ''}>${evs.map(fila).join('')}</ol></div></section>`;
    }).join(''),
  };
}

/* ---------- Mapa ---------- */
// La lista sale escrita con enlaces a cada ficha; public/js/mapa.js la reemplaza por la versión con filtros.
export function mapa() {
  const NIV = ['Primer premio', 'Premio', 'Mención', 'Finalista', 'Publicación'];
  const GEN = ['Libro de relatos', 'Novela', 'Poemario', 'Cuento', 'Microrrelato', 'Poesía', 'Haiku y formas breves', 'Otras formas'];
  const chips = (vs) => vs.map((v) => `<button class="chip" type="button" aria-pressed="false" data-v="${esc(v)}">${esc(v)}</button>`).join('');
  const faltan = O.filter((o) => !GEN.includes(o.g) || !NIV.includes(o.n));
  if (faltan.length) throw new Error(`Mapa: género o reconocimiento sin filtro en ${faltan.map((o) => o.id).join(', ')}`);
  const COL = { n1: '--acc', n2: '--acc2', n3: '--soft' };
  const where = (o) => (o.lugar ? o.lugar + (o.lugar.includes(o.pais) ? '' : ', ' + o.pais) : o.pais === 'Sin dato' ? 'Lugar sin dato' : o.pais + ' (sin ciudad declarada)');
  const lugares = new Set(O.filter((o) => o.lat != null).map((o) => o.lat + ',' + o.lon));
  return {
    cnt: `<b>${O.length}</b> de ${O.length} obras · ${pl(lugares.size, 'lugar', 'lugares')} · ${pl(paisesDe(O).size, 'país', 'países')}`,
    fn: chips(NIV),
    '+fg': chips(GEN),
    '+fp': [...paisesDe(O)].sort((a, b) => a.localeCompare(b, 'es')).map((p) => `<option>${esc(p)}</option>`).join('') + '<option value="Sin dato">Sin lugar declarado</option>',
    '+fy': [...new Set(O.map((o) => o.anio))].sort((a, b) => b - a).map((y) => `<option>${y}</option>`).join(''),
    list: [...O].sort((a, b) => NIV.indexOf(a.n) - NIV.indexOf(b.n)).map((o) => `<li id="o-${o.id}">
    <a class="f" href="${href(o.id)}">
      <span class="dot" style="background:var(${COL[NV(o.n)]})"></span>
      <span class="t"${LANG(o)}>${esc(o.t)}</span><span class="w${o.r.length > 16 ? ' largo' : ''}">${esc(o.r)}</span>
      <span class="m">${esc(o.g)} · ${esc(where(o))}</span>
    </a></li>`).join(''),
  };
}
