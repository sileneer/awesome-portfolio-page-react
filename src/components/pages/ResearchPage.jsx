import { Fragment, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, CircleCheck, Copy, FlaskConical, Hash, Sparkles } from 'lucide';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem, GlassButtonGroupSeparator } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import SectionHeading from '../SectionHeading';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Pill, { PillList } from '../ui/Pill';
import Label from '../ui/Label';
import EmptyState from '../ui/EmptyState';
import InPageNav from '../ui/InPageNav';
import FilterSelect from '../ui/FilterSelect';
import GlassStats from '../ui/GlassStats';
import { Ledger, LedgerRow, LedgerDates, LedgerTitle } from '../ui/Ledger';
import { resolveAsset } from '../../utils/assets';
import { featuredResearch, sortedPublications, PUBLICATION_STATUSES, PROJECT_STATUSES, PUBLICATION_TYPES } from '../../utils/research';
import { cn } from '../../utils/cn';
import { opticalEdge } from '../../utils/opticalEdge';
import { PRIMARY } from '../../utils/glass';

const RESOURCE_LABELS = { paper: 'Paper', doi: 'DOI', pdf: 'PDF', code: 'Code', dataset: 'Dataset', slides: 'Slides', project: 'Project page' };
const EMPTY_FILTERS = { year: 'all', type: 'all', topic: 'all' };

/**
 * An entry's resources — and, for a publication, its citation — as one
 * GlassButtonGroup: related actions on the same thing share one body of glass.
 * Tinted because it sits on a flat surface, where clear glass would have
 * nothing to bend: a neutral on a panel, white over a glow (`onGlow`).
 * Renders nothing when empty.
 */
const Resources = ({ links = {}, title, onCopy, onGlow = false }) => {
  const entries = Object.entries(RESOURCE_LABELS).filter(([key]) => links[key]);
  if (!entries.length && !onCopy) return null;
  return (
    <GlassButtonGroup aria-label={`Resources for ${title}`}
      className={`max-w-full flex-wrap ${onGlow ? 'bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white' : 'bg-neutral-100 dark:bg-neutral-800 dark:text-white'}`}>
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

const Authors = ({ authors = [] }) => (
  <p className="mt-3 text-[15px] text-muted">
    {authors.map((author, i) => (
      <Fragment key={`${author.name}-${i}`}>
        {i > 0 && ', '}
        {author.isOwner ? <strong className="font-semibold text-fg">{author.name}</strong> : author.name}
      </Fragment>
    ))}
  </p>
);

// One publication inside its year's row: kind and status, the title over
// its venue (serif italic, as a role over its company on the Résumé), the
// authors with the owner in bold, then the reading and the actions.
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
    <article aria-labelledby={`publication-${item.id}`} className="border-t border-line pt-8 first:border-t-0 first:pt-0 [&+&]:mt-8">
      <div className="mb-4 flex flex-wrap items-center gap-2.5">
        <Label as="span">{PUBLICATION_TYPES[item.type]}</Label>
        <Pill tone={item.status === 'published' ? 'success' : 'neutral'}>{PUBLICATION_STATUSES[item.status]}</Pill>
      </div>
      <LedgerTitle as="h4" id={`publication-${item.id}`} title={item.title} place={item.venue} />
      <Authors authors={item.authors} />
      {item.summary && <p className="mt-4 max-w-[68ch] leading-relaxed text-muted">{item.summary}</p>}
      <PillList items={item.topics} className="mt-5" label="Topics" />
      {item.abstract && (
        <details className="group mt-4">
          <summary aria-label={`Read abstract for ${item.title}`} className="inline-flex min-h-10 cursor-pointer list-none items-center gap-1.5 font-medium text-link [&::-webkit-details-marker]:hidden">
            <span>Read abstract</span>
            <AppIcon icon={ArrowDown} size={15} className="transition-transform group-open:rotate-180" />
          </summary>
          <p className="mt-2 max-w-[70ch] border-l-2 border-[rgb(var(--light-1)/0.5)] pl-4 leading-relaxed whitespace-pre-line text-muted">{item.abstract}</p>
        </details>
      )}
      <div className="mt-5 flex empty:hidden"><Resources links={item.links} title={item.title} onCopy={item.bibtex ? copyCitation : undefined} /></div>
      {item.bibtex && <p role="status" className="mt-2 text-sm text-muted empty:mt-0">{copyMessage}</p>}
      {copyMessage.startsWith('Could not') && (
        <pre className="mt-3 overflow-x-auto rounded-2xl bg-fg/5 p-4 font-mono text-xs whitespace-pre-wrap [overflow-wrap:anywhere]">{item.bibtex}</pre>
      )}
    </article>
  );
};

