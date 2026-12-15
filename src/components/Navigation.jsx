import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, LayoutGrid, BookOpen, Mail } from 'lucide';
import { GlassButton, GlassLens } from '@/components/liquid-glass';
import AppIcon from './AppIcon';
import ThemeToggle from './ThemeToggle';
import Container from './ui/Container';
import { cn } from '../utils/cn';
import { resolveAsset, resolveSrcSet } from '../utils/assets';

// Icon *data* from lucide, rendered through AppIcon/morphicons — see AGENT.md.
const ICONS = { home: Home, resume: FileText, projects: LayoutGrid, research: BookOpen, contact: Mail };

const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

/**
 * The site header: one row of glass fixed over the page, so the content
 * scrolls under the controls and they bend it. The owner's mark at one end, the
 * theme at the other and the pages between them. The mark is the owner's
 * photo (`personalInfo.photo`), or their initials when there is none.
 *
 * The pages work as the library's tabs do: the current page carries a flat
 * highlight, and `GlassLens` (the lens `GlassTabs` is built on) slides it to the
 * next page as clear glass that bends the labels it passes; press, hold and
 * drag work too. The lens needs its options to carry role="tab", so each item
 * is a router link marked as a tab (`aria-selected`), and the current one keeps
 * `aria-current="page"`. As tabs, the row is one stop in the Tab order (the
 * current page); the arrow keys, Home and End move between pages and Enter
 * follows the link.
 *
 * Below `md` the pages leave the row and become a dock at the bottom of the
 * screen (icons, names kept for screen readers); the footer owns the bottom
 * clearance for it. The bar itself is not a surface: only the controls are
 * glass, and the empty space between them lets clicks through.
 */
// Arrow keys, Home and End move focus along the tabs (wrapping at the ends).
const STEPS = { ArrowRight: 1, ArrowLeft: -1 };
const moveFocus = (event) => {
  const tabs = [...event.currentTarget.querySelectorAll('[role="tab"]')];
  const index = tabs.indexOf(event.target);
  if (index < 0) return;
  let next;
  if (event.key in STEPS) next = (index + STEPS[event.key] + tabs.length) % tabs.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = tabs.length - 1;
  else return;
  event.preventDefault();
  tabs[next].focus();
};

const Navigation = ({ data }) => {
  const { pathname } = useLocation();
  const isActive = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path));
  const brand = data.navigation.brand ?? data.personalInfo?.name ?? '';
  const photo = data.personalInfo?.photo ? resolveAsset(data.personalInfo.photo) : null;
  const photoSet = data.personalInfo?.photo ? resolveSrcSet(data.personalInfo.photo) : undefined;
  const items = data.navigation.menuItems;
  const current = items.find((item) => isActive(item.path))?.path ?? null;
  const tabStop = current ?? items[0]?.path;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <Container className="flex h-20 items-center justify-between gap-3 sm:h-24">
        <GlassButton asChild size="lg" className="pointer-events-auto !pl-1.5 font-semibold tracking-tight">
          <Link to="/">
            {photo ? (
              <img src={photo} srcSet={photoSet} sizes="36px" alt="" aria-hidden="true" width={36} height={36} className="size-9 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,rgb(var(--light-2)),rgb(var(--light-1))_55%,rgb(var(--light-3)))] text-xs font-bold text-white">
                {initials(brand)}
              </span>
            )}
            <span className="max-[400px]:sr-only">{brand}</span>
          </Link>
        </GlassButton>

        <nav aria-label="Primary" className="pointer-events-auto max-md:fixed max-md:bottom-4 max-md:left-1/2 max-md:-translate-x-1/2">
          <div role="tablist" aria-label="Pages" data-glass-host="" onKeyDown={moveFocus}
            className="relative isolate inline-flex items-center gap-1 rounded-full border border-line bg-[rgb(12_12_16/0.05)] p-1 backdrop-blur-xl dark:bg-white/[0.07]">
            <GlassLens value={current} orientation="horizontal" />
            {items.map((item) => {
              const active = item.path === current;
              return (
                <Link key={item.path} to={item.path} role="tab" aria-selected={active} aria-current={active ? 'page' : undefined}
                  aria-label={item.name} tabIndex={item.path === tabStop ? 0 : -1}
                  className={cn(
                    'relative inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap transition-colors duration-200 select-none max-md:w-11 max-md:px-0 [[data-glass-moving]_&]:transition-none [&_svg]:size-4 [&_svg]:shrink-0 max-md:[&_svg]:size-5',
                    active
                      ? 'text-neutral-900 dark:text-white [[data-glass-traveling]_&]:text-muted'
                      : 'text-muted hover:text-fg',
                  )}>
                  {active && <span aria-hidden="true" data-glass-highlight="" className="absolute inset-0 rounded-full bg-white shadow-xs dark:bg-neutral-700 [[data-glass-moving]_&]:opacity-0" />}
                  <span aria-hidden="true" className="relative z-20 flex"><AppIcon icon={ICONS[item.name.toLowerCase()] ?? Home} /></span>
                  <span aria-hidden="true" className="relative z-20 max-md:hidden">{item.name}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        <span className="pointer-events-auto inline-flex">
          <ThemeToggle />
        </span>
      </Container>
    </header>
  );
};

export default Navigation;
