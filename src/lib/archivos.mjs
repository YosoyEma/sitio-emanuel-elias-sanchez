// Estilos y scripts de public/, servidos desde /assets/ con una huella del contenido en el nombre: el navegador los guarda
// un año y no vuelve a preguntar por ellos en cada página. Al cambiar el archivo cambia el nombre, y se baja de nuevo.
// Se editan en public/estilo.css y public/js/, como siempre.
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
const lee = (p) => readFileSync('public' + p, 'utf8');
const nombre = (p) => { const [, n, ext] = p.match(/([^/]+)\.(\w+)$/); return `${n}.${createHash('sha256').update(lee(p)).digest('hex').slice(0, 10)}.${ext}`; };
export const archivos = ['/estilo.css', ...readdirSync('public/js').filter((f) => f.endsWith('.js')).map((f) => '/js/' + f)]
  .map((ruta) => ({ ruta, nombre: nombre(ruta), codigo: () => lee(ruta), tipo: ruta.endsWith('.css') ? 'text/css' : 'text/javascript' }));
// '/js/motion.js' → '/assets/motion.1a2b3c4d5e.js'. Lo que no está en la lista (las librerías del Mapa) queda igual
export const version = (ruta) => (archivos.some((a) => a.ruta === ruta) ? `/assets/${nombre(ruta)}` : ruta);
