import { useMemo, useState } from 'react';
import {
  Download, Briefcase, Building2, GraduationCap, Code, Award, Trophy, Sparkles, MapPin,
  ArrowUpRight, CircleCheck, Languages,
} from 'lucide';
import { GlassButton, GlassTabs } from '@/components/liquid-glass';
import AppIcon from '../AppIcon';
import SectionHeading from '../SectionHeading';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Panel from '../ui/Panel';
import Pill, { PillList } from '../ui/Pill';
import Label from '../ui/Label';
import GlassStats from '../ui/GlassStats';
import InPageNav from '../ui/InPageNav';
import { yearsOfExperience } from '../../utils/experience';
import { resolveAsset } from '../../utils/assets';

const list = (value) => (Array.isArray(value) ? value : []);

// Anchor target for each résumé section; the column's gap sets the rhythm.
const Section = ({ id, icon, title, children, className }) => (
  <section id={id} className={className}>
    <SectionHeading icon={icon}>{title}</SectionHeading>
    {children}
  </section>
);

// Keep a stable tile when an optional logo fails; a new source can load again.
const CompanyLogo = ({ source, company }) => {
  const [failedSource, setFailedSource] = useState(null);
  const url = resolveAsset(source);
  return (
    <span className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-white text-link">
      {failedSource === url ? <AppIcon icon={Building2} size={22} /> : (
        <img src={url} alt={`${company} logo`} width={48} height={48} loading="lazy" decoding="async"
          onError={() => setFailedSource(url)} className="size-full object-contain p-1.5" />
      )}
    </span>
  );
};

// The timeline: dates in the left column (serif, like a margin note), each
// role a panel on the right, joined by a rail of the page's light.
const ExperienceTimeline = ({ experience }) => (
  <ol className="relative flex flex-col gap-5">
    <span aria-hidden="true" className="absolute top-6 bottom-6 left-[9.5rem] hidden w-px bg-[linear-gradient(to_bottom,rgb(var(--light-1)/0.7),rgb(var(--light-3)/0.5),transparent)] sm:block" />
    {experience.map((exp, index) => {
      const achievements = list(exp?.achievements);
      return (
        <li key={`${exp.company}-${index}`} className="relative grid gap-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] sm:gap-10">
          <div className="sm:pt-7 sm:text-right">
            {exp.dates && <p className="font-serif text-[1.375rem] leading-tight text-fg/85 italic tabular-nums">{exp.dates}</p>}
            {exp.type && <p className="mt-1 text-sm text-muted">{exp.type}</p>}
          </div>
          <span aria-hidden="true" className="absolute top-9 left-[9.5rem] hidden size-3 -translate-x-1/2 rounded-full bg-[rgb(var(--light-1))] ring-4 ring-[rgb(var(--light-1)/0.2)] sm:block" />
          <Panel as="article" className="p-6 sm:p-8">
            <div className="flex min-w-0 items-start gap-4">
              {exp.logo && <CompanyLogo source={exp.logo} company={exp.company} />}
              <div className="min-w-0 [overflow-wrap:anywhere]">
                <h3 className="text-[1.375rem] leading-snug font-semibold tracking-tight">{exp.role}</h3>
                <p className="mt-0.5 text-lg font-medium text-fg/75">{exp.company}</p>
              </div>
            </div>
            {exp.location && (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
                <AppIcon icon={MapPin} size={14} />
                <span>{exp.location}</span>
              </p>
            )}
            <p className="mt-5 max-w-[68ch] leading-relaxed text-muted">{exp.description}</p>
            {achievements.length > 0 && (
              <ul className="mt-5 flex flex-col gap-2.5">
                {achievements.map((achievement, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <AppIcon icon={CircleCheck} size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                    <span>{achievement}</span>
                  </li>
                ))}
              </ul>
            )}
            <PillList items={exp?.technologies} className="mt-6" label={`Technologies at ${exp.company}`} />
          </Panel>
        </li>
      );
    })}
  </ol>
);

