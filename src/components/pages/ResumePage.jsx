import { useMemo, useState } from 'react';
import {
  Download, Briefcase, Building2, GraduationCap, Code, Award, Trophy, MapPin,
  ArrowUpRight, CircleCheck, Clock, Medal,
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
import { Ledger, LedgerRow, LedgerDates, LedgerTitle } from '../ui/Ledger';
import { yearsOfExperience, isCurrent } from '../../utils/experience';
import { resolveAsset } from '../../utils/assets';
import { cn } from '../../utils/cn';
import { PRIMARY } from '../../utils/glass';
import { useCurrentYear } from '../../utils/useHydrated';

const list = (value) => (Array.isArray(value) ? value : []);

// Anchor target for each résumé section; the column's gap sets the rhythm.
const Section = ({ id, icon, title, children, className }) => (
  <section id={id} className={cn('scroll-mt-8', className)}>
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

const Experience = ({ experience }) => (
  <Ledger label="Roles">
    {experience.map((exp, index) => {
      const achievements = list(exp?.achievements);
      const current = isCurrent(exp?.dates);
      return (
        <LedgerRow key={`${exp.company}-${index}`} margin={(
          <>
            <LedgerDates dates={exp.dates} current={current} />
            {current && <Pill tone="accent">Current</Pill>}
            {exp.type && <p className="text-sm text-muted">{exp.type}</p>}
            {exp.location && (
              <p className="flex items-center gap-1.5 text-sm text-muted">
                <AppIcon icon={MapPin} size={14} className="shrink-0" />
                <span>{exp.location}</span>
              </p>
            )}
          </>
        )}>
          <LedgerTitle title={exp.role} place={exp.company}
            logo={exp.logo && <CompanyLogo source={exp.logo} company={exp.company} />} />
          {exp.description && <p className="mt-5 max-w-[68ch] leading-relaxed text-muted">{exp.description}</p>}
          {achievements.length > 0 && (
            <ul aria-label="Highlights" className="mt-6 grid gap-x-8 gap-y-3 lg:grid-cols-2">
              {achievements.map((achievement, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <AppIcon icon={CircleCheck} size={17} className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <span>{achievement}</span>
                </li>
              ))}
            </ul>
          )}
          <PillList items={exp?.technologies} className="mt-7" label={`Technologies at ${exp.company}`} />
        </LedgerRow>
      );
    })}
  </Ledger>
);

const LabeledPills = ({ label, items }) => {
  if (!list(items).length) return null;
  return (
    <div>
      <Label className="mb-2.5">{label}</Label>
      <PillList items={items} label={label} />
    </div>
  );
};

const Education = ({ education }) => (
  <Ledger label="Qualifications">
    {education.map((edu, index) => {
      const place = [edu?.institution, edu?.location].filter(Boolean).join(' · ');
      const hasLists = list(edu?.coursework).length > 0 || list(edu?.extracurriculars).length > 0;
      return (
        <LedgerRow key={`${edu.degree}-${index}`} margin={<LedgerDates dates={edu.dates} current={isCurrent(edu?.dates)} />}>
          <LedgerTitle title={edu.degree} place={place} />
          {(edu?.gpa || edu?.grade) && (
            <div className="mt-4 flex flex-wrap gap-2">
              {edu?.grade && <Pill tone="success">{edu.grade}</Pill>}
              {edu?.gpa && <Pill>GPA: {edu.gpa}</Pill>}
            </div>
          )}
          {edu?.description && <p className="mt-5 max-w-[68ch] leading-relaxed text-muted">{edu.description}</p>}
          {hasLists && (
            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <LabeledPills label="Coursework" items={edu?.coursework} />
              <LabeledPills label="Activities" items={edu?.extracurriculars} />
            </div>
          )}
        </LedgerRow>
      );
    })}
  </Ledger>
);

// The skill cloud, on a tile of the page's light — the page's one stage of
// colour. With a few categories, GlassTabs switches the cloud in place
// ("switching a view in place, two to five short options") over a frosted
// track; otherwise it is a plain cloud.
const SkillCloud = ({ skills, categories }) => {
  const usable = list(categories).filter((c) => list(c.items).length > 0);
  const [view, setView] = useState('all');
  const tabs = usable.length > 0 && usable.length <= 4;
  const shown = !tabs || view === 'all' ? skills : (usable.find((c) => c.category === view)?.items ?? skills);
  return (
    <div className="glow rounded-[32px] p-6 sm:p-10">
      <div className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <h3 className="max-w-[24ch] text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.03em] sm:text-[2rem]">
          {shown.length} {shown.length === 1 ? 'tool' : 'tools'}{' '}
          <span className="serif-accent">in daily use</span>
        </h3>
        {tabs && (
          <div className="max-w-full overflow-x-auto py-1">
            <GlassTabs
              aria-label="Skill category"
              name="skill-category"
              size="lg"
              // A frosted track, with the unselected labels a step darker than the
              // library's grey: they stay above 4.5:1 whatever colour is behind.
              className="!bg-white/80 dark:!bg-neutral-950/60 [&_[data-unchecked]]:text-neutral-700 dark:[&_[data-unchecked]]:text-neutral-300"
              value={view}
              onValueChange={(next) => next && setView(next)}
              options={[{ value: 'all', label: 'All' }, ...usable.map((c) => ({ value: c.category, label: c.category }))]}
            />
          </div>
        )}
      </div>
      <ul key={view} aria-label="Skills" className="flex flex-wrap gap-2.5 motion-safe:animate-enter">
        {shown.map((skill) => (
          <li key={skill}>
            <span className="inline-flex items-center rounded-full border border-black/5 bg-surface-strong px-4 py-2 text-[15px] font-medium shadow-xs dark:border-white/12 dark:shadow-none">{skill}</span>
          </li>
        ))}
      </ul>
    </div>
  );
};

// Certifications and Awards share the `{ title, certificateLink }` shape, so
// they render through one list, side by side in one panel.
const CredentialList = ({ id, title, items, icon }) => (
  <div id={id} className="min-w-0 scroll-mt-8 rounded-[inherit] px-6 py-7 sm:px-9 sm:py-9">
    <SectionHeading variant="panel" as="h3" icon={icon}>{title}</SectionHeading>
    <ul className="divide-y divide-line">
      {items.map((item, index) => {
        const label = typeof item === 'string' ? item : (item?.title ?? '');
        const link = typeof item === 'object' ? item?.certificateLink : '';
        return (
          <li key={`${label}-${index}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3.5 first:pt-0 last:pb-0">
            <p className="min-w-0 font-medium [overflow-wrap:anywhere]">{label}</p>
            {link && (
              <a href={link} target="_blank" rel="noopener noreferrer" aria-label={`View credential: ${label}`}
                className="inline-flex min-h-10 items-center gap-1 text-sm font-medium text-link underline-offset-4 hover:underline">
                View <AppIcon icon={ArrowUpRight} size={14} />
              </a>
            )}
          </li>
        );
      })}
    </ul>
  </div>
);

// Short facts for the aside: a mono label (a real heading, for the outline)
// over a wrap of pills. Each is an anchor target of its own.
const AsideFacts = ({ id, title, items }) => (
  <div id={id} className="scroll-mt-32">
    <Label as="h2" className="mb-3">{title}</Label>
    <PillList items={items} label={title} />
  </div>
);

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
  const credentials = certifications.length > 0 || awards.length > 0;

  // Languages and interests live in the aside beside the nav, so the nav
  // lists only the sections of the main column.
  const sections = [
    experience.length && { id: 'experience', label: 'Experience', icon: Briefcase },
    education.length && { id: 'education', label: 'Education', icon: GraduationCap },
    skills.length && { id: 'skills', label: 'Skills', icon: Code },
    credentials && { id: 'recognition', label: 'Recognition', icon: Medal },
  ].filter(Boolean);

  const year = useCurrentYear();
  const years = yearsOfExperience(experience, year);
  const stats = [
    years && { value: `${years}+`, label: years === 1 ? 'Year' : 'Years', icon: Clock },
    experience.length && { value: experience.length, label: experience.length === 1 ? 'Role' : 'Roles', icon: Briefcase },
    skills.length && { value: skills.length, label: 'Skills', icon: Code },
    certifications.length && { value: certifications.length, label: certifications.length === 1 ? 'Certification' : 'Certifications', icon: Award },
  ].filter(Boolean);

  const cv = resume.cvDownload ? resolveAsset(resume.cvDownload) : '';
  const aside = sections.length > 1 || languages.length > 0 || interests.length > 0;

  // The aside sits beside the main column from md and follows it on phones
  // (without its nav). It is written in both places and CSS shows one, so the
  // DOM order — and with it the Tab order — always matches what is on screen,
  // with no script deciding the layout (the prerendered HTML is final).
  const profile = (wide) => (
    <aside aria-label="Résumé profile"
      className={cn('flex-col gap-10 self-start', wide ? 'hidden md:sticky md:top-28 md:flex' : 'flex border-t border-line pt-6 md:hidden')}>
      {wide && sections.length > 1 && (
        <div>
          <Label className="mb-3 pl-1">On this page</Label>
          <InPageNav items={sections} ariaLabel="Résumé sections" />
        </div>
      )}
      {languages.length > 0 && <AsideFacts id={wide ? 'languages' : undefined} title="Languages" items={languages} />}
      {interests.length > 0 && <AsideFacts id={wide ? 'interests' : undefined} title="Interests" items={interests} />}
    </aside>
  );

  return (
    <Container>
      <PageIntro
        icon={Briefcase}
        eyebrow="Experience & skills"
        title="Résumé"
        accent="at a glance"
        description={summary}
        action={cv && (
          <GlassButton asChild size="lg" material="tinted" iconPosition="start" icon={<AppIcon icon={Download} />} className={PRIMARY}>
            <a href={cv} download aria-label="Download CV as PDF">Download CV</a>
          </GlassButton>
        )}
      >
        {stats.length > 0 && <GlassStats items={stats} className="mt-14" />}
      </PageIntro>

      <div className={cn('grid gap-16', aside && 'md:grid-cols-[14rem_minmax(0,1fr)] lg:gap-16')}>
        {aside && profile(true)}

        <div className="flex min-w-0 flex-col gap-24">
          {experience.length > 0 && (
            <Section id="experience" icon={Briefcase} title="Experience">
              <Experience experience={experience} />
            </Section>
          )}
          {education.length > 0 && (
            <Section id="education" icon={GraduationCap} title="Education">
              <Education education={education} />
            </Section>
          )}
          {skills.length > 0 && (
            <Section id="skills" icon={Code} title="Technical Arsenal">
              <SkillCloud skills={skills} categories={resume.skillCategories} />
            </Section>
          )}
          {credentials && (
            <Section id="recognition" icon={Medal} title="Recognition">
              <Panel className={cn('grid divide-line max-lg:divide-y', certifications.length > 0 && awards.length > 0 && 'lg:grid-cols-2 lg:divide-x')}>
                {certifications.length > 0 && <CredentialList id="certifications" title="Certifications" items={certifications} icon={Award} />}
                {awards.length > 0 && <CredentialList id="awards" title="Awards" items={awards} icon={Trophy} />}
              </Panel>
            </Section>
          )}
        </div>

        {/* On phones the nav is hidden, so the aside only comes when it has facts. */}
        {(languages.length > 0 || interests.length > 0) && profile(false)}
      </div>
    </Container>
  );
};

export default ResumePage;
