import { SITIO } from '../lib/sitio.mjs';
export const GET = () => new Response(`User-agent: *
Allow: /

Sitemap: ${SITIO.direccion}/sitemap-index.xml
`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
