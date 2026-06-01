import { describe, expect, it } from 'vitest';
import { generateReleaseNotes } from '../src/analyzers/release.js';

describe('generateReleaseNotes', () => {
  it('groups merged PRs into breaking changes, features, and bug fixes', () => {
    const notes = generateReleaseNotes([
      { number: 1, title: 'feat: add issue triage command', labels: ['feature'], author: 'alice', mergedAt: '2026-01-01T00:00:00Z' },
      { number: 2, title: 'fix: handle empty PR body', labels: ['bug'], author: 'bob', mergedAt: '2026-01-02T00:00:00Z' },
      { number: 3, title: 'refactor!: rename config file', labels: [], author: 'carol', mergedAt: '2026-01-03T00:00:00Z' }
    ], { owner: 'open', repo: 'source', version: 'v1.0.0' });

    expect(notes).toContain('## MaintainerFlow v1.0.0');
    expect(notes).toContain('### Breaking Changes');
    expect(notes).toContain('refactor!: rename config file (#3)');
    expect(notes).toContain('### Features');
    expect(notes).toContain('feat: add issue triage command (#1)');
    expect(notes).toContain('### Bug Fixes');
    expect(notes).toContain('fix: handle empty PR body (#2)');
  });
});
