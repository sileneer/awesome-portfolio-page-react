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
  messages, PR titles or `CHANGELOG.md` entries — not as attribution, not as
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
- **React 19, MUI v9, framer-motion.** Portfolio data is validated by zod
  schemas in `src/data/schemas.js` — update schemas and
  `docs/PORTFOLIO_DATA_STRUCTURE.md` together when the data shape changes.
- **ESM package**: `package.json` has `"type": "module"`, so every root `.js`
  file is ESM. Relative imports in Node-loaded files (`vite.config.js`,
  `vite-plugin-portfolio-meta*.js`) need explicit `.js` extensions, or Vite
  warns that the config is incompatible with its native config loader.
- **ESLint flat config** (`eslint.config.mjs`). `npm run lint` must exit 0; one known warning
  (react-refresh on ThemeContext) is accepted. The React Compiler rule
  `react-hooks/preserve-manual-memoization` is deliberately off (the v7 plugin
  bundles compiler rules into `recommended`; this project doesn't use the
  compiler) — don't "fix" code to satisfy it.
  - `no-unused-vars` uses `varsIgnorePattern: '^React$'`, scoped deliberately
    narrow. ESLint core already tracks JSX identifier usage, so component
    imports need no exemption — only the legacy `import React` lines (unused
    under the automatic JSX runtime) are ignored. Do not widen this back to
    `^[A-Z_]`: that hides genuinely unused component imports repo-wide.
- **CI** (`.github/workflows/ci.yml`) runs lint → test → build on pushes to
  `dev`/`master` and on PRs. Steps are intentionally sequential and ordered
  fastest-failing-first.
- **SEO/social meta** is generated at build time by
  `vite-plugin-portfolio-meta.js` (repo root) from `personalInfo.json` /
  `resume.json` via `%PORTFOLIO_*%` tokens in `index.html` — don't hardcode
  identity strings back into the head.

## 4. Reuse before writing

Shared components already extracted: `SectionHeading`, `StatItem`, `AppIcon`
(icons — see the morphicons rule in section 5), `ErrorBoundary`
(`src/components/`), plus `src/utils/experience.js` and `src/utils/pageTitle.js`.
Reuse these instead of re-implementing per page.

**Design-system primitives** live in `src/components/ui/` and
`src/theme/` — use these instead of hand-rolling:

- `src/theme/tokens.js` — the scale: `radius`, `fontSize`, `motion`,
  `touchTarget`, `buttonHeight`, `iconSize`, `sectionGap`, `pagePaddingTop`,
  `bottomSafeArea`. **Never hard-code these values in a page.**
- `src/theme/variants.js` — shared `sx` fragments: `cardSurface`, `cardHover`,
  `gradientCta`, `iconTile`, `focusRing`.
- `src/components/ui/` — `Label` (the one overline/label treatment),
  `IconTile`, `EmptyState`, `InPageNav` (scrollspy in-page nav),
  `StatBand`, `AvailabilityDot`, `FilterBar`, `FilterSelect`.

