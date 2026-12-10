import AppIcon from './AppIcon';
import { cn } from '../utils/cn';

/**
 * Section headings. `variant` picks the size for the role:
 *   section — a page-level section (h2)
 *   panel   — a heading inside a panel (h2 unless `as` says otherwise)
 */
const SectionHeading = ({ icon, children, variant = 'section', as: Tag = 'h2', id, className }) => {
  const section = variant === 'section';
  return (
    <Tag
      id={id}
      className={cn(
        'flex items-center font-semibold tracking-tight text-fg',
        section ? 'mb-9 gap-4 text-[1.875rem] leading-tight tracking-[-0.03em] sm:text-[2.375rem]' : 'mb-5 gap-3 text-lg',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            // The page's own light, so each page's headings carry its colour.
            'grid shrink-0 place-items-center rounded-2xl bg-[linear-gradient(135deg,rgb(var(--light-2)/0.22),rgb(var(--light-1)/0.22))] text-link ring-1 ring-[rgb(var(--light-1)/0.25)] ring-inset',
            section ? 'size-11' : 'size-8 rounded-xl',
          )}
        >
          <AppIcon icon={icon} size={section ? 20 : 16} />
        </span>
      )}
      <span className="min-w-0">{children}</span>
    </Tag>
  );
};

export default SectionHeading;
