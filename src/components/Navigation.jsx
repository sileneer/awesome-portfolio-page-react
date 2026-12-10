import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, LayoutGrid, BookOpen, Mail } from 'lucide';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import AppIcon from './AppIcon';
import ThemeToggle from './ThemeToggle';
import Container from './ui/Container';
import { cn } from '../utils/cn';

// Icon *data* from lucide, rendered through AppIcon/morphicons — see AGENT.md.
const ICONS = { home: Home, resume: FileText, projects: LayoutGrid, research: BookOpen, contact: Mail };

const initials = (name = '') =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

/**
 * The site header: one 48 px row of glass fixed over the page, so the content
 * scrolls under the controls and they bend it. The owner's mark at one end, the
 * theme at the other and the pages — one GlassButtonGroup of router links, one
 * tab stop with arrow keys between pages — between them.
 *
 * Below `md` the page group leaves the row and becomes a dock at the bottom of
 * the screen (icons, names kept for screen readers); the footer owns the
 * bottom clearance for it. The bar itself is not a surface: only the controls
 * are glass, and the empty space between them lets clicks through.
 */
const Navigation = ({ data }) => {
  const { pathname } = useLocation();
  const isActive = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path));
  const brand = data.navigation.brand ?? data.personalInfo?.name ?? '';

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
      <Container className="flex h-20 items-center justify-between gap-3 sm:h-24">
        <GlassButton asChild size="lg" className="pointer-events-auto !pl-1.5 font-semibold tracking-tight">
          <Link to="/">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-[linear-gradient(135deg,rgb(var(--light-2)),rgb(var(--light-1))_55%,rgb(var(--light-3)))] text-[13px] font-bold text-white">
              {initials(brand)}
            </span>
            <span className="max-[400px]:sr-only">{brand}</span>
          </Link>
        </GlassButton>

        <nav aria-label="Primary" className="pointer-events-auto max-md:fixed max-md:bottom-4 max-md:left-1/2 max-md:-translate-x-1/2">
          <GlassButtonGroup aria-label="Pages" material="clear" size="lg" tint={0.4}>
            {data.navigation.menuItems.map((item) => {
              const active = isActive(item.path);
              return (
                <GlassButtonGroupItem key={item.path} asChild className={cn('relative max-md:px-0', active ? 'text-link' : 'font-medium')}>
                  <Link to={item.path} aria-current={active ? 'page' : undefined}>
                    <AppIcon icon={ICONS[item.name.toLowerCase()] ?? Home} />
                    <span className="max-md:sr-only">{item.name}</span>
                    {active && <span aria-hidden="true" className="absolute bottom-1 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />}
                  </Link>
                </GlassButtonGroupItem>
              );
            })}
          </GlassButtonGroup>
        </nav>

        <span className="pointer-events-auto inline-flex">
          <ThemeToggle />
        </span>
      </Container>
    </header>
  );
};

export default Navigation;
