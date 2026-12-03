// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://etanlabs.com',
  output: 'static',
  // Sin barra final y archivos planos (404.html, index.html): encaja con S3 + CloudFront.
  trailingSlash: 'never',
  build: {
    format: 'file',
    inlineStylesheets: 'auto',
  },
  integrations: [sitemap({ filter: (page) => !page.includes('/404') })],
  vite: {
    build: {
      // Sube el umbral para que el CSS (≈10 KB) se inserte en el HTML (CSS crítico inline).
      // Las fuentes (>30 KB) siguen siendo archivos aparte.
      assetsInlineLimit: 16384,
      // three.js (WebGL) vive en su propio chunk diferido; se acepta su tamaño.
      chunkSizeWarningLimit: 700,
    },
  },
});