// A labelled paragraph: the question a project asks, what the owner did.
const Note = ({ label, children }) => (children ? (
  <div>
    <Label className="mb-2">{label}</Label>
    <p className="leading-relaxed">{children}</p>
  </div>
) : null);

// A research project as a ledger row: its dates (live while ongoing), status
// and group in the margin, the work beside them.
const ResearchProject = ({ item }) => {
  const ongoing = item.status === 'ongoing';
  return (
    <LedgerRow as="article" aria-labelledby={`project-${item.id}`} margin={(
      <>
        <LedgerDates dates={item.dates} current={ongoing} />
        <Pill tone={ongoing ? 'accent' : 'neutral'}>{PROJECT_STATUSES[item.status]}</Pill>
      </>
    )}>
      <LedgerTitle id={`project-${item.id}`} title={item.title} place={item.institution} />
      {item.summary && <p className="mt-5 max-w-[68ch] leading-relaxed text-muted">{item.summary}</p>}
      {(item.question || item.contribution) && (
        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <Note label="Research question">{item.question}</Note>
          <Note label="My contribution">{item.contribution}</Note>
        </div>
      )}
      {item.collaborators?.length > 0 && <p className="mt-6 text-sm text-muted">With {item.collaborators.join(', ')}</p>}
      <PillList items={item.topics} className="mt-5" label="Topics" />
      <div className="mt-6 flex empty:hidden"><Resources links={item.links} title={item.title} /></div>
    </LedgerRow>
  );
};

