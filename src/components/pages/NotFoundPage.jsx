import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Compass, House } from 'lucide';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Label from '../ui/Label';
import { PRIMARY } from '../../utils/glass';
import { useHydrated } from '../../utils/useHydrated';

/**
 * Shown for any URL that does not match a page in navigation.json.
 *
 * Unknown URLs used to redirect silently to Home, which hid mistyped links
 * from both visitors and the site owner. This page says what happened and
 * offers the real pages instead: one tinted way home, and the rest as one
 * body of glass.
 */
const NotFoundPage = ({ data }) => {
  const { pathname } = useLocation();
  // The prerendered 404.html answers every unknown URL, so it cannot name one:
  // the address appears once the page runs.
  const hydrated = useHydrated();
  const where = hydrated ? pathname : 'this address';
  const otherPages = data.navigation.menuItems.filter((item) => item.path !== '/');

  return (
    <Container className="relative isolate">
      {/* The numerals are decoration: the eyebrow already says "Error 404". Hidden on
          phones, where they would sit behind the title. */}
      <p aria-hidden="true"
        className="pointer-events-none absolute -top-10 right-4 -z-10 max-sm:hidden font-serif text-[clamp(9rem,4rem+26vw,24rem)] leading-none tracking-[-0.04em] text-[rgb(var(--light-1)/0.16)] italic select-none sm:right-8 dark:text-[rgb(var(--light-1)/0.22)]">
        404
      </p>
      <PageIntro
        icon={Compass}
        eyebrow="Error 404"
        title="Page"
        accent="not found"
        description={`There is no page at ${where}. The link may be mistyped, or the page may have moved.`}
      />

      <div className="glow flex flex-col gap-10 rounded-[40px] p-7 sm:p-12 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col items-start gap-5">
          <p className="max-w-[22ch] text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.25rem]">
            Let’s get you <span className="serif-accent">somewhere real.</span>
          </p>
          <GlassButton asChild size="lg" material="tinted" icon={<AppIcon icon={House} />} className={PRIMARY}>
            <RouterLink to="/">Back to home</RouterLink>
          </GlassButton>
        </div>
        {otherPages.length > 0 && (
          <nav aria-label="Other pages" className="max-w-full">
            <Label onGlow className="mb-3">Or try one of these</Label>
            <GlassButtonGroup aria-label="Pages" size="lg" className="max-w-full flex-wrap bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white">
              {otherPages.map((item) => (
                <GlassButtonGroupItem key={item.path} asChild>
                  <RouterLink to={item.path}>{item.name}</RouterLink>
                </GlassButtonGroupItem>
              ))}
            </GlassButtonGroup>
          </nav>
        )}
      </div>
    </Container>
  );
};

export default NotFoundPage;
