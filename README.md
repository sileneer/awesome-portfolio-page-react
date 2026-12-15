# Awesome Portfolio Page React

🚀 A modern, customizable React template for developer portfolios. Built with React and **[Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)** — real-time WebGL glass controls that bend the page behind them — on Tailwind CSS v4, with multiple sections to showcase your skills, experience, research, and projects.

![Portfolio Screenshot](docs/readme-screenshot1.jpeg)

## ✨ Features

- **🫧 Liquid Glass UI**: Navigation dock, buttons, tabs, select, dialog, toasts, and stat cards are live WebGL glass that refracts the page behind them
- **📱 Responsive Design**: Built-in responsive breakpoints for all device sizes
- **🏠 Home Page**: Professional landing page with hero section and highlight cards
- **📄 Resume Section**: Experience and education ledger, skills, languages, certifications, awards, and interests, with a sticky section navigator
- **💼 Projects Showcase**: Technology filter (glass select) and project cards with a glass detail dialog (screenshot gallery, role/duration, technologies, and links)
- **📚 Research & Publications**: Year-grouped papers, explicit statuses, featured work, expandable abstracts, citation copying, research projects, and an optional Home preview
- **📞 Contact Page**: Copyable contact methods with toast confirmations, a mailto message composer, an at-a-glance stat strip (reply time, location, availability), and a social links list
- **🎨 Theme System**: Follows the OS theme until you choose; the toggle switches light ↔ dark and turns the whole page behind a wave of colour both ways
- **♿ Accessible**: Clean heading hierarchy, ARIA attributes, one visible focus ring on every control, keyboard-friendly tabs, WCAG AA text contrast in light and dark, a pause control for moving content, and reduced-motion support
- **⚙️ Fully Customizable**: All content driven by simple JSON configuration files
- **🔒 Data Validation**: Zod schemas validate the JSON at startup, with a friendly error screen if something is off
- **🔍 SEO Ready**: Page titles, Open Graph/Twitter cards, and Person JSON-LD are generated from your JSON data at build time

## 🫧 Liquid Glass Implementation

