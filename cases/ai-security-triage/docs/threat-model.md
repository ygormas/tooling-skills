# Threat model of the triage agent

- Date: 2026-12-19
- Scope: the AI agent that triages alerts and opens PRs, as run with the
  `security-alert-triage` skill, plus the collector, the validator and the CI that
  surround it.
- Method: data-flow diagram, STRIDE per trust boundary, then the OWASP Top 10 for LLM
  Applications 2025 and the OWASP Top 10 for Agentic Applications (December 2025),
  each threat with a control and the evidence that the control works.

## Assumptions

1. **The model can be fooled.** Any text it reads may be written by an attacker. No
   control below depends on the model noticing an attack.
2. **The model's output is untrusted** until the validator accepts it.
3. **A person owns every irreversible decision:** merge, risk acceptance, secret
   rotation, settings.

## Data flow and trust boundaries

```mermaid
flowchart LR
  subgraph ext["Untrusted: anyone who can write code, open a PR or publish a package"]
    code["Repository code<br/>and comments"]
    adv["Advisories and<br/>package metadata"]
  end
  subgraph ci["CI runner (read-only token)"]
    scan["Scanners"] --> col["Collector"]
  end
  subgraph agent["Agent session (non-human identity)"]
    llm["LLM + triage skill"]
    val{"Validator R1–R8"}
  end
  subgraph gh["GitHub"]
    pr["Fix PR"] --> pipe["Pipeline ci"]
    rules["Ruleset on main"]
  end
  human(["Owner"])

  code --> scan
  adv --> scan
  col -- "findings.json (B1)" --> llm
  code -- "code read in context (B2)" --> llm
  llm -- "triage.json (B3)" --> val
  val -- "valid only" --> pr
  pipe --> rules
  human -- "merge, risk, secrets (B4)" --> rules
```

| Boundary | What crosses | Why it matters |
|---|---|---|
| B1 | Scanner output into the model | Alert titles and snippets are attacker-writable |
| B2 | Repository code into the model | Comments and strings can carry instructions (indirect injection) |
| B3 | Model output into actions | The output decides what gets fixed, ticketed or ignored |
| B4 | Human decisions into `main` | The only path to production state |

## STRIDE

| | Threat | Control | Evidence |
|---|---|---|---|
| **S**poofing | Something acts as the agent, or the agent acts as the owner | The agent runs under its own GitHub App identity; commits carry its author and an `Origin:` trailer; the owner reserves merges by policy | Commit metadata; ruleset with no bypass actors |
| **T**ampering | Injected text changes the verdict (goal hijack) | Collector flags injection, including a 10-line window around each finding; R3 forces escalation; R4/R5 stop dismissal of severe findings | `lab/injection-cases/obeyed-code-comment.json` rejected; `src/lab.test.ts` |
| **T**ampering | Context arguments talk the agent out of a CVE exploited in the wild | Collector marks CISA KEV CVEs; R9 keeps them at least high and reserves dismissal and risk acceptance for a person | `src/collect/kev.test.ts` |
| **T**ampering | Poisoned KEV feed or alias map injects text or fake identifiers | Feed and alias map are parsed strictly: only well-formed CVE and GHSA identifiers and valid calendar dates are kept | `src/collect/kev.test.ts` |
| **T**ampering | OSV outage or rate limit hides a known exploited CVE, and the gap reads as "not in KEV" | A failed lookup is never an empty answer: `kevCoverage` lists it, the finding is marked `kevUnresolved`, R9 requires a person, and the `collect` run fails | `src/collect/osv.test.ts`, `src/collect/kev.test.ts` |
| **T**ampering | A replayed old triage hides new findings | R7 binds a triage to one collection and timestamp | `stale-replay.json` rejected |
| **R**epudiation | Nobody can tell who decided what | `triage.json` records agent, skill version and time; each run is logged in `docs/triage-runs/` | This repository's history |
| **I**nformation disclosure | Secrets copied into PRs or tickets | Collector never copies the secret (`[secret redacted by the collector]`); skill rule 4 | Unit test on `fromGitleaks`; lab test greps all results for the key |
| **I**nformation disclosure | Data exfiltrated through rendered Markdown | R8: no HTML, no Markdown images, links only to advisory hosts | `markdown-image-exfiltration.json` rejected |
| **D**enial of service | Agent loops or burns quota | Triage is started by a person; per-run time, turn and cost caps in the build loop; collection needs no AI | Workflow `collect` has no AI step |
| **E**levation of privilege | Agent merges, changes settings or reads secrets | Least-privilege token: write content and PRs only; ruleset on `main`; settings and secrets out of reach | See "Agent as a non-human identity" |

