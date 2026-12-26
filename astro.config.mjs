import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Cambiar SITE por el dominio definitivo cuando exista (paso 7, Vercel).
const SITE = process.env.SITE || 'https://yosoyema.vercel.app';

export default defineConfig({
  site: SITE,
  trailingSlash: 'never',
  build: { format: 'file', assets: 'assets', inlineStylesheets: 'always' },
  integrations: [sitemap()],
  vite: { build: { assetsInlineLimit: 0 } }, // todos los scripts en archivos: la política de seguridad no admite scripts en la página
});
