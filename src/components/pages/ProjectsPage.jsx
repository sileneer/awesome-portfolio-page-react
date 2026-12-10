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
import GlassStats from '../ui/GlassStats';
import { resolveAsset } from '../../utils/assets';
import { cn } from '../../utils/cn';

const MAX_CARD_TECH = 5;
const ALL = 'all';

const isGithubLink = (link) => typeof link === 'string' && link.includes('github.com');
const linkCopy = (link, name) => (isGithubLink(link)
  ? { label: 'View Code', aria: `View source code of ${name} in a new tab`, icon: Github }
  : { label: 'Live Demo', aria: `Open live demo of ${name} in a new tab`, icon: ExternalLink });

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

const ProjectCard = ({ project, onOpen }) => {
  const name = project?.name ?? 'Untitled';
  const screenshots = Array.isArray(project?.screenshots) ? project.screenshots : [];
  const technologies = Array.isArray(project?.technologies) ? project.technologies : [];
  const shownTech = technologies.slice(0, MAX_CARD_TECH);
  const extraTech = technologies.length - shownTech.length;
  const link = project?.link ?? '';

  return (
    <Panel as="article" className="group flex h-full flex-col overflow-hidden">
      {screenshots.length > 0 && (
        <div className="relative isolate aspect-[16/10] overflow-hidden border-b border-line">
          {/* The image is a pointer convenience; the glass button is the control. */}
          <img
            src={resolveAsset(screenshots[0])}
            alt=""
            loading="lazy"
            onClick={() => onOpen(project)}
            className="size-full cursor-pointer object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]"
          />
          {screenshots.length > 1 && (
            <span className="absolute top-4 left-4 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-md">
              +{screenshots.length - 1} more
            </span>
          )}
          {/* Clear glass over the screenshot: it bends the image behind it. */}
          <GlassButton
            onClick={() => onOpen(project)}
            aria-haspopup="dialog"
            aria-label={`View screenshots of ${name}`}
            tint={0.25}
            icon={<AppIcon icon={Eye} />}
            iconPosition="start"
            className="!absolute right-4 bottom-4"
          >
            View
          </GlassButton>
        </div>
      )}

      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <h2 className="text-2xl font-semibold tracking-tight">{name}</h2>
        <ProjectMeta role={project?.role} duration={project?.duration} className="mt-2" />
        <p className={cn('mt-4 flex-1 leading-relaxed text-muted', screenshots.length > 0 && 'line-clamp-3')}>
          {project?.description}
        </p>
        {shownTech.length > 0 && (
          <ul className="mt-6 flex flex-wrap gap-2" aria-label={`Technologies used in ${name}`}>
            {shownTech.map((tech) => <li key={tech}><Pill tone="accent">{tech}</Pill></li>)}
            {extraTech > 0 && <li><Pill>+{extraTech}</Pill></li>}
          </ul>
        )}
        {link && (() => {
          const copy = linkCopy(link, name);
          return (
            <div className="mt-7">
              <GlassButton asChild iconPosition="start" icon={<AppIcon icon={copy.icon} />}>
                <a href={link} target="_blank" rel="noopener noreferrer" aria-label={copy.aria}>{copy.label}</a>
              </GlassButton>
            </div>
          );
        })()}
      </div>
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
                <img src={resolveAsset(screenshots[index])} alt={`${project.name} screenshot ${index + 1}`} className="max-h-[70dvh] size-full object-contain" />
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
                <PillList items={technologies} tone="accent" className="mt-5" label="Technologies" />
                {project.dates && <p className="mt-4 text-sm opacity-70">{project.dates}</p>}
              </div>
              <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                {copy && (
                  <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={copy.icon} />} className="bg-accent text-white">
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
    <Container className="pt-8 sm:pt-14">
      <PageIntro icon={FolderOpen} eyebrow="Builds & experiments" title="Featured Projects"
        description="Selected projects and the technologies behind them.">
        {stats.length > 0 && <GlassStats items={stats} className="mt-14" />}
      </PageIntro>

      {technologies.length > 1 && (
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <GlassSelect
            label="Filter by technology"
            value={filter}
            onValueChange={(next) => setFilter(next ?? ALL)}
            options={[{ value: ALL, label: 'All technologies' }, ...technologies.map((t) => ({ value: t, label: t }))]}
            className="w-full sm:w-72"
          />
          <p role="status" className="flex min-h-11 items-center text-sm text-muted">
            {filter === ALL ? `${projects.length} projects` : `Showing ${filtered.length} of ${projects.length} projects`}
          </p>
        </div>
      )}

      {filtered.length === 0 ? (
        <EmptyState>No projects match this filter.</EmptyState>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:gap-8">
          {filtered.map((project, index) => (
            <div key={`${project?.name ?? 'project'}-${index}`} className="motion-safe:animate-enter" style={{ animationDelay: `${Math.min(index * 60, 300)}ms` }}>
              <ProjectCard project={project} onOpen={setOpenProject} />
            </div>
          ))}
        </div>
      )}

      <ProjectDialog project={openProject} onClose={() => setOpenProject(null)} />
    </Container>
  );
};

export default ProjectsPage;
