// Revisión automática. Corre en cada armado (npm run build): primero los datos, después el sitio ya armado.
// Si algo está mal, el armado se corta y Vercel deja publicada la versión anterior.
//   node tools/revisar.mjs datos   → la base de obras y las antologías
//   node tools/revisar.mjs sitio   → las páginas de dist/
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Script } from 'node:vm';
import { ENLACES, FECHAS, LIBROS, NIVELES, SITIO } from '../src/lib/sitio.mjs';
import { contraste, tinta } from '../src/lib/color.mjs';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const lee = (p) => readFileSync(join(RAIZ, p), 'utf8');
const errores = [];
const avisos = [];
const mal = (donde, que) => errores.push(`${donde}: ${que}`);
const O = JSON.parse(lee('src/obras.json'));
const IDS = new Set(O.map((o) => o.id));

function datos() {
  if (lee('src/obras.json') !== lee('public/obras.json')) mal('base', 'src/obras.json y public/obras.json no coinciden; correr tools/datos/datos.py');
  if (IDS.size !== O.length) mal('base', 'hay dos obras con el mismo id');
  const uno = { n: NIVELES, ut: ['', ...Object.keys(ENLACES)], ft: ['', ...Object.keys(FECHAS)] };
  const manana = new Date(Date.now() + 864e5).toISOString().slice(0, 10);
  for (const o of O) {
    const e = (q) => mal(`obra «${o.id}»`, q);
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(o.id)) e('el id solo admite minúsculas, números y guiones');
    for (const k of ['t', 'g', 'n', 'r', 'cer', 'pais', 'frag']) if (!String(o[k] ?? '').trim()) e(`falta «${k}»`);
    for (const [k, vs] of Object.entries(uno)) if (!vs.includes(o[k] ?? '')) e(`«${k}» tiene un valor desconocido: ${o[k]}`);
    if (!Number.isInteger(o.anio) || o.anio < 2000 || o.anio > new Date().getFullYear() + 1) e(`año dudoso: ${o.anio}`);
    if (o.ff) {
      const d = new Date(`${o.ff}T12:00:00Z`);
      if (!/^\d{4}-\d\d-\d\d$/.test(o.ff) || isNaN(d) || d.toISOString().slice(0, 10) !== o.ff) e(`fecha imposible: ${o.ff}`);
      else if (o.ff > manana) e(`la fecha del resultado es futura: ${o.ff}`);
      if (!o.ft) e('tiene fecha y no dice de dónde sale (ft)');
    }
    if (o.url?.startsWith('/')) { if (!existsSync(join(RAIZ, 'public', o.url))) e(`falta el archivo ${o.url}`); }
    else if (o.url && !/^https?:\/\/[^\s]+\.[^\s]+$/.test(o.url)) e(`enlace mal escrito: ${o.url}`);
    if (o.url && !o.ut) e('tiene enlace y no dice de qué tipo es (ut)');
    if (o.cert && !existsSync(join(RAIZ, 'public', o.cert))) e(`falta el certificado ${o.cert}`);
    if ((o.lat == null) !== (o.lon == null) || Math.abs(o.lat ?? 0) > 90 || Math.abs(o.lon ?? 0) > 180) e('coordenadas incompletas o imposibles');
  }
  for (const l of LIBROS) if (!IDS.has(l.id)) mal('base', `falta el libro «${l.id}»`);
  for (const b of JSON.parse(lee('src/impresos.json'))) {
    if (!/^#[0-9A-F]{6}$/i.test(b.color ?? '')) mal(`antología «${b.id}»`, 'falta el color de la tapa (#RRGGBB)');
    else if (contraste(b.color, tinta(b.color)) < 4.5) mal(`antología «${b.id}»`, `el texto no se lee bien sobre ${b.color}: aclararlo u oscurecerlo`);
    for (const x of b.obras) if (!IDS.has(x.id)) mal(`antología «${b.id}»`, `nombra una obra que no está en la base: ${x.id}`);
    for (const f of [b.tapa, b.mini, b.contra, b.contraMini, ...b.obras.flatMap((x) => x.imgs.flatMap((i) => [i.img, i.mini]))])
      if (f && !existsSync(join(RAIZ, 'public', f))) mal(`antología «${b.id}»`, `falta la imagen ${f}`);
  }
}

