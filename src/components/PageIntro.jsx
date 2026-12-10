import AppIcon from './AppIcon';
import { cn } from '../utils/cn';

// Page eyebrows are descriptive text, not extra headings in the document outline.
export const PageEyebrow = ({ icon, children, className }) => (
  <p className={cn('flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.18em] text-link uppercase', className)}>
    <span aria-hidden="true" className="grid size-7 place-items-center rounded-full border border-indigo-500/25 bg-indigo-500/10">
      <AppIcon icon={icon} size={14} />
    </span>
    {children}
  </p>
);

/**
 * The one interior page header: eyebrow, h1 (the shared `text-display` scale),
 * an optional main action beside the title, a description and extra content
 * (usually a GlassStats band) underneath.
 */
const PageIntro = ({ icon, eyebrow, title, description, action, children }) => (
  <header className="pb-14 motion-safe:animate-enter sm:pb-20">
    <PageEyebrow icon={icon}>{eyebrow}</PageEyebrow>
    <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <h1 className="min-w-0 text-display">{title}</h1>
      {action && <div className="shrink-0">{action}</div>}
    </div>
    {description && <p className="mt-6 max-w-[62ch] text-lg leading-relaxed text-muted">{description}</p>}
    {children}
  </header>
);

export default PageIntro;
