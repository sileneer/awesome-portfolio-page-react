import { useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Copy, Globe, MapPin, MessageCircle, PenLine, Phone, Send } from 'lucide';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { GlassActionButton, GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
import { GlassInput } from '@/components/liquid-glass/glass-input';
import { toast } from '@/components/liquid-glass/glass-toast';
import { Facebook, Github, Linkedin, Twitter } from '../brandIcons';
import AppIcon from '../AppIcon';
import SectionHeading from '../SectionHeading';
import PageIntro from '../PageIntro';
import Container from '../ui/Container';
import Panel from '../ui/Panel';
import Label from '../ui/Label';
import GlassStats from '../ui/GlassStats';
import AvailabilityDot from '../ui/AvailabilityDot';

/**
 * One way to reach me: an icon, a label, the value as a mailto:/tel: link,
 * and a glass copy button that confirms with a toast.
 */
const ContactMethod = ({ icon, label, value, href, copyLabel, onCopy }) => (
  <li className="flex items-center gap-3 py-4 first:pt-0 last:pb-0">
    <div className="min-w-0 flex-1">
      <Label as="span" className="flex items-center gap-2"><AppIcon icon={icon} size={14} className="text-link" />{label}</Label>
      <a href={href} title={value} className="block min-h-10 py-2 leading-6 font-semibold break-all underline-offset-4 hover:text-link hover:underline">
        {value}
      </a>
    </div>
    <GlassButton onClick={onCopy} aria-label={copyLabel} title={copyLabel} material="tinted" className="w-10 shrink-0 bg-neutral-100 !px-0 dark:bg-neutral-800 dark:text-white" icon={<AppIcon icon={Copy} />} />
  </li>
);

// Both fields draw an edge of at least 3:1 against the panel (WCAG 1.4.11):
// the glass field through its outline, the textarea through its border.
const FIELD_EDGE = { outlineAlpha: 0.5, outlineWidth: 1, dark: { outlineColor: '#ffffff', outlineAlpha: 0.45 } };

/**
 * A mailto: composer — there is no backend, so "sending" opens the visitor's
 * own mail app with the subject and message filled in. Honest about that in
 * its own copy.
 */
const Composer = ({ email }) => {
  const [message, setMessage] = useState('');
  const submit = (event) => {
    event.preventDefault();
    const subject = String(new FormData(event.currentTarget).get('subject') ?? '');
    const params = new URLSearchParams();
    if (subject) params.set('subject', subject);
    if (message) params.set('body', message);
    const query = params.toString().replace(/\+/g, '%20');
    window.location.href = `mailto:${email}${query ? `?${query}` : ''}`;
  };
  return (
    <form onSubmit={submit} className="flex flex-1 flex-col gap-5" aria-label="Write an email">
      <Field name="subject" className="flex flex-col gap-2">
        <FieldLabel className="px-1 text-sm font-medium">Subject</FieldLabel>
        <GlassInput size="lg" placeholder="Project, role or question" start={<AppIcon icon={PenLine} />} className="w-full" optics={FIELD_EDGE} />
      </Field>
      <label className="flex flex-1 flex-col gap-2">
        <span className="px-1 text-sm font-medium">Message</span>
        <textarea
          name="message"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={5}
          placeholder="A few lines about what you have in mind."
          className="min-h-36 w-full flex-1 resize-y rounded-3xl border border-fg/45 bg-surface-strong/60 px-5 py-4 leading-relaxed placeholder:text-muted/70"
        />
      </label>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <GlassButton type="submit" size="lg" material="tinted" icon={<AppIcon icon={Send} />} className="bg-accent text-white">
          Email me
        </GlassButton>
        <p className="text-sm text-muted">Opens your mail app with this message ready to send.</p>
      </div>
    </form>
  );
};

const ContactPage = ({ data }) => {
  const personalInfo = data?.personalInfo ?? {};
  const contact = data?.contact ?? {};

  const socialLinks = [
    { name: 'LinkedIn', url: personalInfo.linkedin, icon: Linkedin },
    { name: 'GitHub', url: personalInfo.github, icon: Github },
    { name: 'Website', url: personalInfo.website, icon: Globe },
    { name: 'Twitter', url: contact.twitter, icon: Twitter },
    { name: 'Facebook', url: contact.facebook, icon: Facebook },
  ].filter((link) => !!link.url);

  // The primary email is the hero; these are the other ways in.
  const methods = [
    contact.alternateEmail && { key: 'alt', icon: AtSign, label: 'Alternate email', value: contact.alternateEmail, href: `mailto:${contact.alternateEmail}`, copyLabel: 'Copy alternate email' },
    personalInfo.phone && { key: 'phone', icon: Phone, label: 'Phone', value: personalInfo.phone, href: `tel:${personalInfo.phone}`, copyLabel: 'Copy phone number' },
  ].filter(Boolean);

  const copy = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      toast.success(`${label} copied`, { description: value });
    } catch {
      toast.error('Could not copy', { description: `Select ${value} and copy it manually.` });
    }
  };

  const stats = [
    { label: 'Typical reply', value: contact.responseTime || 'Within 24 hours', icon: Clock },
    ...(personalInfo.location ? [{ label: 'Location', value: personalInfo.location, icon: MapPin }] : []),
    { label: 'Status', value: 'Available', tile: <AvailabilityDot className="size-3.5 [&>span]:size-3.5" /> },
  ];

  return (
    <Container>
      <PageIntro icon={MessageCircle} eyebrow="Connect & collaborate" title="Let’s" accent="connect"
        description={contact.message || 'Ready to bring your ideas to life? Let’s discuss how we can work together.'} />

      {personalInfo.email && (
        // The address is the page: set large over the page light, with the one async action beside it.
        <section aria-labelledby="write-to" className="glow rounded-[40px] p-7 sm:p-12 lg:p-14">
          <Label as="h2" id="write-to" onGlow>The quickest way to reach me</Label>
          <a href={`mailto:${personalInfo.email}`}
            className="mt-5 block text-[clamp(1.75rem,0.9rem+4.4vw,4.75rem)] leading-[1.02] font-semibold tracking-[-0.045em] [overflow-wrap:anywhere] decoration-2 underline-offset-[0.14em] hover:underline">
            {personalInfo.email}
          </a>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <GlassActionButton size="lg" material="tinted" className="bg-white text-neutral-900 dark:bg-neutral-900 dark:text-white" icon={<AppIcon icon={Copy} />} pendingLabel="Copying" successLabel="Copied"
              errorLabel="Copy failed — try again" resetAfter={2400}
              onAction={() => navigator.clipboard.writeText(personalInfo.email)}>
              Copy email
            </GlassActionButton>
            <p className="flex items-center gap-2.5 text-sm font-medium text-fg">
              <AvailabilityDot /> Open to new projects
            </p>
          </div>
        </section>
      )}

      <GlassStats items={stats} className="mt-16" />

      <div className="mt-16 grid gap-6 lg:grid-cols-[minmax(0,1fr)_24rem]">
        {personalInfo.email && (
          <Panel as="section" aria-labelledby="write" className="flex flex-col p-6 sm:p-10">
            <SectionHeading id="write" icon={PenLine} variant="panel">Write a message</SectionHeading>
            <Composer email={personalInfo.email} />
          </Panel>
        )}

        <div className="flex flex-col gap-6">
          {methods.length > 0 && (
            <Panel as="section" aria-labelledby="reach-me" className="p-6 sm:p-8">
              <SectionHeading id="reach-me" icon={Phone} variant="panel">Other ways</SectionHeading>
              <ul className="divide-y divide-line">
                {methods.map(({ key, ...method }) => (
                  <ContactMethod key={key} {...method} onCopy={() => copy(method.value, method.label)} />
                ))}
              </ul>
            </Panel>
          )}

          {socialLinks.length > 0 && (
            <Panel as="section" aria-labelledby="online" className="p-6 sm:p-8">
              <SectionHeading id="online" icon={Globe} variant="panel">Find me online</SectionHeading>
              <GlassButtonGroup aria-label="Profiles" orientation="vertical" size="lg" className="w-full bg-neutral-100 dark:bg-neutral-800 dark:text-white">
                {socialLinks.map((social) => (
                  <GlassButtonGroupItem key={social.name} asChild className="w-full !justify-start">
                    <a href={social.url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${social.name} profile in a new tab`}>
                      <AppIcon icon={social.icon} />
                      <span>{social.name}</span>
                      <AppIcon icon={ArrowUpRight} className="ml-auto opacity-50" />
                    </a>
                  </GlassButtonGroupItem>
                ))}
              </GlassButtonGroup>
            </Panel>
          )}
        </div>
      </div>
    </Container>
  );
};

export default ContactPage;
