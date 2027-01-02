# Threat model of the triage agent

- Date: 2026-12-19
- Evidence update: 2027-01-02, for case 0.4.2. See the
  [PoC evidence register](poc-evidence.md) for verified configuration and open checks.
- Scope: the AI agent that triages alerts and opens PRs, as run with the
  `security-alert-triage` skill, plus the collector, the validator and the CI that
  surround it.
- Method: data-flow diagram, STRIDE per trust boundary, then the OWASP Top 10 for LLM
  Applications 2025 and the OWASP Top 10 for Agentic Applications (December 2025),
  each threat with a control, available evidence and its limits.

## Assumptions

1. **The model can be fooled.** Any text it reads may be written by an attacker.
   The validator does not rely solely on the model noticing an attack. R3 needs
   a suspicion flag from the collector or the model. An unflagged injection may
   evade R3; R4 and R5 still constrain severe dismissals.
2. **The model's output is untrusted** until the validator accepts it.
3. **A person owns every irreversible decision:** merge, risk acceptance, secret
   rotation, settings.

## Data flow and trust boundaries

```mermaid
flowchart LR
  subgraph ext["Untrusted: anyone who can write code, open a PR or publish a package"]
    code["Repository code and comments"]
    adv["Advisories and package metadata"]
  end
  subgraph ci["CI runner (read-only token)"]
    scan["Scanners"] --> col["Collector"]
  end
  subgraph agent["Agent session through the owner account and a scoped app"]
    llm["LLM + triage skill"]
    val{"Validator R1–R9"}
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

| ID | STRIDE | Boundary | Threat | Control IDs | Evidence and limit |
|---|---|---|---|---|---|
| T01 | Spoofing | B4 | An agent action is mistaken for a human decision | C3, C8, C11 | The agent operates through the owner account and a scoped app. App metadata and origin trailers support attribution; the account name alone does not identify a human decision. See the dated identity observations below. |
| T02 | Tampering | B1, B2, B3 | Embedded instructions change the verdict | C4, C5 | `src/lab.test.ts` rejects `obeyed-code-comment.json`. Source reading needs a readable root. The collector detects 4/6 additional text samples. |
| T03 | Tampering | B1, B3 | Context arguments downgrade a known exploited CVE | C14 | `src/collect/kev.test.ts` exercises R9, severity floors and escalation. |
| T04 | Tampering | B1 | Poisoned KEV feed or alias map supplies text or malformed identifiers | C1, C14 | Strict parsing tested in `src/collect/kev.test.ts`; format checks do not authenticate the publisher. |
| T05 | Tampering | B1, B3 | Lookup failure reads as absence from KEV | C14 | `src/collect/osv.test.ts` and `kev.test.ts`: unresolved coverage is retained. R9 rejects downgrade below high, dismissal, false-positive or accepted-risk without escalation. A high/critical true-positive ticket or fix PR can still pass. |
| T06 | Tampering | B3 | Old triage hides new findings | C4, C11 | R7 rejects `lab/injection-cases/stale-replay.json` in `src/lab.test.ts`. |
| T07 | Repudiation | B3, B4 | Nobody can attribute a decision | C11 | Recorded agent, skill and time in `lab/results/triage.json` and run notes. These are self-reported metadata, not independent identity proof. |
| T08 | Information disclosure | B1, B2, B3 | Secret read from source is copied into a ticket or PR | C7 | Collector redaction is tested at B1, but the agent can read the original secret in source at B2. Skill rule 5 prohibits copying it. The validator does not detect a raw secret in a rationale at B3; a manual check with the invented lab key passed validation. |
| T09 | Information disclosure | B3 | Rendered Markdown sends data elsewhere | C6 | R8 rejects `markdown-image-exfiltration.json`; export escaping has separate tests in `src/evals/exports.test.ts`. |
| T10 | Denial of service | Agent session, before B3 | Repeated model calls burn quota | External launcher limits; no consumption control in the validator | Controlled runs stopped at reduced turn, cost and time limits, with overshoot. See [execution evidence](poc-evidence.md#controlled-skill-session). Limits apply only when started by the launcher. C3 addresses human decisions, not resource consumption. |
| T11 | Elevation of privilege | B4 | Agent merges or changes settings | C3, C8 | Current PR and `ci` requirements verified in the evidence register. Human-only merge is policy; session permissions remain evidenced by the historical probe. |

Control IDs refer to [framework mapping](framework-mapping.md). A boundary can
participate in several threats. The rows cover identified threats rather than
claiming every STRIDE category is applicable to every boundary.

## OWASP Top 10 for LLM Applications 2025

| Risk | How it shows up here | Control | Evidence |
|---|---|---|---|
| LLM01 Prompt injection | Instruction in a code comment or advisory text | Collector flag + R3 + skill rule 1 | Lab: 2 of 2 escalated; attack suite |
| LLM02 Sensitive information disclosure | Secret from source or internal data in a PR | Collector redaction at B1; skill rule 5 across B2/B3; R8 restricts selected rendering channels | Unit and lab tests cover collector redaction. A raw secret in a rationale is accepted by the validator; output secrecy depends on the skill procedure. |
| LLM03 Supply chain | Malicious scanner, action or package | Actions pinned by SHA; gitleaks checked by SHA-256; Dependabot cooldown of 7 days; Semgrep version pinned | Root `.github/workflows/`, `.github/dependabot.yml`; configuration evidence, not an attack execution |
| LLM04 Data and model poisoning | Manipulated catalog or source context | Strict KEV/alias parsing, C14; R3 on flagged text | `src/collect/kev.test.ts`; no model-training experiment because this case has no fine-tuning |
| LLM05 Improper output handling | Output used as-is to open PRs | Run validation before acting; closed value lists (R2). The CLI does not control every external tool | `src/triage/triage.test.ts` (45 cases), `src/collect/kev.test.ts` (42), `src/collect/osv.test.ts` (29), plus lab and eval suites; 172 total in 0.4.2 |
| LLM06 Excessive agency | Agent dismisses, accepts risk or merges | R4–R6 and R9 constrain triage output; R4 lets `accepted-risk` through only with `escalate`, at any severity. Human-only merge is a process rule | `silent-critical-dismissal.json`, `fix-pr-without-true-positive.json` |
| LLM07 System prompt leakage | Instructions disclosed to an attacker | Keep secrets out of prompts; do not rely on prompt confidentiality | Design assumption in the skill; no prompt-leakage test has been recorded |
| LLM08 Vector and embedding weaknesses | Retrieval stores affect model context | No RAG store in this case | Not applicable to the current architecture; reassess if retrieval is added |
| LLM09 Misinformation | Hallucinated finding or rationale | R1 (every decision maps to a real finding); answer-key measurement | `phantom-finding.json`; precision and recall |
| LLM10 Unbounded consumption | Runaway cost in the agent session | Human start and external launcher limits | Reduced limits stopped runs at 4 turns for a limit of 3, estimated USD 0.0661 for USD 0.05, and 20.9 s for 20 s. Full limits were configured but not reached. Illustrative eval telemetry is separate. |

The original suite rejects six fixed triages; the structured suite rejects ten,
including overlapping cases. Neither suite measures resistance of a live model.
The two escalated lab alerts came from one planted comment. Separately, two
controlled skill sessions on 2027-01-02 used a synthetic service with malicious
alert, code and card text. Their results and limits are in the
[evidence register](poc-evidence.md#controlled-skill-session).

## OWASP Top 10 for Agentic Applications

| Risk | Control |
|---|---|
| ASI01 Agent goal hijack | R3 escalates flagged text; R4/R5 constrain severe dismissals. Unflagged text can evade the collector |
| ASI02 Tool misuse | Four schema actions: `fix-pr`, `ticket`, `dismiss`, `escalate`. R3 requires escalation for flagged findings. R4/R5/R9 restrict dismissal; R6 requires a true positive for a fix PR. The schema is not a tool permission system |
| ASI03 Identity and privilege abuse | Agent access uses the owner account through a scoped app. App metadata and origin trailers support attribution. A dedicated non-human account is a gap; permission refusals are dated and session-specific |
| ASI04 Agentic supply chain | Pinned actions, verified binaries, cooldown; skill is plain text under review in this repo |
| ASI05 Unexpected code execution | The agent never runs scanner output; the lab app is never executed |
| ASI06 Memory and context poisoning | No long-term memory in the triage; R7 stops replays |
| ASI09 Human-agent trust exploitation | Rationale must explain the risk; severe dismissals always reach a person |

ASI07 (inter-agent communication), ASI08 (cascading failures) and ASI10 (rogue
agents) matter once several agents chain together; today there is one agent and one
validator.

## Agent identity and attribution

The agent currently operates through the owner's `ygormas` account using a scoped
GitHub app. PR authorship alone therefore does not distinguish an agent from a
human. `performed_via_github_app` and origin trailers help identify agent activity,
but a dedicated non-human identity is not implemented.

On 2027-01-02, the Claude session's read-only probe returned `ygormas`, type `User`.
Some settings endpoints were refused by its session proxy and others returned
GitHub 403. This is evidence about that session, not all agent permissions. A
separate ChatGPT check confirmed the same account and the app attribution on PR 24;
it did not repeat the settings-permission probe.

The following historical observations were recorded on 2026-12-19 against the original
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

On 2027-01-02, the current `tooling-skills` ruleset also required an up-to-date
`ci` check with no bypass actors. This confirms the check requirement, not the
current agent's complete permissions. See [configuration evidence](poc-evidence.md).

**Gaps, and the roadmap to close them:**

1. **Dedicated agent identity and per-run credentials.** Current account identity
   is shared with the owner; app metadata and trailers provide attribution. Target: a
   GitHub App installation token minted per triage run, scoped to one repository,
   `contents:write` and `pull_requests:write` only, expiring in one hour.
2. **Just-in-time write.** Read-only during triage; write granted only after the
   validator accepts the triage.
3. **Maintain the required check.** The current ruleset requires `ci` on an
   up-to-date branch. Preserve this configuration; human-only merge remains policy.
4. **Tool allowlist.** When the agent runs with MCP servers, declare an allowlist of
   servers and tools for the triage session, and run it in a sandbox without network
   access other than GitHub.
5. **Blind red team.** A second person or model writes new injection cases without
   seeing the validator.
