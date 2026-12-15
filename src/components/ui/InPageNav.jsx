import { GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import { useActiveSection } from '../../utils/useActiveSection';
import { cn } from '../../utils/cn';

// No `behavior` here on purpose: omitting it inherits `html { scroll-behavior }`
// from index.css, which already flips to `auto` under prefers-reduced-motion.
const scrollToSection = (e, id) => {
  const el = document.getElementById(id);
  if (!el) return;
  e.preventDefault();
  el.scrollIntoView({ block: 'start' });
  if (window.history?.replaceState) window.history.replaceState(null, '', `#${id}`);
};

/**
 * The one in-page navigation (Résumé and Research): a vertical
 * GlassButtonGroup — one body of glass — whose items are anchor links. One tab
 * stop, arrow keys between sections; the section in view is marked
 * `aria-current` by a scrollspy.
 */
const InPageNav = ({ items, ariaLabel, className }) => {
  const activeId = useActiveSection(items.map((item) => item.id));
  return (
    <nav aria-label={ariaLabel} className={cn('flex', className)}>
      <GlassButtonGroup aria-label={ariaLabel} orientation="vertical" material="clear" size="lg" className="w-full !rounded-3xl [&>canvas]:rounded-[20px]">
        {items.map(({ id, label, icon }) => {
          const active = id === activeId;
          return (
            <GlassButtonGroupItem key={id} asChild className={cn('w-full !justify-start', active ? 'text-link' : 'font-medium opacity-80')}>
              <a href={`#${id}`} onClick={(e) => scrollToSection(e, id)} aria-current={active ? 'true' : undefined}>
                {icon && <AppIcon icon={icon} />}
                <span className="truncate">{label}</span>
                {active && <span aria-hidden="true" className="ml-auto size-1.5 rounded-full bg-current" />}
              </a>
            </GlassButtonGroupItem>
          );
        })}
      </GlassButtonGroup>
    </nav>
  );
};

export default InPageNav;
