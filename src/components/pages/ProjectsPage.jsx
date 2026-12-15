import { useMemo, useState } from 'react';
import { ExternalLink, ChevronLeft, ChevronRight, FolderOpen, Layers, User, Clock, Eye } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import { GlassSelect } from '@/components/liquid-glass/glass-select';
import { GlassDialog, GlassDialogClose, GlassDialogContent, GlassDialogDescription, GlassDialogTitle } from '@/components/liquid-glass/glass-dialog';
import { Github } from '../brandIcons';
import AppIcon from '../AppIcon';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Panel from '../ui/Panel';
import Pill, { PillList } from '../ui/Pill';
import EmptyState from '../ui/EmptyState';
import Label from '../ui/Label';
import GlassStats from '../ui/GlassStats';
import { resolveAsset, resolveSrcSet } from '../../utils/assets';
import { cn } from '../../utils/cn';
import { opticalEdge } from '../../utils/opticalEdge';
import { PRIMARY } from '../../utils/glass';

const MAX_CARD_TECH = 5;
const ALL = 'all';

const isGithubLink = (link) => typeof link === 'string' && link.includes('github.com');
const linkCopy = (link, name) => (isGithubLink(link)
  ? { label: 'View Code', aria: `View code of ${name} (opens in a new tab)`, icon: Github }
  : { label: 'Live Demo', aria: `Live demo of ${name} (opens in a new tab)`, icon: ExternalLink });

// Role · duration meta row, shared by the card and the detail dialog.
const ProjectMeta = ({ role, duration, className }) => {
  if (!role && !duration) return null;
  return (
    <p className={cn('flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted', className)}>
      {role && <span className="inline-flex items-center gap-1.5 font-medium"><AppIcon icon={User} size={15} /><span>{role}</span></span>}
      {duration && <span className="inline-flex items-center gap-1.5"><AppIcon icon={Clock} size={15} /><span>{duration}</span></span>}
    </p>
  );
};

/**
 * The screenshot, set on the page's light like a print on a light table, with a
 * dark tinted glass "View" button over it, legible over any screenshot.
 * The image is a pointer convenience; the glass button is the control.
 */
const Shot = ({ project, onOpen, eager }) => {
  const name = project?.name ?? 'Untitled';
  const screenshots = Array.isArray(project?.screenshots) ? project.screenshots : [];
  if (!screenshots.length) return null;
  return (
    <div className="glow relative isolate h-full overflow-hidden rounded-3xl p-6 pb-0 sm:p-10 sm:pb-0">
      <img
        src={resolveAsset(screenshots[0])}
        srcSet={resolveSrcSet(screenshots[0])}
        sizes="(min-width: 1024px) 45vw, 90vw"
        alt=""
        loading={eager ? 'eager' : 'lazy'}
        onClick={() => onOpen(project)}
        className={cn(
          'w-full cursor-pointer rounded-t-2xl object-cover object-top shadow-glass dark:shadow-glass-dark ring-1 ring-black/5 transition-transform duration-500 motion-safe:group-hover:-translate-y-1.5',
          'aspect-[16/10] lg:h-full lg:min-h-[22rem]',
        )}
      />
      {screenshots.length > 1 && (
        <span className="absolute top-4 left-4 rounded-full bg-black/75 px-2.5 py-1 text-xs font-semibold text-white">
          {screenshots.length} screenshots
        </span>
      )}
      <div className="absolute right-4 bottom-4 flex">
        <GlassButton
          onClick={() => onOpen(project)}
          aria-haspopup="dialog"
          aria-label={`View screenshots of ${name}`}
          material="tinted"
          icon={<AppIcon icon={Eye} />}
          iconPosition="start"
          // Dark tinted glass: the screenshot under it can be any colour.
          className="bg-neutral-900 text-white"
        >
          View
        </GlassButton>
      </div>
    </div>
  );
};

