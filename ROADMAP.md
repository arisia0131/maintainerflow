# MaintainerFlow roadmap

MaintainerFlow is currently pilot-ready: dry-run analysis, optional write-mode label application, and signed Issue/PR comments have been implemented and verified against a real public GitHub repository. The next milestones focus on production hardening rather than proving the core workflow.

## Near-term roadmap

### 1. Repository-specific custom label mapping

Support a config file that maps MaintainerFlow's internal categories (`bug`, `feature`, `docs`, `question`, `duplicate`, `security`) to each repository's actual label taxonomy.

Example goals:

- `feature` -> `type: enhancement`
- `bug` -> `type: bug`
- `security` -> `security`
- Optional label color and description management
- Dry-run preview before creating any missing labels

### 2. GitHub App authentication

Add GitHub App installation token support in addition to `GITHUB_TOKEN` and Personal Access Tokens.

Why it matters:

- Better permission scoping for organizations
- Easier installation across multiple repositories
- Safer long-running automation than broad user tokens

### 3. OpenAI-powered semantic duplicate detection

Use OpenAI APIs to compare new issues against existing open and recently closed issues.

Planned behavior:

- Return likely duplicate candidates with similarity reasons
- Keep the final action in dry-run unless write mode is explicit
- Optionally post a maintainer-friendly comment asking the reporter to confirm whether an existing issue matches

### 4. Line-level PR review comments

Move beyond conversation-level PR comments and support inline comments on specific diff hunks.

Planned behavior:

- Identify risky changed lines
- Suggest missing tests or edge cases
- Respect repository review policy and maintainer tone preferences
- Avoid duplicate inline comments across repeated runs

### 5. Merged PR-based release-note automation

Generate release-note drafts from merged PRs, labels, titles, bodies, and commit metadata.

Planned sections:

- Breaking changes
- Features
- Bug fixes
- Documentation
- Internal maintenance
- Upgrade notes

### 6. Maintainer preference config

Add a repository-local config file for automation preferences.

Possible settings:

- Preferred labels and label aliases
- Comment tone and verbosity
- Risk thresholds
- Whether write mode is allowed in CI
- Which branches or PR authors are eligible for automation
- Required signature and duplicate-guard behavior

### 7. `AGENTS.md`-based repo-specific review policy

Use `AGENTS.md` as a source of repository-specific rules for AI coding agents and PR review assistance.

Planned behavior:

- Read `AGENTS.md` when present
- Extract test commands, style rules, risk areas, and review constraints
- Include relevant policy references in dry-run review output
- Apply the policy to PR risk scoring and review comments

## Longer-term goals

- SARIF or structured report output for CI dashboards
- Multi-repository maintainer dashboard
- Safer approval gates for write-mode GitHub Actions
- More robust release workflows, including draft release creation after maintainer approval
- Cost controls and caching for OpenAI-powered analysis

## Current limitations

- GitHub App authentication is not implemented yet.
- Label mapping is still fixed to the built-in categories.
- PR comments are conversation-level, not line-level.
- Release-note generation exists as a CLI surface, but merged-PR production workflows need more validation.
- OpenAI integration exists as a client surface, but production semantic workflows still need prompt design, tests, and cost controls.
