# MaintainerFlow smoke test

This document records a real GitHub API smoke test for MaintainerFlow beta behavior. The results below were produced against a public GitHub repository, not mock data or unit-test fixtures.

- Test repository: https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632
- Local log source: `/tmp/maintainerflow_beta_smoke_20260602_002247.log`
- Token values: redacted as `GITHUB_TOKEN=[REDACTED]`

## Summary

Verified real API behavior:

- Created and used a public GitHub repository.
- Ran MaintainerFlow against real GitHub Issues and PRs.
- Applied labels to three sample issues.
- Posted one signed Issue triage comment.
- Posted one signed PR review-assist comment.
- Confirmed docs-only PRs are classified as `low` risk.
- Confirmed documentation-only changes do not receive a noisy “No tests changed” risk reason.

## Issue label application

### Issue #1

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js triage-issue \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --issue 1 \
  --apply-labels \
  --json
```

MaintainerFlow output:

```json
{
  "analysis": {
    "number": 1,
    "summary": "CLI crashes when review-pr reads a renamed file: The maintainerflow review-pr command crashes with TypeError when a pull request contains a renamed file.",
    "labels": ["bug", "feature"],
    "needsReproduction": false,
    "questions": [],
    "confidence": 0.9
  },
  "mode": {
    "applyLabels": true,
    "comment": false
  },
  "appliedLabels": ["bug", "feature"]
}
```

GitHub read-back result:

```json
{
  "labels": ["bug", "feature"],
  "number": 1,
  "title": "CLI crashes when review-pr reads a renamed file",
  "url": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/issues/1"
}
```

### Issue #2

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js triage-issue \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --issue 2 \
  --apply-labels \
  --json
```

MaintainerFlow output:

```json
{
  "analysis": {
    "number": 2,
    "summary": "Add support for GitHub App authentication: ## Feature Description\\nPlease support GitHub App installation tokens in addition to GITHUB_TOKEN.\\n\\n## Motivation\\nLarge projects prefer GitHub Apps for scoped automation.\\n\\n## Proposed Solution",
    "labels": ["feature"],
    "needsReproduction": false,
    "questions": [],
    "confidence": 0.75
  },
  "mode": {
    "applyLabels": true,
    "comment": false
  },
  "appliedLabels": ["feature"]
}
```

GitHub read-back result:

```json
{
  "labels": ["feature"],
  "number": 2,
  "title": "Add support for GitHub App authentication",
  "url": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/issues/2"
}
```

### Issue #3

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js triage-issue \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --issue 3 \
  --apply-labels \
  --json
```

MaintainerFlow output:

```json
{
  "analysis": {
    "number": 3,
    "summary": "Document workflow permissions for issue triage: The README should explain the minimum GitHub Actions permissions needed for issue triage and PR review.",
    "labels": ["feature", "docs"],
    "needsReproduction": false,
    "questions": [],
    "confidence": 0.9
  },
  "mode": {
    "applyLabels": true,
    "comment": false
  },
  "appliedLabels": ["feature", "docs"]
}
```

GitHub read-back result:

```json
{
  "labels": ["feature", "docs"],
  "number": 3,
  "title": "Document workflow permissions for issue triage",
  "url": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/issues/3"
}
```

## Issue comment posting

### Issue #1 signed triage comment

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js triage-issue \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --issue 1 \
  --comment \
  --json
```

MaintainerFlow output:

```json
{
  "comment": {
    "created": true,
    "id": 4594007977,
    "body": "## MaintainerFlow issue triage\n\nSummary: CLI crashes when review-pr reads a renamed file: The maintainerflow review-pr command crashes with TypeError when a pull request contains a renamed file.\nRecommended labels: bug, feature\nNeeds reproduction: no\n\nFollow-up questions:\n- None.\n\nConfidence: 0.9\n\n<!-- maintainerflow:automation -->",
    "htmlUrl": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/issues/1#issuecomment-4594007977"
  }
}
```

GitHub read-back result:

```json
[
  {
    "id": 4594007977,
    "html_url": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/issues/1#issuecomment-4594007977",
    "body": "## MaintainerFlow issue triage\n\nSummary: CLI crashes when review-pr reads a renamed file: The maintainerflow review-pr command crashes with TypeError when a pull request contains a renamed file.\nRecommended labels: bug, feature\nNeeds reproduction: no\n\nFollow-up questions:\n- None.\n\nConfidence: 0.9\n\n<!-- maintainerflow:automation -->"
  }
]
```

## PR review-assist smoke test

### Docs-only PR risk

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js review-pr \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --pr 5 \
  --json
```

MaintainerFlow output:

```json
{
  "analysis": {
    "number": 5,
    "changedFilesSummary": "- README.md (modified, +5/-0)",
    "risk": "low",
    "riskReasons": ["Documentation-only change."],
    "testRecommendations": ["Proofread rendered Markdown and verify links/examples."],
    "reviewCommentDraft": "Risk level: low.\n\nWhy:\n- Documentation-only change.\n\nSuggested verification:\n- Proofread rendered Markdown and verify links/examples."
  },
  "mode": {
    "comment": false
  },
  "dryRunComment": "## MaintainerFlow PR review assist\n\nRisk level: low.\n\nWhy:\n- Documentation-only change.\n\nSuggested verification:\n- Proofread rendered Markdown and verify links/examples."
}
```

### PR #5 signed conversation comment

Command:

```bash
GITHUB_TOKEN=[REDACTED] node dist/cli.js review-pr \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --pr 5 \
  --comment \
  --json
```

MaintainerFlow output:

```json
{
  "comment": {
    "created": true,
    "id": 4594008559,
    "body": "## MaintainerFlow PR review assist\n\nRisk level: low.\n\nWhy:\n- Documentation-only change.\n\nSuggested verification:\n- Proofread rendered Markdown and verify links/examples.\n\n<!-- maintainerflow:automation -->",
    "htmlUrl": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/pull/5#issuecomment-4594008559"
  }
}
```

GitHub read-back result:

```json
[
  {
    "id": 4594008559,
    "html_url": "https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632/pull/5#issuecomment-4594008559",
    "body": "## MaintainerFlow PR review assist\n\nRisk level: low.\n\nWhy:\n- Documentation-only change.\n\nSuggested verification:\n- Proofread rendered Markdown and verify links/examples.\n\n<!-- maintainerflow:automation -->"
  }
]
```

## Validation commands

```bash
npm test
npm run build
npm audit --audit-level=moderate
```

Latest local validation result:

```text
Test Files  6 passed (6)
Tests       9 passed (9)
tsc -p tsconfig.json
found 0 vulnerabilities
```
