import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Makes `vite` and `vite preview` answer 404 for URLs that are not pages,
 * as GitHub Pages does. Both servers otherwise fall back to index.html with
 * 200, so the app's "Page not found" screen would look like a real page to
 * crawlers and audit tools (a soft 404). `vite preview` serves the build's
 * prerendered 404.html, as GitHub Pages would; the dev server keeps its
 * fallback page and changes only the status.
 */
const NAVIGATION = fileURLToPath(new URL('./src/data/navigation.json', import.meta.url));

const pagePaths = () => {
  try {
    const { menuItems = [] } = JSON.parse(readFileSync(NAVIGATION, 'utf8'));
    return new Set(['/', ...menuItems.map((item) => item.path)]);
  } catch {
    return new Set(['/']);
  }
};

// A request for a page: a GET/HEAD for HTML at a path with no file extension
// that is not one of Vite's own (/@vite, /@fs, /node_modules, /src …).
const isPageRequest = (req, path) =>
  (req.method === 'GET' || req.method === 'HEAD')
  && (req.headers.accept ?? '').includes('text/html')
  && !/\.[a-z0-9]+$/i.test(path)
  && !/^\/(@|node_modules\/|src\/)/.test(path);

const notFound = (base, page404) => (req, res, next) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const prefix = base.endsWith('/') ? base.slice(0, -1) : base;
  const path = (url.pathname.startsWith(prefix) ? url.pathname.slice(prefix.length) : url.pathname).replace(/\/+$/, '') || '/';
  if (isPageRequest(req, path) && !pagePaths().has(path)) {
    if (page404 && existsSync(page404)) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.end(req.method === 'HEAD' ? undefined : readFileSync(page404));
      return;
    }
    // The fallback writes 200 either way; keep the 404 through it.
    const writeHead = res.writeHead.bind(res);
    res.writeHead = (code, ...rest) => writeHead(code === 200 ? 404 : code, ...rest);
    Object.defineProperty(res, 'statusCode', { configurable: true, get: () => 404, set: () => {} });
  }
  next();
};

export default function spaNotFound() {
  let base = '/';
  let outDir = 'build';
  return {
    name: 'portfolio-spa-404',
    configResolved(config) {
      base = config.base;
      outDir = resolve(config.root, config.build.outDir);
    },
    configureServer(server) {
      server.middlewares.use(notFound(base));
    },
    configurePreviewServer(server) {
      server.middlewares.use(notFound(base, resolve(outDir, '404.html')));
    },
  };
}
