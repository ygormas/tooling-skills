# Triage of a personal production system — 2026-12-19

First real use, on one of the author's personal applications (TypeScript and React
bundled into a single HTML file; private repository with a pipeline of gitleaks,
Semgrep, lint and tests).

## Findings

| Finding | Tool | Scanner severity | In context | Why |
|---|---|---|---|---|
| `cross-spawn` 7.0.6 · GHSA-w3gc-668g-rf8f, GHSA-ghv9-86vm-4v8m, GHSA-m6qr-m48x-3xhh (CWE-78, CWE-88) | npm audit | critical | **low** | Command injection only on Windows, with an attacker-controlled argument. It is a development dependency of ESLint: it never reaches the shipped bundle, CI runs on Linux, and the arguments are fixed. |
| `semver` 6.3.1 · GHSA-rfgr-cjwv-66j6 (CWE-400) | npm audit | medium | **low** | ReDoS when parsing version ranges, only inside Babel, at build time, with the project's own ranges. |

Semgrep and gitleaks, with the pipeline rules: no findings. gitleaks over the full
history of the author's three repositories: no secrets.

## Action

- **Fix PR opened the same day:** only `package-lock.json`, three entries,
  `cross-spawn` 7.1.2 and `semver` 6.3.2. `npm audit` went to zero and the pipeline
  passed.
- `npm audit fix` also stripped `libc` fields from the lockfile because of an npm
  version difference. The agent removed that noise so the diff shows only the fix.
- The merge belongs to the owner.

## Reading

A dashboard showing only scanner severity would put a red "critical" ahead of
everything else. In context the risk is low, and the fix still ships because it is
cheap. That is the trade-off a security lead wants surfaced: **prioritize by real
risk, fix by cost**.
