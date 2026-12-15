import AppIcon from './AppIcon';
import { cn } from '../utils/cn';
import { opticalEdge } from '../utils/opticalEdge';

/**
 * Section headings. `variant` picks the size for the role:
 *   section — a page-level section (h2): a hairline rule across the column,
 *             the title on the leading edge and its icon, quiet, on the trailing one
 *   panel   — a heading inside a panel (h2 unless `as` says otherwise)
 */
const SectionHeading = ({ icon, children, variant = 'section', as: Tag = 'h2', id, className }) => {
  if (variant === 'section') {
    return (
      <div className={cn('mb-9 flex items-center justify-between gap-4 border-t border-line pt-6', className)}>
        <Tag id={id} className={cn('min-w-0 text-[1.75rem] leading-tight font-semibold tracking-[-0.035em] text-fg sm:text-[2.25rem]', opticalEdge(children))}>
          {children}
        </Tag>
        {icon && <AppIcon icon={icon} size={20} className="shrink-0 text-muted" />}
      </div>
    );
  }
  return (
    <Tag id={id} className={cn('mb-5 flex items-center gap-2.5 text-lg font-semibold tracking-tight text-fg', className)}>
      {icon && <AppIcon icon={icon} size={18} className="shrink-0 text-link" />}
      <span className="min-w-0">{children}</span>
    </Tag>
  );
};

export default SectionHeading;
