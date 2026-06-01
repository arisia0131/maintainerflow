import { describe, expect, it } from 'vitest';
import { analyzeIssue } from '../src/analyzers/issue.js';

describe('analyzeIssue', () => {
  it('labels crash reports as bugs and flags missing reproduction details', async () => {
    const result = await analyzeIssue({
      title: 'CLI crashes when running maintainerflow review-pr',
      body: 'The command crashes with TypeError on macOS. I expected a review summary.',
      number: 42,
      author: 'alice'
    });

    expect(result.labels).toContain('bug');
    expect(result.needsReproduction).toBe(true);
    expect(result.summary).toContain('CLI crashes');
    expect(result.questions).toContain('Please add exact steps to reproduce the issue.');
  });

  it('labels documentation requests as docs without requiring reproduction', async () => {
    const result = await analyzeIssue({
      title: 'Document GitHub Actions setup',
      body: 'Please add examples for workflow permissions and repository secrets.',
      number: 7,
      author: 'bob'
    });

    expect(result.labels).toContain('docs');
    expect(result.needsReproduction).toBe(false);
  });
});
