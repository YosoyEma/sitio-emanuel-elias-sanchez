// /assets/estilo.….css, /assets/motion.….js, etc. (ver src/lib/archivos.mjs)
import { archivos } from '../../lib/archivos.mjs';
export const getStaticPaths = () => archivos.map((a) => ({ params: { archivo: a.nombre }, props: { ruta: a.ruta } }));
export const GET = ({ props }) => { const a = archivos.find((x) => x.ruta === props.ruta); return new Response(a.codigo(), { headers: { 'Content-Type': `${a.tipo}; charset=utf-8` } }); };