const LabeledPills = ({ label, items }) => {
  if (!list(items).length) return null;
  return (
    <div className="mt-5">
      <Label className="mb-2">{label}</Label>
      <PillList items={items} />
    </div>
  );
};

const EducationCard = ({ edu }) => {
  const subtitle = [edu?.institution, edu?.location].filter(Boolean).join(' · ');
  return (
    <Panel as="article" className="h-full p-6 sm:p-8">
      <span aria-hidden="true" className="mb-5 grid size-11 place-items-center rounded-2xl bg-[rgb(var(--light-1)/0.14)] text-link">
        <AppIcon icon={GraduationCap} size={20} />
      </span>
      <h3 className="text-[1.375rem] leading-snug font-semibold tracking-tight [overflow-wrap:anywhere]">{edu?.degree}</h3>
      {subtitle && <p className="mt-1 font-medium text-fg/80">{subtitle}</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        {edu?.dates && <Pill tone="accent" className="tabular-nums">{edu.dates}</Pill>}
        {edu?.gpa && <Pill>GPA: {edu.gpa}</Pill>}
        {edu?.grade && <Pill tone="success">{edu.grade}</Pill>}
      </div>
      {edu?.description && <p className="mt-4 leading-relaxed text-muted">{edu.description}</p>}
      <LabeledPills label="Coursework" items={edu?.coursework} />
      <LabeledPills label="Activities" items={edu?.extracurriculars} />
    </Panel>
  );
};

// Certifications and Awards share the `{ title, certificateLink }` shape, so
// they render through one component, differing only by icon.
const CredentialGrid = ({ items, icon }) => (
  <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
    {items.map((item, index) => {
      const title = typeof item === 'string' ? item : (item?.title ?? '');
      const link = typeof item === 'object' ? item?.certificateLink : '';
      return (
        <li key={`${title}-${index}`}>
          <Panel className="flex h-full items-start gap-4 p-5">
            <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl bg-[linear-gradient(135deg,rgb(var(--light-1)/0.25),rgb(var(--light-2)/0.2))] text-fg">
              <AppIcon icon={icon} size={20} />
            </span>
            <div className="min-w-0">
              <p className="font-semibold [overflow-wrap:anywhere]">{title}</p>
              {link && (
                <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`View credential: ${title}`}
                  className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-link underline-offset-4 hover:underline">
                  View credential <AppIcon icon={ArrowUpRight} size={14} />
                </a>
              )}
            </div>
          </Panel>
        </li>
      );
    })}
  </ul>
);

