#!/usr/bin/env node
// Polish the draft CHANGELOG section for a release with Claude.
//
//   ANTHROPIC_API_KEY=… node scripts/polish-changelog.mjs <version>
//
// `scripts/release.mjs prepare` merges the hand-written [Unreleased] entries
// with entries generated from commit messages. This step asks Claude to drop
// generated entries the hand-written ones already cover and to rewrite the
// rest in the same voice. It fails soft: on any error the draft stays as it
// is, so a release PR is still opened.
//
// @anthropic-ai/sdk is not a project dependency (the template does not ship
// it); the release-PR workflow installs it just for this step.

import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORY_ORDER, GENERATED_MARKER, sectionFor } from './release.mjs';

const MODEL = 'claude-opus-5-5';

const SYSTEM = `You edit release notes for the CHANGELOG of a public React portfolio template. \
The changelog follows Keep a Changelog. Readers are developers who use the template, so entries \
describe what changed for them, not how the code was reorganised.`;

function instructions(version, draft) {
  return `Below is the draft body of the CHANGELOG section for version ${version}.

Hand-written entries come first in each category. Entries after a "${GENERATED_MARKER}" line were \
generated from commit messages.

Rewrite the section:
- Keep every hand-written entry's meaning. You may lightly edit wording for consistency.
- Drop generated entries that a hand-written entry already covers. Rewrite the remaining generated \
entries in the same user-facing style as the hand-written ones, merging near-duplicates.
- Keep "**Breaking:**" prefixes and the (#123) pull-request references of the entries you keep.
- Keep a single "Updated dependencies" entry; group the bumps but do not drop any.
- Use only these categories, in this order, omitting empty ones: ${CATEGORY_ORDER.join(', ')}. \
Keep any introductory paragraph before the first category.
- Remove the "${GENERATED_MARKER}" lines.
- Do not invent changes that are not in the draft.

Reply with the section body only: "### Category" headings and "- " bullets (plus the introductory \
paragraph, if any). No version heading, no code fences, no commentary.

<draft>
${draft}
</draft>`;
}

/** Reject replies that are not a plausible section body. */
function validate(text) {
  if (!text) return 'empty reply';
  if (/^## /m.test(text)) return 'reply contains a version heading';
  if (text.includes('```')) return 'reply contains a code fence';
  if (!/^### /m.test(text)) return 'reply has no category headings';
  return null;
}

async function main(version) {
  if (!version) throw new Error('usage: polish-changelog.mjs <version>');
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  const section = sectionFor(changelog, version);
  if (!section) throw new Error(`CHANGELOG.md has no section for ${version}`);
  if (!section.body.includes(GENERATED_MARKER)) {
    console.log('Nothing generated to polish.');
    return;
  }

  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    output_config: { effort: 'medium' },
    // On a safety decline, let the API re-run the request on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    messages: [{ role: 'user', content: instructions(version, section.body) }],
  });

  if (response.stop_reason === 'refusal') throw new Error('Claude declined the request');
  if (response.stop_reason === 'max_tokens') throw new Error('reply was cut off at max_tokens');
  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
  const problem = validate(text);
  if (problem) throw new Error(`unusable reply: ${problem}`);

  const { lines, start, end } = section;
  const updated = [...lines.slice(0, start + 1), '', text, '', ...lines.slice(end)].join('\n');
  writeFileSync('CHANGELOG.md', updated);
  console.log(`Polished the ${version} changelog section with ${response.model}.`);
}

main(process.argv[2]).catch((error) => {
  console.log(`::warning::Changelog polish skipped, keeping the generated draft: ${error.message}`);
});
