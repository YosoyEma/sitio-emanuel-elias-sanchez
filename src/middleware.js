// Enlaces que abren otra pestaña: la flecha ↗ y el aviso para el lector de pantalla se escriben al armar el sitio.
// Antes los sumaba motion.js con la página ya dibujada y los renglones se corrían. motion.js sigue haciéndolo con lo que arma el Mapa.
const FLECHA = '<span class="xa" aria-hidden="true">↗</span>';
export const externos = (h) => h.replace(/<a\b([^>]*\starget="_blank"[^>]*)>([^]*?)<\/a>/g, (_, at, txt) =>
  `<a${at} data-ext>${txt.includes('↗') ? txt.replaceAll('↗', FLECHA) : txt + '<span class="xa" aria-hidden="true"> ↗</span>'}<span class="sr"> (se abre en otra pestaña)</span></a>`);
export async function onRequest(_, next) {
  const r = await next();
  if (!r.headers.get('content-type')?.includes('text/html')) return r;
  return new Response(externos(await r.text()), { status: r.status, headers: r.headers });
}
