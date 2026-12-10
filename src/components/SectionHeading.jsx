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
        section ? 'mb-8 gap-3.5 text-[1.75rem] leading-tight sm:text-[2rem]' : 'mb-5 gap-3 text-lg',
        className,
      )}
    >
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            'grid shrink-0 place-items-center rounded-2xl border border-indigo-500/20 bg-gradient-to-br from-indigo-500/15 to-fuchsia-500/10 text-link',
            section ? 'size-10' : 'size-8 rounded-xl',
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
