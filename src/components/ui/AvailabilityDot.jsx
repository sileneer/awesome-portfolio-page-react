import { cn } from '../../utils/cn';

// A live "available" indicator: a solid dot with a soft ping (motion-safe only).
const AvailabilityDot = ({ className }) => (
  <span aria-hidden="true" className={cn('relative inline-flex size-2.5 shrink-0', className)}>
    <span className="absolute inset-0 rounded-full bg-emerald-400 opacity-70 motion-safe:animate-ping" />
    <span className="relative inline-flex size-2.5 rounded-full bg-emerald-500" />
  </span>
);

export default AvailabilityDot;
