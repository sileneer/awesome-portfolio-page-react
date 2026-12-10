import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import portfolioMeta from './vite-plugin-portfolio-meta.js';

export default defineConfig({
  // Deployments on a sub-path (e.g. a template demo on GitHub Pages) set
  // VITE_BASE; local dev and root deployments get '/'.
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), portfolioMeta()],
  resolve: {
    // Liquid Glass UI (src/components/liquid-glass) is documented against an
    // `@/` alias to the source folder — the shadcn default.
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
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
