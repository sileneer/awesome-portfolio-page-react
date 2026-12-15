# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [3.0.0] - 2026-12-15

### Changed
- **The whole UI is rebuilt on [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)**
  (WebGL glass components, vendored verbatim into `src/components/liquid-glass/`)
  on **Tailwind CSS v4**. Material-UI, Emotion and Framer Motion are removed. (#95)
- Every page is redesigned. Each page has its own light: a palette that tints
  the wallpaper, ribbons and glow tiles (`light-*` classes on `<html>`). Home is a
  bento grid (current role, featured project, a skills marquee, a contact tile);
  Projects are wide case-study cards; the Résumé is a dated timeline with a
  skills cloud; Research has a featured-work spotlight; Contact sets your email
  large with a one-press glass copy action; the 404 page offers the real pages.
- Glass throughout: a header with page links (a bottom dock on phones) and
  in-page navigators (`GlassButtonGroup`), `GlassCard` stat cards, `GlassTabs`
  skill categories, a `GlassSelect` project filter, a `GlassDialog` project
  gallery, and toast confirmations for copied details.
- Switching between light and dark mode now turns the page behind a wave of
  colour (`sweepPage`); the theme is applied as a `.dark` class before first paint.
- Page titles pair Geist with an Instrument Serif italic accent word; body text
  is Geist and Geist Mono. A back-to-top button is added.
- One visual system across pages: a hairline page frame, section headings
  under a hairline rule, quiet hairline panels, neutral tag pills, stat cards
  with icons (two-up on phones), and glow tiles with their content set
  directly on the colour. Certifications and awards are compact lists.
- The header's page links work like Liquid Glass tabs: the current page is a
  white pill, and moving to another page slides it there as a glass lens
  that bends the labels it passes.
- The header mark shows your profile photo (`personalInfo.photo`), falling back
  to your initials. The colour band behind stat cards and the frame of light
  around the Home portrait are blurred into soft glows, and Home's project and
  technology counts no longer carry a "+".
- The Résumé is redesigned: experience and education read as one ledger
  (dates in a margin column, the current role marked, highlights in two
  columns), languages and interests move into the sticky aside beside the
  section nav, the skills tile gains a headline count, and certifications and
  awards share one "Recognition" panel.
- The Research page is redesigned to match the Résumé: stats under the
  intro, the section nav first in the sticky aside, and publications (by
  year) and research projects in the same ledger as experience and
  education, each title set over its venue or group in serif italic. The
  ledger is a shared primitive, `src/components/ui/Ledger.jsx`.
- The theme button is now a light ↔ dark switch, so every press changes the
  page and plays the wave of colour, going light as well as going dark. The
  site still follows your system theme until you press it.
- The design-system layer moved from `src/theme/` (MUI theme, tokens, `sx`
  variants) to colour tokens in `src/index.css` plus Tailwind primitives in
  `src/components/ui/` (`Container`, `Panel`, `Pill`, `Label`, `GlassStats`,
  `InPageNav`, `FilterSelect`, `EmptyState`, `AvailabilityDot`). `StatItem`,
  `IconTile`, `StatBand` and `FilterBar` are gone.
- Adds the `@/` import alias (Vite + `jsconfig.json`), UI SDK
  (`@ui-sdk/core`, `@ui-sdk/react`, pinned) and jsdom stubs for UI SDK, canvas
  and the Web Animations API in `src/setupTests.js`.
- A design and accessibility audit pass across every page, light and dark,
  desktop and phone:
  - Every control shows the site's one focus ring, glass buttons, the theme
    switch and the header mark included (they showed none before).
  - Text on glow tiles reaches 4.5:1: overlines, secondary lines and the
    Résumé's unselected skill tabs are darker, and the italic accent word takes
    a share of the text colour over a glow. The projects' "View" button is
    dark tinted glass, legible over any screenshot.
  - The header's page tabs are one stop in the Tab order; the arrow keys,
    Home and End move between pages.
  - Home's skills belt has a pause button; paused, it becomes a still list
    with every skill readable. It also stops while off screen.
  - Inner page titles say what the page holds (for example
    "Projects: selected work and case studies | Name").
  - The message field and the subject field have edges of at least 3:1; copy
    buttons have tooltips; link names start with their visible text; form
    controls have names; headings balance their lines and paragraphs avoid
    one-word last lines; taps on controls no longer wait for a double-tap zoom.
  - Smaller fixes: the portrait loads first, the first project screenshot is
    not lazy, nested corners are concentric, and the decorative 404 numerals
    no longer sit behind the title on phones.
  - `Label` takes `onGlow` and `Pill` takes `size`: `cn` only joins class
    names, so a colour or size passed in `className` did not reliably win.
- A second design audit pass ([Pixelwise](https://pixelwise.z.tools/)):
  - **Pages are prerendered at build time.** `npm run build` now writes
    `index.html`, `resume.html`, `projects.html`, `research.html`,
    `contact.html` and `404.html` with the page's content, title and
    canonical URL already in the HTML (`scripts/prerender.mjs`,
    `src/entry-server.jsx`), and the browser hydrates them. Crawlers and
    link previews see each page, and the largest image starts loading
    before any script runs. GitHub Pages serves `404.html` for unknown
    addresses with a real 404 status; the old redirect page and its
    decoding script in `index.html` are gone.
  - `vite` and `vite preview` answer 404 for addresses that are not pages,
    as GitHub Pages does, instead of a soft 404.
  - Photos and screenshots under `src/assets/` are served in several widths
    (`srcset`, through `vite-imagetools`), so phones download smaller files.
  - Fewer type sizes and one shadow scale: overlines and tag pills are 12 px,
    the header links 15 px; surfaces take a hairline shadow and floating
    glass the library's own `shadow-glass` (stronger in dark mode, where a
    pale shadow vanished).
  - Icons keep a 1.5 px stroke at every size; titles that start with a
    straight stem sit on the text edge optically.
  - On phones the Résumé and Research facts (languages, interests, research
    areas, profile links) follow the main column in reading order as well as
    on screen; stat cards lead with their label.
  - The Contact page's copy button is a plain tinted glass button that
    confirms with a toast; both form fields have edges of at least 3:1.
  - The current year (footer, years of experience) is the build year while
    the page hydrates, then the real year.

### Removed
- **Breaking:** portfolios with code changes need to move them across.
  Material-UI, Emotion and Framer Motion are gone, `src/theme/` and the
  `StatItem`, `IconTile`, `StatBand` and `FilterBar` components are removed,
  and pages are built from Tailwind CSS v4 utilities, the tokens in
  `src/index.css` and the primitives in `src/components/ui/`. Portfolio JSON
  files need no changes.
- **Breaking:** the redirect page `public/404.html` is removed. `npm run build`
  now prerenders one HTML file per page plus `404.html`, so a host other than
  GitHub Pages must serve `<page>.html` for `/<page>` and `404.html` for
  unknown paths.

## [2.4.0] - 2026-12-10

### Added
- Automated releases: every merge to `master` opens or updates a release PR with
  the version bump (from conventional commits) and the changelog, drafted from the
  commit messages and the hand-written notes. Merging it tags the release and
  publishes it with the built site. PR titles into `master` are checked for
  conventional-commit format.
- Research and publications page with featured work, year groups, explicit statuses,
  abstracts, citation copying, resource links, research projects, and an optional
  Home preview (#61).
- Optional company logos on experience entries, with a fallback for failed images (#61).
- Design-system layer: `src/theme/tokens.js` (radii, type, motion, touch targets,
  button heights, icon sizes, page spacing), `src/theme/variants.js` (shared card,
  hover, CTA-gradient and focus-ring styles) and `src/theme/index.js` (the theme body,
  moved out of `App.jsx`) (#64).
- Shared UI primitives in `src/components/ui/`: `Label`, `IconTile`, `EmptyState`,
  `InPageNav` (with scrollspy), `StatBand`, `AvailabilityDot`, `FilterBar` and
  `FilterSelect` (#64).
- A 404 page for unknown URLs. It names the missing path and links to Home and every
  other page, instead of silently redirecting to Home (#87).
- `npm run deploy` publishes the site to GitHub Pages, with documentation on how to
  use it (#40).
- The browser tab title updates to match the current page on navigation (#40).
- SEO and social-sharing meta tags are generated at build time from your portfolio
  JSON (#40).
- Public assets are bundled with hashed filenames, with a fallback that resolves
  custom paths against the deployment base (#49, #50).
- Optional schema fields for richer CV data.

### Changed
- **Breaking:** Node 20 (end-of-life) is no longer supported. `engines` now requires
  `^22.22.2 || ^24.15.0 || >=26.0.0`, and CI tests Node 22 and 24. The vitest 5 /
  jsdom 31 toolchain cannot run on Node 20 (#87).
- Shared page-introduction and eyebrow styling across all five pages (#61).
- Centralized asset discovery and URL resolution for portraits, CVs, project images,
  company logos, and research resources, including deployment sub-paths.
- Unified the page-title, section-title, icon, button, overline, empty-state,
  in-page-navigation, stat-band, card-surface, hover-lift and focus-ring scales
  across all pages (#64).
- The bottom safe area for the fixed navigation dock is now defined in one place,
  and the vestigial 96px top padding on interior pages is gone.
- Contributor agent instructions (`AGENT.md`) are now part of the repository instead
  of gitignored, so contributors' agents share the same project conventions (#87).
  `.gitignore` also covers `*.local` and `.superpowers/`.
- README project structure and theming guide point at `src/theme/` instead of
  `App.jsx`.
- `package.json` declares `"type": "module"` and the Vite config imports its plugin
  with an explicit `.js` extension, which removes the config-loader warnings printed
  on every build and test run.
- The template's profile photo is re-encoded as an 800px JPEG, cutting it from
  637 KB to 43 KB (#40).
- `npm run lint` now reports unused component imports; only legacy `import React`
  lines remain exempt from `no-unused-vars` (#40).
- Updated dependencies: framer-motion 15, morphicons 2, MUI 9.6, React 19.3,
  vitest 5, jsdom 31 and @testing-library/jest-dom 8, plus the npm-and-yarn group
  upgrade (#87) and `browserslist` 4.28.5 → 4.29.6, `brace-expansion` 5.0.7 → 5.1.4,
  `source-map-js` 1.2.1 → 1.3.0, `undici` 7.29.0 → 7.30.5,
  `baseline-browser-mapping` 2.10.42 → 2.11.41, `zod` 4.4.3 → 4.6.7,
  `vite` 8.2.2 → 8.4.2, `minimatch` 10.2.5 → 10.2.6, `cross-spawn` 7.0.6 → 7.1.2
  (#73, #75, #76, #77, #78, #79, #80, #81, #82, #83, #84, #85).

### Fixed
- Direct page links in the GitHub Pages demo preserve the repository sub-path (#61).
- The template's demo photo and website link resolve correctly when the site is
  deployed under a sub-path.
- Home portrait glow no longer causes horizontal overflow at narrow widths.
- Header statistics wrap correctly with the installed MUI layout API.
- Secondary text now renders at the intended muted contrast. MUI v9 matches only
  the `textPrimary`/`textSecondary` colour variants, so `color="text.secondary"`
  was silently ignored and 39 call sites site-wide kept full primary contrast;
  all of them now express the colour through `sx`.
- The Home hero subtitle's accent colour applies as intended, for the same reason.
- Primary call-to-action buttons stay legible in dark mode: the gradient now stays
  within one colour family, instead of putting dark text on the far end of a
  two-hue gradient at roughly 2.4:1.
- `variant="outlined"` chips are genuinely transparent instead of inheriting the
  filled chip background.
- React no longer logs unknown-prop warnings: the `alignItems` and `flexWrap`
  props that leaked to the DOM now live in `sx`.
- Touch targets below 44px were raised across the project filter chips, credential
  links, contact details and in-page navigation.
- `npm run lint` no longer fails for contributors who have the gitignored `plans/`
  or agent folders on disk.

## [2.3.0] - 2026-08-30

Icon-system and accessibility-polish release. All icons now render through
[morphicons](https://www.morphicons.com/) with Lucide icon data, the theme
toggle spring-morphs between states, and a UI/UX audit landed WCAG AA fixes.
No data or schema changes — existing `*.json` files work unchanged.

### Added
- **Morphing icon system**: all icons render through a shared `AppIcon`
  wrapper (`MorphIcon` from `morphicons/react`, icon data from the `lucide`
  package). Any icon can spring-morph into any other; the nav theme toggle
  morphs sun → moon → sun-moon as you cycle light/dark/system.
- **Dynamic `theme-color`**: the mobile browser chrome now follows the active
  theme (dark `#0f172a` / light `#f8fafc`) instead of staying dark.
- **Brand-tinted text selection** (`::selection`) and a consistent global
  `:focus-visible` keyboard-focus ring for links, buttons, and
  `role="button"` widgets.

### Changed
- **`@mui/icons-material` removed** in favour of morphicons + Lucide data
  (brand icons ship locally as compatible IconNode data). The bundle is
  ~80 KB raw smaller than the MUI-icons build.
- **Fluid heading type scale**: `h1`–`h3` use `clamp()` so headings scale
  smoothly across viewports instead of jumping at a single breakpoint.
- **Firefox scrollbar styling** via `scrollbar-width`/`scrollbar-color`
  (previously WebKit-only).

### Fixed
- **Light-mode accent now passes WCAG AA.** `primary.main` moved from
  `#0891b2` to `#0e7490` — the old value only reached 3.3–3.7:1 against the
  light surfaces, failing the 4.5:1 minimum for primary-coloured links, chips,
  and the white label on every gradient button. The theme also sets
  `contrastThreshold: 4.5`, so `getContrastText` no longer returns white for
  normal-sized text at ~3.7:1. Dark mode was already compliant and is
  unchanged.
- **Bottom navigation meets the 44×44 touch-target minimum** — the mobile
  icon buttons were 36×36, and they are the only navigation on small screens.
- **Fonts load in parallel with the bundle.** The Google Fonts request moved
  from an `@import` inside `index.css` to a `<link>` in `index.html`; an
  `@import` in bundled CSS is invisible to the preload scanner, so the font
  fetch was queued behind the JS bundle and the existing `preconnect` hints
  could not help.
- **`100dvh` replaces `100vh`** on the app shell and all four pages, so the
  full-height sections are not clipped by mobile browser chrome.
- **Smooth scrolling respects `prefers-reduced-motion`.** The route-change and
  scroll-to-top handlers passed `behavior: 'smooth'` explicitly, which
  overrode the reduced-motion guard in `index.css`; they now inherit it.
- **"Available" indicators are theme-aware** — the hard-coded `#00e676` green
  became a `success` palette colour, adapting to light/dark mode.

## [2.2.0] - 2026-07-06

Template-polish release. SEO/social metadata is now generated from the JSON
data files at build time, the browser tab title follows the current page,
deployment to GitHub Pages is one command, and the repo gains lint + CI.
No data or schema changes — existing `*.json` files work unchanged (the demo
profile photo changed extension; `personalInfo.photo` already points wherever
you like).

### Added
- **Build-time SEO metadata**: `index.html`'s title, description, Open Graph /
  Twitter cards, and Person JSON-LD are now generated from `personalInfo.json`
  and `resume.json` by a small Vite plugin — crawlers see your data, not the
  demo identity. Runs in dev and build.
- **Per-page document titles**: the browser tab now reads "Projects | <name>"
  etc., updating on navigation.
- **`npm run deploy`**: builds and publishes to the `gh-pages` branch.
- **ESLint** (flat config, react-hooks + react-refresh rules) and
  **`npm run lint`**.
- **CI**: GitHub Actions workflow running lint, tests, and build on pushes
  and pull requests.

### Changed
- Demo profile photo re-encoded from a 637 KB 1080px PNG to a 43 KB 800px
  JPEG (it doubles as the social-share image).
- Testing libraries moved from `dependencies` to `devDependencies`.

### Fixed
- **Light-mode accent now passes WCAG AA.** `primary.main` moved from
  `#0891b2` to `#0e7490` — the old value only reached 3.3–3.7:1 against the
  light surfaces, failing the 4.5:1 minimum for primary-coloured links, chips,
  and the white label on every gradient button. The theme also sets
  `contrastThreshold: 4.5`, so `getContrastText` no longer returns white for
  normal-sized text at ~3.7:1. Dark mode was already compliant and is
  unchanged.
- **Bottom navigation meets the 44×44 touch-target minimum** — the mobile
  icon buttons were 36×36, and they are the only navigation on small screens.
- **Fonts load in parallel with the bundle.** The Google Fonts request moved
  from an `@import` inside `index.css` to a `<link>` in `index.html`; an
  `@import` in bundled CSS is invisible to the preload scanner, so the font
  fetch was queued behind the JS bundle and the existing `preconnect` hints
  could not help.
- **`100dvh` replaces `100vh`** on the app shell and all four pages, so the
  full-height sections are not clipped by mobile browser chrome.
- **Smooth scrolling respects `prefers-reduced-motion`.** The route-change and
  scroll-to-top handlers passed `behavior: 'smooth'` explicitly, which
  overrode the reduced-motion guard in `index.css`; they now inherit it.

### Removed
- `@testing-library/user-event` (unused).
- Dead `browserslist` config (CRA leftover — Vite doesn't read it).
- `keywords` meta tag (ignored by search engines).
- Runtime meta-description update in `App.jsx` (baked in at build time now).

### Fixed
- Stale `theme-color` (`#09090b` → `#0f172a`, the actual dark background).

### Security
- N/A

---

## [2.1.0] - 2026-06-21

Feature release. Restores résumé content that existed in the data and schema but
stopped rendering after the 2.0.0 migration, redesigns the Résumé, Projects, and
Contact pages around one shared design language, and adds an accessibility and
consistency pass across the site. No data or schema changes — existing `*.json`
files work unchanged.

### Added
- **Restored résumé sections**: professional `summary`, per-role `location` and
  `achievements`, and full **Education**, **Certifications**, **Awards**, and
  **Interests** sections. These fields were already present in `resume.json`,
  the zod schema, and the docs, but no component rendered them.
- **Résumé page**: a sticky in-page section navigation (desktop) with
  IntersectionObserver scrollspy and smooth-scroll anchors that respect
  `prefers-reduced-motion`; an intro band with at-a-glance stats (years of
  experience, roles, skills, certifications); and a single-rail experience
  timeline.
- **Languages** section on the Résumé page, sourced from
  `personalInfo.languages` (previously not rendered anywhere).
- **Projects page**: an intro band with project and technology counts; `role`
  and `duration` surfaced on each card; a rich project detail dialog (gallery +
  description + role/duration + technologies + links) replacing the
  screenshot-only lightbox; and a "Showing X of Y" count while filtering.
- **Contact page**: `contact.alternateEmail` surfaced as a second contact
  method, with copy-to-clipboard on phone and alternate email (previously
  email only).
- **Error boundary**: malformed `src/data` JSON or an unknown `navigation.json`
  component now shows a readable message instead of a blank screen.
- **Tests**: component tests for the Résumé, Projects, Contact, and Home pages,
  a unit test for the years-of-experience helper, and jest-dom wiring
  (`src/setupTests.js`).

### Changed
- **Heading hierarchy (all pages)**: each page now has exactly one `<h1>`, and
  value/label text that MUI was silently rendering as `<h6>` (the `subtitle1`
  and `h6` variants default to an `<h6>` tag) is now non-heading text — fixing
  the document outline for screen readers.
- **Contact page** aligned with the rest of the site: a left-aligned hero, the
  shared icon-chip section-heading style, and a balanced two-column layout for
  contact methods and social links.
- **Badges** for Skills, Languages, and Interests unified into one consistent
  soft-tint pill style (previously inconsistent sizes and treatments).
- **Shared components**: `SectionHeading`, `StatItem`, and a `yearsOfExperience`
  helper were extracted to `src/components` / `src/utils` and reused across
  pages so they cannot drift apart.
- **Languages** moved from the Home hero to the Résumé page.

### Removed
- Redundant "View details" button on project cards — the card image (with its
  hover affordance) opens the detail dialog, which carries the external link.

### Fixed
- The project detail dialog now plays its close transition instead of snapping
  shut.
- Home stat values no longer show "0+" when a count is zero.
- `aria-current` added to the active Résumé section-nav link.
- The footer heart icon now exposes its "love" label to assistive tech
  (`titleAccess` instead of an ignored `aria-label`).
- Stale `public/index.html` reference in `src/index.jsx` corrected to
  `index.html` (post-Vite).

### Security
- N/A

---

## [2.0.0] - 2026-05-20

Major release. This version refreshes the Contact page, introduces a
three-state theme system, and standardises the site-wide motion language.
It also removes a long-standing dead field from the contact schema, so a
clean upgrade may require minor edits to `contact.json` if the legacy field
was set.

### Added
- Three-state theme preference: `light`, `dark`, and `system`. The toggle
  in the floating nav now cycles through all three states. When set to
  `system`, the page follows `prefers-color-scheme` live via `matchMedia`,
  so flipping the OS theme updates the app without a reload.
- Contact page **stat strip**: typical reply time, location, and a live
  availability pill (visually paired with the HomePage availability
  indicator), all in a three-cell card with parallel structure.
- Contact page **featured email card**: avatar + email value + two CTAs
  (`Copy address`, `Email me`) on a single horizontal row that spans the
  contact card's full width.
- Optional `contact.responseTime` field (string, max 40 chars) — surfaced
  on the stat strip; falls back to "Within 24 hours" when unset.
- HomePage statistic cards refactored to individual hover-lift cards with
  gradient values and motion-spring entry animations.

### Changed
- **Default theme behaviour**: new visitors with no stored preference now
  follow their OS theme instead of defaulting to dark. The hard fallback
  is light if `matchMedia` is unavailable.
- **Contact page layout**: stat strip and contact card both span the same
  full container width for visual consistency.
- **Animation language**: card-entry physics are unified across pages
  using spring `(stiffness: 80, damping: 15)`. The Projects grid now uses
  `whileInView` (scroll-triggered) instead of eager `animate`, so cards
  below the fold animate as they enter the viewport.
- **Theme context API**: `mode` is now a derived value (`'light' | 'dark'`)
  computed from `preference` (`'light' | 'dark' | 'system'`) and the OS
  state. `toggleTheme` is replaced by `setPreference(value)` and
  `cyclePreference()`. Components that read only `mode` are unaffected.
- Build/dev tooling references updated: this project runs on **Vite**
  (`npm start` serves at `http://localhost:5173`), replacing the original
  Create React App references in the README.
- Page component file extensions are `.jsx`, reflected in the README's
  project structure section.

### Removed
- **Contact form** (`name` / `email` / `message` mailto-form, draft
  persistence, validation, character counter, honeypot, mailto-failure
  detection). The featured email card with `Email me` covers the same
  use case via a single `mailto:` link.
- **`contact.calendly`** field. The field was documented in v1.x but was
  never read by any component. The zod schema and docs no longer mention
  it. Existing `calendly` values in `contact.json` are silently ignored
  (the contact schema is in `strip` mode), so this is non-blocking for
  upgrades.

### Fixed
- Temporal dead zone error in `HomePage.jsx`: `primarySoft` and
  `secondarySoft` were referenced inside the `stats` useMemo before their
  `const` declaration. Declarations hoisted above first use.
- Misleading `cursor: pointer` on HomePage stat cards (cards aren't
  clickable; cursor signalled false affordance).
- Inconsistent `+` suffix on HomePage stat values: `Projects Completed`
  now shows `N+` to match `Years Experience` and `Technologies Mastered`.
- Documentation referenced `localhost:3000` (CRA default) instead of
  Vite's `5173`; "Built with Create React App" in acknowledgments
  replaced with Vite.
- `docs/PORTFOLIO_DATA_STRUCTURE.md` was missing the new `responseTime`
  field; now documented alongside the other contact-section fields.

### Security
- N/A

---

## [1.0.0] - 2025-10-09

### Added
- Initial release of the portfolio website
- Responsive Material-UI based design
- Portfolio data structure with support for:
  - Personal information and bio
  - Skills and technologies
  - Work experience
  - Projects showcase
  - Education history
  - Contact information
- React 19 implementation
- GitHub Pages deployment support

### Changed
- N/A

### Deprecated
- N/A

### Removed
- N/A

### Fixed
- N/A

### Security
- N/A

---

## Template for Future Releases

## [Unreleased]

### Added
- New features go here

### Changed
- Changes to existing functionality

### Deprecated
- Soon-to-be removed features

### Removed
- Removed features

### Fixed
- Bug fixes

### Security
- Security updates
