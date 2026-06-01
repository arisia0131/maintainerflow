import type { IssueAnalysis, IssueInput } from '../types.js';

const LABEL_RULES: Array<{ label: string; terms: RegExp[] }> = [
  { label: 'security', terms: [/\b(cve|vulnerability|xss|csrf|injection|secret|token leak|auth bypass)\b/i] },
  { label: 'duplicate', terms: [/\bduplicate|same as|already reported|dupe\b/i] },
  { label: 'bug', terms: [/\bbug|crash|error|exception|fails?|broken|regression|typeerror|traceback\b/i] },
  { label: 'feature', terms: [/\bfeature|enhancement|request|support|add|new option|would like\b/i] },
  { label: 'docs', terms: [/\bdocs?|documentation|readme|guide|example|tutorial\b/i] },
  { label: 'question', terms: [/\bquestion|how do i|how to|can i|is it possible|help\b/i] }
];

const REPRODUCTION_TERMS = [/steps? to reproduce/i, /reproduction/i, /expected/i, /actual/i, /version/i, /environment/i, /minimal repro/i, /stack trace/i];

export async function analyzeIssue(issue: IssueInput): Promise<IssueAnalysis> {
  const text = `${issue.title}\n${issue.body ?? ''}`.trim();
  const labels = new Set<string>(issue.labels ?? []);

  for (const rule of LABEL_RULES) {
    if (rule.terms.some((term) => term.test(text))) labels.add(rule.label);
  }

  if (labels.size === 0) labels.add('question');

  const isBugLike = labels.has('bug') || labels.has('security');
  const hasReproduction = REPRODUCTION_TERMS.filter((term) => term.test(text)).length >= 2;
  const needsReproduction = isBugLike && !hasReproduction;
  const questions = needsReproduction ? ['Please add exact steps to reproduce the issue.', 'Please include version, environment, expected behavior, and actual behavior.'] : [];

  return {
    number: issue.number,
    summary: summarizeIssue(issue.title, issue.body ?? ''),
    labels: prioritizeLabels(Array.from(labels)),
    needsReproduction,
    questions,
    confidence: Math.min(0.95, 0.45 + labels.size * 0.15 + (needsReproduction ? 0.05 : 0.15))
  };
}

function summarizeIssue(title: string, body: string): string {
  const cleanBody = body.replace(/\s+/g, ' ').trim();
  if (!cleanBody) return title;
  const firstSentence = cleanBody.split(/(?<=[.!?])\s+/)[0];
  return `${title}: ${firstSentence}`.slice(0, 240);
}

function prioritizeLabels(labels: string[]): string[] {
  const order = ['security', 'bug', 'feature', 'docs', 'question', 'duplicate'];
  return labels.sort((a, b) => order.indexOf(a) - order.indexOf(b));
}
