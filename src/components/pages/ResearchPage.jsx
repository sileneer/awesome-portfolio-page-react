import { Fragment, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Copy, FlaskConical, Sparkles } from 'lucide';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator, GlassCard } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import SectionHeading from '../SectionHeading';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Panel from '../ui/Panel';
import Pill, { PillList } from '../ui/Pill';
import Label from '../ui/Label';
import EmptyState from '../ui/EmptyState';
import InPageNav from '../ui/InPageNav';
import FilterSelect from '../ui/FilterSelect';
import { resolveAsset } from '../../utils/assets';
import { featuredResearch, sortedPublications, PUBLICATION_STATUSES, PROJECT_STATUSES, PUBLICATION_TYPES } from '../../utils/research';

const RESOURCE_LABELS = { paper: 'Paper', doi: 'DOI', pdf: 'PDF', code: 'Code', dataset: 'Dataset', slides: 'Slides', project: 'Project page' };
const EMPTY_FILTERS = { year: 'all', type: 'all', topic: 'all' };

/**
 * An entry's resources — and, for a publication, its citation — as one
 * GlassButtonGroup: related actions on the same thing share one body of glass.
 * Tinted (white, a neutral in dark mode) because it sits on a flat panel,
 * where clear glass would have nothing to bend. Renders nothing when empty.
 */
const Resources = ({ links = {}, title, onCopy }) => {
  const entries = Object.entries(RESOURCE_LABELS).filter(([key]) => links[key]);
  if (!entries.length && !onCopy) return null;
  return (
    <GlassButtonGroup aria-label={`Resources for ${title}`} className="max-w-full flex-wrap bg-neutral-100 dark:bg-neutral-800 dark:text-white">
      {entries.map(([key, label]) => (
        <GlassButtonGroupItem key={key} asChild>
          <a href={resolveAsset(links[key])} target="_blank" rel="noopener noreferrer" aria-label={`${label} for ${title} (opens in a new tab)`}>
            {label}<AppIcon icon={ArrowUpRight} />
          </a>
        </GlassButtonGroupItem>
      ))}
      {onCopy && entries.length > 0 && <GlassButtonGroupSeparator />}
      {onCopy && (
        <GlassButtonGroupItem onClick={onCopy} aria-label={`Copy citation for ${title}`}>
          <AppIcon icon={Copy} />Copy citation
        </GlassButtonGroupItem>
      )}
    </GlassButtonGroup>
  );
};

const PublicationEntry = ({ item }) => {
  const [copyMessage, setCopyMessage] = useState('');
  const copyCitation = async () => {
    try {
      await navigator.clipboard.writeText(item.bibtex);
      setCopyMessage('Citation copied.');
    } catch {
      setCopyMessage('Could not copy. Select the citation below to copy it manually.');
    }
  };
  return (
    <article aria-labelledby={`publication-${item.id}`} className="border-t border-line py-8 first:border-t-0 first:pt-0 last:pb-0">
      <div className="mb-3 flex flex-wrap items-center gap-2.5">
        <Label as="span">{PUBLICATION_TYPES[item.type]}</Label>
        <Pill tone={item.status === 'published' ? 'success' : 'neutral'}>{PUBLICATION_STATUSES[item.status]}</Pill>
      </div>
      <h4 id={`publication-${item.id}`} tabIndex={-1} className="scroll-mt-8 text-xl leading-snug font-semibold tracking-tight outline-none">
        {item.title}
      </h4>
      <p className="mt-2 text-sm text-muted">
        {item.authors.map((author, i) => (
          <Fragment key={`${author.name}-${i}`}>
            {i > 0 && ', '}
            {author.isOwner ? <strong className="font-semibold text-fg">{author.name}</strong> : author.name}
          </Fragment>
        ))}
      </p>
      <p className="mt-1 text-sm text-muted">{[item.venue, item.year].filter(Boolean).join(' · ')}</p>
      <p className="mt-4 leading-relaxed text-muted">{item.summary}</p>
      <PillList items={item.topics} className="mt-4" label="Topics" />
      {item.abstract && (
        <details className="group mt-4">
          <summary aria-label={`Read abstract for ${item.title}`} className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 font-medium text-link [&::-webkit-details-marker]:hidden">
            <span>Read abstract</span>
            <AppIcon icon={ArrowDown} size={15} className="transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 max-w-[70ch] leading-relaxed whitespace-pre-line text-muted">{item.abstract}</p>
        </details>
      )}
      <div className="mt-5"><Resources links={item.links} title={item.title} onCopy={item.bibtex ? copyCitation : undefined} /></div>
      {item.bibtex && <p role="status" className="mt-2 text-sm text-muted empty:mt-0">{copyMessage}</p>}
      {copyMessage.startsWith('Could not') && (
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-fg/5 p-4 font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere]">{item.bibtex}</pre>
      )}
    </article>
  );
};

