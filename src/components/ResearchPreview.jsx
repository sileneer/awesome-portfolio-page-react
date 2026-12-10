import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen } from 'lucide';
import { GlassButton } from '@/components/liquid-glass';
import AppIcon from './AppIcon';
import SectionHeading from './SectionHeading';
import Panel from './ui/Panel';
import Container from './ui/Container';
import { featuredResearch, sortedPublications } from '../utils/research';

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
            <h3 className="text-2xl leading-snug font-semibold tracking-tight">{item.title}</h3>
            <p className="mt-3 leading-relaxed text-muted">{item.summary}</p>
          </div>
          <GlassButton asChild size="lg" icon={<AppIcon icon={ArrowRight} />} className="shrink-0">
            <Link to={path}>View research</Link>
          </GlassButton>
        </Panel>
      </section>
    </Container>
  );
};

export default ResearchPreview;
