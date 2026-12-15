/**
 * Application entry point.
 *
 * The build prerenders every page into its own HTML file (scripts/prerender.mjs),
 * marking the root with the page it holds (`data-route`). When that is the
 * page the router will show here, React hydrates the HTML in place: nothing
 * on screen is replaced. Otherwise (the dev server, a build without
 * prerendering) the app renders from scratch.
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { ThemeContextProvider } from './context/ThemeContext';
import ErrorBoundary from './components/ErrorBoundary';
import navigation from './data/navigation.json';

const container = document.getElementById('root');

// Portfolio JSON is validated during App render (see validatePortfolioData),
// so the ErrorBoundary can surface a readable message instead of a blank screen.
const app = (
  <React.StrictMode>
    <ErrorBoundary>
      <ThemeContextProvider>
        <App />
      </ThemeContextProvider>
    </ErrorBoundary>
  </React.StrictMode>
);

// The page this URL shows: its navigation.json path, or '*' for "not found".
const currentRoute = () => {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const { pathname } = window.location;
  const path = (pathname.startsWith(base) ? pathname.slice(base.length) : pathname).replace(/\/+$/, '') || '/';
  return navigation.menuItems.some((item) => item.path === path) ? path : '*';
};

if (container.dataset.route && container.dataset.route === currentRoute()) {
  ReactDOM.hydrateRoot(container, app);
} else {
  container.replaceChildren();
  ReactDOM.createRoot(container).render(app);
}
