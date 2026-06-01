import type { PullRequestAnalysis, PullRequestFile, PullRequestInput, RiskLevel } from '../types.js';

const CRITICAL_PATHS = [/src\/cli/i, /src\/github/i, /src\/openai/i, /package-lock\.json/i, /package\.json/i, /\.github\/workflows/i];
const CODE_SECURITY_PATHS = [/src\/github/i, /src\/openai/i, /config/i, /auth/i, /token/i, /secret/i, /credential/i];
const DOC_PATHS = [/^README\.md$/i, /^CONTRIBUTING\.md$/i, /^AGENTS\.md$/i, /^docs\//i, /\.md$/i];

export async function analyzePullRequest(pr: PullRequestInput): Promise<PullRequestAnalysis> {
  const changedFilesSummary = pr.files.map(formatFileChange).join('\n');
  const docsOnly = isDocsOnly(pr.files);
  const riskReasons = determineRiskReasons(pr.files, docsOnly);
  const risk = determineRisk(pr.files, riskReasons, docsOnly);
  const testRecommendations = recommendTests(pr.files, docsOnly);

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

function isDocsOnly(files: PullRequestFile[]): boolean {
  return files.length > 0 && files.every((file) => DOC_PATHS.some((pattern) => pattern.test(file.filename)));
}

function determineRiskReasons(files: PullRequestFile[], docsOnly: boolean): string[] {
  if (docsOnly) return ['Documentation-only change.'];

  const reasons: string[] = [];
  const totalChanges = files.reduce((sum, file) => sum + file.additions + file.deletions, 0);
  if (totalChanges > 300) reasons.push('Large change set may hide regressions.');
  if (files.some((file) => CRITICAL_PATHS.some((pattern) => pattern.test(file.filename)))) reasons.push('Core CLI, GitHub integration, dependency, or workflow files changed.');
  if (files.some(isSecuritySensitiveCodeChange)) reasons.push('Security-sensitive code changed around authentication, tokens, OpenAI, configuration, or GitHub API clients.');
  if (!files.some((file) => /(^tests\/|\.test\.|\.spec\.)/.test(file.filename))) reasons.push('No tests changed with the implementation.');
  return reasons.length ? reasons : ['Small, localized change with test coverage present.'];
}

function isSecuritySensitiveCodeChange(file: PullRequestFile): boolean {
  if (DOC_PATHS.some((pattern) => pattern.test(file.filename))) return false;
  const pathIsSensitive = CODE_SECURITY_PATHS.some((pattern) => pattern.test(file.filename));
  const codeMentionsSensitiveTerm = /\b(auth|token|secret|credential|openai|github api)\b/i.test(file.patch ?? '');
  return pathIsSensitive || (/\.(ts|tsx|js|jsx|mjs|cjs)$/i.test(file.filename) && codeMentionsSensitiveTerm);
}

function determineRisk(files: PullRequestFile[], reasons: string[], docsOnly: boolean): RiskLevel {
  if (docsOnly) return 'low';
  if (reasons.some((reason) => reason.includes('Security-sensitive')) || files.length > 12) return 'high';
  if (reasons.some((reason) => reason.includes('Core CLI') || reason.includes('No tests'))) return 'medium';
  return 'low';
}

function recommendTests(files: PullRequestFile[], docsOnly: boolean): string[] {
  if (docsOnly) return ['Proofread rendered Markdown and verify links/examples.'];

  const recommendations = new Set<string>();
  if (files.some(isSecuritySensitiveCodeChange)) recommendations.add('Add authentication and error-path tests for GitHub API calls.');
  if (files.some((file) => /cli/i.test(file.filename))) recommendations.add('Run CLI smoke tests for changed commands and flags.');
  if (files.some((file) => /release|changelog/i.test(file.filename))) recommendations.add('Add release-note grouping tests for features, fixes, and breaking changes.');
  if (files.some((file) => /\.github\/workflows/.test(file.filename))) recommendations.add('Validate workflow permissions and secret usage with a dry run.');
  if (recommendations.size === 0) recommendations.add('Run the existing unit test suite and add regression coverage for changed behavior.');
  return Array.from(recommendations);
}

function draftReviewComment(risk: RiskLevel, reasons: string[], tests: string[]): string {
  const heading = risk === 'high' ? 'Security-sensitive changes detected; please review carefully.' : `Risk level: ${risk}.`;
  return [heading, '', 'Why:', ...reasons.map((reason) => `- ${reason}`), '', 'Suggested verification:', ...tests.map((test) => `- ${test}`)].join('\n');
}