const ResearchProject = ({ item }) => (
  <Panel as="article" aria-labelledby={`project-${item.id}`} className="min-w-0 p-6 sm:p-8">
    <Pill tone={item.status === 'ongoing' ? 'accent' : 'neutral'}>{PROJECT_STATUSES[item.status]}</Pill>
    <h3 id={`project-${item.id}`} tabIndex={-1} className="mt-4 scroll-mt-8 text-xl leading-snug font-semibold tracking-tight outline-none">{item.title}</h3>
    {(item.institution || item.dates) && <p className="mt-1.5 text-sm text-muted">{[item.institution, item.dates].filter(Boolean).join(' · ')}</p>}
    <p className="mt-4 leading-relaxed text-muted">{item.summary}</p>
    {item.question && <p className="mt-4 leading-relaxed"><strong className="font-semibold">Research question. </strong>{item.question}</p>}
    {item.contribution && <p className="mt-3 leading-relaxed text-muted"><strong className="font-semibold text-fg">My contribution. </strong>{item.contribution}</p>}
    {item.collaborators?.length > 0 && <p className="mt-3 text-sm text-muted">With {item.collaborators.join(', ')}</p>}
    <PillList items={item.topics} className="mt-5" label="Topics" />
    <div className="mt-5"><Resources links={item.links} title={item.title} /></div>
  </Panel>
);

// The featured entry: a GlassCard spotlight over a tile of page light.
const FeaturedWork = ({ featured, onReveal }) => {
  const { item, kind } = featured;
  const statuses = kind === 'publication' ? PUBLICATION_STATUSES : PROJECT_STATUSES;
  return (
    <section id="featured-work" aria-label="Featured work" className="relative isolate mb-24 scroll-mt-8">
      <div aria-hidden="true" className="glow absolute -inset-x-2 -inset-y-4 -z-10 rounded-[48px] sm:-inset-x-4 sm:-inset-y-6" />
      <GlassCard tint={0.78} className="rounded-[32px] p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-2 font-mono text-xs font-medium tracking-[0.16em] uppercase opacity-80">
            <AppIcon icon={Sparkles} size={14} /> Featured work
          </h2>
          <Pill tone="accent">{statuses[item.status]}</Pill>
        </div>
        <p className="mt-5 max-w-[30ch] text-[1.75rem] leading-tight font-semibold tracking-tight text-balance sm:text-[2rem]">{item.title}</p>
        <p className="mt-4 max-w-[64ch] leading-relaxed opacity-80">{item.contribution ?? item.summary}</p>
        <PillList items={item.topics} className="mt-5" label="Topics" />
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Resources links={item.links} title={item.title} />
          <GlassButton onClick={onReveal} icon={<AppIcon icon={ArrowDown} />}>View full entry</GlassButton>
        </div>
      </GlassCard>
    </section>
  );
};

