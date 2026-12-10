import { useId } from 'react';
import { ChevronDown } from 'lucide';
import AppIcon from '../AppIcon';

/**
 * A native <select> with the site's look. Research filters stay native on
 * purpose (several on one screen; GlassSelect is one stretching list per
 * screen), and the tests drive their `change` event.
 */
const FilterSelect = ({ label, value, onChange, children }) => {
  const id = useId();
  return (
    <div className="flex min-w-40 flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">{label}</label>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={onChange}
          className="h-11 w-full cursor-pointer appearance-none rounded-full border border-line bg-surface-strong pr-10 pl-4 text-sm text-fg"
        >
          {children}
        </select>
        <AppIcon icon={ChevronDown} size={16} className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-muted" />
      </div>
    </div>
  );
};

export default FilterSelect;
