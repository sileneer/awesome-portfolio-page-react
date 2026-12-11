import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/**
 * False while React hydrates the prerendered HTML (and on the server), true
 * once the page runs in the browser. For the few things that must not act on
 * the server's view of the page, e.g. undoing the theme class index.html set.
 */
export const useHydrated = () => useSyncExternalStore(noop, () => true, () => false);

/* global __BUILD_YEAR__ */
// The year the site was built (vite.config.js `define`); undefined in tests.
const BUILD_YEAR = typeof __BUILD_YEAR__ === 'number' ? __BUILD_YEAR__ : undefined;

/**
 * The current year for text on the page (the footer's ©, years of
 * experience). While hydrating it is the build year, so the prerendered HTML
 * matches; a page built last year shows this year's figure once it runs.
 */
export const useCurrentYear = () => {
  const hydrated = useHydrated();
  return hydrated || BUILD_YEAR === undefined ? new Date().getFullYear() : BUILD_YEAR;
};