// The skill cloud, on a panel of the page's light: with a few categories,
// GlassTabs switches the cloud in place ("switching a view in place, two to
// five short options") and its lens has colour to bend. Otherwise, a cloud.
const SkillCloud = ({ skills, categories }) => {
  const usable = list(categories).filter((c) => list(c.items).length > 0);
  const [view, setView] = useState('all');
  const tabs = usable.length > 0 && usable.length <= 4;
  const shown = !tabs || view === 'all' ? skills : (usable.find((c) => c.category === view)?.items ?? skills);
  return (
    <div className="glow rounded-3xl p-5 sm:p-8">
      {tabs && (
        <div className="mb-6 max-w-full overflow-x-auto py-1">
          <GlassTabs
            aria-label="Skill category"
            size="lg"
            // A frosted track: the labels read on it, whatever colour is behind.
            className="!bg-white/70 dark:!bg-neutral-950/55"
            value={view}
            onValueChange={(next) => next && setView(next)}
            options={[{ value: 'all', label: 'All' }, ...usable.map((c) => ({ value: c.category, label: c.category }))]}
          />
        </div>
      )}
      <ul key={view} aria-label="Skills" className="flex flex-wrap gap-2 motion-safe:animate-enter">
        {shown.map((skill) => (
          <li key={skill}>
            <span className="inline-flex items-center rounded-full bg-surface-strong px-4 py-2 text-[15px] font-medium shadow-[0_1px_2px_rgb(12_12_16/0.08)]">{skill}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

const ResumePage = ({ data }) => {
  const resume = data?.resume ?? {};
  const summary = typeof resume.summary === 'string' ? resume.summary : '';
  const experience = useMemo(() => list(resume.experience), [resume.experience]);
  const education = list(resume.education);
  const skills = list(resume.skills);
  const certifications = list(resume.certifications);
  const awards = list(resume.awards);
  const interests = list(resume.interests);
  const languages = list(data?.personalInfo?.languages);

  const sections = [
    experience.length && { id: 'experience', label: 'Experience', icon: Briefcase },
    education.length && { id: 'education', label: 'Education', icon: GraduationCap },
    skills.length && { id: 'skills', label: 'Skills', icon: Code },
    languages.length && { id: 'languages', label: 'Languages', icon: Languages },
    interests.length && { id: 'interests', label: 'Interests', icon: Sparkles },
    certifications.length && { id: 'certifications', label: 'Certifications', icon: Award },
    awards.length && { id: 'awards', label: 'Awards', icon: Trophy },
  ].filter(Boolean);

  const years = yearsOfExperience(experience);
  const stats = [
    years && { value: `${years}+`, label: years === 1 ? 'Year' : 'Years' },
    experience.length && { value: experience.length, label: experience.length === 1 ? 'Role' : 'Roles' },
    skills.length && { value: skills.length, label: 'Skills' },
    certifications.length && { value: certifications.length, label: certifications.length === 1 ? 'Certification' : 'Certifications' },
  ].filter(Boolean);

  const cv = resume.cvDownload ? resolveAsset(resume.cvDownload) : '';

  return (
    <Container>
      <PageIntro
        icon={Briefcase}
        eyebrow="Experience & skills"
        title="Résumé"
        accent="at a glance"
        description={summary}
        action={cv && (
          <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={Download} />} className="bg-accent text-white">
            <a href={cv} download aria-label="Download CV as PDF">Download CV</a>
          </GlassButton>
        )}
      >
        {stats.length > 0 && <GlassStats items={stats} className="mt-14" />}
      </PageIntro>

      <div className="grid items-start gap-12 md:grid-cols-[12.5rem_minmax(0,1fr)] lg:gap-14">
        {sections.length > 1 ? (
          <div className="sticky top-28 hidden md:block">
            <Label className="mb-3 pl-1">On this page</Label>
            <InPageNav items={sections} ariaLabel="Résumé sections" />
          </div>
        ) : <span className="hidden md:block" />}

        <div className="flex min-w-0 flex-col gap-24">
          {experience.length > 0 && (
            <Section id="experience" icon={Briefcase} title="Experience">
              <ExperienceTimeline experience={experience} />
            </Section>
          )}
          {education.length > 0 && (
            <Section id="education" icon={GraduationCap} title="Education">
              <div className="grid gap-5 lg:grid-cols-2">
                {education.map((edu, index) => <EducationCard key={`${edu.degree}-${index}`} edu={edu} />)}
              </div>
            </Section>
          )}
          {skills.length > 0 && (
            <Section id="skills" icon={Code} title="Technical Arsenal">
              <SkillCloud skills={skills} categories={resume.skillCategories} />
            </Section>
          )}
          {(languages.length > 0 || interests.length > 0) && (
            <div className="grid gap-x-5 gap-y-24 lg:grid-cols-2">
              {languages.length > 0 && (
                <Section id="languages" icon={Languages} title="Languages">
                  <Panel className="p-6 sm:p-7"><PillList items={languages} tone="accent" label="Languages" /></Panel>
                </Section>
              )}
              {interests.length > 0 && (
                <Section id="interests" icon={Sparkles} title="Interests">
                  <Panel className="p-6 sm:p-7"><PillList items={interests} tone="accent" label="Interests" /></Panel>
                </Section>
              )}
            </div>
          )}
          {certifications.length > 0 && (
            <Section id="certifications" icon={Award} title="Certifications">
              <CredentialGrid items={certifications} icon={Award} />
            </Section>
          )}
          {awards.length > 0 && (
            <Section id="awards" icon={Trophy} title="Awards">
              <CredentialGrid items={awards} icon={Trophy} />
            </Section>
          )}
        </div>
      </div>
    </Container>
  );
};

export default ResumePage;
