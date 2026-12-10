#!/usr/bin/env node
// Polish the draft CHANGELOG section for a release with Claude.
//
//   CLAUDE_CODE_OAUTH_TOKEN=… node scripts/polish-changelog.mjs <version>   (Claude subscription)
//   ANTHROPIC_API_KEY=…       node scripts/polish-changelog.mjs <version>   (Claude Console API key)
//
// `scripts/release.mjs prepare` merges the hand-written [Unreleased] entries
// with entries generated from commit messages. This step asks Claude to drop
// generated entries the hand-written ones already cover and to rewrite the
// rest in the same voice. It fails soft: on any error the draft stays as it
// is, so a release PR is still opened.
//
// With CLAUDE_CODE_OAUTH_TOKEN (from `claude setup-token`, which uses a
// Claude subscription) it runs Claude Code headless with no tools; the
// release-PR workflow installs the CLI for this. Otherwise, with
// ANTHROPIC_API_KEY, it calls the Messages API through @anthropic-ai/sdk,
// which the workflow installs just for this step (the template does not
// ship it).

import { spawnSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { CATEGORY_ORDER, GENERATED_MARKER, sectionFor } from './release.mjs';

const API_MODEL = 'claude-opus-5-5';
// The CLI alias resolves to the current Opus available on the subscription.
const CLI_MODEL = 'opus';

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
- Never mention Claude, Claude Code, AI assistants, or how these notes were written; describe \
only what changed for the template's users.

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

/** Claude subscription: headless Claude Code, no tools, prompt on stdin. */
function viaClaudeCode(prompt) {
  const run = spawnSync(
    'claude',
    [
      '-p',
      '--output-format', 'json',
      '--model', CLI_MODEL,
      '--system-prompt', SYSTEM,
      '--tools', '',
      '--strict-mcp-config',
      '--no-session-persistence',
    ],
    { input: prompt, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, timeout: 10 * 60 * 1000 },
  );
  if (run.error) throw new Error(`could not run Claude Code: ${run.error.message}`);
  let result;
  try {
    result = JSON.parse(run.stdout);
  } catch {
    throw new Error(`Claude Code exited with ${run.status}: ${(run.stderr || run.stdout).trim().slice(0, 300)}`);
  }
  if (result.is_error) throw new Error(`Claude Code reported an error: ${String(result.result).slice(0, 300)}`);
  return { text: String(result.result ?? '').trim(), model: `Claude Code (${CLI_MODEL})` };
}

/** Claude Console API key: the Messages API through the official SDK. */
async function viaApi(prompt) {
  if (!process.env.ANTHROPIC_API_KEY) throw new Error('neither CLAUDE_CODE_OAUTH_TOKEN nor ANTHROPIC_API_KEY is set');
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic();
  const response = await client.beta.messages.create({
    model: API_MODEL,
    max_tokens: 16000,
    output_config: { effort: 'medium' },
    // On a safety decline, let the API re-run the request on a fallback model.
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    system: SYSTEM,
    messages: [{ role: 'user', content: prompt }],
  });
  if (response.stop_reason === 'refusal') throw new Error('Claude declined the request');
  if (response.stop_reason === 'max_tokens') throw new Error('reply was cut off at max_tokens');
  const text = response.content
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
    .trim();
  return { text, model: response.model };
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

  const prompt = instructions(version, section.body);
  const { text, model } = process.env.CLAUDE_CODE_OAUTH_TOKEN
    ? viaClaudeCode(prompt)
    : await viaApi(prompt);
  const problem = validate(text);
  if (problem) throw new Error(`unusable reply: ${problem}`);

  const { lines, start, end } = section;
  const updated = [...lines.slice(0, start + 1), '', text, '', ...lines.slice(end)].join('\n');
  writeFileSync('CHANGELOG.md', updated);
  console.log(`Polished the ${version} changelog section with ${model}.`);
}

main(process.argv[2]).catch((error) => {
  console.log(`::warning::Changelog polish skipped, keeping the generated draft: ${error.message}`);
});
