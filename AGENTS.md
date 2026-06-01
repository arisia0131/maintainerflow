# AGENTS.md

Guidance for AI coding agents and maintainers working on MaintainerFlow.

## Mission

MaintainerFlow helps GitHub open-source maintainers reduce repetitive issue triage, PR review, release-note, and repository-policy work. Preserve the human-in-the-loop design: recommend, explain, and make it easy for maintainers to decide.

## Project commands

- Install dependencies: `npm install`
- Run tests: `npm test`
- Build TypeScript: `npm run build`
- Start CLI locally: `npm start -- --help`

## Architecture

- `src/analyzers/*`: pure analysis functions. Keep these deterministic and easy to test.
- `src/github/client.ts`: GitHub REST API and Octokit access.
- `src/openai/client.ts`: OpenAI API adapter. API keys must come from environment variables.
- `src/cli.ts`: Commander-based CLI surface.
- `tests/*`: Vitest unit tests.

## Safety rules

- Never commit API keys, GitHub tokens, OpenAI keys, or copied secrets.
- Read credentials from `GITHUB_TOKEN`, `OPENAI_API_KEY`, and `OPENAI_MODEL`.
- GitHub Actions should use minimum permissions. Do not add write permissions unless the feature truly applies labels or posts comments.
- Prefer JSON output for automation and markdown output for humans.

## Quality bar

- Add tests before or with behavior changes.
- Run `npm test` and `npm run build` before finishing.
- Keep outputs explainable: labels, risk scores, and test recommendations need reasons.
- Avoid hidden side effects in analyzer functions.
