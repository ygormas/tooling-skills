# Framework mapping

How each control in this case supports a recognized framework. This is an
**indicative mapping** written by the author to show coverage and gaps. It is not an
audit, a certification or a statement of compliance.

Frameworks: NIST AI RMF 1.0 (with the Generative AI Profile, NIST AI 600-1),
ISO/IEC 42001:2023 Annex A, PCI DSS v4.0, CIS Controls v8.1, OWASP (LLM Top 10 2025,
Top 10 for Agentic Applications, ASVS 5.0.0 and SAMM) and the Brazilian LGPD.

Updated 2027-01-02 for case 0.4.2. C12 remains the threat-model control. The KEV
control, previously also called C12, is C14. Recorded lab data are unchanged.
See the [PoC evidence register](poc-evidence.md) for checks and remaining gaps.

## Controls

| # | Control | Evidence in this repository | NIST AI RMF | ISO/IEC 42001 | PCI DSS v4.0 | CIS v8.1 |
|---|---|---|---|---|---|---|
| C1 | Deterministic collection of scanner findings into one schema | `src/collect/`, `collect` workflow | MEASURE 1.1 | A.6.2.6 | 6.3.1, 11.3.1 | 7.1, 16.12 |
| C2 | AI triage with context: verdict, context severity, rationale, grouping | Root `skills/security-alert-triage/`, `lab/results/triage.json` | MAP 1.1, MEASURE 2.3 | A.6.2.4, A.9.4 | 6.3.1 (risk ranking), 12.3.1 | 7.2 |
| C3 | Human oversight: merging and risk acceptance are reserved for people by policy | R4–R6 constrain triage decisions, and R4 rejects `accepted-risk` without escalation. The PR rule on `main` does not enforce human identity at merge | MAP 3.5, MANAGE 2.4 | A.9.2, A.3.2 | 6.5.1 | 16.1 |
| C4 | Validate AI output before taking an action | Validator R1 to R9, with tests; the calling agent must invoke it | MEASURE 2.7, MANAGE 1.3 | A.6.2.4 | 6.2.4 | 16.12 |
| C5 | Prompt injection defense in depth: untrusted text flagged, forced escalation | R3 requires escalation when the collector flags a finding or the model reports suspicion. Source context requires a readable root | MEASURE 2.7; AI 600-1 Information Security | A.6.2.4, A.7 | 6.2.4 | 16.12 |
| C6 | Rendered-output channels restricted | R8 blocks tested HTML, images and non-advisory links; no ACL enforcement | MEASURE 2.7; AI 600-1 Information Security, Data Privacy | A.6.2.4 | 6.2.4 | Control 3, supporting measure only; 3.3 not demonstrated |
| C7 | Redact scanner alerts and prohibit copying source secrets by procedure | `src/collect/gitleaks.ts` and lab tests cover collector redaction. Skill rule 5 prohibits copying secrets read from source. The validator accepts raw secret text in a rationale. CI scans reachable history with the documented fake-key exception | MANAGE 1.3 | A.7 | 8.6.2 | 16.12; Control 3 supporting redaction |
| C8 | Attribute agent activity through the owner account and a scoped app | `docs/threat-model.md`, dated session refusals; PR app metadata and origin trailers. Dedicated non-human identity is a gap | GOVERN 2.1, MANAGE 2.4 | A.3.2, A.4 | 7.2.5, 8.6.1 | 6.8 |
| C9 | Supply chain hardening | Actions pinned by SHA, binary SHA-256 check, Dependabot cooldown | GOVERN 6.1 | A.10 | 6.3.2, 6.3.3 | 16.4, 16.5 |
| C10 | Measured performance against an answer key, with limits stated | `lab/answer-key.json`, `lab/results/measurement.json`, `docs/triage-runs/` | MEASURE 1.1, MEASURE 2.3, MEASURE 4.1 | A.6.2.4 | 12.3.1 | 7.1 |
| C14 | Known exploited CVEs remain at least high; `dismiss` is always rejected. False-positive and accepted-risk verdicts require `escalate` | `src/collect/kev.ts`, R9, `src/collect/kev.test.ts`; lookup failure is unknown, not absence (`src/collect/osv.test.ts`). A high/critical true-positive ticket or fix PR may pass with unresolved KEV status | MAP 5.1, MEASURE 2.7 | A.6.2.4 | 6.3.1, 6.3.3 | 7.2, 7.7 |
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

**PCI DSS v4.0.** Treat these references as candidate support for vulnerability
handling, not proof of meeting remediation deadlines or authorization to override
an applicable requirement. R5 checks a severity change combined with dismissal.
It does not enforce a remediation deadline, an assessment or a signed risk decision.