The UI is built on [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs)
(MIT), whose components are copied into `src/components/liquid-glass/` from its
shadcn registry and kept **verbatim** — customise them through props and
classes, never by editing the files. Behaviour (focus, keyboard, ARIA) comes
from [UI SDK](https://www.npmjs.com/package/@ui-sdk/react), pinned to the
version the registry targets.

### Where the glass is used
- **Navigation**: the header's page links (a bottom dock on phones) slide a glass lens to the current page, as the library's tabs do; the in-page section navigators are `GlassButtonGroup`s of links
- **Actions**: `GlassButton` for every call to action, copy button and gallery control
- **Inputs**: `GlassTabs` (skill categories), `GlassSelect` (project filter), `GlassInput` (contact composer)
- **Overlays**: `GlassDialog` for the project detail view and `GlassToaster` for copy confirmations
- **Widgets over colour**: `GlassCard` for stat cards, the availability badge on the portrait, and the featured research entry
- **Theme switch**: `sweepPage` runs a wave of colour across the page as light and dark mode change

### Design rules
- Panels holding long content are plain surfaces; glass is reserved for controls and small widgets over colour
- Glass needs colour behind it to bend: each page has its own light, a palette that tints the wallpaper, ribbons and glow tiles under the glass widgets
- Fonts are Geist and Geist Mono, with an Instrument Serif italic accent word in page titles; icons are [morphicons](https://www.morphicons.com/) with Lucide icon data (`AppIcon`)
- Motion honours `prefers-reduced-motion` throughout

## 🚀 Quick Start

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/sileneer/awesome-portfolio-page-react.git
   cd awesome-portfolio-page-react
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm start
   ```

4. **Open your browser** and visit [http://localhost:5173](http://localhost:5173)

### Customization

Your portfolio data is organized into separate JSON files for easy management:

1. **Personal Information**: Edit `src/data/personalInfo.json`
   - Update your name, title, bio, contact info, social links, and languages

2. **Navigation**: Edit `src/data/navigation.json`
   - Customize your brand name and menu items

3. **Resume**: Edit `src/data/resume.json`
   - Add work experience (with optional company logos), education, skills, certifications, awards, and interests

4. **Projects**: Edit `src/data/projects.json`
   - Showcase your portfolio projects with descriptions and screenshots

5. **Contact**: Edit `src/data/contact.json`
   - Add additional contact methods and social media links

6. **Research**: Edit `src/data/research.json`
   - Add publications, research projects, interests, and academic profile links
   - Optionally feature one entry; the Home preview appears when content is available
   - Ships with empty lists so no sample papers are attributed to you

7. **Images**:
   - Replace the default portrait in `src/assets/profile_photo.jpg`, or set a custom path from `public/`
   - Replace the default CV in `src/assets/CV.pdf`, or set a custom path from `public/` (optional)
   - Add screenshots or company logos under `src/assets/` or `public/` and reference their paths in JSON

See [PORTFOLIO_DATA_STRUCTURE.md](./docs/PORTFOLIO_DATA_STRUCTURE.md) for complete details on available fields and data structure.

## 📁 Project Structure

```
src/
├── components/
│   ├── liquid-glass/         # Liquid Glass UI, vendored verbatim — never edit
│   ├── Navigation.jsx        # Glass header: brand (photo or initials), page links (a bottom dock on phones), theme toggle
│   ├── ThemeToggle.jsx       # Light ↔ dark switch with a page sweep
│   ├── Footer.jsx            # Footer with attribution
│   ├── PageIntro.jsx         # Shared interior header and Home eyebrow styling
│   ├── SectionHeading.jsx    # Shared icon + gradient section heading
│   ├── ErrorBoundary.jsx     # Friendly fallback for boot/render errors
│   ├── ui/                   # Primitives: Container, Panel, Pill, Label, GlassStats, InPageNav…
│   └── pages/
│       ├── HomePage.jsx      # Landing page with hero and stat cards
│       ├── ResumePage.jsx    # Résumé ledger, skills, recognition, and section nav
│       ├── ProjectsPage.jsx  # Projects grid with filter + detail dialog
│       ├── ResearchPage.jsx  # Publications, featured work, and research projects
│       ├── ContactPage.jsx   # Stat strip, contact methods, composer, socials
│       └── NotFoundPage.jsx  # 404 page for unknown URLs, linking to every page
├── context/
│   └── ThemeContext.jsx      # Light / dark / system theme state (sets `.dark` on <html>)
├── data/
│   ├── navigation.json       # Navigation menu configuration
│   ├── personalInfo.json     # Personal information, bio, and languages
│   ├── resume.json           # Professional experience and education
│   ├── projects.json         # Portfolio projects
│   ├── research.json         # Publications, research interests, and research projects
│   ├── contact.json          # Contact information and social links
│   └── schemas.js            # Zod schemas — JSON files validated at boot
├── utils/
│   ├── assets.js             # Central asset discovery and deployment-aware URLs
│   ├── cn.js                 # Class-name joiner
│   └── experience.js         # Derives years of experience from date strings
├── index.css                 # Tailwind v4 entry: colour tokens, page lights, wallpaper, ribbons, glow
├── App.jsx                   # Main app component, routing, and data validation
└── index.jsx                 # Entry point (wraps the app in an error boundary)
```

## 🎨 Pages Overview

### Home Page
- Hero section with your photo, name, professional title, and bio
- Links to LinkedIn and GitHub
- A live availability indicator on the portrait
- Statistics cards showing years of experience, projects, and skills count

### Resume Page
- Intro band with a professional summary, at-a-glance stats (years, roles, skills, certifications), and a downloadable CV link
- A sticky aside (desktop) with a scrollspy section navigator, your languages and your interests
- Experience and education as one ledger: dates in a margin column, then each entry — optional company logos, location, highlights, technologies, grades, coursework, and activities; the current role is marked
- Skills in a tile of colour, switchable by category
- Certifications and awards side by side under "Recognition", with optional credential links

### Projects Page
- Intro band with project and technology counts
- Filter projects by technology
- Project cards showing role, duration, technologies, and a screenshot
- Click a card to open a detail dialog with a screenshot gallery, full description, and links (source code / live demo)

### Research Page
- Research statement, at-a-glance stats (publications, published, projects, topics), and a sticky aside with the section navigator, research areas, and academic profile links
- Featured paper or research project, on a tile of colour, linking to its full entry
- Publications as a ledger grouped by year, newest first, with ordered authors, venue, type, and status
- Inline abstract disclosures, supplied BibTeX copying, and optional resource links
- Research projects in the same ledger: dates and status in the margin, then the research question, your contribution, and collaborators
- Year/type/topic filters for five or more entries when there are meaningful choices
- Empty sections work without fabricated content; edit `src/data/research.json` to add your work
- Home preview appears when content and a research route are configured

### Contact Page
- **Stat strip** at the top: typical reply time, location, and a live availability indicator (paired with the HomePage status indicator)
- **Reach me directly**: email, alternate email, and phone as rows — each a `mailto:`/`tel:` link with a glass copy button that confirms with a toast
- **Write a message**: a subject and message composer that opens the visitor's own mail app (there is no backend)
- **Find me online** lists each configured social link (LinkedIn, GitHub, website, Twitter, Facebook)
- Each contact method and social link is shown only when its value is set
- Professional contact message and a configurable response time (`responseTime` in `contact.json`)

### Not Found Page
- Any URL that does not match a page in `navigation.json` shows a 404 page instead of silently redirecting to Home
- It names the missing path and links back to Home and to every other page in the navigation

## 📋 Available Scripts

### Development
- **`npm start`** - Start development server at [http://localhost:5173](http://localhost:5173)
- **`npm test`** - Run the test suite once (Vitest)
- **`npm run test:watch`** - Run tests in watch mode
- **`npm run build`** - Build for production (outputs to `build/` folder)

### Production Build
The production build is optimized and minified, ready for deployment to any static hosting service.

## 🚀 Deployment

This project can be deployed to various platforms:

### GitHub Pages
```bash
npm run deploy
```
This builds the site and publishes `build/` to the `gh-pages` branch using the
[gh-pages](https://github.com/tschaub/gh-pages) package. If your site is served
from a sub-path (`https://<user>.github.io/<repo>/` rather than a user page),
set `base: '/<repo>/'` in `vite.config.js` (or `VITE_BASE='/<repo>/'`).
Every page is prerendered to its own HTML file (`index.html`, `resume.html`,
…), so direct links to a page work on any static host, and `404.html` is the
"Page not found" page GitHub Pages serves for every other URL.

### Netlify / Vercel
Simply connect your GitHub repository and these services will automatically build and deploy your portfolio.

### Other Static Hosting
Build the project (`npm run build`) and upload the `build/` folder contents to any static web hosting service.

## 🛠️ Customization Guide

### Basic Setup

#### 1. Personal Information (`src/data/personalInfo.json`)
Update your basic information:
- Name, title, and professional bio
- Contact details (email, phone, location)
- Social media links (LinkedIn, GitHub, website)
- Languages you speak (shown on the Resume page)
- Profile photo path

#### 2. Navigation (`src/data/navigation.json`)
Customize your navigation bar:
- Brand name or logo text
- Menu items and their routes

#### 3. Resume (`src/data/resume.json`)
Build your professional profile:
- Professional summary
- Work experience with achievements
- Education history
- Technical skills
- Certifications and awards
- Personal interests
- Downloadable CV link

#### 4. Projects (`src/data/projects.json`)
Showcase your work:
- Project name and description
- Technologies used
- Your role and project duration
- Screenshots and demo links

#### 5. Contact (`src/data/contact.json`)
Add additional contact options:
- Custom contact message displayed under the page title
- Typical response time string (e.g. "Within 24 hours") shown on the stat strip
- Alternate email
- Social media (Twitter, Facebook)

### Adding Images
- **Profile Photo**: Replace `src/assets/profile_photo.jpg`, or use a custom photo in `public/` and update `personalInfo.photo`
- **CV File**: Replace `src/assets/CV.pdf`, or use a custom file in `public/` and update `resume.cvDownload`
- **Project Screenshots**: Add images under `src/assets/projects/` or `public/projects/` and list their paths in `projects.json`
- **Company Logos**: Add images under `src/assets/companies/` or `public/companies/` and set an experience entry’s optional `logo` field

All page media use the central resolver in `src/utils/assets.js`. See the [resource guide](docs/PORTFOLIO_DATA_STRUCTURE.md#centralized-images-and-documents) for path rules and deployment behavior.

### Styling & Theming
Styling is [Tailwind CSS v4](https://tailwindcss.com/) utility classes; the theme lives in `src/index.css`:
- **Colours**: `--bg`, `--fg`, `--muted`, `--line`, `--surface` and `--link` are defined for light mode in `:root` and for dark mode in `.dark`, and exposed as Tailwind colours (`bg-bg`, `text-muted`, `border-line`…)
- **Accent**: `--color-accent` drives the tinted call-to-action buttons
- **Page lights**: each page sets a `light-*` class on `<html>` (`src/App.jsx`); its four colours in `src/index.css` drive the `.wallpaper`, `.ribbon` and `.glow` gradients that the glass refracts — change them to re-brand a page
- **Typography**: `--font-sans` / `--font-mono` (Geist) and `--font-serif` (Instrument Serif), loaded in `index.html`; the fluid `text-display` utility for page titles and `serif-accent` for their accent word
- **Glass**: tune the components through their props (`material`, `tint`, `size`) and classes — see the [Liquid Glass docs](https://liquidglass.onemorethink.dev/docs)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'feat: add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request with a [conventional-commit](https://www.conventionalcommits.org/)
   title (`feat: …`, `fix: …`, `feat!: …` for breaking changes); a check enforces it

Releases are automated: every merge opens or updates a `chore(release): vX.Y.Z`
pull request with the version bump and changelog, and merging it publishes the
release. Portfolios created from this template skip the release workflows.

If you work with an AI coding agent, point it at [`AGENT.md`](AGENT.md): it
holds the project's conventions (Liquid Glass rules, styling tokens, git flow).
Claude Code loads it automatically through [`CLAUDE.md`](CLAUDE.md). If you
created your own portfolio from this template, you can delete both files.

## 📝 License

This project is open source and available under the [MIT License](LICENSE).

## 🙏 Acknowledgments

- Bundled with [Vite](https://vitejs.dev/) and built on [React](https://react.dev/) + [Liquid Glass UI](https://liquidglass.onemorethink.dev/docs) + [Tailwind CSS](https://tailwindcss.com/)
- Runtime JSON validation by [Zod](https://zod.dev/)
- Icons and design inspiration from modern portfolio trends
- Thank you to all contributors who help improve this template

---

**Ready to showcase your work?** Clone this repo and create your professional portfolio in minutes! ✨
