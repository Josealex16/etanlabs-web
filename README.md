# Etan Labs · sitio web

Sitio estático (Astro) de Etan Labs, consultora tecnológica peruana: consultoría, software a medida y automatización con IA. Recorrido de siete escenas con partículas WebGL (Three.js), tema claro/oscuro, SEO técnico completo. Se publica en https://etanlabs.com (S3 + CloudFront).

## Requisitos

- Node.js 22.23 o superior y npm.
- Google Chrome (solo para regenerar `public/og.png` e íconos, ver `scripts/`).

## Comandos

```bash
npm install      # instala dependencias
npm run dev      # servidor de desarrollo
npm run build    # genera dist/
npm run preview  # sirve dist/ localmente (http://localhost:4321)
npx astro check  # verificación de tipos
```

## Dónde cambiar el contenido

Todo vive en `src/data/site.ts`: nombre, URL, descripción, número de WhatsApp (`WHATSAPP_NUMBER`, solo dígitos con código de país), texto visible del número (`WHATSAPP_DISPLAY`), mensaje prellenado, servicios y entregables, casos, método, cifras y preguntas frecuentes. El JSON-LD (`src/lib/jsonld.ts`) se genera desde ese archivo.

> El número `51000000000` / `+51 000 000 000` es provisional. Reemplácelo antes de publicar.

> Los casos (Andina Cargo, Clínica Altavida, etc.) son de ejemplo y ficticios. Deben reemplazarse por clientes reales (o retirarse) antes de publicar. No están marcados como reseñas en el JSON-LD.

## Estructura

- `src/pages/` portada y 404 · `src/layouts/Base.astro` head SEO · `src/components/` una pieza por escena.
- `src/styles/` CSS (se inserta inline en el HTML) · `src/scripts/main.ts` recorrido y UI · `src/scripts/scene.ts` escena Three.js (se carga en diferido en un chunk aparte).
- `public/` robots, manifest, favicon, íconos y `og.png`. `scripts/*.html` plantillas para regenerar la imagen OG y los íconos con Chrome headless.

## Despliegue en S3 + CloudFront

```bash
npm run build
# Archivos con hash: caché larga e inmutable
aws s3 sync dist/ s3://BUCKET/ --delete --exclude "*.html" --exclude "_astro/*" \
  --cache-control "public, max-age=86400"
aws s3 sync dist/_astro/ s3://BUCKET/_astro/ --delete \
  --cache-control "public, max-age=31536000, immutable"
# HTML: caché corta
aws s3 sync dist/ s3://BUCKET/ --exclude "*" --include "*.html" \
  --cache-control "public, max-age=300, must-revalidate" --content-type "text/html; charset=utf-8"
aws cloudfront create-invalidation --distribution-id DIST_ID --paths "/*"
```

- Objeto raíz predeterminado: `index.html`.
- Página de error personalizada: códigos 403 y 404 → `/404.html` con código de respuesta 404.
- El sitio usa `trailingSlash: 'never'` y `build.format: 'file'` (`404.html`, `index.html`).
- Habilite compresión (gzip/brotli) en CloudFront y redirija HTTP a HTTPS.