const ProjectBody = ({ project, featured }) => {
  // Every card is wide now; `featured` only adds the label on the first.
  const name = project?.name ?? 'Untitled';
  const technologies = Array.isArray(project?.technologies) ? project.technologies : [];
  const shownTech = technologies.slice(0, MAX_CARD_TECH + 3);
  const extraTech = technologies.length - shownTech.length;
  const link = project?.link ?? '';
  const copy = link ? linkCopy(link, name) : null;
  return (
    <div className="flex flex-col p-3 sm:p-4 lg:py-8">
      {featured && <Label as="span" className="mb-4">Featured</Label>}
      <h2 className={cn('text-[2rem] leading-tight font-semibold tracking-tight sm:text-[2.5rem]', opticalEdge(name))}>{name}</h2>
      <ProjectMeta role={project?.role} duration={project?.duration} className="mt-3" />
      <p className="mt-5 flex-1 text-lg leading-relaxed text-muted">{project?.description}</p>
      {shownTech.length > 0 && (
        <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Technologies used in ${name}`}>
          {shownTech.map((tech) => <li key={tech}><Pill>{tech}</Pill></li>)}
          {extraTech > 0 && <li><Pill>+{extraTech}</Pill></li>}
        </ul>
      )}
      {copy && (
        <div className="mt-8 flex">
          <GlassButton asChild iconPosition="start" icon={<AppIcon icon={copy.icon} />} className="bg-neutral-100 dark:bg-neutral-800 dark:text-white" material="tinted">
            <a href={link} target="_blank" rel="noopener noreferrer" aria-label={copy.aria}>{copy.label}</a>
          </GlassButton>
        </div>
      )}
    </div>
  );
};

/**
 * One project as a wide case-study card: screenshot and story side by side,
 * alternating sides down the page. Stacked on small screens, the cards
 * alternate too (screenshot first, then story first), keeping the source
 * order the reading order everywhere.
 */
const ProjectCard = ({ project, onOpen, featured, flip, eager }) => {
  const hasShot = Array.isArray(project?.screenshots) && project.screenshots.length > 0;
  return (
    <Panel
      as="article"
      className={cn(
        // Corners concentric with the screenshot tile inside (24px + the padding).
        'group grid gap-6 rounded-[36px] p-3 sm:rounded-[40px] sm:p-4 lg:gap-10',
        hasShot && (flip ? 'lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]' : 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'),
      )}
    >
      {/* Source order is the reading order (no CSS `order`), so Tab follows the eye. */}
      {!flip && <div><Shot project={project} onOpen={onOpen} eager={eager} /></div>}
      <ProjectBody project={project} featured={featured} />
      {flip && <div><Shot project={project} onOpen={onOpen} eager={eager} /></div>}
    </Panel>
  );
};

// The detail pane: a GlassDialog rises over the page with the gallery on one
// side and the project's context on the other.
const ProjectDialog = ({ project: requested, onClose }) => {
  const [index, setIndex] = useState(0);
  // Keep showing the last project while the pane sinks away after closing.
  const [shown, setShown] = useState(null);
  if (requested && requested !== shown) {
    setShown(requested);
    setIndex(0);
  }
  const project = requested ?? shown;
  const screenshots = Array.isArray(project?.screenshots) ? project.screenshots : [];
  const count = screenshots.length;
  const step = (delta) => count > 0 && setIndex((i) => (i + delta + count) % count);

  const onKeyDown = (event) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  const technologies = Array.isArray(project?.technologies) ? project.technologies : [];
  const copy = project?.link ? linkCopy(project.link, project.name) : null;

  return (
    <GlassDialog open={!!requested} onOpenChange={(open) => !open && onClose()}>
      {project && (
        <GlassDialogContent onKeyDown={onKeyDown} className="w-[min(64rem,calc(100%-2rem))] gap-0 px-3 pt-3 pb-3 sm:px-3">
          <div className={cn('grid min-h-0 gap-6', count > 0 && 'md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]')}>
            {count > 0 && (
              <div className="relative isolate grid aspect-[4/3] place-items-center overflow-hidden rounded-[28px] bg-neutral-950 md:aspect-auto md:min-h-[26rem]">
                <img src={resolveAsset(screenshots[index])} srcSet={resolveSrcSet(screenshots[index])} sizes="(min-width: 768px) 38rem, 100vw" alt={`${project.name} screenshot ${index + 1}`} className="max-h-[70dvh] size-full object-contain" />
                {count > 1 && (
                  <>
                    <GlassButton aria-label="Previous screenshot" onClick={() => step(-1)} tint={0.2} className="!absolute top-1/2 left-3 w-10 -translate-y-1/2 !px-0">
                      <AppIcon icon={ChevronLeft} />
                    </GlassButton>
                    <GlassButton aria-label="Next screenshot" onClick={() => step(1)} tint={0.2} className="!absolute top-1/2 right-3 w-10 -translate-y-1/2 !px-0">
                      <AppIcon icon={ChevronRight} />
                    </GlassButton>
                    <span className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-xs font-semibold text-white tabular-nums backdrop-blur-md">
                      {index + 1} / {count}
                    </span>
                  </>
                )}
              </div>
            )}

            <div className="flex min-h-0 flex-col gap-4 px-3 pt-3 pb-1 sm:px-4">
              <div className="min-h-0 overflow-y-auto">
                <GlassDialogTitle className="!text-[1.75rem] !leading-tight tracking-tight">{project.name}</GlassDialogTitle>
                <ProjectMeta role={project.role} duration={project.duration} className="mt-2 opacity-90" />
                <GlassDialogDescription className="mt-4 !text-[15px] leading-relaxed">{project.description}</GlassDialogDescription>
                <PillList items={technologies} className="mt-5" label="Technologies" />
                {project.dates && <p className="mt-4 text-sm opacity-70">{project.dates}</p>}
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                {copy && (
                  <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={copy.icon} />} className={PRIMARY}>
                    <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={copy.aria}>{copy.label}</a>
                  </GlassButton>
                )}
                <GlassDialogClose className="min-w-28">Close</GlassDialogClose>
              </div>
            </div>
          </div>
        </GlassDialogContent>
      )}
    </GlassDialog>
  );
};

const ProjectsPage = ({ data }) => {
  const projects = useMemo(() => (Array.isArray(data?.projects) ? data.projects : []), [data?.projects]);
  const [filter, setFilter] = useState(ALL);
  const [openProject, setOpenProject] = useState(null);

  const technologies = useMemo(() => {
    const set = new Set();
    projects.forEach((p) => (p?.technologies || []).forEach((t) => set.add(t)));
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [projects]);

  const filtered = filter === ALL ? projects : projects.filter((p) => p?.technologies?.includes(filter));

  const stats = [
    projects.length && { value: projects.length, label: projects.length === 1 ? 'Project' : 'Projects', icon: FolderOpen },
    technologies.length && { value: technologies.length, label: technologies.length === 1 ? 'Technology' : 'Technologies', icon: Layers },
  ].filter(Boolean);

  return (
    <Container>
      <PageIntro icon={FolderOpen} eyebrow="Builds & experiments" title="Featured" accent="projects"
        description="Selected projects and the technologies behind them — open any screenshot for the full story."
      >
        {stats.length > 0 && <GlassStats items={stats} className="mt-14" />}
      </PageIntro>

      {technologies.length > 1 && (
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <GlassSelect
            label="Filter by technology"
            value={filter}
            onValueChange={(next) => setFilter(next ?? ALL)}
            options={[{ value: ALL, label: 'All technologies' }, ...technologies.map((t) => ({ value: t, label: t }))]}
            className="w-full sm:w-72"
          />
          <p role="status" className="flex min-h-12 items-center text-sm text-muted">
            {filter === ALL ? `${projects.length} projects` : `Showing ${filtered.length} of ${projects.length} projects`}
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState>No projects match this filter.</EmptyState>
      ) : (
        <div className="flex flex-col gap-6 lg:gap-8">
          {filtered.map((project, index) => (
            <div key={`${project?.name ?? 'project'}-${index}`} className="motion-safe:animate-enter" style={{ animationDelay: `${Math.min(index * 70, 350)}ms` }}>
              <ProjectCard project={project} onOpen={setOpenProject} featured={index === 0 && filter === ALL} flip={index % 2 === 1} eager={index === 0} />
            </div>
          ))}
        </div>
      )}

      <ProjectDialog project={openProject} onClose={() => setOpenProject(null)} />
    </Container>
  );
};

export default ProjectsPage;