**CIS Controls v8.1.** Covers the vulnerability management group (7.1, 7.2) and
application security (16.1, 16.2, 16.4, 16.5, 16.12, 16.14). C6/C7 support data
protection (Control 3) but do not demonstrate a complete data-management process.
In particular, [safeguard 3.3](https://cas.docs.cisecurity.org/en/latest/source/Controls3/#33-configure-data-access-control-lists)
requires access permissions. R8 filters content and does not establish those permissions.

**LGPD.** Redaction and invented lab data support data protection. The repository
alone does not establish legal compliance or prove that every output is free of
personal data.

## OWASP ASVS 5.0.0, selected requirements relevant to an L2 review

Source: [versioned requirements](https://github.com/OWASP/ASVS/blob/v5.0.0/5.0/docs_en/OWASP_Application_Security_Verification_Standard_5.0.0_en.json).
ASVS targets web applications and services. Here its requirements guide the
validator review by analogy. This CLI has no web login, cookie session, HTTP API
or deployed web service. Those feature-specific requirements are outside this case.
This subset is not a complete ASVS L2 assessment. L1 requirements also apply in L2.

| Requirement | Level | Control | Evidence | Remaining limit |
|---|---|---|---|---|
| v5.0.0-2.2.1, validate inputs against defined expectations | L1, included in L2 | C4 | R1/R2/R7 in `src/triage/validate.ts`; `src/triage/triage.test.ts`; JSON parsing in `src/cli/io.ts` | Selected security-decision inputs cover an L1-oriented subset. L2 extends validation to all input; this case is partial at that scope. |
| v5.0.0-2.2.2, enforce validation in a trusted layer | L1, included in L2 | C4 | Manual `src/cli/validate.ts` checks reject `obeyed-code-comment.json` and `phantom-finding.json` with exit 1, while the published triage exits 0. `src/evals/exports.test.ts` tests exits of the separate eval-suite CLI | The manual validator check is not an automated CLI test. The agent must invoke validation before acting; no tool gateway prevents every bypass. |
| v5.0.0-2.2.3, check consistency of related inputs | L2 | C4, C11, C14 | R1 links decisions to findings, R7 binds collection metadata, R6 ties a fix PR to a true positive; triage and KEV tests | This does not prove the truth of every rationale. |
| v5.0.0-2.3.2, enforce documented business limits | L2 | C4, C14 | R2 rationale length, R4/R5/R9 decision restrictions, tested by triage and KEV suites | Consumption limits belong to the external launcher described below. |
| v5.0.0-2.4.1, limit abusive calls and resource exhaustion | L2 | External launcher, not a validator control | [Controlled runs](poc-evidence.md#controlled-skill-session) exercised reduced turn, estimated-cost and time limits | Full limits were not reached. Observed overshoot and launcher-only enforcement make this partial evidence; it is not a general anti-automation control for all callers. |

## OWASP SAMM, selected practice evidence

These activities support the case. They do not establish an organization-wide
maturity level or satisfy every quality criterion of a practice.

| Practice and activity | Controls | Repository evidence | Limit |
|---|---|---|---|
| [Threat Assessment, Threat Modeling, D-TA-B-1](https://owaspsamm.org/model/design/threat-assessment/stream-b/) | C12 | `docs/threat-model.md`, data flow and STRIDE across B1–B4 | Independent review of this revision is pending. |
| [Requirements-driven Testing, Control Verification, V-RT-A-2](https://owaspsamm.org/model/verification/requirements-driven-testing/stream-a/) | C4–C7, C14 | Named rule tests in `src/triage/triage.test.ts`, `src/collect/kev.test.ts` and `src/collect/osv.test.ts` | Coverage of this validator, not every security control in an organization. |
| [Requirements-driven Testing, Misuse/Abuse Testing, V-RT-B-2](https://owaspsamm.org/model/verification/requirements-driven-testing/stream-b/) | C4, C5, C6 | `lab/injection-cases/`, `evals/datasets/adversarial-suite.json`, lab and eval tests; separate controlled skill sessions in `docs/poc-evidence.md` | Fixed-output attacks and two sessions on one synthetic scenario; no success rate against unseen attacks. |

## Gaps

| Gap | Framework pressure | Next step |
|---|---|---|
| Owner account shared with agent activity; session-scoped access | PCI DSS 8.6, ISO 42001 A.4, OWASP ASI03 | Dedicated agent identity and per-run GitHub App token, one repository, one hour |
| Human-only merge is a process rule | CIS 16.1, PCI DSS 6.5.1 | PR and strict `ci` requirements verified on 2027-01-02; retain human merge and independent review |
| Answer key written by the same agent | NIST MEASURE 2.3 (validity) | Blind lab by a second reviewer |
| No time-to-fix baseline yet | NIST MEASURE 4.1, PCI DSS 6.3.3 | Collect weekly and record alert-to-merge time |
