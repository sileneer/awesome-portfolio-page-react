import { useEffect, useLayoutEffect, useMemo, Suspense, lazy } from 'react';
import { BrowserRouter, StaticRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GlassToaster } from '@/components/liquid-glass/glass-toast';
import Navigation from './components/Navigation';
import Footer from './components/Footer';
import Wallpaper from './components/Wallpaper';
import BackToTop from './components/BackToTop';

import personalInfo from './data/personalInfo.json';
import navigation from './data/navigation.json';
import resume from './data/resume.json';
import projects from './data/projects.json';
import contact from './data/contact.json';
import research from './data/research.json';
import { validatePortfolioData } from './data/schemas';
import { pageTitle } from './utils/pageTitle';

const HomePage = lazy(() => import('./components/pages/HomePage'));
const ResumePage = lazy(() => import('./components/pages/ResumePage'));
const ProjectsPage = lazy(() => import('./components/pages/ProjectsPage'));
const ResearchPage = lazy(() => import('./components/pages/ResearchPage'));
const ContactPage = lazy(() => import('./components/pages/ContactPage'));
// Not addressable from navigation.json — it is the catch-all route.
const NotFoundPage = lazy(() => import('./components/pages/NotFoundPage'));

// Registry of page components addressable from navigation.json.
// Add new pages here: import lazily above, then register the same name used
// in navigation.json's `component` field.
const PAGE_COMPONENTS = { HomePage, ResumePage, ProjectsPage, ResearchPage, ContactPage };

// Throws at render time if nav.json references an unknown component — loud
// failure that surfaces config typos immediately.
const resolvePageComponent = (name) => {
  const Component = PAGE_COMPONENTS[name];
  if (!Component) throw new Error(`Unknown page component "${name}" in navigation.json`);
  return Component;
};

// Static ESM imports that can never change at runtime — built once at module
// scope so the object identity is stable across renders.
const data = { personalInfo, navigation, resume, projects, research, contact };

// A full screen tall, so the footer starts below the fold while a page loads
// and nothing visible moves when the page arrives (no layout shift).
const PageLoader = () => (
  <div className="grid min-h-dvh place-items-center">
    <span role="status" aria-label="Loading page" className="size-8 animate-spin rounded-full border-2 border-line border-t-link" />
  </div>
);

// Sets the document title and plays the page's entrance (motion-safe only).
const RouteWrapper = ({ children, title }) => {
  useEffect(() => {
    document.title = title;
  }, [title]);
  return <div className="motion-safe:animate-enter">{children}</div>;
};

const AppRoutes = () => {
  const location = useLocation();
  return (
    <Routes location={location} key={location.pathname}>
      {data.navigation.menuItems.map((item) => {
        const PageComponent = resolvePageComponent(item.component);
        return (
          <Route
            key={item.path}
            path={item.path}
            element={
              <RouteWrapper title={pageTitle(item, data.personalInfo)}>
                <PageComponent data={data} />
              </RouteWrapper>
            }
          />
        );
      })}
      <Route
        path="*"
        element={
          <RouteWrapper title={pageTitle({ path: '*', name: 'Page not found' }, data.personalInfo)}>
            <NotFoundPage data={data} />
          </RouteWrapper>
        }
      />
    </Routes>
  );
};

// Each page has its own light (the `light-*` colours in index.css): the
// wallpaper, ribbons and glows are painted from it. A class on <html> is what
// the glass watches, so it re-reads the colours behind it on every page change.
const LIGHTS = {
  HomePage: 'light-home', ResumePage: 'light-resume', ProjectsPage: 'light-projects',
  ResearchPage: 'light-research', ContactPage: 'light-contact',
};
const PageLight = () => {
  const { pathname } = useLocation();
  const item = data.navigation.menuItems.find((entry) => entry.path === pathname);
  const light = item ? (LIGHTS[item.component] ?? 'light-home') : 'light-lost';
  useLayoutEffect(() => {
    const root = document.documentElement;
    root.classList.forEach((name) => { if (name.startsWith('light-') && name !== light) root.classList.remove(name); });
    root.classList.add(light);
  }, [light]);
  return null;
};

// Omitting `behavior` makes this scroll inherit `html { scroll-behavior }` from
// index.css, which is already switched to `auto` under prefers-reduced-motion.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
};

// `location` is given only when the build prerenders a page (src/entry-server.jsx):
// the page is then rendered at that URL instead of the browser's.
function App({ location }) {
  // Validate portfolio JSON during render so the ErrorBoundary can surface a
  // readable message (instead of a blank screen) if a data file is malformed.
  useMemo(() => validatePortfolioData(), []);

  const Router = location === undefined ? BrowserRouter : StaticRouter;
  return (
    <Router basename={import.meta.env.BASE_URL} location={location}>
      <ScrollToTop />
      <PageLight />
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-full bg-accent px-5 py-2.5 font-medium text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>

      <Wallpaper />

      <div className="flex min-h-dvh flex-col overflow-x-clip">
        {/* The header is fixed glass over the page; main clears it at the top.
            On phones the page group is a dock at the bottom, and the footer —
            the last element in the column — owns that clearance. Pages add no
            padding of their own above or below. */}
        <Navigation data={data} />
        <main id="main-content" tabIndex={-1} className="flex-1 pt-28 outline-none sm:pt-36">
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </main>
        <Footer data={data} />
      </div>

      <BackToTop />
      <GlassToaster aria-label="Notifications" />
    </Router>
  );
}

export default App;
