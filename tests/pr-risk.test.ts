import { describe, expect, it } from 'vitest';
import { analyzePullRequest } from '../src/analyzers/pr.js';

describe('docs-only PR risk handling', () => {
  it('keeps markdown-only changes low risk without test or security-sensitive reasons', async () => {
    const result = await analyzePullRequest({
      number: 21,
      title: 'docs: explain token authentication',
      body: 'Updates README with authentication wording.',
      files: [
        {
          filename: 'README.md',
          status: 'modified',
          additions: 12,
          deletions: 1,
          patch: '+ Use GITHUB_TOKEN for authentication in GitHub Actions.'
        },
        {
          filename: 'docs/security.md',
          status: 'added',
          additions: 20,
          deletions: 0,
          patch: '+ This document mentions auth, token, and OpenAI API keys.'
        }
      ]
    });

    expect(result.risk).toBe('low');
    expect(result.riskReasons.join('\n')).not.toContain('No tests changed');
    expect(result.riskReasons.join('\n')).not.toContain('Security-sensitive');
  });
});