function sitio() {
  const D = join(RAIZ, 'dist');
  const archivos = readdirSync(D, { recursive: true }).map((f) => f.replaceAll('\\', '/')).filter((f) => statSync(join(D, f)).isFile());
  const hay = new Set(archivos.map((f) => '/' + f));
  const V = JSON.parse(lee('vercel.json'));
  const REDIR = new Set(V.redirects.filter((r) => !r.has).map((r) => r.source));
  if (!V.redirects.some((r) => r.has && r.destination === `${SITIO.direccion}/:path`)) mal('vercel.json', `la dirección vieja no redirige a ${SITIO.direccion}`);
  for (const l of LIBROS) if (!V.redirects.some((r) => r.source === `/obras/${l.id}` && r.destination === `/libros/${l.id}`)) mal('vercel.json', `falta la redirección de la ficha de «${l.t}»`);
  const csp = V.headers.flatMap((h) => h.headers).find((h) => h.key === 'Content-Security-Policy')?.value ?? '';
  if (!csp) mal('vercel.json', 'falta la política de seguridad');
  if (/script-src[^;]*unsafe/.test(csp)) mal('vercel.json', 'la política de seguridad admite cualquier script');
  const deco = (s) => s.replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#38;|&amp;/g, '&');
  const P = new Map();
  for (const f of archivos.filter((x) => x.endsWith('.html'))) {
    const h = readFileSync(join(D, f), 'utf8');
    const ruta = '/' + f.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '');
    P.set(ruta, { h, ids: [...h.matchAll(/<[a-z][^>]*?\sid="([^"]+)"/g)].map((m) => m[1]) });
  }
  const fichas = [...P.keys()].filter((r) => r.startsWith('/obras/')).length;
  if (fichas !== O.length - LIBROS.length) mal('sitio', `hay ${fichas} fichas y deberían ser ${O.length - LIBROS.length}`);

  // Letras fuera del juego latino que carga Base.astro: se verían con la letra del teléfono. No frena la publicación
  const LATINO = /[^\u0000-\u00FF\u0131\u0152\u0153\u02BB\u02BC\u02C6\u02DA\u02DC\u2000-\u206F\u20AC\u2122\u2190-\u21FF\u2212\u2215\u2900-\u297F\uFEFF\uFFFD]/g;
  for (const o of O) { const x = [...new Set([o.t, o.frag, o.cer, o.inst].join(' ').match(LATINO) ?? [])]; if (x.length) avisos.push(`obra «${o.id}»: ${x.join(' ')} no está en las letras del sitio; sumar en Base.astro el juego latin-ext de la letra que haga falta, con su unicode-range`); }

  const titulos = new Map();
  for (const [ruta, { h, ids }] of P) {
    const e = (q) => mal(`página ${ruta}`, q);
    const interno = (dir, que) => {
      const u = new URL(dir, 'https://sitio.invalid' + ruta), camino = decodeURIComponent(u.pathname), ancla = decodeURIComponent(u.hash.slice(1));
      if (P.has(camino)) {
        if (camino === '/mapa' && ancla && IDS.has(ancla)) return; // el Mapa abre la obra por su id
        if (ancla && !P.get(camino).ids.includes(ancla)) e(`${que} a una sección que no existe: ${dir}`);
      } else if (!hay.has(camino) && !REDIR.has(camino)) e(`${que} roto: ${dir}`);
    };
    for (const [tag] of h.replace(/<script[^>]*>[^]*?<\/script>/g, (s) => s.slice(0, s.indexOf('>') + 1)).matchAll(/<[a-z][^>]*>/g)) {
      const at = Object.fromEntries([...tag.matchAll(/\s([a-z-]+)(?:="([^"]*)")?/gi)].map((m) => [m[1].toLowerCase(), deco(m[2] ?? '')]));
      for (const k of ['href', 'src', 'data-front', 'data-back']) {
        const v = at[k]; if (v == null) continue;
        if (!v) e(`${k} vacío`);
        else if (/^mailto:/.test(v)) continue;
        else if (/^https?:/.test(v)) { if (k === 'src') e(`carga algo de otro sitio, y la política de seguridad lo bloquea: ${v}`); }
        else if (/^[a-z]+:/i.test(v)) e(`dirección no admitida: ${v}`);
        else interno(v, 'enlace');
      }
      for (const v of (at.srcset ?? '').split(',').filter(Boolean)) interno(v.trim().split(/\s+/)[0], 'imagen');
      if (/^<img\b/.test(tag) && !('alt' in at)) e(`imagen sin texto alternativo: ${at.src}`);
      if (at.target === '_blank' && !/noopener/.test(at.rel ?? '')) e(`falta rel="noopener": ${at.href}`);
      if (Object.keys(at).some((k) => /^on[a-z]+$/.test(k))) e('tiene código escrito en un atributo (on…): la política de seguridad lo bloquea');
    }
    for (const [, at, cod] of h.matchAll(/<script\b([^>]*)>([^]*?)<\/script>/g)) {
      if (/\ssrc=/.test(at)) continue;
      if (/"application\/(ld\+)?json"/.test(at)) { try { JSON.parse(cod); } catch { e('datos mal formados'); } continue; }
      const huella = createHash('sha256').update(cod).digest('base64');
      if (!csp.includes(`'sha256-${huella}'`)) e(`script escrito en la página sin autorizar; va en public/js/ (huella: sha256-${huella})`);
    }
    const t = h.match(/<title>([^<]*)<\/title>/)?.[1]?.trim();
    if (!t) e('sin título'); else if (titulos.has(t)) e(`mismo título que ${titulos.get(t)}`); else titulos.set(t, ruta);
    if (!/<meta name="description" content="[^"]+/.test(h)) e('sin descripción');
    const h1 = (h.match(/<h1\b/g) ?? []).length; if (h1 !== 1) e(`tiene ${h1} títulos principales`);
    const rep = ids.filter((x, i) => ids.indexOf(x) !== i); if (rep.length) e(`id repetido: ${[...new Set(rep)].join(', ')}`);
    if (/%%[A-Z]+%%/.test(h) || />\s*(undefined|null|NaN|\[object Object\])\s*</.test(h)) e('quedó un dato sin completar');
  }

  // Estilos y scripts
  for (const f of archivos.filter((x) => x.endsWith('.css')))
    for (const [, u] of readFileSync(join(D, f), 'utf8').matchAll(/url\(["']?(\/[^"')]+)/g)) if (!hay.has(u)) mal(f, `falta ${u}`);
  for (const f of archivos.filter((x) => x.startsWith('js/'))) {
    const c = readFileSync(join(D, f), 'utf8');
    try { new Script(c); } catch (x) { mal(f, `error de escritura: ${x.message}`); }
    for (const [, u] of c.matchAll(/fetch\('(\/[^']+)'\)/g)) if (!hay.has(u)) mal(f, `pide ${u}, que no existe`);
  }

  // Privacidad: formas generales, sin escribir acá ningún dato (el repositorio es público)
  const CORREOS = new Set([SITIO.correo]);
  const PROHIBIDO = [[/\+\s?54[\s\d()-]{8,}/, 'un teléfono'], [/\b[A-HJ-NP-Z]\d{4}[A-Z]{3}\b/, 'un código postal completo'], [/gh[pousr]_\w{20,}|github_pat_\w{20,}|AKIA[A-Z0-9]{16}|-----BEGIN [A-Z ]*PRIVATE KEY/, 'una clave de acceso']];
  for (const f of archivos.filter((x) => /\.(html|json|xml|txt|css)$/.test(x) || x.startsWith('js/'))) {
    const c = readFileSync(join(D, f), 'utf8');
    for (const [re, que] of PROHIBIDO) if (re.test(c)) mal(f, `parece contener ${que}`);
    for (const [m] of c.matchAll(/[\w.+-]+@[\w-]+(?:\.[\w-]+)*\.[a-z]{2,}/gi)) if (!CORREOS.has(m.toLowerCase())) mal(f, 'muestra un correo que no es el público');
  }
}

const que = process.argv[2];
if (que === 'datos') datos(); else if (que === 'sitio') sitio(); else mal('uso', 'node tools/revisar.mjs datos|sitio');
if (errores.length) {
  console.error(`\n✗ Revisión (${que}): ${errores.length} ${errores.length === 1 ? 'problema' : 'problemas'}. No se publica.\n` + errores.slice(0, 60).map((x) => '  - ' + x).join('\n') + '\n');
  process.exit(1);
}
for (const a of avisos) console.warn('  ! ' + a);
console.log(`✓ Revisión (${que}): sin problemas.`);
