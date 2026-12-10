import {
  GENERATED_MARKER,
  RELEASE_SUBJECT,
  commitEntries,
  generateCategories,
  maxBump,
  nextVersion,
  parseHeader,
  releaseChangelog,
  sectionFor,
} from './release.mjs';

describe('parseHeader', () => {
  it('reads type, scope, breaking flag and PR number', () => {
    expect(parseHeader('feat(resume)!: drop the legacy layout (#12)')).toEqual({
      type: 'feat',
      scope: 'resume',
      breaking: true,
      description: 'drop the legacy layout',
      pr: '12',
    });
  });

  it('accepts Dependabot titles and rejects free text', () => {
    expect(parseHeader('build(deps-dev): bump vite from 8.4.0 to 8.4.2')?.type).toBe('build');
    expect(parseHeader('Drop Node 20, upgrade dependencies (#87)')).toBeNull();
    expect(parseHeader('Note: not a commit type')).toBeNull();
  });
});

describe('versioning', () => {
  it('takes the largest bump across commits', () => {
    const entries = [
      ...commitEntries({ subject: 'docs: tweak README' }),
      ...commitEntries({ subject: 'fix: broken link (#3)' }),
      ...commitEntries({ subject: 'feat: add a page (#4)' }),
    ];
    expect(maxBump(entries)).toBe('minor');
    expect(nextVersion('2.3.0', 'minor')).toBe('2.4.0');
  });

  it('does not release for housekeeping-only commits', () => {
    const entries = commitEntries({ subject: 'ci: cache npm' });
    expect(maxBump(entries)).toBe('none');
    expect(nextVersion('2.3.0', 'none')).toBe('2.3.0');
  });

  it('treats a BREAKING CHANGE footer as major', () => {
    const entries = commitEntries({ subject: 'feat: new data shape', body: 'BREAKING CHANGE: rename fields' });
    expect(maxBump(entries)).toBe('major');
    expect(nextVersion('2.3.0', 'major')).toBe('3.0.0');
  });

  it('reads the commit list of a squash merge with a free-text title', () => {
    const entries = commitEntries({
      subject: 'Drop Node 20, add 404 page (#87)',
      body: '* feat: add 404 page\n\nDetails here.\n\n* build!: drop Node 20 support\n',
    });
    expect(entries.map((e) => [e.type, e.breaking, e.pr])).toEqual([
      ['feat', false, '87'],
      ['build', true, '87'],
    ]);
    expect(maxBump(entries)).toBe('major');
  });

  it('counts an unrecognised commit as a patch instead of dropping it', () => {
    expect(maxBump(commitEntries({ subject: 'Tidy things up' }))).toBe('patch');
  });

  it('ignores release commits and recognises their subject', () => {
    expect(commitEntries({ subject: 'chore(release): v2.4.0 (#90)' })).toEqual([]);
    expect(RELEASE_SUBJECT.exec('chore(release): v2.4.0 (#90)')?.[1]).toBe('2.4.0');
    expect(RELEASE_SUBJECT.test('chore(release): bump tooling')).toBe(false);
  });
});

describe('generateCategories', () => {
  it('groups entries and collapses Dependabot bumps', () => {
    const entries = [
      { subject: 'feat: add research page (#61)' },
      { subject: 'fix(nav): keep focus ring (#62)' },
      { subject: 'build(deps): bump zod from 4.4.3 to 4.5.0 (#70)' },
      { subject: 'build(deps): bump zod from 4.5.0 to 4.6.7 (#71)' },
      { subject: 'build!: drop Node 20 (#72)' },
      { subject: 'docs: fix typo (#73)' },
    ].flatMap(commitEntries);
    expect(generateCategories(entries)).toEqual({
      Added: ['Add research page (#61)'],
      Fixed: ['Keep focus ring (#62)'],
      Changed: ['**Breaking:** Drop Node 20 (#72)', 'Updated dependencies: `zod` 4.4.3 → 4.6.7 (#70, #71)'],
    });
  });
});

describe('releaseChangelog', () => {
  const changelog = [
    '# Changelog',
    '',
    '## [Unreleased]',
    '',
    '### Added',
    '- A hand-written entry.',
    '',
    '## [1.0.0] - 2025-01-01',
    '',
    '### Added',
    '- First release.',
    '',
    '---',
    '',
    '## Template for Future Releases',
    '',
    '## [Unreleased]',
    '',
    '### Added',
    '- New features go here',
    '',
  ].join('\n');

  const released = releaseChangelog(changelog, '1.1.0', '2026-12-10', {
    Added: ['Add a page (#5)'],
    Fixed: ['Fix a bug (#6)'],
  });

  it('moves [Unreleased] under the new version and keeps hand-written entries first', () => {
    expect(released).toContain(
      [
        '## [Unreleased]',
        '',
        '## [1.1.0] - 2026-12-10',
        '',
        '### Added',
        '- A hand-written entry.',
        GENERATED_MARKER,
        '- Add a page (#5)',
        '',
        '### Fixed',
        GENERATED_MARKER,
        '- Fix a bug (#6)',
        '',
        '## [1.0.0] - 2025-01-01',
      ].join('\n'),
    );
  });

  it('leaves the template block at the bottom untouched', () => {
    expect(released.endsWith(changelog.slice(changelog.indexOf('---')))).toBe(true);
  });

  it('extracts a version section for release notes', () => {
    expect(sectionFor(released, '1.0.0').body).toBe('### Added\n- First release.');
    expect(sectionFor(released, '9.9.9')).toBeNull();
  });
});
