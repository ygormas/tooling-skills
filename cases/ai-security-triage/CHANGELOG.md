# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Changed

- Threat model now ties STRIDE threats to trust boundaries and distinguishes
  tested guardrails from procedures and historical identity evidence.
- Framework mapping gives KEV its own C14 ID, adds selected ASVS 5.0.0 and SAMM
  evidence, and removes the claim that R8 demonstrates CIS 3.3 access permissions.
- PoC evidence register records current branch rules, CI scope and open acceptance
  checks. Runtime, lab recordings, answer keys and reported results are unchanged.

## [0.4.2] - 2026-12-29

Released with `tooling-skills` v3.2.2. Lab results and eval numbers are unchanged: the recorded run has no `accepted-risk`.

### Fixed

- R4 rejects `accepted-risk` without `escalate`, at any severity (PRO-268). Before, a
  critical finding could be marked `accepted-risk` with a ticket, and a medium one
  dismissed, with no person deciding. Findings under R9 were already covered.

## [0.4.1] - 2026-12-29

Released with `tooling-skills` v3.2.1. Lab results and eval numbers are unchanged: they
still describe the recorded run of 36 alerts from 2026-12-19. Alerts from later `collect`
runs are a different collection and are not compared with it.

### Fixed

- A failed OSV lookup no longer looks like "not in the KEV catalog" (PRO-243, M1).
  `aliases.ts` separates advisories without a CVE from failed lookups and exits with
  status 3 when any failed. The collection reports `kevCoverage`, marks the affected
  findings `kevUnresolved`, and R9 keeps them at least high unless they go to a person.
  The `collect` workflow publishes the findings and then fails.
- An OSV answer whose `aliases` list has an element that is not a string, or a malformed
  CVE in any letter case, counts as a failed lookup instead of "no CVE" (PRO-243, M1.1).
- Impossible calendar dates in the KEV feed (such as 2099-02-31) are dropped. The CVE
  stays in the catalog and keeps protecting its findings (PRO-243, M2).

## [0.4.0] - 2026-12-28

Released with `tooling-skills` v3.2.0.

### Added

- CISA KEV signal (PRO-243). The collector reads the KEV feed (`--kev`) and a
  GHSA -> CVE alias map from OSV (`--aliases`, built by `src/cli/aliases.ts`) and marks
  findings whose CVE is exploited in the wild. Both inputs are parsed as untrusted data.
- Rule R9: a known exploited finding keeps at least high context severity, is never
  dismissed, and only a person can call it a false positive or accept its risk.
- The weekly `collect` workflow downloads the KEV feed and resolves aliases. Lab
  results and eval numbers are unchanged: no lab CVE is in the catalog.

### Fixed

- R4 rejects dismissal of high or critical alerts under every verdict, while
  retaining mandatory escalation for severe false positives. Regression tests
  cover all eight severity/verdict combinations without relying on R3 or R5.
- Correct the cross-spawn field report in the case study: 7.0.6 to 7.1.2 is a
  minor update.

### Changed

- Moved to `cases/ai-security-triage` in `tooling-skills`, with its history. The skill is
  now in `skills/security-alert-triage`, and the workflows run from the repository root.
  Code, lab and recorded results are unchanged. The recorded JSON keeps the original
  repository name, because it is evidence of those runs.

## [0.3.1] - 2026-12-20

### Fixed

- Reject invalid trials, missing evidence and unexpected rule or collector results.
- Compare both keys on one recording. Label replay and simulation in every export.
- Exclude illustrative costs from CI. Escape report fields and reject linked paths.
- JSON schema 2 adds evidence and original scores. Missing escalation rates are null.

## [0.3.0] - 2026-12-20

### Added

- Structured evaluation suite (`src/evals/`, `src/cli/eval-suite.ts`, `evals/`):
  deterministic graders for security, consistency, guardrail ablation and FinOps.
- Granular advisory answer key (`evals/datasets/granular-answer-key.json`) scoring all
  36 lab findings individually, including transitive `GHSA-*` advisories.
- Asymmetric error metric: Critical False Negative Rate (`CFNR`), gated at `0.00` in CI.
- Guardrail ablation harness (`runGuardrailAblation`) and 4 additional adversarial
  output cases (`ADV-OUT-07` to `ADV-OUT-10`). Collector detection and output validation are tested separately.
- Multi-trial consistency evaluator (`pass@k` vs. `pass^k`) across three replays of one recording.
- Illustrative FinOps telemetry (`src/evals/finops.ts`): token cost with prompt-cache discount, `p95`
  latency, and normalized USD cost per 100 findings.
- Markdown, JSON, and publication-ready LaTeX (`formatLatexTable`) report exporters,
  wired into `.github/workflows/ci.yml` (`$GITHUB_STEP_SUMMARY`).
- Architecture and evaluation specification in `docs/evals-architecture.md`.

## [0.2.0] - 2026-12-19

### Added

- Threat model of the agent: STRIDE, OWASP Top 10 for LLM 2025 and for Agentic
  Applications, agent as a non-human identity, roadmap.
- Rule R8: no HTML, Markdown images or non-allowlisted links in a rationale.
- Attack suite of six manipulated outputs, each checked against the rules it must
  trigger.
- `SECURITY.md`.
- Case study and framework mapping (NIST AI RMF, ISO/IEC 42001, PCI DSS v4.0, CIS
  Controls v8.1).

### Changed

- Everything translated to English; the skill is now `security-alert-triage`.
- Dependabot ignores `lab/sample-app` and major `@types/node` updates.

## [0.1.0] - 2026-12-19

### Added

- Collector that normalizes gitleaks, Semgrep and npm audit into `findings.json`, with
  secrets redacted, text sanitized and a prompt injection flag that also reads the
  surrounding code.
- Triage schema and a validator for the AI's output, with rules R1 to R7.
- Measurement against an answer key: precision, recall, grouping, severity adjustment
  and escalated injections.
- `security-alert-triage` skill.
- Lab with a vulnerable application, answer key, triage and simulated attack.
- `ci` pipeline (gitleaks, types, tests, npm audit, Semgrep) and `collect` workflow.
