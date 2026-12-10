import { useEffect, useMemo, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { GlassToaster } from '@/components/liquid-glass/glass-toast';
import Navigation from './components/Navigation';
import TopBar from './components/TopBar';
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

const PageLoader = () => (
  <div className="grid min-h-[60vh] place-items-center">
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

// Omitting `behavior` makes this scroll inherit `html { scroll-behavior }` from
// index.css, which is already switched to `auto` under prefers-reduced-motion.
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
};

function App() {
  // Validate portfolio JSON during render so the ErrorBoundary can surface a
  // readable message (instead of a blank screen) if a data file is malformed.
  useMemo(() => validatePortfolioData(), []);

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ScrollToTop />
      <a
        href="#main-content"
        className="sr-only z-[100] rounded-full bg-accent px-5 py-2.5 font-medium text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
      >
        Skip to content
      </a>

      <Wallpaper />

      <div className="flex min-h-dvh flex-col overflow-x-clip">
        <TopBar brand={data.navigation.brand} />
        {/* The navigation is a fixed bottom dock, so the clearance for it
            belongs to the last element in the column — the footer — not to
            the scrolling content. Pages must not add their own bottom padding. */}
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          <Suspense fallback={<PageLoader />}>
            <AppRoutes />
          </Suspense>
        </main>
        <Footer />
      </div>

      <Navigation data={data} />
      <BackToTop />
      <GlassToaster aria-label="Notifications" />
    </BrowserRouter>
  );
}

export default App;
