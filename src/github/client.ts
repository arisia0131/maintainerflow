import { Octokit } from '@octokit/rest';
import type { IssueAnalysis, IssueInput, MergedPullRequest, PullRequestAnalysis, PullRequestFile, PullRequestInput, RepoRef } from '../types.js';

export const MAINTAINERFLOW_SIGNATURE = '<!-- maintainerflow:automation -->';

const LABEL_COLORS: Record<string, string> = {
  security: 'B60205',
  bug: 'D73A4A',
  feature: 'A2EEEF',
  docs: '0075CA',
  question: 'D876E3',
  duplicate: 'CFD3D7'
};

const LABEL_DESCRIPTIONS: Record<string, string> = {
  security: 'Security-sensitive issue detected by MaintainerFlow',
  bug: 'Bug report detected by MaintainerFlow',
  feature: 'Feature request detected by MaintainerFlow',
  docs: 'Documentation task detected by MaintainerFlow',
  question: 'Question detected by MaintainerFlow',
  duplicate: 'Potential duplicate detected by MaintainerFlow'
};

interface CommentResult {
  created: boolean;
  id?: number;
  body: string;
  htmlUrl?: string;
}

export class GitHubClient {
  private readonly octokit: Octokit;

  constructor(token = process.env.GITHUB_TOKEN, octokit?: Octokit) {
    this.octokit = octokit ?? new Octokit(token ? { auth: token } : {});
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

  async getIssueLabels(ref: RepoRef, issueNumber: number): Promise<string[]> {
    const issue = await this.getIssue(ref, issueNumber);
    return issue.labels ?? [];
  }

  async ensureAndApplyIssueLabels(ref: RepoRef, issueNumber: number, labels: string[]): Promise<string[]> {
    const uniqueLabels = Array.from(new Set(labels)).filter(Boolean);
    if (uniqueLabels.length === 0) return this.getIssueLabels(ref, issueNumber);

    const existing = await this.listRepoLabelNames(ref);
    for (const label of uniqueLabels) {
      if (!existing.has(label.toLowerCase())) {
        await this.octokit.issues.createLabel({
          owner: ref.owner,
          repo: ref.repo,
          name: label,
          color: LABEL_COLORS[label] ?? 'EDEDED',
          description: LABEL_DESCRIPTIONS[label] ?? 'Created by MaintainerFlow'
        });
        existing.add(label.toLowerCase());
      }
    }

    await this.octokit.issues.addLabels({ owner: ref.owner, repo: ref.repo, issue_number: issueNumber, labels: uniqueLabels });
    return this.getIssueLabels(ref, issueNumber);
  }

  async createIssueCommentOnce(ref: RepoRef, issueNumber: number, body: string): Promise<CommentResult> {
    const signedBody = withSignature(body);
    const existing = await this.octokit.issues.listComments({ owner: ref.owner, repo: ref.repo, issue_number: issueNumber, per_page: 100 });
    const duplicate = existing.data.find((comment) => comment.body?.includes(MAINTAINERFLOW_SIGNATURE));
    if (duplicate) {
      return { created: false, id: duplicate.id, body: duplicate.body ?? '', htmlUrl: duplicate.html_url };
    }

    const { data } = await this.octokit.issues.createComment({ owner: ref.owner, repo: ref.repo, issue_number: issueNumber, body: signedBody });
    return { created: true, id: data.id, body: data.body ?? signedBody, htmlUrl: data.html_url };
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

  async createPullRequestCommentOnce(ref: RepoRef, pullNumber: number, body: string): Promise<CommentResult> {
    return this.createIssueCommentOnce(ref, pullNumber, body);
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

  private async listRepoLabelNames(ref: RepoRef): Promise<Set<string>> {
    if (typeof this.octokit.paginate === 'function') {
      const labels = await this.octokit.paginate(this.octokit.issues.listLabelsForRepo, { owner: ref.owner, repo: ref.repo, per_page: 100 });
      return new Set(labels.map((label) => label.name.toLowerCase()));
    }
    const { data: labels } = await this.octokit.issues.listLabelsForRepo({ owner: ref.owner, repo: ref.repo, per_page: 100 });
    return new Set(labels.map((label) => label.name.toLowerCase()));
  }
}

export function formatIssueTriageComment(analysis: IssueAnalysis): string {
  const questions = analysis.questions.length ? analysis.questions.map((question) => `- ${question}`).join('\n') : '- None.';
  return [
    '## MaintainerFlow issue triage',
    '',
    `Summary: ${analysis.summary}`,
    `Recommended labels: ${analysis.labels.join(', ') || 'none'}`,
    `Needs reproduction: ${analysis.needsReproduction ? 'yes' : 'no'}`,
    '',
    'Follow-up questions:',
    questions,
    '',
    `Confidence: ${analysis.confidence}`
  ].join('\n');
}

export function formatPullRequestComment(analysis: PullRequestAnalysis): string {
  return ['## MaintainerFlow PR review assist', '', analysis.reviewCommentDraft].join('\n');
}

function withSignature(body: string): string {
  return `${body.trim()}\n\n${MAINTAINERFLOW_SIGNATURE}`;
}
