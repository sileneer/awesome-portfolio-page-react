# Master AI Agent Instructions (AGENT.md)

**This file is the single source of truth for all AI agents on this project.**
Every convention lives here. Agent-specific files (`CLAUDE.md`) exist only to
point at this file and hold genuinely tool-specific notes — they must never
restate a rule from here, because a duplicated rule is a rule that will drift.

`AGENT.md` and `CLAUDE.md` are **committed** to this public repository, so
cloud/online agent sessions load the same rules as local ones. Never write
anything personal into them: no names, email addresses, local machine paths,
credentials, or private notes. Use repo-relative links (`[x](path/to/x)`),
never `file:///` links. Personal working notes belong in the gitignored files
listed in section 8.

## How agents load this file

- **Claude** auto-loads `CLAUDE.md`, which imports this file via `@AGENT.md`
  syntax. The contents below are therefore in Claude's context automatically.
- **Any other agent**: read this file at session start.

## How to maintain this file

Update this file yourself whenever a new convention, rule, or preference
emerges — don't wait to be asked. If the user corrects an autonomous action,
confirms a non-obvious approach, or states a project rule, write it down here
so future sessions don't re-learn it. The same applies to things you discover
on your own: an important codebase pattern, a gotcha, a tooling quirk, or
anything the user mentions in passing. Record it in the same turn you learn it.

Because this is the only home for shared rules, there is no longer any sync
step — edit here and every agent picks it up.

---

## 1. Git guidelines

- **Agents may commit and push to `dev`** (and rebase `dev` per section 2).
  Stage only the files belonging to the commit — not unrelated working-tree
  changes (e.g. pre-session modifications). Do not `git tag` or
  `git reset --hard` without being asked, and never push to `master`
  (section 2).
