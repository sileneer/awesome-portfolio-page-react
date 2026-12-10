import { Link, useLocation } from 'react-router-dom';
import { Home, FileText, LayoutGrid, BookOpen, Mail } from 'lucide';
import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import AppIcon from './AppIcon';
import { cn } from '../utils/cn';

// Icon *data* from lucide, rendered through AppIcon/morphicons — see AGENT.md.
const ICONS = { home: Home, resume: FileText, projects: LayoutGrid, research: BookOpen, contact: Mail };

/**
 * The primary navigation: a dock of clear glass fixed to the bottom of the
 * screen, over the wallpaper it bends. One GlassButtonGroup (one body of
 * glass), its items real router links: one tab stop, arrow keys between pages.
 * Phones get icons with the page name for screen readers; wider screens show
 * the word too. The footer owns the bottom clearance for it.
 */
const Navigation = ({ data }) => {
  const { pathname } = useLocation();
  const isActive = (path) => (path === '/' ? pathname === '/' : pathname.startsWith(path));

  return (
    <nav aria-label="Primary" className="fixed bottom-4 left-1/2 z-40 -translate-x-1/2 sm:bottom-6">
      <GlassButtonGroup aria-label="Pages" material="clear" size="lg" tint={0.45}>
        {data.navigation.menuItems.map((item) => {
          const active = isActive(item.path);
          return (
            <GlassButtonGroupItem
              key={item.path}
              asChild
              className={cn('relative max-sm:px-0', active ? 'text-link' : 'font-medium')}
            >
              <Link to={item.path} aria-current={active ? 'page' : undefined}>
                <AppIcon icon={ICONS[item.name.toLowerCase()] ?? Home} />
                <span className="max-sm:sr-only">{item.name}</span>
                {active && <span aria-hidden="true" className="absolute bottom-0.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current" />}
              </Link>
            </GlassButtonGroupItem>
          );
        })}
      </GlassButtonGroup>
    </nav>
  );
};

export default Navigation;
