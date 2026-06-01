# Contributing to MaintainerFlow

Thank you for helping make open-source maintenance less repetitive.

## Development setup

```bash
npm install
cp .env.example .env
npm test
npm run build
```

## Issue reports

Please include:

- A clear title.
- MaintainerFlow version or commit.
- Operating system and Node.js version.
- Reproduction steps.
- Expected behavior.
- Actual behavior.
- Logs or screenshots when useful.

Security-sensitive reports should avoid public exploit details. Mark them as security-related and contact the maintainers privately when possible.

## Pull requests

Before opening a PR:

1. Keep the change focused.
2. Add or update tests for changed behavior.
3. Run `npm test`.
4. Run `npm run build`.
5. Update README, CLI help, or workflow examples when user-facing behavior changes.

## Coding guidelines

- Use TypeScript strict mode.
- Prefer pure functions for analyzers.
- Keep GitHub API access isolated in `src/github`.
- Keep OpenAI access isolated in `src/openai`.
- Never commit API keys, tokens, or generated `.env` files.

## Review expectations

MaintainerFlow is a maintainer-assistance tool, so PRs should make outputs explainable. If a command recommends a label, risk level, or release category, the user should be able to understand why.
