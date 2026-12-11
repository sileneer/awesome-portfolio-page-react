/**
 * Theme Context
 *
 * Two-level model:
 *   - `preference` is what the USER picked: 'light' | 'dark' | 'system'.
 *     Persisted to localStorage. Default 'system'.
 *   - `mode` is what gets RENDERED: 'light' | 'dark'. Derived from
 *     preference (and the OS, when preference === 'system').
 *
 * Consumers that pick colours read `mode`. The toggle UI reads
 * `preference` and calls `cyclePreference` / `setPreference`.
 *
 * `'system'` follows the OS theme live via `matchMedia`. Switching to
 * 'light' or 'dark' is an explicit override that ignores the OS until
 * the user picks 'system' again.
 */

import React, { createContext, useMemo, useLayoutEffect, useCallback, useSyncExternalStore } from 'react';
import PropTypes from 'prop-types';
import { useHydrated } from '../utils/useHydrated';

const STORAGE_KEY = 'themeMode';
const SYSTEM_DARK_QUERY = '(prefers-color-scheme: dark)';
const PREFERENCE_CYCLE = ['light', 'dark', 'system'];
const VALID_PREFERENCES = new Set(PREFERENCE_CYCLE);

const getStoredPreference = () => {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    return VALID_PREFERENCES.has(v) ? v : null;
  } catch {
    return null;
  }
};

// Both inputs live outside React — the stored choice and the OS setting — so
// they are read through useSyncExternalStore. Its server snapshot is what the
// prerendered HTML was built with ('system', light), so hydration matches and
// the real theme follows straight after. (The page's colours never wait for
// this: index.html sets the theme class before the first paint.)

// The stored choice. Where storage is unavailable, the choice lives in memory.
let memoryPreference = null;
const preferenceListeners = new Set();
const readPreference = () => getStoredPreference() ?? memoryPreference ?? 'system';
const writePreference = (next) => {
  try {
    localStorage.setItem(STORAGE_KEY, next);
    memoryPreference = null;
  } catch {
    memoryPreference = next;
  }
  preferenceListeners.forEach((listener) => listener());
};
const subscribePreference = (listener) => {
  preferenceListeners.add(listener);
  // Another tab's choice applies here too.
  const onStorage = (event) => { if (event.key === STORAGE_KEY) listener(); };
  window.addEventListener('storage', onStorage);
  return () => {
    preferenceListeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
};

// The OS setting, followed live.
const getSystemMode = () => {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia(SYSTEM_DARK_QUERY).matches ? 'dark' : 'light';
};
const subscribeSystem = (listener) => {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(SYSTEM_DARK_QUERY);
  mq.addEventListener?.('change', listener);
  return () => mq.removeEventListener?.('change', listener);
};

const serverPreference = () => 'system';
const serverSystemMode = () => 'light';

export const ThemeContext = createContext({
  mode: 'light',
  preference: 'system',
  setPreference: () => {},
  cyclePreference: () => {},
});

export const ThemeContextProvider = ({ children }) => {
  const preference = useSyncExternalStore(subscribePreference, readPreference, serverPreference);
  const systemMode = useSyncExternalStore(subscribeSystem, getSystemMode, serverSystemMode);

  const mode = preference === 'system' ? systemMode : preference;
  const hydrated = useHydrated();

  // The rendered mode is a class on <html>: Tailwind's `dark:` variant and
  // Liquid Glass both read it. A layout effect, so a `flushSync` theme change
  // (the theme toggle's page sweep) lands inside the same view transition.
  // Not while hydrating: `mode` is then the server's, and the class index.html
  // set before the first paint is already right.
  useLayoutEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle('dark', mode === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', mode === 'dark' ? '#06070b' : '#f5f4f1');
  }, [mode, hydrated]);

  const setPreference = useCallback((next) => {
    if (VALID_PREFERENCES.has(next)) writePreference(next);
  }, []);

  const cyclePreference = useCallback(() => {
    const idx = PREFERENCE_CYCLE.indexOf(readPreference());
    writePreference(PREFERENCE_CYCLE[(idx + 1) % PREFERENCE_CYCLE.length]);
  }, []);

  const contextValue = useMemo(
    () => ({ mode, preference, setPreference, cyclePreference }),
    [mode, preference, setPreference, cyclePreference],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
};

ThemeContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
