import { cn } from '../../utils/cn';

const TONES = {
  neutral: 'border-line bg-surface-strong/70 text-fg',
  accent: 'border-indigo-500/25 bg-indigo-500/10 text-link',
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
};

/**
 * The one tag treatment: technologies, skills, topics, statuses.
 * A plain element on purpose — GlassBadge holds a single short word and its
 * text moves, so it is wrong for a cloud of tags that must be read.
 * `size="lg"` for a few large tags (the Home skills belt). Pass tone and size
 * as props: `cn` only joins classes, so a padding or text size in `className`
 * would not reliably win over these.
 */
const SIZES = {
  md: 'px-3 py-1 text-[13px]',
  lg: 'px-4 py-1.5 text-sm',
};

const Pill = ({ tone = 'neutral', size = 'md', className, children, ...rest }) => (
  <span
    className={cn(
      'inline-flex max-w-full items-center gap-1.5 rounded-full border leading-5 font-medium',
      SIZES[size],
      TONES[tone],
      className,
    )}
    {...rest}
  >
    {children}
  </span>
);

export const PillList = ({ items, tone, className, label }) => {
  if (!Array.isArray(items) || items.length === 0) return null;
  return (
    <ul className={cn('flex flex-wrap gap-2', className)} aria-label={label}>
      {items.map((item, i) => (
        <li key={`${item}-${i}`} className="max-w-full"><Pill tone={tone}>{item}</Pill></li>
      ))}
    </ul>
  );
};

export default Pill;
