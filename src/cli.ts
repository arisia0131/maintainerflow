#!/usr/bin/env node
import './config.js';
import { Command } from 'commander';
import pc from 'picocolors';
import { analyzeIssue } from './analyzers/issue.js';
import { analyzePullRequest } from './analyzers/pr.js';
import { generateReleaseNotes } from './analyzers/release.js';
import { generateAgentsMd, improveContributingMd } from './analyzers/docs.js';
import { GitHubClient } from './github/client.js';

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
  .option('--json', 'Print JSON output')
  .action(async (options) => {
    const github = new GitHubClient();
    const issue = await github.getIssue({ owner: options.owner, repo: options.repo }, Number(options.issue));
    const analysis = await analyzeIssue(issue);
    printResult(analysis, options.json);
  });

program.command('review-pr')
  .description('Summarize changed files, estimate risk, recommend tests, and draft a review comment.')
  .requiredOption('--owner <owner>', 'GitHub repository owner')
  .requiredOption('--repo <repo>', 'GitHub repository name')
  .requiredOption('--pr <number>', 'Pull request number')
  .option('--json', 'Print JSON output')
  .action(async (options) => {
    const github = new GitHubClient();
    const pr = await github.getPullRequest({ owner: options.owner, repo: options.repo }, Number(options.pr));
    const analysis = await analyzePullRequest(pr);
    printResult(analysis, options.json);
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

function printResult(value: unknown, asJson?: boolean): void {
  if (asJson) console.log(JSON.stringify(value, null, 2));
  else console.log(pc.green(JSON.stringify(value, null, 2)));
}

program.parseAsync().catch((error: unknown) => {
  console.error(pc.red(error instanceof Error ? error.message : String(error)));
  process.exitCode = 1;
});
