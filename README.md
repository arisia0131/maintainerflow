# MaintainerFlow

MaintainerFlow is a Node.js + TypeScript CLI and GitHub Actions toolkit for open-source maintainers. It reduces repetitive repository maintenance by analyzing GitHub Issues, Pull Requests, Releases, and repository guidance documents.

The project is designed for the OpenAI Codex OSS support program: it gives maintainers practical automation while keeping sensitive credentials in environment variables and leaving final decisions to humans.

## What it helps maintainers do

- **Issue triage:** recommend `bug`, `feature`, `docs`, `question`, `duplicate`, and `security` labels; summarize the report; detect missing reproduction information.
- **Pull request review assistance:** summarize changed files; estimate risk as `low`, `medium`, or `high`; recommend test areas; draft a review comment.
- **Release notes:** generate changelog sections from merged PRs: breaking changes, features, bug fixes, documentation, and other changes.
- **Repository rules:** draft `AGENTS.md` and improve `CONTRIBUTING.md` so humans and AI coding agents follow the same rules.

## Project structure

```text
MaintainerFlow/
├── .github/workflows/maintainerflow.yml
├── src/
│   ├── analyzers/
│   │   ├── docs.ts
│   │   ├── issue.ts
│   │   ├── pr.ts
│   │   └── release.ts
│   ├── github/client.ts
│   ├── openai/client.ts
│   ├── cli.ts
│   ├── config.ts
│   └── types.ts
├── tests/
│   ├── docs.test.ts
│   ├── issue.test.ts
│   ├── pr.test.ts
│   └── release.test.ts
├── .env.example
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

The current MVP uses deterministic rules for tests and reliable offline behavior. The `OpenAiClient` integration is included so maintainers can add AI enrichment behind the same CLI surface.

## CLI usage

```bash
maintainerflow --help
```

### Issue triage

```bash
maintainerflow triage-issue --owner octo-org --repo octo-repo --issue 123 --json
```

Output includes recommended labels, a short summary, whether reproduction details are missing, and follow-up questions.

### PR review helper

```bash
maintainerflow review-pr --owner octo-org --repo octo-repo --pr 456 --json
```

Output includes changed file summaries, risk level, risk reasons, test recommendations, and a review comment draft.

### Release notes

```bash
maintainerflow release-notes --owner octo-org --repo octo-repo --since 2026-01-01T00:00:00Z --version v1.0.0
```

### Repository docs

```bash
maintainerflow docs --agents
maintainerflow docs --contributing
```

## GitHub Actions

See `.github/workflows/maintainerflow.yml`. The workflow runs on new or updated issues and pull requests with read-only permissions by default. You can later extend it to post comments or apply labels after adding explicit write permissions.

## Design principles

- Human-in-the-loop: recommend actions; do not surprise maintainers.
- Secure by default: secrets only through environment variables.
- Explainable automation: every label and risk score should have visible reasons.
- Small surface area: CLI first, GitHub Actions second.
- Testable core: analyzers are pure TypeScript functions covered by Vitest.

## Development

```bash
npm test
npm run build
node dist/cli.js docs --agents
```

## Roadmap

- Add comment/apply-label commands with explicit opt-in permissions.
- Add structured OpenAI prompts for richer summaries.
- Support GitHub App authentication.
- Add SARIF or JSON report output for CI dashboards.

## License

MIT
