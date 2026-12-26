// Contornos del mapa chico, uno solo para todas las fichas.
import { readFileSync } from 'node:fs';
import { contornos, W, H } from '../lib/minimapa.mjs';

export function GET() {
  const geo = JSON.parse(readFileSync('public/paises.json', 'utf8'));
  return new Response(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><path d="${contornos(geo)}" fill="#162024" stroke="#4A6066" stroke-width=".5" stroke-linejoin="round"/></svg>`, { headers: { 'Content-Type': 'image/svg+xml' } });
}
