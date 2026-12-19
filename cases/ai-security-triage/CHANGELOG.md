# Changelog

Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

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