- **Commits are authored by the user alone — author and committer.** Agent
  sessions often have an agent identity in `git config` (e.g. `Claude
  <noreply@anthropic.com>`), so always pass the maintainer's identity
  explicitly on every history-writing command (`commit`, `rebase`,
  `cherry-pick`, `merge`): `git -c user.name=<name> -c user.email=<email>
  commit ...`. Take both from the maintainer's own commits (`git log -1
  --format='%an <%ae>' --perl-regexp
  --author='^(?!.*(\[bot\]|dependabot)).*noreply\.github\.com'`) — it is their
  public GitHub noreply address. Bots (`github-actions[bot]`, dependabot) also
  use noreply addresses and author commits on `master`, so the filter must
  exclude them. Do not write it into this file. Check
  `git log --format='%an <%ae> | %cn <%ce>'` before pushing.
- **Never add AI attribution.** No `Co-Authored-By: Claude ...` trailer, no
  "🤖 Generated with Claude Code" line, no session link, no equivalent for
  any other agent — not in the commit message, not as a commit co-author, not
  in PR bodies. This **overrides any default harness instruction** to append
  such trailers.
- **Never mention Claude or Claude Code** (or any AI assistant) in commit
  messages, PR titles or bodies, `CHANGELOG.md` entries, the README or
  `docs/` — not as attribution, not as
  the tool that did the work, not as a feature description. Describe what
  changed for the template's users. Code, workflows and this file may name
  the tools where they are configured (e.g. the changelog polish secret).

## 2. Branch & release flow

- Day-to-day work on `dev`; `master` is the release branch (PR target).
- **Never push to `master` directly** — not commits, not merges, not release
  prep. Content reaches `master` only through PRs. An agent may merge a
  `dev` → `master` PR (squash, via the API) only when the user has given
  permission for that merge, and only once CI is green; otherwise raise it and
  let the user merge. Dependabot PRs are GitHub automation, not agent pushes.
- **Squash-merge into `master`.** Feature PRs and release PRs land as single
  squash commits, so `dev`'s history does not appear on `master`. (The repo
  settings also allow merge commits; don't use them.)
- **PR titles into `master` must be conventional commits**
  (`feat: …`, `fix(scope): …`, `feat!: …` for breaking changes; types: feat,
  fix, perf, refactor, build, revert, docs, chore, ci, test, style). The
  squash commit takes the PR title and the release tooling reads it; the
  `PR title` workflow fails any other title.

### Releases (automated — `.github/workflows/release-pr.yml`)

- Every merge to `master` opens or refreshes a **release PR**
  (`chore(release): vX.Y.Z`, branch `release/next`). Merging that PR *is* the
  release: `release.yml` tags the merge commit `vX.Y.Z`, publishes a GitHub
  Release with the built site zipped, and the demo redeploys. Nothing else is
  done by hand — no manual version bumps, tags or changelog moves.
- **Version** comes from the conventional commits since the last `v*` tag
  (`scripts/release.mjs`): breaking (`!` / `BREAKING CHANGE:`) → major,
  `feat` → minor, fix/perf/refactor/build/revert → patch; docs, chore, ci,
  test and style never release on their own. Squash commits with a
  non-conventional title fall back to the `* type: …` list in their body.
- **Changelog**: keep writing user-facing entries under `[Unreleased]` in
  `CHANGELOG.md` on `dev` as before. The release PR moves them under the new
  version, appends entries generated from the commits (after a
  `<!-- generated from commits -->` marker), and `scripts/polish-changelog.mjs`
  has Claude drop generated entries the hand-written ones already cover and
  rewrite the rest. It needs one repo secret: `CLAUDE_CODE_OAUTH_TOKEN`
  (from `claude setup-token`, uses the maintainer's Claude subscription;
  preferred) or `ANTHROPIC_API_KEY` (a Claude Console key, billed
  separately). Without either, the draft is kept as is.
- The release PR is **regenerated on every merge to `master`**, so never edit
  `release/next` directly — fix wording in `[Unreleased]` on `dev` instead.
- Only the template repository releases: the workflow checks the repo's
  `is_template` flag, so portfolios made from the template and forks skip it.
- Release commits are authored by the repository owner (their GitHub
  noreply identity), never a bot or AI identity.
- **Sync `dev` after every merge into `master`** (a feature squash *or* a
  release PR). `master` gets a single squash commit, so `dev` still holds the
  pre-squash commits and lacks the release commit; the next `dev → master` PR
  would show as CONFLICTING. If `dev` has no new work, recreate it:
  `git checkout -B dev origin/master` then
  `git push --force-with-lease origin dev`. If it has new work, replay only
  that: `git rebase --onto origin/master <last-pre-squash-commit> dev`. Check
  the trees first (`git rev-parse <commit>^{tree}` on both sides) — if they
  match, nothing is lost.

## 3. Stack & tooling

- **Node ≥22** (`engines` in `package.json`; Node 20 dropped 2026-12-10 when
  vitest 5 / jsdom 31 stopped running on it). CI tests Node 22 and 24 — keep
  the CI matrix and `engines` in step.
- **Vite + Vitest** (migrated from CRA — no Jest/react-scripts). `npm test`
  runs `vitest run`; `npm run test:watch` for watch mode. jsdom env,
  `src/setupTests.js`.
- **React 19, Tailwind CSS v4 (`@tailwindcss/vite`), Liquid Glass UI.** MUI,
  Emotion and framer-motion were removed in the Liquid Glass redesign — do not
  re-add them. Portfolio data is validated by zod schemas in
  `src/data/schemas.js` — update schemas and `docs/PORTFOLIO_DATA_STRUCTURE.md`
  together when the data shape changes.
- **Liquid Glass UI** (https://liquidglass.onemorethink.dev/docs, MIT) has no
  npm package: its files are copied **verbatim** from the shadcn registry
  (`/r/liquid-glass.json`) into `src/components/liquid-glass/`. **Never edit
  those files** — customise only through props, `className`, `bg-*`/`text-*`
  classes and `--glass-tint`. To upgrade, re-copy the whole registry and diff.
  The folder is excluded from ESLint. The docs site also serves `llms.txt` /
  `llms-full.txt` for agents.
- **UI SDK** (`@ui-sdk/core`, `@ui-sdk/react`) provides the glass components'
  behaviour and is pinned to the exact version the registry targets
  (`0.1.0-beta.13`). Do not bump it independently of a registry re-copy.
- **`@/` alias** → `src/` (`vite.config.js` `resolve.alias` + `jsconfig.json`).
  The vendored files import each other through it. App code imports glass
  from `@/components/liquid-glass` (or a specific file such as
  `@/components/liquid-glass/glass-toast`).
- **jsdom stubs** in `src/setupTests.js` are required by UI SDK and the glass
  engine: popover API, `[popover] { display: block }` (without it a dialog is
  `display: none` and `getByRole('dialog')` fails), `getAnimations`,
  `Element.animate`, `CSS.supports`/`CSS.escape`, `ResizeObserver`,
  `elementFromPoint(s)`, and `HTMLCanvasElement.getContext → null` (the
  engine falls back to plain CSS without WebGL). Don't remove them.
- **ESM package**: `package.json` has `"type": "module"`, so every root `.js`
  file is ESM. Relative imports in Node-loaded files (`vite.config.js`,
  `vite-plugin-portfolio-meta*.js`, `vite-plugin-spa-404.js`,
  `scripts/prerender.mjs`) need explicit `.js` extensions, or Vite
  warns that the config is incompatible with its native config loader.
- **ESLint flat config** (`eslint.config.mjs`). `npm run lint` must exit 0; one known warning
  (react-refresh on ThemeContext) is accepted. The React Compiler rule
  `react-hooks/preserve-manual-memoization` is deliberately off (the v7 plugin
  bundles compiler rules into `recommended`; this project doesn't use the
  compiler) — don't "fix" code to satisfy it.
  - `no-unused-vars` uses `varsIgnorePattern: '^React$'`, scoped deliberately
    narrow. ESLint core already tracks JSX identifier usage, so component
    imports need no exemption — only legacy `import React` lines (unused
    under the automatic JSX runtime) are ignored. Do not widen this back to
    `^[A-Z_]`: that hides genuinely unused component imports repo-wide.
- **CI** (`.github/workflows/ci.yml`) runs lint → test → build on pushes to
  `dev`/`master` and on PRs. Steps are intentionally sequential and ordered
  fastest-failing-first.
- **SEO/social meta** is generated at build time by
  `vite-plugin-portfolio-meta.js` (repo root) from `personalInfo.json` /
  `resume.json` via `%PORTFOLIO_*%` tokens in `index.html` — don't hardcode
  identity strings back into the head.
- **Prerendering**: `npm run build` is `vite build && node
  scripts/prerender.mjs`. The script builds `src/entry-server.jsx` for Node,
  renders every navigation page plus the 404 page (`react-dom/static`, which
  waits for lazy routes) and writes `index.html`, `<page>.html` and
  `404.html` with the page's title, canonical URL and content filled in.
  `<div id="root" data-route="…">` names the page the HTML holds;
  `src/index.jsx` hydrates only when it matches the current route, else
  renders fresh. `App` takes a `location` prop (then uses `StaticRouter`).
  The preview artifact build does not prerender. GitHub Pages serves
  `404.html` itself, so there is no SPA redirect page.
- **Hydration rules**: the first client render must equal the server's. Never
  read `window`, `localStorage`, `matchMedia` or the date during render: use
  `useSyncExternalStore` with a server snapshot (as `ThemeContext` does),
  `useHydrated()` for things that may only change after hydration, and
  `useCurrentYear()` (the build year, `__BUILD_YEAR__`, until hydrated) for
  any year on the page (`src/utils/useHydrated.js`).
- **`vite-plugin-spa-404.js`** makes `vite` and `vite preview` answer 404 for
  paths that are not pages (from `navigation.json`); preview serves the
  build's `404.html`, as GitHub Pages does.
- **Responsive images**: `vite-imagetools` handles only imports ending in
  `?responsive` (`assets.js` globs `src/assets/` with it, widths
  480/800/1200/1600). Do not widen its `include`: it would rewrite the
  `?url` imports the asset tests check.
- **Visual checks**: headless Chromium renders the glass with SwiftShader
  (`--use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`);
  `[data-glass-ready]` counts the glass elements that drew. "GPU stall due to
  ReadPixels" console warnings are SwiftShader noise. Fixed elements (header,
  dock, wallpaper) appear at viewport positions in full-page screenshots.
- **Design audits** use Pixelwise (`npx pixelwise scan <url> --format json
  --no-telemetry --no-ai`, Node 22+; `npx pixelwise findings <scan.json>`
  reads it compactly) against `vite preview` of a build with the research
  fixture loaded, every route, `--color-scheme light|dark`, `--viewport
  1280x800` and `390x844`, and `--pixel ablation` to settle contrast the DOM
  cannot. Audit with a prerendered build (`node scripts/prerender.mjs
  <outDir>` after `vite build --outDir <outDir>`), or the SEO and LCP rules
  see an empty shell. Findings that cannot be fixed outside the vendored
  glass: text under glass ("painted elements overlap", the engine redraws
  it), the `GlassSelect` trigger icon's size, and CSS hints inside
  `src/components/liquid-glass/`. `scheme-flip-regression` reads the page
  before React re-renders after an OS scheme flip.

## 4. Reuse before writing

Shared components: `SectionHeading`, `PageIntro` / `PageEyebrow`, `AppIcon`
(icons — see section 5), `ErrorBoundary`, `ThemeToggle`,
`Navigation`, `Footer`, `BackToTop`, `Wallpaper` (`src/components/`), plus
`src/utils/experience.js`, `src/utils/pageTitle.js`, `src/utils/cn.js` and
`src/utils/useActiveSection.js`.

**Primitives** live in `src/components/ui/` — use these instead of
hand-rolling:

- `Container` (page width and gutters), `FrameRule` (a hairline across the
  page frame, with ring markers at the frame lines; the footer uses it),
  `Panel` (the one plain surface for long content: a hairline border and a
  1 px shadow, never a large drop shadow), `Pill` / `PillList` (the one tag
  treatment; `size="lg"` for the Home belt), `Label` (the one mono overline;
  `onGlow` for the full text colour on a glow tile), `EmptyState`, `AvailabilityDot`, `FilterSelect` (native
  select), `GlassStats` (stat cards: `GlassCard`s over a colour ribbon),
  `InPageNav` (scrollspy nav as a vertical `GlassButtonGroup` of links), and
  `Ledger` (`Ledger`, `LedgerRow`, `LedgerDates`, `LedgerTitle`: the one
  long-list layout — a `Panel` split by hairlines, a `9rem` margin column
  for dates/years/status, the title over its place in serif italic; Résumé
  experience and education, Research publications by year and projects).
  `GlassStats` is two-up on phones (a lone last card spans both columns);
  every stat carries an icon.

**Page frame**: `Wallpaper` also draws two fixed hairlines a little outside
the content column (`w-[min(100%-2.5rem,82rem)]`, `lg` and up), after the
library's own site. Rules that span the frame use the same width.

**Theme tokens** live in `src/index.css`: `--bg`, `--fg`, `--muted`, `--line`,
`--surface`, `--surface-strong`, `--link` (light in `:root`, dark in `.dark`),
exposed to Tailwind as `bg-bg`, `text-muted`, `border-line`, `text-link`…;
`--color-accent` for tinted CTAs; fonts Geist / Geist Mono; the
`text-display` utility for page titles and `serif-accent` for their italic
Instrument Serif accent word (`PageIntro`'s `accent` prop); `.wallpaper`,
`.ribbon` and `.glow` (a full tile of light) gradients.

**Page lights**: every gradient is built from four RGB triplets
`--light-1..4`. `PageLight` in `App.jsx` sets one `light-*` class on `<html>`
per route (`light-home`, `-resume`, `-projects`, `-research`, `-contact`,
`-lost` for unknown URLs); a new page gets a class in `LIGHTS` and a palette in
`index.css`. Use `rgb(var(--light-1) / 0.2)` for page-coloured accents.

## 5. UI & frontend conventions

- **Styling is Tailwind v4 utilities** plus the tokens in `src/index.css`. Use
  token colours (`text-muted`, `bg-surface`, `border-line`, `text-link`), not
  raw hex values in components. No CSS-in-JS, no new stylesheets per
  component.
- **Glass is for controls and small widgets over colour; panels are plain.**
  Long content (timeline entries, publications, forms) sits in `Panel`. Use
  `GlassCard` only for a small widget over colour (stats, a badge on the
  portrait) — never for long text.
- **Glow tiles** (`.glow`) are the page's stages of colour: Home's featured
  project and contact tiles, Résumé's skill cloud, Research's featured work
  and closing call, Contact's email hero, the 404 links. Content sits
  directly on the glow (no card or panel inside it); controls on it are white
  tinted glass, and the one primary button stays `bg-accent`.
- **Pill tones**: neutral for every tag (technologies, skills, topics,
  languages, interests, research areas); `accent` only for dates and
  in-progress statuses; `success` for published or graded results.
- **Glass needs colour behind it.** Clear glass over flat colour looks grey,
  so glass widgets sit over the wallpaper or a `.ribbon`. A glass group on a
  flat `Panel` uses the tinted material with
  `bg-neutral-100 dark:bg-neutral-800 dark:text-white` (plain white tinted glass
  disappears on a white panel). Over a `.glow` tile, tinted
  `bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white` reads more
  cleanly than clear glass. `GlassTabs` over a glow get a frosted track
  (`!bg-white/80 dark:!bg-neutral-950/60`) and darker unselected labels
  (`[&_[data-unchecked]]:text-neutral-700 dark:[&_[data-unchecked]]:text-neutral-300`;
  the library's grey falls under 4.5:1 there). Glass over a screenshot is
  dark tinted (`bg-neutral-900 text-white`): clear glass takes the
  screenshot's lightness and its white label fails contrast.
- **`cn` only joins class names** — it does not resolve Tailwind conflicts, so
  a colour, size or padding in `className` can lose to a primitive's own
  class depending on stylesheet order. Give primitives a prop for the
  variant instead (`Label onGlow`, `Pill size/tone`) and check the computed
  style when overriding. Text on a glow uses `text-fg` (not `/70`): the
  glows are bright enough to pull faded text under 4.5:1.
- **Glass layout rules** (from the library docs): rows are 40 px (`md`) or
  48 px (`lg`) high; keep separate glass buttons ≥ 8 px apart (under 6 px they
  melt together); the engine paints gradients, images, text and SVG, but not
  box-shadows, pseudo-elements, conic gradients or filters behind it.
- **Use the library's verbs**: `GlassButton` (with `asChild` for links —
  router `<Link>` or `<a>`), `GlassButtonGroup` for related actions and
  navigation (items support `asChild`; `reveal` does not), `GlassTabs`,
  `GlassSelect`, `GlassInput` inside UI SDK `Field`, `GlassDialog` (its
  content is never a scroll box; `GlassDialogClose` has no `asChild`), and
  `toast()` with the single `GlassToaster` mounted in `App.jsx`.
- **One primary action per page**: a `size="lg"` `material="tinted"`
  `GlassButton` with `className={PRIMARY}` (`src/utils/glass.js`:
  `!bg-accent text-white`; the `!` is needed because the glass engine's
  unlayered rule clears host backgrounds). Everything else is clear glass at
  the default size.
- **Shadows**: one scale. Surfaces (`Panel`, pills on a panel) use
  `shadow-xs`; floating items (screenshots, the portrait, glass cards) use
  the library's `shadow-glass dark:shadow-glass-dark` (theme tokens in
  `index.css`). A `GlassCard` takes `CARD_SHADOW` from `src/utils/glass.js`,
  which hides its own pale inline shadow and puts the scale's on the host.
- **Icons** are drawn with a 1.5 px stroke at every size (`AppIcon` default
  plus `vector-effect: non-scaling-stroke` on `.app-icon` in `index.css`).
- **Optical edge**: display titles that start with a straight stem (B, D,
  E, H …) take `opticalEdge(text)` (`src/utils/opticalEdge.js`) so their ink
  lines up with the text column; `PageIntro`, `SectionHeading` and the card
  titles already do.
- **Theme**: `ThemeContext` toggles `.dark` on `<html>` (Tailwind's `dark:`
  variant is `&:where(.dark, .dark *)`, and the glass reads the same class);
  `index.html` sets it before first paint from `localStorage.themeMode`. The
  light ↔ dark switch plays `sweepPage` — reserve sweeps for "the one step
  that changes everything", never for ordinary navigation. `sweepPage`
  returns `false` when it cannot play; then apply the change directly.
  `ThemeToggle` is a two-way light ↔ dark switch, not a light → dark →
  system cycle: a "system" step that matched the mode on screen changed
  nothing, so a press seemed dead and dark → light seemed to have no wave.
  The site follows the OS until the first press (`preference: 'system'`).
  When checking the sweep headlessly, wait several seconds between presses:
  under SwiftShader a sweep is still playing for a while, and `sweepPage`
  refuses a second one until it ends.
- **Typography**: page titles use `text-display` through `PageIntro` (Home
  uses the same utility); section headings use `SectionHeading` with
  `variant="section"` (page-level h2 under a hairline rule, its icon quiet on
  the trailing edge) or `variant="panel"` (inside a panel, a small link-coloured
  icon before the text). No icon tiles behind headings. Two sections side by
  side (Languages/Interests, Certifications/Awards) use `gap-x-12` so their
  rules read as two.
- **Page stats** sit full width under the intro (`PageIntro` children,
  `mt-14`) on every page that has them.
- **Touch targets** are ≥ 40 px for standalone controls (glass `md` rows) and
  44–48 px for primary ones. Links inline in a sentence are exempt under WCAG
  2.5.8.
- **Shell**: `Navigation` is one fixed glass header (brand, page links, theme
  toggle); below `md` the page links become a fixed bottom dock. The page
  links work as the library's tabs do: a `role="tablist"` track with
  `GlassLens` (the lens `GlassTabs` is built on) sliding a flat white
  highlight to the current page. The lens only finds `role="tab"`/`"radio"`
  options, so each item is a router `Link` with `role="tab"`,
  `aria-selected` and `aria-current="page"` (the user chose the lens over
  plain links). Don't remove `data-glass-highlight` or the
  `[[data-glass-moving]_&]` / `[[data-glass-traveling]_&]` classes: the lens
  needs them. Not `GlassTabs` itself: its options are radios, not links. As
  tabs, the row is one Tab stop (roving `tabIndex`: the current page is 0,
  the rest -1) and ArrowLeft/Right, Home and End move focus. `<main>`
  clears the header with `pt-28 sm:pt-36` and `html` has `scroll-padding-top`,
  so pages add no top padding of their own (`<Container>` bare).
- **Bottom safe area** is defined once, by the footer's bottom margin
  (`mb-24 md:mb-0`, room for the phone dock). Pages and `<main>` must not add
  their own bottom padding.
- **Portfolio media**: resolve all page images/documents via `src/utils/assets.js`.
  It discovers bundled `src/assets/` media centrally and resolves custom `public/`
  paths against the deployment base; `resolveSrcSet` gives a bundled raster
  image's `srcset` (pass `sizes` with it). Do not create per-page import maps.
  Experience `logo` is optional; do not invent company branding for template data.
- **Page introductions**: use `PageIntro` for interior page headers and
  `PageEyebrow` for the Home hero. Do not add a bespoke page-header style.
- **Rich aesthetics**: this is a portfolio template — visual quality is the
  product. Dark/light modes, Geist type, smooth gradients, and restrained
  motion (`motion-safe:` utilities; the glass honours reduced motion itself).
- **Icons go through morphicons** (`MorphIcon` from `morphicons/react`), wrapped
  by `src/components/AppIcon.jsx`, with icon **data** imported from the `lucide`
  package (not `lucide-react` components). Use `AppIcon` everywhere. Inside
  glass controls the control's CSS sizes the icon; elsewhere pass `size`
  (16 / 20 / 24). Colour inherits via `currentColor`; icons are `aria-hidden`
  unless a `label` is passed. **Brand icons** (GitHub, LinkedIn, Twitter,
  Facebook) are not in current `lucide` releases — import them from
  `src/components/brandIcons.js`.
- **No placeholders**: never ship lorem ipsum or mock images into the template.
- **Accessibility and SEO are first-class**: semantic HTML, correct heading
  hierarchy, labelled interactive elements (icon-only glass buttons need an
  `aria-label` and a `title` tooltip), and metadata. Do not regress these
  for visual effect. The focus ring is owned by the global stylesheet
  (`outline: 2px solid` in the link colour). It sits **outside** `@layer`
  so it beats the glass controls' `outline-none`, and it zeroes their
  `--tw-ring-*` so no control shows two rings; `main` and headings with
  `tabIndex={-1}` (skip and in-page targets) show none. Accessible names of
  links start with their visible text (WCAG 2.5.3), e.g. "View code of X
  (opens in a new tab)". Motion that runs longer than 5 s needs a pause
  control (the Home skills belt has one) and stops off screen. Inner page
  titles carry a short subtitle (`src/utils/pageTitle.js`).
- **Deliberate differences — do not "unify" these:**
  - Two filter controls: Projects uses a `GlassSelect` (one filter), Research
    uses native `<select>`s via `FilterSelect` (several filters, and the
    Research tests drive the native `change` event).
  - The Résumé section heading "Technical Arsenal" differs from its in-page
    nav label "Skills"; a test asserts "Skills" is not a heading.
  - Footer inline links stay below 40px (WCAG 2.5.8 inline-link exception).
  - Circular elements (dots, timeline nodes, the brand initials) use
    `rounded-full`; the Home portrait is a `rounded-[40px]` 4:5 card.
  - The translucent header and phone dock may pass over content mid-scroll; only the end
    of the page is guaranteed clear (the footer's bottom margin).
  - Contact shows the primary email once, as the large hero link; "Other
    ways" lists only the alternate email and phone (the tests require each
    contact detail to appear exactly once).
  - Résumé and Research share one page shape: intro and stats, then a
    `14rem` sticky aside (nav first, then short facts as mono-label `h2`s)
    beside a main column of ledgers. The aside is rendered twice: the
    sticky one before the main column from `md` up, and a copy without the
    nav after it below `md`, so the reading order matches the screen on
    both (only the wide copy carries the section ids; tests use
    `getAllByRole('complementary')`). The asides differ in their facts:
    the Research one carries research areas and profile links, the Résumé
    one languages and interests (so its nav lists only the main column).
  - Résumé Certifications and Awards sit in one "Recognition" panel, each
    keeping its own heading and `#certifications`/`#awards` id.
  - The Research tests expect the only `h3`s to be the publication years and
    project titles (publications are `h4`): keep other headings off `h3`.