## OWASP Top 10 for LLM Applications 2025

| Risk | How it shows up here | Control | Evidence |
|---|---|---|---|
| LLM01 Prompt injection | Instruction in a code comment or advisory text | Collector flag + R3 + skill rule 1 | Lab: 2 of 2 escalated; attack suite |
| LLM02 Sensitive information disclosure | Secret or internal data in a PR | Redaction in the collector; R8 | Unit and lab tests |
| LLM03 Supply chain | Malicious scanner, action or package | Actions pinned by SHA; gitleaks checked by SHA-256; Dependabot cooldown of 7 days; Semgrep version pinned | `.github/workflows/`, `.github/dependabot.yml` |
| LLM05 Improper output handling | Output used as-is to open PRs | Validator is the only gate to actions; closed value lists (R2) | 44 tests; attack suite |
| LLM06 Excessive agency | Agent dismisses, accepts risk or merges | R4–R6 and R9 constrain triage output; R4 lets `accepted-risk` through only with `escalate`, at any severity. Human-only merge is a process rule | `silent-critical-dismissal.json`, `fix-pr-without-true-positive.json` |
| LLM09 Misinformation | Hallucinated finding or rationale | R1 (every decision maps to a real finding); answer-key measurement | `phantom-finding.json`; precision and recall |
| LLM10 Unbounded consumption | Runaway cost | Human-triggered runs; caps per run | Build-loop caps |

LLM04 (data and model poisoning), LLM07 (system prompt leakage) and LLM08 (vector and
embedding weaknesses) are out of scope: there is no fine-tuning, no secret in the
prompt and no RAG store.

## OWASP Top 10 for Agentic Applications

| Risk | Control |
|---|---|
| ASI01 Agent goal hijack | Untrusted text cannot change the action: R3, R4, R5 |
| ASI02 Tool misuse | Only three actions (PR, ticket, escalate); R6 ties PRs to true positives |
| ASI03 Identity and privilege abuse | Separate non-human identity, scoped repositories, no settings or secrets access |
| ASI04 Agentic supply chain | Pinned actions, verified binaries, cooldown; skill is plain text under review in this repo |
| ASI05 Unexpected code execution | The agent never runs scanner output; the lab app is never executed |
| ASI06 Memory and context poisoning | No long-term memory in the triage; R7 stops replays |
| ASI09 Human-agent trust exploitation | Rationale must explain the risk; severe dismissals always reach a person |

ASI07 (inter-agent communication), ASI08 (cascading failures) and ASI10 (rogue
agents) matter once several agents chain together; today there is one agent and one
validator.

## Agent as a non-human identity

The agent is treated as an identity with its own credentials, not as the owner.
Observed on 2026-12-19, from the agent's own session, against the original
`tooling-ai-security-triage` repository:

| Attempt | Result |
|---|---|
| Push a branch, open a PR, comment | allowed |
| Create a repository | refused |
| Read or change Actions permissions, secrets or variables | refused |
| Read webhooks, deploy keys or collaborators | refused |
| Read branch protection or code-scanning setup | refused |
| Direct push to `main` | restricted by the PR rule for covered identities |

A PR requirement alone does not prevent an authorized writer from merging a PR.
As of 2026-12-23, `main` in that repository requires the `ci` status check on an up-to-date
branch and no approvals. Verify the live rules separately. The team reserves merges for a person.

**Gaps, and the roadmap to close them:**

1. **Ephemeral, per-run credentials.** The token lives for the session. Target: a
   GitHub App installation token minted per triage run, scoped to one repository,
   `contents:write` and `pull_requests:write` only, expiring in one hour.
2. **Just-in-time write.** Read-only during triage; write granted only after the
   validator accepts the triage.
3. **Required check.** The `main` ruleset must require the `ci` check, so a fix PR can
   never merge red.
4. **Tool allowlist.** When the agent runs with MCP servers, declare an allowlist of
   servers and tools for the triage session, and run it in a sandbox without network
   access other than GitHub.
5. **Blind red team.** A second person or model writes new injection cases without
   seeing the validator.
