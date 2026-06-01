# Codex OSS support program submission draft

## Applicant details

- Name: CHOI JINYOUNG
- Email: novelgold@gmail.com
- GitHub: arisia0131
- Project ownership: Individual open-source maintainer project
- Submission repository: https://github.com/arisia0131/maintainerflow
- License: MIT
- Stage: Pilot-ready / public beta


## 300자 이내 한글 소개문

MaintainerFlow는 오픈소스 메인테이너가 반복 수행하는 이슈 분류, PR 위험도 점검, 라벨 적용, 코멘트 작성, 릴리스 준비를 자동화하는 CLI·GitHub Actions 도구입니다. 기본은 안전한 dry-run이며, 선택적으로 write mode를 켜 실제 GitHub 라벨과 코멘트를 적용합니다.

## 1,000자 내외 한글 신청서 답변

MaintainerFlow는 오픈소스 메인테이너의 반복적인 유지관리 업무를 줄이기 위한 Node.js·TypeScript 기반 CLI 및 GitHub Actions 도구입니다. 많은 오픈소스 프로젝트에서 메인테이너는 매일 비슷한 이슈를 분류하고, PR의 위험도를 훑고, 필요한 테스트를 안내하고, 릴리스 노트를 준비하는 데 상당한 시간을 씁니다. 이 작업은 중요하지만 반복적이며, 정작 메인테이너가 집중해야 할 설계 판단, 품질 검토, 커뮤니티 대응 시간을 갉아먹습니다.

MaintainerFlow는 이 흐름을 안전하게 자동화합니다. 기본 동작은 dry-run입니다. GitHub Issue와 PR을 읽어 추천 라벨, 요약, 추가 질문, PR 위험도, 테스트 권장사항, 코멘트 초안을 출력하지만 저장소에는 아무 변경도 하지 않습니다. 메인테이너가 명시적으로 `--apply-labels` 또는 `--comment`를 켰을 때만 write mode로 전환되어 실제 GitHub 라벨 생성·적용과 Issue/PR 코멘트 게시를 수행합니다. 중복 코멘트를 막기 위해 MaintainerFlow signature도 포함했습니다.

현재 단계는 pilot-ready public beta입니다. 실제 공개 GitHub 저장소에서 smoke test를 완료했고, 샘플 Issue 3개에 라벨을 적용했으며, Issue 1개와 PR 1개에 실제 코멘트를 게시했습니다. docs-only PR은 low risk로 처리되도록 보정했고, 테스트·빌드·audit도 통과했습니다. 향후 Codex와 OpenAI API 크레딧을 활용해 repo별 정책 이해, semantic duplicate detection, AGENTS.md 기반 리뷰 정책, line-level PR review comment, merged PR 기반 release-note 자동화를 고도화하고 싶습니다. 목표는 메인테이너가 반복 업무에서 벗어나 더 중요한 설계·검토·커뮤니티 의사결정에 집중하도록 돕는 실용적인 오픈소스 자동화 도구를 만드는 것입니다.

## English project description, around 1,500 characters

MaintainerFlow is a Node.js and TypeScript CLI plus GitHub Actions toolkit for open-source maintainers. It automates repetitive maintenance work: issue triage, label recommendations, report summaries, missing reproduction checks, PR risk review, maintainer comments, and release-prep inputs.

Its core design principle is safety. MaintainerFlow is dry-run by default. It reads GitHub Issues and Pull Requests, then prints recommended labels, summaries, follow-up questions, risk reasons, test recommendations, and comment previews without mutating the repository. Only when a maintainer explicitly enables write mode can it create missing labels, apply labels to issues, or post signed Issue/PR conversation comments. The signature also prevents duplicate automation noise across repeated runs.

The pilot-ready public beta has been verified against a real public GitHub repository, not just mocks. The smoke test applied labels to three sample issues, posted one issue triage comment, posted one PR review-assist comment, and confirmed that documentation-only PRs are classified as low risk without noisy “no tests changed” warnings. The repo includes separate GitHub Actions examples for read-only dry-run and explicit write-enabled workflows.

With Codex and OpenAI API support, MaintainerFlow can become a more semantic maintainer assistant: repository-specific label mapping, semantic duplicate detection, maintainer preference config, AGENTS.md-based review policy, line-level PR comments, and merged-PR release note automation. The goal is not to replace maintainers, but to remove repetitive coordination work so they can focus on design judgment, review quality, and community stewardship.

## 제출 전 체크리스트

- [x] 저장소 공개 여부: public smoke-test repository created and used.
- [x] README 완성도: Demo, dry-run/write mode, GitHub Actions, security notes, roadmap links included.
- [x] 실제 GitHub API smoke test 여부: completed against `arisia0131/maintainerflow-api-smoke-20260601-194632`; submission repository prepared as `arisia0131/maintainerflow`.
- [x] 테스트 통과 여부: `npm test` passed, 6 files / 9 tests.
- [x] build 통과 여부: `npm run build` passed.
- [x] audit 결과: `npm audit --audit-level=moderate` returned `found 0 vulnerabilities`.
- [x] 남은 한계와 로드맵: documented in `ROADMAP.md`.
- [x] Codex/API 크레딧 사용 계획: semantic duplicate detection, AGENTS.md policy reasoning, maintainer preference config, line-level PR review comments, and release-note automation.

## Codex/API 크레딧 사용 계획

1. **Semantic duplicate detection:** issue body, title, and existing issues를 embedding/LLM 기반으로 비교해 중복 후보와 근거를 제시합니다.
2. **Repo-specific policy reasoning:** `AGENTS.md`, `CONTRIBUTING.md`, README를 읽고 저장소별 리뷰 기준과 라벨 정책을 추출합니다.
3. **Maintainer preference config:** 메인테이너가 선호하는 라벨명, 코멘트 톤, 위험도 기준, 자동화 허용 범위를 설정 파일로 관리합니다.
4. **Line-level PR review comments:** diff hunk별 위험 지점과 테스트 누락을 찾아 inline review suggestion으로 연결합니다.
5. **Merged PR release-note automation:** merged PR, labels, commit metadata를 바탕으로 릴리스 노트 초안을 생성하고 maintainer 편집 흐름을 지원합니다.

## 현재 단계

**Pilot-ready public beta.** 실제 GitHub 읽기/쓰기 동작, dry-run 안전 모델, 명시적 write-mode 라벨/코멘트 자동화, GitHub Actions 예시, 테스트/빌드/audit는 검증됐습니다. Production-hardened 단계로 가려면 GitHub App authentication, repo별 설정, semantic duplicate detection, line-level comments, 릴리스 자동화의 정확도 검증이 더 필요합니다.
