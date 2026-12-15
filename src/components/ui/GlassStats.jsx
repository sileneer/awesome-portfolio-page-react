import { GlassCard } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import { cn } from '../../utils/cn';
import { CARD_SHADOW } from '../../utils/glass';

/**
 * A row of at-a-glance figures as small GlassCards over a ribbon of colour.
 *
 * GlassCard is "a small surface of content over colour" — exactly a stat
 * widget. The ribbon behind the row gives the frost something to bend even
 * where the wallpaper is pale. Labels are plain text, never headings.
 *
 * items: { value, label, icon?, tile? }[] — the icon (or a `tile`, such as a
 * status dot) sits before the label, at the label's size; the figure below.
 */
const GlassStats = ({ items, className, label = 'At a glance' }) => {
  if (!items?.length) return null;
  return (
    <div className={cn('relative isolate', className)}>
      <div aria-hidden="true" className="ribbon absolute inset-x-0 -inset-y-5 -z-10 rounded-3xl" />
      <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] sm:gap-4">
        {items.map((item) => (
          <li key={item.label} className="min-w-0 max-sm:last:odd:col-span-2">
            {/* Text in the theme's colour, not the glass's sampled tone: the
                ribbon under a card is light on a light page and dark on a dark one. */}
            <GlassCard tint={0.55} className={cn('flex h-full flex-col justify-between gap-3 rounded-3xl p-4 sm:gap-5 sm:p-6', CARD_SHADOW)}>
              {/* On a phone the icon sits above the label, so a two-word label keeps its line. */}
              <p className="flex flex-col items-start gap-1.5 text-sm font-medium text-fg opacity-70 sm:flex-row sm:items-center sm:gap-2">
                {item.tile ?? (item.icon && <AppIcon icon={item.icon} size={16} className="shrink-0" />)}
                <span className="min-w-0">{item.label}</span>
              </p>
              <p className="text-xl leading-tight sm:text-[1.75rem] font-semibold text-fg text-balance [overflow-wrap:anywhere] tracking-tight tabular-nums">{item.value}</p>
            </GlassCard>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GlassStats;
