import { cn } from '../../utils/cn';

// The one overline / label treatment: small mono caps.
const Label = ({ as: Tag = 'p', className, children, ...rest }) => (
  <Tag className={cn('font-mono text-[11px] font-medium tracking-[0.16em] text-muted uppercase', className)} {...rest}>
    {children}
  </Tag>
);

export default Label;
