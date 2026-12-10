import { useState } from 'react';
import { ArrowUpRight, AtSign, Clock, Copy, Globe, Mail, MapPin, MessageCircle, PenLine, Phone, Send } from 'lucide';
import { Field, FieldLabel } from '@ui-sdk/react/field';
import { GlassButton, GlassButtonGroup, GlassButtonGroupItem } from '@/components/liquid-glass';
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
  <li className="flex items-center gap-4 py-4 first:pt-0 last:pb-0">
    <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-indigo-500/10 text-link">
      <AppIcon icon={icon} size={22} />
    </span>
    <div className="min-w-0 flex-1">
      <Label as="span" className="block">{label}</Label>
      <a href={href} title={value} className="block min-h-10 truncate py-2 text-lg leading-6 font-semibold underline-offset-4 hover:text-link hover:underline">
        {value}
      </a>
    </div>
    <GlassButton onClick={onCopy} aria-label={copyLabel} className="w-10 shrink-0 !px-0" icon={<AppIcon icon={Copy} />} />
  </li>
);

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
    <form onSubmit={submit} className="flex flex-col gap-5" aria-label="Write an email">
      <Field name="subject" className="flex flex-col gap-2">
        <FieldLabel className="px-1 text-sm font-medium">Subject</FieldLabel>
        <GlassInput size="lg" placeholder="Project, role or question" start={<AppIcon icon={PenLine} />} className="w-full" />
      </Field>
      <label className="flex flex-col gap-2">
        <span className="px-1 text-sm font-medium">Message</span>
        <textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          rows={5}
          placeholder="A few lines about what you have in mind."
          className="min-h-36 w-full resize-y rounded-3xl border border-line bg-surface-strong/60 px-5 py-4 leading-relaxed placeholder:text-muted/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-link"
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

  const methods = [
    personalInfo.email && { key: 'email', icon: Mail, label: 'Email', value: personalInfo.email, href: `mailto:${personalInfo.email}`, copyLabel: 'Copy email address' },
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
    <Container className="pt-8 sm:pt-14">
      <PageIntro icon={MessageCircle} eyebrow="Connect & collaborate" title="Let's Connect"
        description={contact.message || 'Ready to bring your ideas to life? Let’s discuss how we can work together.'}>
        <GlassStats items={stats} className="mt-12" />
      </PageIntro>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Panel className="p-6 sm:p-10">
          {methods.length > 0 && (
            <section aria-labelledby="reach-me">
              <SectionHeading id="reach-me" icon={Mail} variant="panel">Reach me directly</SectionHeading>
              <ul className="divide-y divide-line">
                {methods.map(({ key, ...method }) => (
                  <ContactMethod key={key} {...method} onCopy={() => copy(method.value, method.label)} />
                ))}
              </ul>
            </section>
          )}
          {personalInfo.email && (
            <section aria-labelledby="write" className="mt-10 border-t border-line pt-10">
              <SectionHeading id="write" icon={PenLine} variant="panel">Write a message</SectionHeading>
              <Composer email={personalInfo.email} />
            </section>
          )}
        </Panel>

        {socialLinks.length > 0 && (
          <Panel as="section" aria-labelledby="online" className="self-start p-6 sm:p-8">
            <SectionHeading id="online" icon={Globe} variant="panel">Find me online</SectionHeading>
            <GlassButtonGroup aria-label="Profiles" orientation="vertical" size="lg" className="w-full dark:bg-neutral-800 dark:text-white">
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
    </Container>
  );
};

export default ContactPage;
