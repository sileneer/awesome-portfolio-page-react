#!/usr/bin/env node
/**
 * Prerenders every page of the built site (`npm run build` runs it after
 * `vite build`).
 *
 * Each page in navigation.json gets its own HTML file with the page already in
 * it — `index.html` for Home, `resume.html` for /resume and so on (GitHub Pages
 * and most static hosts serve /resume from resume.html) — with its own <title>
 * and canonical URL. `404.html` holds the "Page not found" page, which GitHub
 * Pages serves, with a 404 status, for every other URL. Search engines, link
 * previews and readers without JavaScript get the content; everyone gets it on
 * the first paint, before the script has loaded. The browser then hydrates it
 * (src/index.jsx).
 *
 * Usage: node scripts/prerender.mjs [outDir]   (default: build)
 */
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { build, resolveConfig } from 'vite';

const root = fileURLToPath(new URL('..', import.meta.url));
const outDir = resolve(root, process.argv[2] ?? 'build');
const ssrDir = join(root, 'node_modules/.cache/prerender');
// The deployment base exactly as the client build resolved it (VITE_BASE or vite.config.js).
const { base } = await resolveConfig({ root }, 'build', 'production');

// A server build of src/entry-server.jsx (same config, so asset URLs match the
// client build's), then render each page with it.
await build({
  root,
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.jsx', outDir: ssrDir, emptyOutDir: true, copyPublicDir: false },
});
const { render, pages, notFound } = await import(pathToFileURL(join(ssrDir, 'entry-server.js')).href);

const template = readFileSync(join(outDir, 'index.html'), 'utf8');
const escapeHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
// React puts the resources a page asks for (image preloads, the glass
// stylesheet) first in its output; they belong in <head>.
const HOISTED = /^(?:<link[^>]*>|<style[^>]*>[\s\S]*?<\/style>)*/;

const fillTemplate = ({ route, title, path, html }) => {
  const [hoisted] = html.match(HOISTED);
  const body = html.slice(hoisted.length);
  let page = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
    .replace(/(<meta (?:property="og:title"|name="twitter:title") content=")[^"]*(")/g, `$1${escapeHtml(title)}$2`)
    .replace('</head>', `${hoisted}</head>`)
    .replace('<div id="root"></div>', `<div id="root" data-route="${escapeHtml(route)}">${body}</div>`);
  // The site's URL (personalInfo.website) is the canonical root; each page
  // adds its path. The 404 page names no canonical URL.
  page = page.replace(/(<link rel="canonical" href=")([^"]*)(" \/>)|(<meta property="og:url" content=")([^"]*)(" \/>)/g,
    (tag, a1, url1, z1, a2, url2, z2) => {
      const url = url1 ?? url2;
      if (route === '*') return '';
      if (!url || path === '/') return tag;
      const full = `${url.replace(/\/$/, '')}${path}`;
      return a1 ? `${a1}${full}${z1}` : `${a2}${full}${z2}`;
    });
  return page;
};

const write = (file, contents) => {
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, contents);
};

const urlFor = (path) => `${base.replace(/\/$/, '')}${path}`;

for (const { path, title } of pages) {
  const html = await render(urlFor(path));
  const file = path === '/' ? 'index.html' : `${path.replace(/^\//, '')}.html`;
  write(join(outDir, file), fillTemplate({ route: path, title, path, html }));
  console.log(`prerendered ${path} → ${file}`);
}

const html = await render(urlFor(notFound.path));
write(join(outDir, '404.html'), fillTemplate({ route: '*', title: notFound.title, path: notFound.path, html }));
console.log('prerendered "Page not found" → 404.html');

rmSync(ssrDir, { recursive: true, force: true });