- **Unknown URLs** render `NotFoundPage` (the `*` route in `App.jsx`), never
  a silent redirect to Home. It is not registered in `PAGE_COMPONENTS`
  because navigation.json must not be able to address it.

## 6. Session tracking & logs

Work happens in remote/online sessions as well as locally, and gitignored
files do not travel between them. So there are **no local tracking files**
(the old `PROGRESS.md` / `TODO.md` were retired on 2026-12-10):

- **What was done** lives in git: commit messages, `CHANGELOG.md`
  (`[Unreleased]`), and PR descriptions.
- **What is still open** at the end of a session goes in the PR description
  or the final message to the user — never only in a gitignored file.
- Durable rules and gotchas go in this file (see "How to maintain this file").

## 7. Docs vs plans

Two markdown homes, different policies:

- **`docs/`** (tracked/committed) — user-facing documentation for people using
  this template (e.g. `PORTFOLIO_DATA_STRUCTURE.md`, customisation guides,
  screenshots). Update alongside any code change that affects them.
- **`plans/`** (gitignored) — AI-generated plans, implementation logs, design
  docs, task breakdowns, and any scratch markdown (e.g. `plans/my_feature.md`).
  Never write plan-style content into the repo root or into `docs/`. If a
  skill requires a plan file, put it under `plans/`. Treat it as
  session-local scratch: it does not exist in other sessions, so anything a
  later session needs must end up in a commit, a PR description, or here.
