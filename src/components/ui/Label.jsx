import { cn } from '../../utils/cn';

// The one overline / label treatment: small mono caps. Muted on plain
// surfaces; `onGlow` sets it in the full text colour, which a glow tile needs
// to keep it above 4.5:1. (A text colour in `className` would lose to the
// muted one: `cn` only joins class names, it does not resolve conflicts.)
const Label = ({ as: Tag = 'p', onGlow = false, className, children, ...rest }) => (
  <Tag className={cn('font-mono text-[11px] font-medium tracking-[0.16em] uppercase', onGlow ? 'text-fg' : 'text-muted', className)} {...rest}>
    {children}
  </Tag>
);

export default Label;
