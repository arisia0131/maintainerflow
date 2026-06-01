# MaintainerFlow

MaintainerFlow is a pilot-ready Node.js + TypeScript CLI and GitHub Actions toolkit for open-source maintainers. It automates repetitive issue triage, PR risk review, maintainer comments, and release-prep workflows while staying safe-by-default.

> **Safe by default:** MaintainerFlow runs in **dry-run mode by default**. It reads GitHub data and prints recommended actions. It only applies labels or posts comments when maintainers explicitly opt into **write mode** with `--apply-labels` or `--comment`.

## Status

MaintainerFlow is **pilot-ready**: the CLI, tests, GitHub Actions examples, dry-run safety model, and explicit write-mode label/comment automation are implemented and verified against a real public GitHub repository. It is not positioned as fully production-hardened yet; the remaining roadmap is focused on GitHub App authentication, semantic duplicate detection, and line-level review comments.

## Demo: real GitHub automation

A public smoke test repository was used to verify real GitHub API behavior, not mocks:

- Smoke test repo: https://github.com/arisia0131/maintainerflow-api-smoke-20260601-194632
- Full smoke test log: [`docs/smoke-test.md`](docs/smoke-test.md)

### Dry-run issue triage

```bash
maintainerflow triage-issue --owner arisia0131 --repo maintainerflow-api-smoke-20260601-194632 --issue 1 --json
```

Dry-run prints recommended labels and a comment preview, but does not change GitHub.

### Write-mode issue automation

```bash
maintainerflow triage-issue \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --issue 1 \
  --apply-labels \
  --comment \
  --json
```

Verified result:

- Missing labels were created when needed.
- Issue #1 received `bug` and `feature` labels.
- MaintainerFlow posted a signed triage comment.
- The final labels were read back from GitHub and printed.

### Write-mode PR review comment

```bash
maintainerflow review-pr \
  --owner arisia0131 \
  --repo maintainerflow-api-smoke-20260601-194632 \
  --pr 5 \
  --comment \
  --json
```

Verified result:

- Docs-only PR risk was corrected to `low`.
- No noisy “No tests changed” risk reason was added for docs-only changes.
- MaintainerFlow posted a signed PR conversation comment.

## What it helps maintainers do

- **Issue triage:** recommend `bug`, `feature`, `docs`, `question`, `duplicate`, and `security` labels; summarize the report; detect missing reproduction information.
- **Issue automation:** with explicit opt-in, create missing labels, apply recommended labels, and post a signed triage comment.
- **Pull request review assistance:** summarize changed files; estimate risk as `low`, `medium`, or `high`; recommend test areas; draft or post a signed PR conversation comment.
- **Release notes:** generate changelog sections from merged PRs: breaking changes, features, bug fixes, documentation, and other changes.
- **Repository rules:** draft `AGENTS.md` and improve `CONTRIBUTING.md` so humans and AI coding agents follow the same rules.

## Project structure

```text
MaintainerFlow/
├── .github/workflows/
│   ├── maintainerflow-dry-run.yml
│   ├── maintainerflow-write.yml
│   └── maintainerflow.yml
├── docs/
│   ├── smoke-test.md
│   └── submission.md
├── src/
│   ├── analyzers/
│   ├── github/client.ts
│   ├── openai/client.ts
│   ├── cli.ts
│   ├── config.ts
│   └── types.ts
├── tests/
├── ROADMAP.md
├── AGENTS.md
├── CONTRIBUTING.md
├── LICENSE
├── package.json
└── tsconfig.json
```

## Installation

```bash
npm install
npm run build
```

For local development:

```bash
cp .env.example .env
# edit .env with your own credentials
npm test
npm start -- --help
```

## Environment variables

MaintainerFlow never hardcodes API keys.

- `GITHUB_TOKEN`: token for GitHub REST API calls. In GitHub Actions, use `${{ secrets.GITHUB_TOKEN }}`.
- `OPENAI_API_KEY`: optional key for AI-backed extensions.
- `OPENAI_MODEL`: optional model name, default `gpt-4o-mini`.

The current pilot-ready release uses deterministic rules for reliable offline behavior. The `OpenAiClient` integration is included so maintainers can add AI enrichment behind the same CLI surface.

## Dry-run versus write mode

MaintainerFlow is dry-run by default. It reads GitHub data and prints recommended actions, but it does **not** mutate issues or PRs unless you pass an explicit write flag.

### Dry-run issue triage

```bash
maintainerflow triage-issue --owner octo-org --repo octo-repo --issue 123 --json
```

Output includes recommended labels, a short summary, whether reproduction details are missing, follow-up questions, and a `dryRunComment` preview.

### Write-mode issue triage

```bash
maintainerflow triage-issue \
  --owner octo-org \
  --repo octo-repo \
  --issue 123 \
  --apply-labels \
  --comment \
  --json
```

Write behavior:

- `--apply-labels`: creates missing recommended labels, applies them to the issue, then reads the issue back and prints the actual final labels.
- `--comment`: posts a signed MaintainerFlow triage comment containing the summary, recommended labels, and follow-up questions.
- Duplicate comments are avoided with this signature: `<!-- maintainerflow:automation -->`.

### Dry-run PR review helper

```bash
maintainerflow review-pr --owner octo-org --repo octo-repo --pr 456 --json
```

Output includes changed file summaries, risk level, risk reasons, test recommendations, and a `dryRunComment` preview.

### Write-mode PR review helper

```bash
maintainerflow review-pr \
  --owner octo-org \
  --repo octo-repo \
  --pr 456 \
  --comment \
  --json
```

`--comment` posts the review draft as a PR conversation comment. Duplicate comments are avoided with the MaintainerFlow signature.

## Risk model notes

- Documentation-only PRs are low risk when all changed files are `README.md`, `CONTRIBUTING.md`, `AGENTS.md`, `docs/**`, or `*.md`.
- Documentation-only PRs do not get a “No tests changed” risk reason.
- Words like `authentication` or `token` inside documentation do not trigger high risk by themselves.
- Security-sensitive risk is reserved for code/config paths such as `src/github`, `src/openai`, `config`, `auth`, `token`, `secret`, or credential-related files.

## GitHub Actions

Two examples are provided:

- `.github/workflows/maintainerflow-dry-run.yml`: safe read-only workflow for issues and PRs.
- `.github/workflows/maintainerflow-write.yml`: manual write-enabled workflow with `issues: write`, `pull-requests: write`, and `contents: read`.

The older `.github/workflows/maintainerflow.yml` is kept as a compatibility example; prefer the separated dry-run/write workflows for new repositories.

## Security notes

- Never commit `GITHUB_TOKEN`, `OPENAI_API_KEY`, private keys, or copied secrets.
- Keep write mode opt-in and review workflow permissions before enabling it.
- Prefer dry-run on untrusted repositories and forks.
- The default `GITHUB_TOKEN` permissions should be the minimum required by the selected workflow.
- Comments include a MaintainerFlow signature so automation can avoid duplicate posts.

## Release notes

```bash
maintainerflow release-notes --owner octo-org --repo octo-repo --since 2026-01-01T00:00:00Z --version v1.0.0
```

## Repository docs

```bash
maintainerflow docs --agents
maintainerflow docs --contributing
```

## Development

```bash
npm test
npm run build
node dist/cli.js docs --agents
```

## Submission materials and roadmap

- Codex OSS support program draft materials: [`docs/submission.md`](docs/submission.md)
- Roadmap: [`ROADMAP.md`](ROADMAP.md)

## License

MIT
