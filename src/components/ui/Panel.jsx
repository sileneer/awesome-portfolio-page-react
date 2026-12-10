import { cn } from '../../utils/cn';

/**
 * A plain surface for long content (timeline entries, publications, forms).
 *
 * Liquid Glass's rule: panels are plain elements, glass is for the controls.
 * A GlassCard is only for a small widget over colour — never for long text,
 * where the backdrop showing through would cost legibility.
 */
const Panel = ({ as: Tag = 'div', className, children, ...rest }) => (
  <Tag
    className={cn(
      'rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.04),0_18px_48px_-24px_rgb(15_23_42/0.28)] backdrop-blur-xl dark:shadow-[0_18px_48px_-24px_rgb(0_0_0/0.8)]',
      className,
    )}
    {...rest}
  >
    {children}
  </Tag>
);

export default Panel;
