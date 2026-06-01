import type { PullRequestAnalysis, PullRequestFile, PullRequestInput, RiskLevel } from '../types.js';

const SECURITY_PATHS = [/auth/i, /security/i, /token/i, /secret/i, /client/i];
const CRITICAL_PATHS = [/src\/cli/i, /src\/github/i, /src\/openai/i, /package-lock\.json/i, /package\.json/i, /\.github\/workflows/i];

export async function analyzePullRequest(pr: PullRequestInput): Promise<PullRequestAnalysis> {
  const changedFilesSummary = pr.files.map(formatFileChange).join('\n');
  const riskReasons = determineRiskReasons(pr.files);
  const risk = determineRisk(pr.files, riskReasons);
  const testRecommendations = recommendTests(pr.files);

  return {
    number: pr.number,
    changedFilesSummary,
    risk,
    riskReasons,
    testRecommendations,
    reviewCommentDraft: draftReviewComment(risk, riskReasons, testRecommendations)
  };
}

function formatFileChange(file: PullRequestFile): string {
  return `- ${file.filename} (${file.status}, +${file.additions}/-${file.deletions})`;
}

function determineRiskReasons(files: PullRequestFile[]): string[] {
  const reasons: string[] = [];
  const totalChanges = files.reduce((sum, file) => sum + file.additions + file.deletions, 0);
  if (totalChanges > 300) reasons.push('Large change set may hide regressions.');
  if (files.some((file) => CRITICAL_PATHS.some((pattern) => pattern.test(file.filename)))) reasons.push('Core CLI, GitHub integration, dependency, or workflow files changed.');
  if (files.some((file) => SECURITY_PATHS.some((pattern) => pattern.test(file.filename + ' ' + (file.patch ?? ''))))) reasons.push('Security-sensitive changes detected around authentication, tokens, or API clients.');
  if (!files.some((file) => /(^tests\/|\.test\.|\.spec\.)/.test(file.filename))) reasons.push('No tests changed with the implementation.');
  return reasons.length ? reasons : ['Small, localized change with test coverage present.'];
}

function determineRisk(files: PullRequestFile[], reasons: string[]): RiskLevel {
  if (reasons.some((reason) => reason.includes('Security-sensitive')) || files.length > 12) return 'high';
  if (reasons.some((reason) => reason.includes('Core CLI') || reason.includes('No tests'))) return 'medium';
  return 'low';
}

function recommendTests(files: PullRequestFile[]): string[] {
  const recommendations = new Set<string>();
  if (files.some((file) => /github|client|auth|token/i.test(file.filename + ' ' + (file.patch ?? '')))) recommendations.add('Add authentication and error-path tests for GitHub API calls.');
  if (files.some((file) => /cli/i.test(file.filename))) recommendations.add('Run CLI smoke tests for changed commands and flags.');
  if (files.some((file) => /release|changelog/i.test(file.filename))) recommendations.add('Add release-note grouping tests for features, fixes, and breaking changes.');
  if (files.some((file) => /\.github\/workflows/.test(file.filename))) recommendations.add('Validate workflow permissions and secret usage with a dry run.');
  if (recommendations.size === 0) recommendations.add('Run the existing unit test suite and add regression coverage for changed behavior.');
  return [...recommendations];
}

function draftReviewComment(risk: RiskLevel, reasons: string[], tests: string[]): string {
  const heading = risk === 'high' ? 'Security-sensitive changes detected; please review carefully.' : `Risk level: ${risk}.`;
  return [heading, '', 'Why:', ...reasons.map((reason) => `- ${reason}`), '', 'Suggested verification:', ...tests.map((test) => `- ${test}`)].join('\n');
}
