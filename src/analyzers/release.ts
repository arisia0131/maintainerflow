import type { MergedPullRequest, RepoRef } from '../types.js';

interface ReleaseOptions extends RepoRef { version?: string }

export function generateReleaseNotes(prs: MergedPullRequest[], options: ReleaseOptions): string {
  const version = options.version ?? new Date().toISOString().slice(0, 10);
  const groups = {
    breaking: prs.filter(isBreaking),
    features: prs.filter((pr) => !isBreaking(pr) && hasAny(pr, ['feature', 'enhancement']) || /^feat(\(.+\))?:/i.test(pr.title)),
    fixes: prs.filter((pr) => !isBreaking(pr) && (hasAny(pr, ['bug', 'fix']) || /^fix(\(.+\))?:/i.test(pr.title))),
    docs: prs.filter((pr) => !isBreaking(pr) && hasAny(pr, ['docs', 'documentation']))
  };
  const groupedNumbers = new Set(Object.values(groups).flat().map((pr) => pr.number));
  const other = prs.filter((pr) => !groupedNumbers.has(pr.number));

  return [
    `## MaintainerFlow ${version}`,
    '',
    `Repository: ${options.owner}/${options.repo}`,
    '',
    renderSection('Breaking Changes', groups.breaking),
    renderSection('Features', groups.features),
    renderSection('Bug Fixes', groups.fixes),
    renderSection('Documentation', groups.docs),
    renderSection('Other Changes', other)
  ].filter(Boolean).join('\n');
}

function renderSection(title: string, prs: MergedPullRequest[]): string {
  if (prs.length === 0) return '';
  return [`### ${title}`, '', ...prs.map((pr) => `- ${pr.title} (#${pr.number}) by @${pr.author}`), ''].join('\n');
}

function isBreaking(pr: MergedPullRequest): boolean {
  return hasAny(pr, ['breaking', 'breaking-change']) || /!:|BREAKING CHANGE/i.test(pr.title);
}

function hasAny(pr: MergedPullRequest, labels: string[]): boolean {
  const normalized = pr.labels.map((label) => label.toLowerCase());
  return labels.some((label) => normalized.includes(label));
}
