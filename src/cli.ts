#!/usr/bin/env node
import './config.js';
import { Command } from 'commander';
import pc from 'picocolors';
import { analyzeIssue } from './analyzers/issue.js';
import { analyzePullRequest } from './analyzers/pr.js';
import { generateReleaseNotes } from './analyzers/release.js';
import { generateAgentsMd, improveContributingMd } from './analyzers/docs.js';
import { formatIssueTriageComment, formatPullRequestComment, GitHubClient } from './github/client.js';
import type { IssueAnalysis, PullRequestAnalysis } from './types.js';

const program = new Command();

program
  .name('maintainerflow')
  .description('MaintainerFlow automates repetitive GitHub maintainer work: issue triage, PR review assistance, release notes, and repo docs.')
  .version('0.1.0');

program.command('triage-issue')
  .description('Analyze a GitHub issue and recommend labels, summary, and missing reproduction info.')
  .requiredOption('--owner <owner>', 'GitHub repository owner')
  .requiredOption('--repo <repo>', 'GitHub repository name')
  .requiredOption('--issue <number>', 'Issue number')
  .option('--apply-labels', 'Create missing recommended labels and apply them to the issue')
  .option('--comment', 'Post a MaintainerFlow issue triage comment, skipping duplicates')
  .option('--json', 'Print JSON output')
  .action(async (options) => {
    const github = new GitHubClient();
    const ref = { owner: options.owner, repo: options.repo };
    const issueNumber = Number(options.issue);
    const issue = await github.getIssue(ref, issueNumber);
    const analysis = await analyzeIssue(issue);
    const result: IssueCommandResult = { analysis, mode: { applyLabels: Boolean(options.applyLabels), comment: Boolean(options.comment) } };

    if (options.applyLabels) {
      result.appliedLabels = await github.ensureAndApplyIssueLabels(ref, issueNumber, analysis.labels);
    } else {
      result.dryRunLabels = analysis.labels;
    }

    if (options.comment) {
      result.comment = await github.createIssueCommentOnce(ref, issueNumber, formatIssueTriageComment(analysis));
    } else {
      result.dryRunComment = formatIssueTriageComment(analysis);
    }

    printResult(result, options.json);
  });

program.command('review-pr')
  .description('Summarize changed files, estimate risk, recommend tests, and draft a review comment.')
  .requiredOption('--owner <owner>', 'GitHub repository owner')
  .requiredOption('--repo <repo>', 'GitHub repository name')
  .requiredOption('--pr <number>', 'Pull request number')
  .option('--comment', 'Post a MaintainerFlow PR conversation comment, skipping duplicates')
  .option('--json', 'Print JSON output')
  .action(async (options) => {
    const github = new GitHubClient();
    const ref = { owner: options.owner, repo: options.repo };
    const prNumber = Number(options.pr);
    const pr = await github.getPullRequest(ref, prNumber);
    const analysis = await analyzePullRequest(pr);
    const result: PullRequestCommandResult = { analysis, mode: { comment: Boolean(options.comment) } };

    if (options.comment) {
      result.comment = await github.createPullRequestCommentOnce(ref, prNumber, formatPullRequestComment(analysis));
    } else {
      result.dryRunComment = formatPullRequestComment(analysis);
    }

    printResult(result, options.json);
  });

program.command('release-notes')
  .description('Generate changelog text from merged pull requests.')
  .requiredOption('--owner <owner>', 'GitHub repository owner')
  .requiredOption('--repo <repo>', 'GitHub repository name')
  .option('--since <iso-date>', 'Only include PRs merged after this ISO timestamp')
  .option('--version <version>', 'Release version heading')
  .action(async (options) => {
    const github = new GitHubClient();
    const prs = await github.listMergedPullRequests({ owner: options.owner, repo: options.repo }, options.since);
    console.log(generateReleaseNotes(prs, { owner: options.owner, repo: options.repo, version: options.version }));
  });

program.command('docs')
  .description('Generate repository governance document drafts.')
  .option('--project-name <name>', 'Project name', 'MaintainerFlow')
  .option('--agents', 'Print AGENTS.md draft')
  .option('--contributing', 'Print CONTRIBUTING.md improvement draft')
  .action((options) => {
    if (options.contributing) console.log(improveContributingMd());
    else console.log(generateAgentsMd({ projectName: options.projectName, packageManager: 'npm' }));
  });

interface IssueCommandResult {
  analysis: IssueAnalysis;
  mode: { applyLabels: boolean; comment: boolean };
  dryRunLabels?: string[];
  dryRunComment?: string;
  appliedLabels?: string[];
  comment?: { created: boolean; id?: number; body: string; htmlUrl?: string };
}

interface PullRequestCommandResult {
  analysis: PullRequestAnalysis;
  mode: { comment: boolean };
  dryRunComment?: string;
  comment?: { created: boolean; id?: number; body: string; htmlUrl?: string };
}

function printResult(value: unknown, asJson?: boolean): void {
  if (asJson) console.log(JSON.stringify(value, null, 2));
  else console.log(pc.green(JSON.stringify(value, null, 2)));
}

program.parseAsync().catch((error: unknown) => {
  console.error(pc.red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
