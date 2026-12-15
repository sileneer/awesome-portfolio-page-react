// Extends Vitest's `expect` with jest-dom matchers (toBeInTheDocument,
// toHaveAttribute, etc.) for all component tests. Wired in via
// `test.setupFiles` in vite.config.js.
import '@testing-library/jest-dom';

// jsdom lacks a few browser APIs that Liquid Glass UI and UI SDK reach for.
// Minimal stubs keep components on their plain-CSS fallback path, exactly as a
// browser without WebGL2 would render them.

if (!('IntersectionObserver' in globalThis)) {
  class IntersectionObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }
  globalThis.IntersectionObserver = IntersectionObserver;
}

if (!('ResizeObserver' in globalThis)) {
  class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  globalThis.ResizeObserver = ResizeObserver;
}

if (!globalThis.matchMedia) {
  globalThis.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false;
    },
  });
}

// No canvas backend in jsdom: report "no context", which is the library's
// no-WebGL2 fallback (and silences jsdom's "not implemented" error).
HTMLCanvasElement.prototype.getContext = () => null;

// UI SDK's documented jsdom stubs (node_modules/@ui-sdk/core/skills/ui-sdk/
// references/testing.md). Assigned, not `??=`: jsdom has some of them without
// the parts that matter. Popups open in the top layer, which jsdom lacks.
HTMLElement.prototype.showPopover = function showPopover() {};
HTMLElement.prototype.hidePopover = function hidePopover() {};
Element.prototype.getAnimations = () => [];
Element.prototype.scrollIntoView = function scrollIntoView() {};
Element.prototype.checkVisibility = () => true;
document.elementFromPoint = () => null;
document.elementsFromPoint = () => [];
document.head.append(
  Object.assign(document.createElement('style'), { textContent: '[popover] { display: block !important }' }),
);
if (!Element.prototype.animate) {
  Element.prototype.animate = () => ({
    finished: Promise.resolve(), cancel() {}, finish() {}, play() {}, pause() {}, reverse() {},
    addEventListener() {}, removeEventListener() {}, onfinish: null, playState: 'finished',
  });
}

if (!globalThis.CSS) globalThis.CSS = {};
if (typeof globalThis.CSS.supports !== 'function') globalThis.CSS.supports = () => false;
if (typeof globalThis.CSS.escape !== 'function') globalThis.CSS.escape = (value) => String(value).replace(/[^\w-]/g, (c) => `\\${c}`);
