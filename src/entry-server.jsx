/**
 * Build-time renderer (see scripts/prerender.mjs): renders one page of the
 * site to HTML, so every route ships its content in the HTML itself — for
 * search engines, link previews, readers without JavaScript and a faster first
 * paint. The browser then hydrates it (src/index.jsx).
 */
import React from 'react';
import { prerenderToNodeStream } from 'react-dom/static';
import App from './App';
import { ThemeContextProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';

import navigation from './data/navigation.json';
import personalInfo from './data/personalInfo.json';
import { pageTitle } from './utils/pageTitle';

/** Every page to prerender: its path (as in navigation.json) and <title>. */
export const pages = navigation.menuItems.map((item) => ({ path: item.path, title: pageTitle(item, personalInfo) }));

/** The page every unknown URL gets (404.html), rendered at a path no page uses. */
export const notFound = {
  path: '/__not-found__',
  title: pageTitle({ path: '*', name: 'Page not found' }, personalInfo),
};

const toString = async (stream) => {
  let html = '';
  for await (const chunk of stream) html += chunk;
  return html;
};

// `prerender` (unlike renderToString) waits for the lazy page to load, so the
// HTML holds the page itself rather than the loading spinner. `url` includes
// the deployment base, as the browser's would.
export const render = async (url) => {
  const { prelude } = await prerenderToNodeStream(
    <React.StrictMode>
      <ErrorBoundary>
        <ThemeContextProvider>
          <App location={url} />
        </ThemeContextProvider>
      </ErrorBoundary>
    </React.StrictMode>,
  );
  return toString(prelude);
};
