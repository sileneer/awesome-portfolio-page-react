import { withBase } from './withBase';

// All bundled portfolio images/documents are discovered here. JSON paths mirror
// src/assets (e.g. /companies/acme.svg); Vite provides hashed, base-aware URLs.
const imports = import.meta.glob('../assets/**/*.{avif,gif,ico,jpeg,jpg,png,svg,webp,pdf}', {
  eager: true, query: '?url', import: 'default',
});
const bundledAssets = Object.fromEntries(
  Object.entries(imports).map(([file, url]) => [file.replace('../assets', ''), url]),
);

// Bundled photos and screenshots also come in a few widths (`?responsive`, see
// vite.config.js), so a phone does not download a desktop-sized file for a
// small box. The original stays the `src`.
const srcsets = import.meta.glob('../assets/**/*.{jpeg,jpg,png,webp}', {
  eager: true, query: '?responsive', import: 'default',
});
const bundledSrcSets = Object.fromEntries(
  Object.entries(srcsets).map(([file, srcset]) => [file.replace('../assets', ''), srcset]),
);

/** The `srcset` for a bundled raster image, or undefined (pair it with `sizes`). */
export const resolveSrcSet = (source) => {
  if (!source || /^(https?:|data:|blob:|\/\/|#)/i.test(source)) return undefined;
  return bundledSrcSets[source.startsWith('/') ? source : `/${source}`] || undefined;
};

export const resolveAsset = (source) => {
  if (!source || /^(https?:|data:|blob:|\/\/|#)/i.test(source)) return source;
  const path = source.startsWith('/') ? source : `/${source}`;
  // Also supports custom files in public/, without page-specific maps.
  return bundledAssets[path] ?? withBase(path);
};
