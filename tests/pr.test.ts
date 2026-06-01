import { describe, expect, it } from 'vitest';
import { analyzePullRequest } from '../src/analyzers/pr.js';

describe('analyzePullRequest', () => {
  it('summarizes files, identifies high risk changes, and suggests tests', async () => {
    const result = await analyzePullRequest({
      number: 12,
      title: 'Add token based GitHub client',
      body: 'Adds authenticated API calls.',
      files: [
        { filename: 'src/github/client.ts', status: 'modified', additions: 90, deletions: 10, patch: '+ Authorization: `Bearer ${token}`' },
        { filename: 'src/cli.ts', status: 'modified', additions: 30, deletions: 4, patch: '+ program.command("triage-issue")' },
        { filename: 'tests/github-client.test.ts', status: 'added', additions: 50, deletions: 0 }
      ]
    });

    expect(result.risk).toBe('high');
    expect(result.changedFilesSummary).toContain('src/github/client.ts');
    expect(result.testRecommendations).toContain('Add authentication and error-path tests for GitHub API calls.');
    expect(result.reviewCommentDraft).toContain('Security-sensitive changes detected');
  });
});
