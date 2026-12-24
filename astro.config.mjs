import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cambiar SITE por el dominio definitivo cuando exista (paso 7, Vercel).
const SITE = process.env.SITE || 'https://sitio-emanuel-elias-sanchez.vercel.app';

export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  build: { format: 'file', assets: 'assets' },
  integrations: [sitemap({
    // las fichas de los cuatro libros redirigen a /libros/…: no van al mapa del sitio
    filter: (p) => !/\/obras\/(hijos-de-algo|inventario-de-lo-que-permanece|sector-de-solo-lectura|siete-dias-para-no-ser-lobizon)$/.test(p.replace(/\.html$/, '')),
  })],
});