const ResearchPage = ({ data }) => {
  const research = data?.research ?? { publications: [], projects: [] };
  const intro = research.introduction ?? {};
  const publications = sortedPublications(research);
  const projects = research.projects ?? [];
  const featured = featuredResearch(research);
  const [filters, setFilters] = useState(EMPTY_FILTERS);

  const years = [...new Set(publications.map((item) => item.year))];
  const types = [...new Set(publications.map((item) => item.type))];
  const topics = [...new Set(publications.flatMap((item) => item.topics ?? []))].sort();
  const filterOptions = [
    { key: 'year', label: 'Year', values: years },
    { key: 'type', label: 'Type', values: types },
    { key: 'topic', label: 'Topic', values: topics },
  ].filter((option) => option.values.length > 1);
  const showFilters = publications.length >= 5 && filterOptions.length > 0;
  const visible = publications.filter((item) => !showFilters || (
    (filters.year === 'all' || String(item.year) === filters.year)
    && (filters.type === 'all' || item.type === filters.type)
    && (filters.topic === 'all' || item.topics?.includes(filters.topic))
  ));
  const visibleYears = [...new Set(visible.map((item) => item.year))];
  const filtersActive = Object.values(filters).some((value) => value !== 'all');

  const revealFeatured = () => {
    setFilters(EMPTY_FILTERS);
    requestAnimationFrame(() => {
      const heading = document.getElementById(`${featured.kind}-${featured.item.id}`);
      heading?.scrollIntoView();
      heading?.focus({ preventScroll: true });
    });
  };

  const navItems = [
    ...(featured ? [{ id: 'featured-work', label: 'Featured work', icon: Sparkles }] : []),
    { id: 'publications', label: 'Publications', icon: BookOpen },
    { id: 'research-projects', label: 'Research projects', icon: FlaskConical },
  ];

  return (
    <Container className="[overflow-wrap:anywhere]">
      <PageIntro icon={BookOpen} eyebrow="Ideas & inquiry" title="Research &" accent="Publications"
        description={intro.statement ?? 'Publications, research projects, and the questions behind them.'} />

      <div className="grid gap-12 md:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16">
        <aside aria-label="Research profile" className="flex flex-col gap-8 self-start md:sticky md:top-28">
          {intro.areas?.length > 0 && (
            <div>
              <Label as="h2" className="mb-3">Research areas</Label>
              <PillList items={intro.areas} tone="accent" label="Research areas" />
            </div>
          )}
          {intro.profiles?.length > 0 && (
            <ul className="flex flex-col">
              {intro.profiles.map((profile) => (
                <li key={profile.url}>
                  <a href={profile.url} target="_blank" rel="noopener noreferrer" aria-label={`${profile.label} (opens in a new tab)`}
                    className="inline-flex min-h-10 items-center gap-1.5 font-medium text-link underline-offset-4 hover:underline">
                    {profile.label}<AppIcon icon={ArrowUpRight} size={15} />
                  </a>
                </li>
              ))}
            </ul>
          )}
          <div>
            <Label className="mb-3">On this page</Label>
            <InPageNav items={navItems} ariaLabel="Research sections" />
          </div>
        </aside>

        <div className="min-w-0">
          {featured && <FeaturedWork featured={featured} onReveal={revealFeatured} />}

          <section id="publications" aria-label="Publications" className="scroll-mt-8">
            <SectionHeading icon={BookOpen}>Publications</SectionHeading>
            {showFilters && (
              <div className="mb-8">
                <div className="flex flex-wrap gap-4">
                  {filterOptions.map(({ key, label, values }) => (
                    <FilterSelect key={key} label={label} value={filters[key]} onChange={(event) => setFilters({ ...filters, [key]: event.target.value })}>
                      <option value="all">All {label.toLowerCase()}s</option>
                      {values.map((value) => <option key={value} value={value}>{key === 'type' ? PUBLICATION_TYPES[value] : value}</option>)}
                    </FilterSelect>
                  ))}
                </div>
                <div className="mt-4 flex min-h-10 items-center justify-between gap-4">
                  <p role="status" className="text-sm text-muted">Showing {visible.length} of {publications.length} entries</p>
                  {filtersActive && <GlassButton onClick={() => setFilters(EMPTY_FILTERS)}>Reset filters</GlassButton>}
                </div>
              </div>
            )}
            {publications.length === 0 ? <EmptyState>No publications listed yet.</EmptyState>
              : visible.length === 0 ? <EmptyState>No publications match these filters. Try another selection or reset the filters.</EmptyState>
                : (
                  <Panel className="divide-y divide-line px-6 sm:px-8">
                    {visibleYears.map((year) => (
                      <div key={year} className="grid gap-x-8 py-8 sm:grid-cols-[4.5rem_minmax(0,1fr)]">
                        <h3 className="mb-4 font-mono text-lg font-medium text-link tabular-nums sm:mb-0">{year}</h3>
                        <div className="min-w-0">
                          {visible.filter((item) => item.year === year).map((item) => <PublicationEntry key={item.id} item={item} />)}
                        </div>
                      </div>
                    ))}
                  </Panel>
                )}
          </section>

          <section id="research-projects" aria-label="Research projects" className="mt-28 scroll-mt-8">
            <SectionHeading icon={FlaskConical}>Research projects</SectionHeading>
            {projects.length === 0 ? <EmptyState>No research projects listed yet.</EmptyState> : (
              <div className="flex flex-col gap-5">
                {projects.map((item) => <ResearchProject key={item.id} item={item} />)}
              </div>
            )}
          </section>

          {intro.collaboration && (
            <div className="relative isolate mt-28">
              <div aria-hidden="true" className="glow absolute -inset-x-2 -inset-y-4 -z-10 rounded-[48px] sm:-inset-x-4 sm:-inset-y-6" />
              <Panel className="flex flex-col gap-6 p-7 sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div>
                <h2 className="text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-[2rem]">Have a research question <span className="serif-accent">in common?</span></h2>
                <p className="mt-2 text-muted">Get in touch to discuss ideas and collaboration.</p>
              </div>
              <GlassButton asChild size="lg" material="tinted" icon={<AppIcon icon={ArrowRight} />} className="shrink-0 bg-accent text-white">
                <RouterLink to="/contact">Let’s talk</RouterLink>
              </GlassButton>
              </Panel>
            </div>
          )}
        </div>
      </div>
    </Container>
  );
};

export default ResearchPage;
