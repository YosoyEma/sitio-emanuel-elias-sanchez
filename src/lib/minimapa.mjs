// Mapa chico de las fichas: Equal Earth, encuadrado en América y Europa (donde están todos los puntos).
// Se dibuja al armar el sitio: la ficha no carga librerías ni datos.
import { geoEqualEarth, geoPath } from 'd3-geo';
import O from '../obras.json';

export const W = 300, H = 200;
const pts = { type: 'MultiPoint', coordinates: O.filter((o) => o.lat != null).map((o) => [o.lon, o.lat]) };
const pr = geoEqualEarth().fitExtent([[34, 30], [W - 34, H - 24]], pts);
// El recorte va apenas por fuera del cuadro, para que su borde no se vea
pr.clipExtent([[-8, -8], [W + 8, H + 8]]);
const n = (v) => Math.round(v * 10) / 10;

export const punto = (lon, lat) => { const [x, y] = pr([lon, lat]); return [n(x), n(y)]; };
export const contornos = (geo) => geoPath(pr).digits(1)(geo);
