import { describe, expect, it } from 'vitest';
import { GitHubClient, MAINTAINERFLOW_SIGNATURE } from '../src/github/client.js';

describe('GitHubClient write helpers', () => {
  it('creates missing labels, applies them, and reads final issue labels', async () => {
    const calls: string[] = [];
    const octokit = {
      issues: {
        listLabelsForRepo: async () => ({ data: [{ name: 'bug' }] }),
        createLabel: async ({ name }: { name: string }) => {
          calls.push(`create:${name}`);
          return { data: { name } };
        },
        addLabels: async ({ labels }: { labels: string[] }) => {
          calls.push(`add:${labels.join(',')}`);
          return { data: [] };
        },
        get: async () => ({
          data: {
            number: 1,
            title: 'Bug',
            body: 'Body',
            user: { login: 'alice' },
            labels: [{ name: 'bug' }, { name: 'feature' }]
          }
        })
      }
    };

    const client = new GitHubClient(undefined, octokit as any);
    const labels = await client.ensureAndApplyIssueLabels({ owner: 'o', repo: 'r' }, 1, ['bug', 'feature']);

    expect(calls).toEqual(['create:feature', 'add:bug,feature']);
    expect(labels).toEqual(['bug', 'feature']);
  });

  it('skips duplicate MaintainerFlow comments and posts when none exists', async () => {
    const posted: string[] = [];
    const octokit = {
      issues: {
        listComments: async () => ({ data: [{ body: 'regular maintainer comment' }] }),
        createComment: async ({ body }: { body: string }) => {
          posted.push(body);
          return { data: { id: 10, body } };
        }
      }
    };

    const client = new GitHubClient(undefined, octokit as any);
    const first = await client.createIssueCommentOnce({ owner: 'o', repo: 'r' }, 1, 'hello');
    const secondClient = new GitHubClient(undefined, {
      issues: {
        listComments: async () => ({ data: [{ body: first.body }] }),
        createComment: async ({ body }: { body: string }) => {
          posted.push(body);
          return { data: { id: 11, body } };
        }
      }
    } as any);
    const second = await secondClient.createIssueCommentOnce({ owner: 'o', repo: 'r' }, 1, 'hello');

    expect(first.created).toBe(true);
    expect(first.body).toContain(MAINTAINERFLOW_SIGNATURE);
    expect(second.created).toBe(false);
    expect(posted).toHaveLength(1);
  });
});