// The featured entry, set directly on a tile of the page's light, like every
// other glow tile; its controls are white tinted glass over the colour.
const FeaturedWork = ({ featured, onReveal }) => {
  const { item, kind } = featured;
  const statuses = kind === 'publication' ? PUBLICATION_STATUSES : PROJECT_STATUSES;
  const place = (kind === 'publication' ? [item.venue, item.year] : [item.institution, item.dates]).filter(Boolean).join(' · ');
  return (
    <section id="featured-work" aria-label="Featured work" className="glow scroll-mt-8 rounded-[32px] p-7 sm:p-12">
      <div className="flex flex-wrap items-center gap-3">
        <Label onGlow className="flex items-center gap-2">
          <AppIcon icon={Sparkles} size={14} /> Featured work
        </Label>
        <Pill className="border-transparent bg-white/80 dark:bg-neutral-900/70">{statuses[item.status]}</Pill>
      </div>
      {/* The featured title heads the section (its full entry below has its own h4). */}
      <h2 className={cn('mt-6 max-w-[24ch] text-[1.875rem] leading-[1.08] font-semibold tracking-[-0.035em] text-balance sm:text-[2.75rem]', opticalEdge(item.title))}>{item.title}</h2>
      {place && <p className="mt-2 font-serif text-xl text-fg italic">{place}</p>}
      <p className="mt-5 max-w-[60ch] text-lg leading-relaxed text-fg/80 sm:text-xl sm:leading-relaxed">{item.contribution ?? item.summary}</p>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <Resources links={item.links} title={item.title} onGlow />
        <GlassButton onClick={onReveal} material="tinted" icon={<AppIcon icon={ArrowDown} />}
          className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white">
          View full entry
        </GlassButton>
      </div>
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

  // Only figures that exist: the empty template shows no band of zeros.
  const published = publications.filter((item) => item.status === 'published' || item.status === 'accepted').length;
  const allTopics = new Set([...publications, ...projects].flatMap((item) => item.topics ?? []));
  const stats = [
    publications.length && { value: publications.length, label: publications.length === 1 ? 'Publication' : 'Publications', icon: BookOpen },
    published && { value: published, label: 'Published or accepted', icon: CircleCheck },
    projects.length && { value: projects.length, label: projects.length === 1 ? 'Research project' : 'Research projects', icon: FlaskConical },
    allTopics.size && { value: allTopics.size, label: allTopics.size === 1 ? 'Topic' : 'Topics', icon: Hash },
  ].filter(Boolean);

  // The aside sits beside the main column from md and follows it on phones
  // (without its nav). It is written in both places and CSS shows one, so the
  // DOM order — and with it the Tab order — always matches what is on screen,
  // with no script deciding the layout (the prerendered HTML is final).
  const profile = (wide) => (
    <aside aria-label="Research profile"
      className={cn('flex-col gap-10 self-start', wide ? 'hidden md:sticky md:top-28 md:flex' : 'flex border-t border-line pt-6 md:hidden')}>
      {wide && (
        <div>
          <Label className="mb-3 pl-1">On this page</Label>
          <InPageNav items={navItems} ariaLabel="Research sections" />
        </div>
      )}
      {intro.areas?.length > 0 && (
        <div>
          <Label as="h2" className="mb-3">Research areas</Label>
          <PillList items={intro.areas} label="Research areas" />
        </div>
      )}
      {intro.profiles?.length > 0 && (
        <div>
          <Label as="h2" className="mb-1">Profiles</Label>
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
        </div>
      )}
    </aside>
  );

  return (
    <Container className="[overflow-wrap:anywhere]">
      <PageIntro icon={BookOpen} eyebrow="Ideas & inquiry" title="Research &" accent="Publications"
        description={intro.statement ?? 'Publications, research projects, and the questions behind them.'}>
        {stats.length > 0 && <GlassStats items={stats} className="mt-14" />}
      </PageIntro>

      <div className="grid gap-16 md:grid-cols-[14rem_minmax(0,1fr)]">
        {profile(true)}

        <div className="flex min-w-0 flex-col gap-24">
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
                  <Ledger label="Publications by year">
                    {visibleYears.map((year) => {
                      const count = visible.filter((item) => item.year === year).length;
                      return (
                        <LedgerRow key={year} margin={(
                          <>
                            <h3 className="text-[1.75rem] leading-none font-semibold tracking-[-0.03em] tabular-nums">{year}</h3>
                            <p className="text-sm text-muted md:mt-1">{count} {count === 1 ? 'entry' : 'entries'}</p>
                          </>
                        )}>
                          {visible.filter((item) => item.year === year).map((item) => <PublicationEntry key={item.id} item={item} />)}
                        </LedgerRow>
                      );
                    })}
                  </Ledger>
                )}
          </section>

          <section id="research-projects" aria-label="Research projects" className="scroll-mt-8">
            <SectionHeading icon={FlaskConical}>Research projects</SectionHeading>
            {projects.length === 0 ? <EmptyState>No research projects listed yet.</EmptyState> : (
              <Ledger as="div" label="Research projects">
                {projects.map((item) => <ResearchProject key={item.id} item={item} />)}
              </Ledger>
            )}
          </section>

          {intro.collaboration && (
            <div className="glow flex flex-col gap-6 rounded-[32px] p-7 sm:flex-row sm:items-center sm:justify-between sm:p-12">
              <div>
                <h2 className="optical-edge text-[1.75rem] leading-tight font-semibold tracking-[-0.03em] sm:text-[2.25rem]">Have a research question <span className="serif-accent">in common?</span></h2>
                <p className="mt-2 text-fg">Get in touch to discuss ideas and collaboration.</p>
              </div>
              <GlassButton asChild size="lg" material="tinted" icon={<AppIcon icon={ArrowRight} />} className={cn('shrink-0', PRIMARY)}>
                <RouterLink to="/contact">Let’s talk</RouterLink>
              </GlassButton>
            </div>
          )}
        </div>

        {profile(false)}
      </div>
    </Container>
  );
};

export default ResearchPage;
