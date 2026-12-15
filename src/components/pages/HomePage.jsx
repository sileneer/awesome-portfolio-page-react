import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useInRouterContext } from 'react-router-dom';
import { ArrowRight, Briefcase, FolderOpen, Lightbulb, Mail, MapPin, Pause, Play, Sparkles } from 'lucide';
import { GlassButton, GlassCard } from '@/components/liquid-glass';
import { Github, Linkedin } from '../brandIcons';
import AppIcon from '../AppIcon';
import ResearchPreview from '../ResearchPreview';
import { PageEyebrow } from '../PageIntro';
import Container from '../ui/Container';
import Panel from '../ui/Panel';
import Label from '../ui/Label';
import Pill, { PillList } from '../ui/Pill';
import GlassStats from '../ui/GlassStats';
import AvailabilityDot from '../ui/AvailabilityDot';
import { yearsOfExperience } from '../../utils/experience';
import { resolveAsset, resolveSrcSet } from '../../utils/assets';
import { cn } from '../../utils/cn';
import { CARD_SHADOW, PRIMARY } from '../../utils/glass';
import { useCurrentYear } from '../../utils/useHydrated';

const withPlus = (n) => `${n}${n > 0 ? '+' : ''}`;
const pathOf = (data, component) => data?.navigation?.menuItems?.find((item) => item.component === component)?.path;

/**
 * A link to another page of the site, as glass. Home is also rendered on its
 * own (outside a router) — there a router link cannot exist, so it renders
 * nothing rather than a dead anchor.
 */
const PageButton = ({ to, children, ...props }) => {
  const inRouter = useInRouterContext();
  if (!to || !inRouter) return null;
  return (
    <GlassButton asChild icon={<AppIcon icon={ArrowRight} />} {...props}>
      <Link to={to}>{children}</Link>
    </GlassButton>
  );
};

// The portrait: a tall photo over a blurred glow of the page's light (no hard
// frame, as the stats band), with a small glass status
// card over its lower edge — clear glass over imagery, where the bend shows.
const Portrait = ({ photo, srcSet, name, location }) => (
  <div className="relative mx-auto w-full max-w-[26rem] motion-safe:animate-enter [animation-delay:120ms] lg:mx-0 lg:max-w-none">
    <div aria-hidden="true" className="glow absolute -inset-3 rounded-[48px] opacity-80 blur-[36px]" />
    <img
      src={photo}
      srcSet={srcSet}
      sizes="(min-width: 1024px) 34vw, 26rem"
      alt={`Portrait of ${name}`}
      width={480}
      height={600}
      fetchPriority="high"
      className="relative aspect-[4/5] w-full rounded-[40px] object-cover shadow-glass dark:shadow-glass-dark dark:ring-1 dark:ring-white/10"
    />
    <GlassCard tint={0.6} className={cn('absolute right-5 bottom-5 left-5 flex items-center gap-3 rounded-[20px] px-5 py-4', CARD_SHADOW)}>
      <AvailabilityDot />
      <div className="min-w-0">
        <p className="leading-tight font-semibold">Available for work</p>
        {location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm font-medium">
            <AppIcon icon={MapPin} size={14} /> {location}
          </p>
        )}
      </div>
    </GlassCard>
  </div>
);

// "Now": the current (first) role from the résumé.
const NowTile = ({ role, resumePath }) => (
  <Panel className="flex flex-col gap-8 p-7 sm:p-8">
    <div className="flex items-center justify-between gap-3">
      <Label as="span">Currently</Label>
      {role.dates && <Pill tone="accent">{role.dates}</Pill>}
    </div>
    <div>
      <p className="text-[1.75rem] leading-tight font-semibold tracking-tight">{role.role}</p>
      {role.company && <p className="mt-1 font-serif text-[1.75rem] leading-tight text-muted italic">at {role.company}</p>}
    </div>
    {role.description && <p className="line-clamp-5 leading-relaxed text-muted">{role.description}</p>}
    {role.technologies?.length > 0 && <PillList items={role.technologies} label="Technologies" />}
    <PageButton to={resumePath} material="tinted" className="mt-auto self-start bg-neutral-100 dark:bg-neutral-800 dark:text-white">
      Full résumé
    </PageButton>
  </Panel>
);

