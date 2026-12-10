import { useMemo } from 'react';
import { Briefcase, FolderOpen, Lightbulb, MapPin, Sparkles } from 'lucide';
import { GlassButton, GlassCard } from '@/components/liquid-glass';
import { Github, Linkedin } from '../brandIcons';
import AppIcon from '../AppIcon';
import ResearchPreview from '../ResearchPreview';
import { PageEyebrow } from '../PageIntro';
import Container from '../ui/Container';
import GlassStats from '../ui/GlassStats';
import AvailabilityDot from '../ui/AvailabilityDot';
import { yearsOfExperience } from '../../utils/experience';
import { resolveAsset } from '../../utils/assets';

const withPlus = (n) => `${n}${n > 0 ? '+' : ''}`;

// The portrait, with a small glass status widget over its edge: the card's rim
// bends the photo behind it — clear glass over imagery, where the bend shows.
const Portrait = ({ photo, name, location }) => (
  <div className="relative mx-auto w-full max-w-[24rem] motion-safe:animate-enter [animation-delay:120ms] lg:max-w-none">
    <div aria-hidden="true" className="absolute -inset-6 rounded-full bg-[radial-gradient(closest-side,rgb(99_102_241/0.35),transparent)]" />
    <img
      src={photo}
      alt={`Portrait of ${name}`}
      width={480}
      height={480}
      className="relative aspect-square w-full rounded-full border-[6px] border-white/70 object-cover shadow-[0_30px_80px_-30px_rgb(15_23_42/0.6)] dark:border-white/10"
    />
    <GlassCard className="absolute bottom-[6%] -left-2 flex items-center gap-3 rounded-[24px] px-4 py-3.5 sm:-left-8">
      <AvailabilityDot />
      <div className="min-w-0">
        <p className="text-sm leading-tight font-semibold">Available for work</p>
        {location && (
          <p className="mt-1 flex items-center gap-1 text-xs font-medium opacity-70">
            <AppIcon icon={MapPin} size={12} /> {location}
          </p>
        )}
      </div>
    </GlassCard>
  </div>
);

const HomePage = ({ data }) => {
  const personalInfo = data?.personalInfo ?? {};
  const name = personalInfo.name ?? 'Your Name';
  const photo = resolveAsset(personalInfo.photo || '/profile_photo.jpg');
  const { linkedin, github } = personalInfo;

  const years = useMemo(() => yearsOfExperience(data?.resume?.experience), [data?.resume?.experience]);
  const skillsCount = Array.isArray(data?.resume?.skills) ? data.resume.skills.length : 0;
  const projectsCount = Array.isArray(data?.projects) ? data.projects.length : 0;

  const stats = [
    { value: withPlus(years), label: 'Years experience', icon: Briefcase },
    { value: withPlus(projectsCount), label: 'Projects completed', icon: FolderOpen },
    { value: withPlus(skillsCount), label: 'Technologies', icon: Lightbulb },
  ];
  const researchPath = data?.navigation?.menuItems?.find((item) => item.component === 'ResearchPage')?.path;

  return (
    <>
      <Container className="pt-6 sm:pt-14">
        <div className="grid items-center gap-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-20">
          <div className="text-center lg:text-left">
            <PageEyebrow icon={Sparkles} className="justify-center lg:justify-start">Hello &amp; welcome</PageEyebrow>
            <h1 className="mt-7 text-display">
              I’m{' '}
              <span className="bg-gradient-to-r from-teal-500 via-indigo-500 to-fuchsia-500 bg-clip-text text-transparent dark:from-teal-300 dark:via-indigo-300 dark:to-fuchsia-300">
                {name}
              </span>
            </h1>
            {personalInfo.title && <p className="mt-6 text-xl font-medium tracking-tight text-fg/85 sm:text-2xl">{personalInfo.title}</p>}
            {personalInfo.bio && <p className="mx-auto mt-4 max-w-[54ch] text-lg leading-relaxed text-muted lg:mx-0">{personalInfo.bio}</p>}
            {(linkedin || github) && (
              <div className="mt-10 flex flex-wrap justify-center gap-3 lg:justify-start">
                {linkedin && (
                  <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={Linkedin} />} className="bg-accent text-white">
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
          <Portrait photo={photo} name={name} location={personalInfo.location} />
        </div>
      </Container>

      <Container className="mt-24 sm:mt-28">
        <GlassStats items={stats} />
      </Container>

      <ResearchPreview research={data?.research} path={researchPath} />
    </>
  );
};

export default HomePage;
