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
      // A hairline and a breath of shadow: the surface is quiet so the glass is the event.
      'rounded-3xl border border-line bg-surface shadow-[0_1px_2px_rgb(15_23_42/0.04)] backdrop-blur-xl dark:shadow-none',
      className,
    )}
    {...rest}
  >
    {children}
  </Tag>
);

export default Panel;
