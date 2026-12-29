# Framework mapping

How each control in this case supports a recognized framework. This is an
**indicative mapping** written by the author to show coverage and gaps. It is not an
audit, a certification or a statement of compliance.

Frameworks: NIST AI RMF 1.0 (with the Generative AI Profile, NIST AI 600-1),
ISO/IEC 42001:2023 Annex A, PCI DSS v4.0, CIS Controls v8.1, OWASP (LLM Top 10 2025,
Top 10 for Agentic Applications, ASVS 5.0) and the Brazilian LGPD.

## Controls

| # | Control | Evidence in this repository | NIST AI RMF | ISO/IEC 42001 | PCI DSS v4.0 | CIS v8.1 |
|---|---|---|---|---|---|---|
| C1 | Deterministic collection of scanner findings into one schema | `src/collect/`, `collect` workflow | MEASURE 1.1 | A.6.2.6 | 6.3.1, 11.3.1 | 7.1, 16.12 |
| C2 | AI triage with context: verdict, context severity, rationale, grouping | `skills/security-alert-triage/`, `lab/results/triage.json` | MAP 1.1, MEASURE 2.3 | A.6.2.4, A.9.4 | 6.3.1 (risk ranking), 12.3.1 | 7.2 |
| C3 | Human oversight: merging and risk acceptance are reserved for people by policy | R4–R6 constrain triage decisions, and R4 rejects `accepted-risk` without escalation. The PR rule on `main` does not enforce human identity at merge | MAP 3.5, MANAGE 2.4 | A.9.2, A.3.2 | 6.5.1 | 16.1 |
| C4 | AI output validated before any action | Validator R1 to R9, with tests | MEASURE 2.7, MANAGE 1.3 | A.6.2.4 | 6.2.4 | 16.12 |
| C5 | Prompt injection defense in depth: untrusted text flagged, forced escalation | R3 requires escalation when the collector flags a finding or the model reports suspicion. Source context requires a readable root | MEASURE 2.7; AI 600-1 Information Security | A.6.2.4, A.7 | 6.2.4 | 16.12 |
| C6 | Exfiltration channels blocked in rendered output | R8 | MEASURE 2.7; AI 600-1 Information Security, Data Privacy | A.6.2.4 | 6.2.4 | 3.3 |
| C7 | Secrets never copied; hard-coded credentials detected | Redaction in `fromGitleaks`, gitleaks in CI over full history | MANAGE 1.3 | A.7 | 8.6.2 | 16.12 |
| C8 | Agent as a non-human identity with least privilege | `docs/threat-model.md`, observed refusals | GOVERN 2.1, MANAGE 2.4 | A.3.2, A.4 | 7.2.5, 8.6.1 | 6.8 |
| C9 | Supply chain hardening | Actions pinned by SHA, binary SHA-256 check, Dependabot cooldown | GOVERN 6.1 | A.10 | 6.3.2, 6.3.3 | 16.4, 16.5 |
| C10 | Measured performance against an answer key, with limits stated | `lab/answer-key.json`, `lab/results/measurement.json`, `docs/triage-runs/` | MEASURE 1.1, MEASURE 2.3, MEASURE 4.1 | A.6.2.4 | 12.3.1 | 7.1 |
| C12 | Threat intelligence sets a floor on AI judgment: CVEs exploited in the wild (CISA KEV) stay at least high and only a person can dismiss them | `src/collect/kev.ts`, R9, `src/collect/kev.test.ts`; a failed CVE lookup counts as unknown, not as absence (`src/collect/osv.test.ts`); weekly `collect` workflow pulls the KEV feed | MAP 5.1, MEASURE 2.7 | A.6.2.4 | 6.3.1, 6.3.3 | 7.2, 7.7 |
| C11 | Traceability of each AI decision | `triage.json` (agent, skill version, timestamps); commit trailers | GOVERN 4.2, MANAGE 4.1 | A.6.2.8 | 10.2.1 | 8.2 |
| C12 | Threat model of the AI system, reviewed with it | `docs/threat-model.md` | MAP 5.1 | A.5 | 12.3.1 | 16.14 |
| C13 | Coordinated vulnerability disclosure | `SECURITY.md`, private reporting | MANAGE 4.3 | A.8 | 6.3.1 | 16.2 |

## Coverage by framework

**NIST AI RMF.** Strongest on MEASURE (validator, lab, metrics) and MANAGE (human
override, response to high risks). GOVERN is thin by design: one owner, no committee.
In a company this is where the program work starts: an AI use policy, roles, and a
risk appetite that says which actions an agent may take alone.

**ISO/IEC 42001.** Annex A controls on life cycle verification (A.6.2.4), event logs
(A.6.2.8) and responsible use (A.9) have evidence. A management system (scope,
policy, internal audit, management review) is outside what a repository can show.

**PCI DSS v4.0.** The triage supports requirement 6.3.1 (identify and risk-rank
vulnerabilities) and the remediation clock in 6.3.3. Context severity must never
**lower** a vendor's critical rating below what 6.3.3 requires for in-scope systems
without a documented targeted risk analysis (12.3.1); rule R5 is the technical half
of that, a person signing the analysis is the other half.

**CIS Controls v8.1.** Covers the vulnerability management group (7.1, 7.2) and
application security (16.1, 16.2, 16.4, 16.5, 16.12, 16.14).

**LGPD.** The design follows art. 46 (technical measures to protect personal data):
secrets and data are not copied into outputs, and the lab uses made-up data only.

## Gaps

| Gap | Framework pressure | Next step |
|---|---|---|
| Long-lived session token | PCI DSS 8.6, ISO 42001 A.4, OWASP ASI03 | Per-run GitHub App token, one repository, one hour |
| No required status check on `main` | CIS 16.1, PCI DSS 6.5.1 | Require `ci` in the ruleset |
| Answer key written by the same agent | NIST MEASURE 2.3 (validity) | Blind lab by a second reviewer |
| No time-to-fix baseline yet | NIST MEASURE 4.1, PCI DSS 6.3.3 | Collect weekly and record alert-to-merge time |
