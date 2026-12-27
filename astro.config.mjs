import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITIO } from './src/lib/sitio.mjs';

export default defineConfig({
  site: SITIO.direccion,
  trailingSlash: 'never',
  build: { format: 'file', assets: 'assets', inlineStylesheets: 'always' },
  integrations: [sitemap()],
  vite: { build: { assetsInlineLimit: 0 } }, // todos los scripts en archivos: la política de seguridad no admite scripts en la página
});
