import { GlassCard } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import { cn } from '../../utils/cn';

/**
 * A row of at-a-glance figures as small GlassCards over a ribbon of colour.
 *
 * GlassCard is "a small surface of content over colour" — exactly a stat
 * widget. The ribbon behind the row gives the frost something to bend even
 * where the wallpaper is pale. Labels are plain text, never headings.
 *
 * items: { value, label, icon?, tile? }[] — `tile` replaces the icon.
 */
const GlassStats = ({ items, className, label = 'At a glance' }) => {
  if (!items?.length) return null;
  return (
    <div className={cn('relative isolate', className)}>
      <div aria-hidden="true" className="ribbon absolute inset-x-0 -inset-y-5 -z-10 rounded-[48px]" />
      <ul aria-label={label} className="grid grid-cols-2 gap-3 sm:grid-cols-[repeat(auto-fit,minmax(13rem,1fr))] sm:gap-4">
        {items.map((item) => (
          <li key={item.label} className="min-w-0 max-sm:last:odd:col-span-2">
            <GlassCard tint={0.55} className="flex h-full flex-col items-start gap-3 rounded-[24px] p-4 sm:flex-row sm:items-center sm:gap-4 sm:rounded-[28px] sm:p-6">
              {(item.tile || item.icon) && (
                <span aria-hidden="true" className="grid size-9 sm:size-11 shrink-0 place-items-center rounded-2xl bg-current/8">
                  {item.tile ?? <AppIcon icon={item.icon} size={20} />}
                </span>
              )}
              <div className="min-w-0">
                <p className="text-xl leading-tight sm:text-[1.75rem] font-semibold text-balance [overflow-wrap:anywhere] tracking-tight tabular-nums">{item.value}</p>
                <p className="mt-2 text-sm font-medium opacity-70">{item.label}</p>
              </div>
            </GlassCard>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default GlassStats;