Before adding a page-specific component, check whether one of these already
covers the role. They came out of the 2026-10-20 UI consistency audit
(PR #64); the rules it produced are all captured in sections 4–5 here.

## 5. UI & frontend conventions

- **Design tokens are the only source of scale.** Colours, radii, type sizes,
  spacing, motion and touch targets come from `src/theme/tokens.js` and
  `src/theme/variants.js`. A raw px value in a page is a regression.
  - Radii are **strings** (`'16px'`), not numbers: in `sx` a numeric
    `borderRadius` is multiplied by `theme.shape.borderRadius` (4 in MUI v9).
  - A theme typography variant cannot carry a responsive `fontSize` object —
    it serialises to invalid CSS (`fontSize{xs:…;md:…}`) and the heading
    silently loses its size. Responsive sizes live in `sx`.
- **Typography colours go through `sx`, never the `color` prop.**
  `<Typography color="text.secondary">` is **silently ignored in MUI v9** —
  the colour variants only match `textPrimary` / `textSecondary` — so the
  element keeps full primary contrast. Always write
  `sx={{ color: 'text.secondary' }}`. This bug once hid 39 call sites
  site-wide; treat any new `color="text.…"` as a defect.
- **Page title** uses the theme's fluid `h1` — do not override `fontSize` in
  `PageIntro`; the Home hero and the interior pages share the same scale.
- **Section headings**: `SectionHeading` with `variant="section"` (page-level,
  h2) or `variant="panel"` (inside a card, h2). The role picks the size; the
  heading level stays h2 unless there is a reason to change it.
- **Buttons**: one primary action per page at `buttonHeight.lg` (48px),
  everything else at `buttonHeight.md` (44px). Gradient CTAs use the shared
  `gradientCta` variant — a two-hue gradient needs two contrast checks, and
  `getContrastText` only resolves one of them.
- **Cards** use `MuiCard` and the shared `cardSurface` / `cardHover`
  variants. Do not re-implement `background` + `border` + `borderRadius` on a
  raw `Box` — that is how the four parallel card styles appeared.
- **Chips**: `variant="outlined"` is genuinely transparent (the surface colour
  lives in `theme.components.MuiChip.variants`, not `styleOverrides.root`).
  Use the shared `techChipSx` / `badgeChipSx` styles rather than inventing
  a third.
- **Touch targets** are 44px for standalone controls (buttons, chips, nav
  items, in-page links). Links inline in a sentence are exempt under WCAG
  2.5.8 and get padding instead.
- **Bottom safe area** is defined once, by the footer's `bottomSafeArea`
  margin — the navigation is a fixed bottom dock. Pages and `<main>` must not
  add their own bottom padding.
- **Portfolio media**: resolve all page images/documents via `src/utils/assets.js`.
  It discovers bundled `src/assets/` media centrally and resolves custom `public/`
  paths against the deployment base. Do not create per-page import maps.
  Experience `logo` is optional; do not invent company branding for template data.
- **Page introductions**: use `PageIntro` for interior page headers and
  `PageEyebrow` for the Home hero. Keep eyebrow icons, casing, typography, and
  spacing consistent across all pages; do not add a bespoke page-header style.
- **Rich aesthetics**: this is a portfolio template — visual quality is the
  product. Dark/light modes, premium fonts (Inter for body, Outfit for
  headings — already wired into the MUI theme in `src/theme/index.js`), smooth
  gradients, and restrained micro-animations.
- **MUI v9 layout props**: put `alignItems`, `justifyContent`, `flexWrap`, and
  `gap` in `sx`, including on Stack. Direct system props can reach the DOM
  without applying layout and trigger React warnings.
- **Styling goes through MUI** — the `sx` prop, `styleOverrides`, and emotion.
  Do not introduce vanilla CSS files or Tailwind.
- **Icons go through morphicons** (`MorphIcon` from `morphicons/react`), wrapped
  by `src/components/AppIcon.jsx`, with icon **data** imported from the `lucide`
  package (not `lucide-react` components — morphicons consumes icon data, which
  is what makes any icon spring-morph into any other; e.g. the nav theme toggle
  sun → moon → sun-moon). Use `AppIcon` everywhere; do not add
  `@mui/icons-material` (removed in favour of this). Size is px (`size={20}` is
  the MUI `fontSize="small"` equivalent); use the `iconSize` tokens
  (16 / 20 / 24 / 32) rather than ad-hoc numbers. Colour inherits via
  `currentColor`; icons are `aria-hidden` unless a `label` is passed.
  `AppIcon` sets `reducedMotion="user"` to honour the OS reduce-motion setting.
  **Brand icons** (GitHub, LinkedIn, Twitter, Facebook) are not in current
  `lucide` releases — import them from `src/components/brandIcons.js`, which
  defines them as compatible IconNode data.
- **No placeholders**: never ship lorem ipsum or mock images into the template.
- **Accessibility and SEO are first-class**: semantic HTML, correct heading
  hierarchy, labelled interactive elements, and metadata. Do not regress these
  for visual effect. The focus ring is owned by the global stylesheet
  (`outline: 2px solid` in the brand colour) — components must not stack a
  second `box-shadow` ring on top of it.
- **Deliberate differences — do not "unify" these:**
  - Two filter paradigms: Projects uses multi-select chips, Research uses
    single-select native `<select>`s (the needs differ, and the Research tests
    drive the native `change` event). Only their visual language is shared.
  - The Résumé section heading "Technical Arsenal" differs from its in-page
    nav label "Skills"; a test asserts "Skills" is not a heading.
  - Footer inline links stay below 44px (WCAG 2.5.8 inline-link exception).
  - Circular elements (portrait, dots, timeline nodes) use `'50%'` radius.
  - The translucent nav dock may pass over content mid-scroll; only the end
    of the page is guaranteed clear (the footer's `bottomSafeArea`).
  - The Research in-page aside also carries research areas and profile
    links; only the `InPageNav` widget itself is shared with the Résumé.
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
