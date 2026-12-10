import { cn } from '../../utils/cn';

// Honest empty state: a dashed outline and one sentence — never fake content.
const EmptyState = ({ className, children }) => (
  <p className={cn('rounded-3xl border border-dashed border-line bg-surface/50 px-6 py-10 text-center text-muted', className)}>
    {children}
  </p>
);

export default EmptyState;
