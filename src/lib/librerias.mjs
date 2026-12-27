// Librerías del Mapa. Salen de los paquetes oficiales al armar el sitio, con la versión en el nombre:
// para actualizarlas alcanza con aceptar la propuesta de Dependabot.
import { readFileSync } from 'node:fs';
const LIBRERIAS = ['globe.gl', 'd3-array', 'd3-geo']; // en el orden en que se cargan
const lee = (p) => readFileSync(`node_modules/${p}`, 'utf8');
export const librerias = LIBRERIAS.map((p) => {
  const version = JSON.parse(lee(`${p}/package.json`)).version;
  return { nombre: `${p}-${version}.min`, ruta: `/vendor/${p}-${version}.min.js`, codigo: () => lee(`${p}/dist/${p}.min.js`) };
});
