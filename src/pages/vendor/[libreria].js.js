// /vendor/globe.gl-2.46.2.min.js, etc. (ver src/lib/librerias.mjs)
import { librerias } from '../../lib/librerias.mjs';
export const getStaticPaths = () => librerias.map((l) => ({ params: { libreria: l.nombre }, props: l }));
export const GET = ({ props }) => new Response(props.codigo(), { headers: { 'Content-Type': 'text/javascript; charset=utf-8' } });
