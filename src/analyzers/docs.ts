export function generateAgentsMd(options: { projectName: string; packageManager?: string }): string {
  const pm = options.packageManager ?? 'npm';
  return `# AGENTS.md

Guidance for AI coding agents and maintainers working on ${options.projectName}.

## Project commands

- Install dependencies: \`${pm} install\`
- Run tests: \`${pm} test\`
- Build TypeScript: \`${pm} run build\`
- Start CLI locally: \`${pm} start -- --help\`

## Safety rules

- Never commit API keys, GitHub tokens, OpenAI keys, or copied secrets.
- Read from environment variables such as \`GITHUB_TOKEN\` and \`OPENAI_API_KEY\`.
- Prefer small pull requests with tests and documentation updates.
- For GitHub Actions, request the minimum permissions required.

## Review checklist

- Issue triage labels are explainable.
- PR risk assessments mention changed files and required tests.
- Release notes separate breaking changes, features, fixes, and docs.
`;
}

export function improveContributingMd(existing = ''): string {
  const intro = existing.trim() || '# Contributing\n\nThank you for helping improve MaintainerFlow.';
  return `${intro}

## Issue reports

Please include a clear title, affected version, environment, reproduction steps, expected behavior, and actual behavior. Security reports should avoid public exploit details and should be marked clearly.

## Pull requests

Before opening a PR:

1. Keep the change focused and explain why it helps maintainers.
2. Add or update tests for changed behavior.
3. Run \`npm test\` and \`npm run build\`.
4. Update README or examples when CLI behavior changes.

## Release notes

Use merged PR titles and labels to classify changes as breaking changes, features, bug fixes, documentation, or other changes.
`;
}
