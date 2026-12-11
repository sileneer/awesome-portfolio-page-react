import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import AppIcon from './AppIcon';
import SectionHeading from './SectionHeading';
import Panel from './ui/Panel';
import Container from './ui/Container';
import { featuredResearch, sortedPublications } from '../utils/research';
import { cn } from '../utils/cn';
import { opticalEdge } from '../utils/opticalEdge';

// A teaser of the featured (or latest) research on Home. Renders nothing
// without research content or without a research route in navigation.json.
const ResearchPreview = ({ research, path }) => {
  const item = featuredResearch(research)?.item ?? sortedPublications(research)[0] ?? research?.projects?.[0];
  if (!path || !item) return null;
  return (
    <Container className="mt-24 sm:mt-32">
      <section aria-label="Research preview">
        <SectionHeading icon={BookOpen}>Research &amp; publications</SectionHeading>
        <Panel className="flex flex-col gap-6 p-7 sm:flex-row sm:items-end sm:justify-between sm:p-10">
          <div className="max-w-[64ch] [overflow-wrap:anywhere]">
            <h3 className={cn('text-[1.75rem] leading-tight font-semibold tracking-tight', opticalEdge(item.title))}>{item.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{item.summary}</p>
          </div>
          <GlassButton asChild size="lg" material="tinted" icon={<AppIcon icon={ArrowRight} />} className="shrink-0 bg-neutral-100 dark:bg-neutral-800 dark:text-white">
            <Link to={path}>View research</Link>
          </GlassButton>
        </Panel>
      </section>
    </Container>
  );
};

export default ResearchPreview;
