// Obras relacionadas de cada ficha. Se calcula una vez, para todas las obras juntas:
// primero las del mismo libro, revista o certamen; después las del mismo género (los libros entre sí);
// después las del mismo país, y si hace falta, el resto.
// A igual cercanía va la que menos veces salió, para que todas aparezcan en alguna ficha.
import O from '../obras.json';
import IMP from '../impresos.json';

// Firmadas como Cyber Náufrago, pero ajenas a la historia del ciclo
export const FIRMA = new Set(['latencia', 'endoparasito']);
export const ciclo = (o) => o.cn && !FIRMA.has(o.id);
const CUANTAS = 4;
const libros = new Map(O.map((o) => [o.id, new Set(IMP.filter((b) => b.obras.some((x) => x.id === o.id)).map((b) => b.id))]));
const comparten = (a, b) => a.cer === b.cer || [...libros.get(a.id)].some((x) => libros.get(b.id).has(x));

function cercania(o, x) {
  if (ciclo(o)) return ciclo(x) ? 0 : 9;
  if (comparten(o, x)) return 0;
  if (o.g === x.g || (o.sec === 'Libros' && x.sec === 'Libros')) return 1;
  if (o.pais === x.pais) return 2;
  return 3;
}
const veces = new Map(O.map((o) => [o.id, 0]));
const REL = new Map();
O.forEach((o, i) => {
  const c = O.map((x, j) => ({ x, d: cercania(o, x), v: veces.get(x.id), k: (j - i + O.length) % O.length }))
    .filter((e) => e.x.id !== o.id && e.d < 9)
    .sort((a, b) => a.d - b.d || a.v - b.v || a.k - b.k)
    .slice(0, CUANTAS).map((e) => e.x);
  c.forEach((x) => veces.set(x.id, veces.get(x.id) + 1));
  REL.set(o.id, c);
});
export const relacionadas = (id) => REL.get(id) || [];
