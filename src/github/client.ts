import { Octokit } from '@octokit/rest';
import type { IssueInput, MergedPullRequest, PullRequestFile, PullRequestInput, RepoRef } from '../types.js';

export class GitHubClient {
  private readonly octokit: Octokit;

  constructor(token = process.env.GITHUB_TOKEN) {
    this.octokit = new Octokit(token ? { auth: token } : {});
  }

  async getIssue(ref: RepoRef, issueNumber: number): Promise<IssueInput> {
    const { data } = await this.octokit.issues.get({ owner: ref.owner, repo: ref.repo, issue_number: issueNumber });
    return {
      number: data.number,
      title: data.title,
      body: data.body,
      author: data.user?.login,
      labels: data.labels.map((label) => typeof label === 'string' ? label : label.name ?? '').filter(Boolean)
    };
  }

  async getPullRequest(ref: RepoRef, pullNumber: number): Promise<PullRequestInput> {
    const [{ data: pr }, { data: files }] = await Promise.all([
      this.octokit.pulls.get({ owner: ref.owner, repo: ref.repo, pull_number: pullNumber }),
      this.octokit.pulls.listFiles({ owner: ref.owner, repo: ref.repo, pull_number: pullNumber, per_page: 100 })
    ]);
    return {
      number: pr.number,
      title: pr.title,
      body: pr.body,
      files: files.map((file): PullRequestFile => ({ filename: file.filename, status: file.status, additions: file.additions, deletions: file.deletions, patch: file.patch }))
    };
  }

  async listMergedPullRequests(ref: RepoRef, since?: string): Promise<MergedPullRequest[]> {
    const { data } = await this.octokit.pulls.list({ owner: ref.owner, repo: ref.repo, state: 'closed', per_page: 100, sort: 'updated', direction: 'desc' });
    return data
      .filter((pr) => pr.merged_at && (!since || pr.merged_at >= since))
      .map((pr) => ({
        number: pr.number,
        title: pr.title,
        labels: [],
        author: pr.user?.login ?? 'unknown',
        mergedAt: pr.merged_at ?? ''
      }));
  }
}
