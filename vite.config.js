import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { imagetools } from 'vite-imagetools';
import portfolioMeta from './vite-plugin-portfolio-meta.js';
import spaNotFound from './vite-plugin-spa-404.js';

// The widths a bundled photo or screenshot is offered in. imagetools never
// enlarges, so widths above the source's own come out at its own size.
const RESPONSIVE_WIDTHS = '480;800;1200;1600';
const responsiveImages = (url) => (url.searchParams.has('responsive')
  ? new URLSearchParams({ w: RESPONSIVE_WIDTHS, as: 'srcset' })
  : new URLSearchParams());

export default defineConfig({
  // Deployments on a sub-path (e.g. a template demo on GitHub Pages) set
  // VITE_BASE; local dev and root deployments get '/'.
  base: process.env.VITE_BASE || '/',
  // imagetools builds the responsive widths behind resolveSrcSet
  // (src/utils/assets.js): an import ending in `?responsive` becomes a srcset.
  plugins: [react(), tailwindcss(), imagetools({ include: /\?responsive$/, defaultDirectives: responsiveImages }), portfolioMeta(), spaNotFound()],
  resolve: {
    // Liquid Glass UI (src/components/liquid-glass) is documented against an
    // `@/` alias to the source folder — the shadcn default.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The year the site is built in: prerendered pages hydrate with it
  // (useCurrentYear in src/utils/useHydrated.js).
  define: { __BUILD_YEAR__: JSON.stringify(new Date().getFullYear()) },
  build: {
    outDir: 'build',
    emptyOutDir: true,
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/setupTests.js'],
  },
});