// A featured project: its first screenshot over the page's light, with a
// clear glass button over the colour.
const ProjectTile = ({ project, projectsPath }) => {
  const shot = project.screenshots?.[0];
  return (
    <div className="glow relative isolate flex flex-col overflow-hidden rounded-3xl p-7 sm:p-8 lg:col-span-2">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <Label as="span" onGlow>Featured project</Label>
          <p className="mt-3 text-[1.75rem] leading-tight font-semibold tracking-tight">{project.name}</p>
          {project.role && <p className="mt-1 text-fg">{project.role}</p>}
        </div>
        <PageButton to={projectsPath} className="shrink-0 max-sm:hidden">All projects</PageButton>
      </div>
      {shot && (
        <img
          src={resolveAsset(shot)}
          srcSet={resolveSrcSet(shot)}
          sizes="(min-width: 1024px) 40vw, 90vw"
          alt=""
          loading="lazy"
          className="mt-8 -mb-14 aspect-[16/10] w-full rounded-2xl object-cover object-top shadow-glass dark:shadow-glass-dark ring-1 ring-black/5 sm:mt-10 sm:-mb-20"
        />
      )}
    </div>
  );
};

// True while the element is on screen (always true where IntersectionObserver is missing).
const useOnScreen = (ref) => {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
};

/**
 * The toolkit: every skill as a pill on a slow belt. Two copies of the list
 * make the loop seamless; the second is hidden from assistive tech. The belt
 * moves for longer than five seconds, so it has a pause button (WCAG 2.2.2):
 * paused, it becomes a still, wrapped list, so every skill can be read at
 * once — the same list reduced motion shows. It also stops on
 * hover and whenever it is off screen.
 */
