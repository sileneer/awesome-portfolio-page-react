#!/usr/bin/env node
// Release tooling for the release-PR workflow (.github/workflows/release-pr.yml).
//
//   node scripts/release.mjs plan                  JSON: last tag, bump, next version
//   node scripts/release.mjs prepare               bump package.json/lock + write CHANGELOG
//   node scripts/release.mjs notes <version>       print a version's CHANGELOG section
//   node scripts/release.mjs released-version <s>  print X.Y.Z if <s> is a release commit subject
//   node scripts/release.mjs check-title <title>   exit 1 unless <title> is a conventional commit
//
// Versioning follows conventional commits since the last v* tag: a breaking
// change (`type!:` or a BREAKING CHANGE footer) is major, `feat` is minor,
// fix/perf/refactor/build/revert are patch, and docs/chore/ci/test/style do
// not release on their own. Squash commits whose title is not conventional
// fall back to the `* type: …` commit list GitHub writes into the body.

import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export const COMMIT_TYPES = [
  'feat', 'fix', 'perf', 'refactor', 'build', 'revert',
  'docs', 'chore', 'ci', 'test', 'style',
];
const RELEASING = { feat: 'minor', fix: 'patch', perf: 'patch', refactor: 'patch', build: 'patch', revert: 'patch' };
const BUMP_ORDER = ['none', 'patch', 'minor', 'major'];
const HEADER = new RegExp(`^(${COMMIT_TYPES.join('|')})(?:\\(([\\w./-]+)\\))?(!)?: (\\S.*)$`);
const BREAKING_FOOTER = /^BREAKING[ -]CHANGE: /m;
const PR_SUFFIX = /\s*\(#(\d+)\)$/;
export const RELEASE_SUBJECT = /^chore\(release\): v(\d+\.\d+\.\d+)(?:\s|$)/;
export const CATEGORY_ORDER = ['Added', 'Changed', 'Deprecated', 'Removed', 'Fixed', 'Security'];
export const GENERATED_MARKER = '<!-- generated from commits -->';

/** Parse a conventional-commit header, or return null. */
export function parseHeader(line) {
  const match = HEADER.exec(line.trim());
  if (!match) return null;
  const [, type, scope = '', bang, rest] = match;
  const pr = PR_SUFFIX.exec(rest)?.[1] ?? null;
  return { type, scope, breaking: Boolean(bang), description: rest.replace(PR_SUFFIX, ''), pr };
}

/**
 * Turn one commit into changelog entries. A conventional subject gives one
 * entry; GitHub squash bodies add one per `* type: …` bullet. A subject that
 * is not conventional and has no conventional bullets still counts as a
 * patch-level change, so nothing ships unrecorded.
 */
export function commitEntries({ subject, body = '' }) {
  if (RELEASE_SUBJECT.test(subject)) return [];
  const pr = PR_SUFFIX.exec(subject)?.[1] ?? null;
  const breakingFooter = BREAKING_FOOTER.test(body);
  const entries = [];
  const head = parseHeader(subject);
  if (head) entries.push({ ...head, breaking: head.breaking || breakingFooter });
  for (const line of body.split('\n')) {
    if (!line.startsWith('* ')) continue;
    const bullet = parseHeader(line.slice(2));
    if (bullet) entries.push({ ...bullet, pr: bullet.pr ?? pr });
  }
  if (entries.length === 0) {
    entries.push({ type: 'other', scope: '', breaking: breakingFooter, description: subject.replace(PR_SUFFIX, ''), pr });
  } else if (breakingFooter && !entries.some((e) => e.breaking)) {
    entries[0].breaking = true;
  }
  return entries;
}

export function bumpFor(entry) {
  if (entry.breaking) return 'major';
  if (entry.type === 'other') return 'patch';
  return RELEASING[entry.type] ?? 'none';
}

export function maxBump(entries) {
  return entries.reduce((best, e) => {
    const bump = bumpFor(e);
    return BUMP_ORDER.indexOf(bump) > BUMP_ORDER.indexOf(best) ? bump : best;
  }, 'none');
}

export function nextVersion(current, bump) {
  const [major, minor, patch] = current.split('.').map(Number);
  if (bump === 'major') return `${major + 1}.0.0`;
  if (bump === 'minor') return `${major}.${minor + 1}.0`;
  if (bump === 'patch') return `${major}.${minor}.${patch + 1}`;
  return current;
}

const DEP_BUMP = /^bump (\S+) from (\S+) to (\S+)/i;

function sentence(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * Group entries (oldest first) into Keep a Changelog categories. Individual
 * Dependabot bumps collapse into one line per release, oldest "from" to
 * newest "to". docs/chore/ci/test/style entries are left out.
 */
export function generateCategories(entries) {
  const categories = {};
  const add = (category, line) => {
    const list = (categories[category] ??= []);
    if (!list.includes(line)) list.push(line);
  };
  const deps = new Map();
  const depPrs = [];
  for (const e of entries) {
    const ref = e.pr ? ` (#${e.pr})` : '';
    const bump = e.type === 'build' && e.scope.startsWith('deps') ? DEP_BUMP.exec(e.description) : null;
    if (bump && !e.breaking) {
      const [, name, from, to] = bump;
      deps.set(name, { from: deps.get(name)?.from ?? from, to });
      if (e.pr) depPrs.push(`#${e.pr}`);
      continue;
    }
    const text = `${e.breaking ? '**Breaking:** ' : ''}${sentence(e.description)}${ref}`;
    if (e.type === 'feat') add('Added', text);
    else if (e.type === 'fix') add('Fixed', text);
    else if (['perf', 'refactor', 'build', 'revert', 'other'].includes(e.type) || e.breaking) add('Changed', text);
  }
  if (deps.size > 0) {
    const list = [...deps].map(([name, v]) => `\`${name}\` ${v.from} → ${v.to}`).join(', ');
    add('Changed', `Updated dependencies: ${list}${depPrs.length ? ` (${depPrs.join(', ')})` : ''}`);
  }
  return categories;
}

/** Locate the first `## [Unreleased]` section: returns { start, end, body }. */
export function findUnreleased(changelog) {
  const lines = changelog.split('\n');
  const start = lines.findIndex((l) => l.trim() === '## [Unreleased]');
  if (start === -1) throw new Error('CHANGELOG.md has no "## [Unreleased]" heading');
  let end = lines.findIndex((l, i) => i > start && /^(## |---\s*$)/.test(l));
  if (end === -1) end = lines.length;
  return { lines, start, end, body: lines.slice(start + 1, end).join('\n').trim() };
}

/** Split a section body into a preface and `### Category` blocks, in order. */
export function parseCategories(body) {
  const result = { preface: [], categories: new Map() };
  let current = null;
  for (const line of body.split('\n')) {
    const heading = /^### (.+)$/.exec(line);
    if (heading) {
      current = heading[1].trim();
      if (!result.categories.has(current)) result.categories.set(current, []);
    } else if (current) {
      result.categories.get(current).push(line);
    } else {
      result.preface.push(line);
    }
  }
  return result;
}

/**
 * Merge the hand-written [Unreleased] body with generated entries. Generated
 * lines follow the hand-written ones in each category, after a marker comment,
 * so the polish step (or a person) can dedupe them.
 */
export function mergeSection(unreleasedBody, generated) {
  const { preface, categories } = parseCategories(unreleasedBody);
  const names = [...new Set([...CATEGORY_ORDER, ...categories.keys(), ...Object.keys(generated)])];
  const out = [];
  const prefaceText = preface.join('\n').trim();
  if (prefaceText) out.push(prefaceText, '');
  for (const name of names) {
    const written = (categories.get(name) ?? []).join('\n').trim();
    const extra = generated[name] ?? [];
    if (!written && extra.length === 0) continue;
    out.push(`### ${name}`);
    if (written) out.push(written);
    if (extra.length) out.push(GENERATED_MARKER, ...extra.map((l) => `- ${l}`));
    out.push('');
  }
  return out.join('\n').trim();
}

/** Move [Unreleased] into `## [version] - date`, leaving an empty [Unreleased]. */
export function releaseChangelog(changelog, version, date, generated) {
  const { lines, start, end, body } = findUnreleased(changelog);
  const section = mergeSection(body, generated);
  const replacement = ['## [Unreleased]', '', `## [${version}] - ${date}`, '', section, ''];
  return [...lines.slice(0, start), ...replacement, ...lines.slice(end)].join('\n');
}

/** Return the body of `## [version]`, or null if there is none. */
export function sectionFor(changelog, version) {
  const lines = changelog.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## [${version}]`));
  if (start === -1) return null;
  let end = lines.findIndex((l, i) => i > start && /^(## |---\s*$)/.test(l));
  if (end === -1) end = lines.length;
  return { lines, start, end, body: lines.slice(start + 1, end).join('\n').trim() };
}

// ---------------------------------------------------------------------------
// git / file plumbing (not unit-tested)

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function lastTag() {
  try {
    return git('describe', '--tags', '--abbrev=0', '--match', 'v[0-9]*');
  } catch {
    return null;
  }
}

function commitsSince(tag) {
  const range = tag ? [`${tag}..HEAD`] : ['HEAD'];
  const raw = git('log', '--reverse', '--format=%s%x1f%b%x1e', ...range);
  return raw
    .split('\x1e')
    .map((record) => record.replace(/^\n/, ''))
    .filter(Boolean)
    .map((record) => {
      const [subject, body = ''] = record.split('\x1f');
      return { subject: subject.trim(), body };
    });
}

export function plan() {
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const tag = lastTag();
  const current = tag ? tag.replace(/^v/, '') : pkg.version;
  const commits = commitsSince(tag);
  const entries = commits.flatMap(commitEntries);
  const bump = maxBump(entries);
  return {
    lastTag: tag,
    currentVersion: current,
    bump,
    nextVersion: bump === 'none' ? null : nextVersion(current, bump),
    commitCount: commits.length,
    entries,
  };
}

function main([command, arg]) {
  switch (command) {
    case 'plan': {
      const { entries, ...summary } = plan();
      console.log(JSON.stringify({ ...summary, entryCount: entries.length }, null, 2));
      return;
    }
    case 'prepare': {
      const p = plan();
      if (!p.nextVersion) {
        console.error('Nothing releasable since the last tag.');
        process.exitCode = 2;
        return;
      }
      execFileSync('npm', ['version', p.nextVersion, '--no-git-tag-version', '--allow-same-version'], { stdio: 'ignore' });
      const date = new Date().toISOString().slice(0, 10);
      const changelog = readFileSync('CHANGELOG.md', 'utf8');
      writeFileSync('CHANGELOG.md', releaseChangelog(changelog, p.nextVersion, date, generateCategories(p.entries)));
      console.log(p.nextVersion);
      return;
    }
    case 'notes': {
      const section = sectionFor(readFileSync('CHANGELOG.md', 'utf8'), arg);
      if (!section) process.exitCode = 1;
      else console.log(section.body.split('\n').filter((l) => l !== GENERATED_MARKER).join('\n'));
      return;
    }
    case 'released-version': {
      const match = RELEASE_SUBJECT.exec(arg ?? '');
      if (match) console.log(match[1]);
      return;
    }
    case 'check-title': {
      if (parseHeader(arg ?? '')) return;
      console.error(
        `"${arg}" is not a conventional commit title, e.g. "feat: add X", "fix(resume): Y" ` +
          `or "feat!: drop Z". Allowed types: ${COMMIT_TYPES.join(', ')}.`,
      );
      process.exitCode = 1;
      return;
    }
    default:
      console.error('usage: release.mjs plan | prepare | notes <version> | released-version <subject> | check-title <title>');
      process.exitCode = 1;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