- **English is the reference language for everything in this project** —
  code, comments, commit messages, `docs/`, `plans/`, and agent rule files. Write in English even when the
  conversation is in another language; translate any non-English project
  document you find rather than editing it in its original language.

## 8. Files that must not be committed

This project is a **public GitHub template**, so personal/agent artefacts stay
out of git. Keep [.gitignore](.gitignore) accurate; if you create one of
these, do not stage it.

**Exception — committed on purpose:** `AGENT.md` (this file) and `CLAUDE.md`
are the shared project rules and are tracked, so online sessions that clone
the repo get them. Everything below stays ignored.

- AI/agent instruction files for **other** tools: `AGENTS.md`, `GEMINI.md`,
  `QWEN.md`, `WARP.md`, and `.github/copilot-instructions.md`. If a new AI
  tool drops an instruction/config file, add it to `.gitignore` (or, if it
  should share the project rules, make it a pointer to `AGENT.md` and commit
  it).
- Agent config/memory/state folders: `.claude/`, `.gemini/`, `.cursor/`,
  `.remember/`, `.superpowers/`, `.aider*`, `.codex/`, `.windsurf/`, `.roo/`,
  `.kiro/`, `.vscode/`, `.idea/`.
- Local environment overrides: `*.local` (Vite's convention, includes
  `.env.local`).
- The whole `plans/` folder, plus root-level fallbacks: `task_plan.md`,
  `findings.md`, `progress.md`, `PLAN.md`, `plan.md`.
- Retired session tracking files: `PROGRESS.md`, `TODO.md` (still ignored so
  a stray copy is never committed).
