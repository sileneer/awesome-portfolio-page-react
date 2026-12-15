import AppIcon from './AppIcon';
import { cn } from '../utils/cn';
import { opticalEdge } from '../utils/opticalEdge';

/**
 * The eyebrow above every page title: a small plain pill with the page's icon.
 * Descriptive text, not an extra heading in the document outline.
 */
export const PageEyebrow = ({ icon, children, className }) => (
  <p className={cn('inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pr-3.5 pl-1.5 text-sm font-medium backdrop-blur-md', className)}>
    <span aria-hidden="true" className="grid size-6 place-items-center rounded-full bg-[rgb(var(--light-1)/0.16)] text-link">
      <AppIcon icon={icon} size={14} />
    </span>
    {children}
  </p>
);

/**
 * The one interior page header: eyebrow, h1 on the shared `text-display`
 * scale with an optional serif italic `accent` word, then the description with
 * the page's main action on its trailing edge, then extra content (usually a
 * GlassStats band).
 */
const PageIntro = ({ icon, eyebrow, title, accent, description, action, children, className }) => (
  <header className={cn('pb-16 motion-safe:animate-enter sm:pb-24', className)}>
    <PageEyebrow icon={icon}>{eyebrow}</PageEyebrow>
    <h1 className={cn('mt-7 max-w-[14ch] text-display', opticalEdge(title))}>
      {title}
      {accent && <>{' '}<span className="serif-accent">{accent}</span></>}
    </h1>
    {(description || action) && (
      <div className="mt-8 flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
        {description && <p className="max-w-[58ch] text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed">{description}</p>}
        {action && <div className="flex shrink-0">{action}</div>}
      </div>
    )}
    {children}
  </header>
);

export default PageIntro;
