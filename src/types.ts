export type RiskLevel = 'low' | 'medium' | 'high';

export interface IssueInput {
  number: number;
  title: string;
  body?: string | null;
  author?: string;
  labels?: string[];
}

export interface IssueAnalysis {
  number: number;
  summary: string;
  labels: string[];
  needsReproduction: boolean;
  questions: string[];
  confidence: number;
}

export interface PullRequestFile {
  filename: string;
  status: string;
  additions: number;
  deletions: number;
  patch?: string;
}

export interface PullRequestInput {
  number: number;
  title: string;
  body?: string | null;
  files: PullRequestFile[];
}

export interface PullRequestAnalysis {
  number: number;
  changedFilesSummary: string;
  risk: RiskLevel;
  riskReasons: string[];
  testRecommendations: string[];
  reviewCommentDraft: string;
}

export interface MergedPullRequest {
  number: number;
  title: string;
  labels: string[];
  author: string;
  mergedAt: string;
}

export interface RepoRef {
  owner: string;
  repo: string;
}
