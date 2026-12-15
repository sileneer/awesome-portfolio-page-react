import Panel from './Panel';
import { cn } from '../../utils/cn';

/**
 * The ledger: one plain panel, a row per entry split by hairlines, a narrow
 * margin column (dates, a year, a status) and the entry beside it. The Résumé
 * (experience, education) and Research (publications by year, projects) both
 * use it, so the long lists of the site read as one document.
 */
export const Ledger = ({ label, as = 'ol', className, children }) => (
  <Panel as={as} aria-label={label} className={cn('divide-y divide-line', className)}>{children}</Panel>
);

export const LedgerRow = ({ margin, as: Tag = 'li', className, children, ...rest }) => (
  <Tag {...rest} className={cn('grid gap-x-10 gap-y-4 px-6 py-8 first:rounded-t-[inherit] last:rounded-b-[inherit] sm:px-9 sm:py-10 md:grid-cols-[9rem_minmax(0,1fr)]', className)}>
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 md:flex-col md:items-start">{margin}</div>
    <div className="min-w-0 [overflow-wrap:anywhere]">{children}</div>
  </Tag>
);

/** A date range for the margin; `current` adds a live dot (an entry still under way). */
export const LedgerDates = ({ dates, current }) => (dates ? (
  <p className="flex items-center gap-2 text-[15px] font-semibold tabular-nums">
    {current && (
      <span aria-hidden="true" className="relative flex size-2">
        <span className="absolute inset-0 rounded-full bg-emerald-500 motion-safe:animate-ping motion-safe:opacity-60" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
    )}
    {dates}
  </p>
) : null);

/**
 * Who and where: the title in the sans, the place (company, institution,
 * venue) in the serif italic used for page-title accents.
 */
export const LedgerTitle = ({ title, place, logo, as: Tag = 'h3', id, className }) => (
  <div className={cn('flex min-w-0 items-start gap-4', className)}>
    {logo}
    <div className="min-w-0">
      <Tag id={id} tabIndex={id ? -1 : undefined} className="scroll-mt-32 text-[1.375rem] leading-snug font-semibold tracking-tight outline-none sm:text-2xl">{title}</Tag>
      {place && <p className="mt-0.5 font-serif text-xl text-fg/70 italic">{place}</p>}
    </div>
  </div>
);