const SkillsTile = ({ skills }) => {
  const belt = useRef(null);
  const onScreen = useOnScreen(belt);
  const [paused, setPaused] = useState(false);
  const toggleLabel = paused ? 'Play the skills belt' : 'Pause the skills belt';
  return (
    <Panel className="overflow-hidden py-7 sm:py-8 lg:col-span-3">
      <div className="flex items-center justify-between gap-4 px-7 sm:px-8">
        <Label as="span">Toolkit</Label>
        <div className="flex items-center gap-3">
          <span className="text-sm text-muted">{skills.length} technologies</span>
          <GlassButton onClick={() => setPaused((value) => !value)} aria-label={toggleLabel} title={toggleLabel}
            material="tinted" icon={<AppIcon icon={paused ? Play : Pause} />}
            className="w-10 shrink-0 bg-neutral-100 !px-0 motion-reduce:hidden dark:bg-neutral-800 dark:text-white" />
        </div>
      </div>
      {/* No fading edges: a pill under a fade drops below 4.5:1. The panel clips the belt. */}
      <div ref={belt} className="mt-6">
        {/* Off screen, an inline pause: it outranks the animation shorthand. */}
        <div style={onScreen ? undefined : { animationPlayState: 'paused' }}
          className={paused
            ? 'flex flex-wrap gap-2.5 px-7 sm:px-8'
            : 'flex w-max gap-2.5 motion-safe:animate-marquee motion-safe:hover:[animation-play-state:paused] motion-reduce:w-auto motion-reduce:flex-wrap motion-reduce:px-7'}>
          {(paused ? [0] : [0, 1]).map((copy) => (
            <ul key={copy} aria-hidden={copy === 1 || undefined} aria-label={copy === 0 ? 'Skills' : undefined}
              className={copy === 1 ? 'flex gap-2.5 motion-reduce:hidden' : cn('flex gap-2.5', paused ? 'flex-wrap' : 'motion-reduce:flex-wrap')}>
              {skills.map((skill) => (
                <li key={skill}><Pill size="lg" className="whitespace-nowrap">{skill}</Pill></li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </Panel>
  );
};

// The closing prompt: an invitation over the page's light.
const ContactTile = ({ email, contactPath }) => (
  <div className="glow flex flex-col gap-8 rounded-3xl p-8 sm:p-12 lg:col-span-3 lg:flex-row lg:items-end lg:justify-between">
    <div>
      <Label as="span" onGlow>What’s next</Label>
      <p className="mt-4 max-w-[18ch] text-[2.25rem] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-5xl">
        Have an idea? <span className="serif-accent">Let’s build it.</span>
      </p>
    </div>
    <div className="flex flex-wrap gap-3">
      {email && (
        <GlassButton asChild size="lg" icon={<AppIcon icon={Mail} />} iconPosition="start">
          <a href={`mailto:${email}`}>{email}</a>
        </GlassButton>
      )}
      <PageButton to={contactPath} size="lg">Get in touch</PageButton>
    </div>
  </div>
);

const HomePage = ({ data }) => {
  const personalInfo = data?.personalInfo ?? {};
  const name = personalInfo.name ?? 'Your Name';
  const photoSource = personalInfo.photo || '/profile_photo.jpg';
  const photo = resolveAsset(photoSource);
  const { linkedin, github } = personalInfo;

  const year = useCurrentYear();
  const years = useMemo(() => yearsOfExperience(data?.resume?.experience, year), [data?.resume?.experience, year]);
  const skills = Array.isArray(data?.resume?.skills) ? data.resume.skills : [];
  const projects = Array.isArray(data?.projects) ? data.projects : [];
  const current = data?.resume?.experience?.find((entry) => entry.role);

  const stats = [
    { value: withPlus(years), label: 'Years experience', icon: Briefcase },
    { value: projects.length, label: 'Projects completed', icon: FolderOpen },
    { value: skills.length, label: 'Technologies', icon: Lightbulb },
  ];

  return (
    <>
      <Container>
        <div className="grid items-center gap-14 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20">
          <div>
            <PageEyebrow icon={Sparkles}>Hello &amp; welcome</PageEyebrow>
            {/* The professional title is the heading's subtitle, not a heading of its own. */}
            <hgroup>
              <h1 className="mt-7 text-display">
                I’m <span className="serif-accent">{name}</span>
              </h1>
              {personalInfo.title && <p className="mt-7 text-2xl font-medium tracking-tight sm:text-[1.75rem]">{personalInfo.title}</p>}
            </hgroup>
            {personalInfo.bio && <p className="mt-4 max-w-[52ch] text-lg leading-relaxed text-muted sm:text-xl sm:leading-relaxed">{personalInfo.bio}</p>}
            {(linkedin || github) && (
              <div className="mt-10 flex flex-wrap gap-3">
                {linkedin && (
                  <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={Linkedin} />} className={PRIMARY}>
                    <a href={linkedin} target="_blank" rel="noopener noreferrer" aria-label="Open LinkedIn profile in a new tab">LinkedIn</a>
                  </GlassButton>
                )}
                {github && (
                  <GlassButton asChild size="lg" iconPosition="start" icon={<AppIcon icon={Github} />}>
                    <a href={github} target="_blank" rel="noopener noreferrer" aria-label="Open GitHub profile in a new tab">GitHub</a>
                  </GlassButton>
                )}
              </div>
            )}
          </div>
          <Portrait photo={photo} srcSet={resolveSrcSet(photoSource)} name={name} location={personalInfo.location} />
        </div>
      </Container>

      <Container className="mt-24 sm:mt-32">
        <GlassStats items={stats} />
      </Container>

      <Container className="mt-12 grid gap-4 sm:gap-5 lg:grid-cols-3">
        {current && <NowTile role={current} resumePath={pathOf(data, 'ResumePage')} />}
        {projects[0] && <ProjectTile project={projects[0]} projectsPath={pathOf(data, 'ProjectsPage')} />}
        {skills.length > 0 && <SkillsTile skills={skills} />}
        <ContactTile email={personalInfo.email} contactPath={pathOf(data, 'ContactPage')} />
      </Container>

      <ResearchPreview research={data?.research} path={pathOf(data, 'ResearchPage')} />
    </>
  );
};

export default HomePage;
