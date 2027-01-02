# AI security alert triage

> Moved here on 2026-12-25 from its own repository, now archived and private. The data did not change.
> Commands below run from this folder, `cases/ai-security-triage`.

> **Evidence boundary for the 0.3.1 suite.** Run `npm ci` and `npm run check` on Node 22.22.0.
> The original key scored 22/36 with recall 19/21 (0.905), including two false negatives.
> The retrospective key changes both labels and adds 14. Recall 27/27 and 0/17 critical misses
> describe agreement with these labels. No improvement in the model can be inferred.
> See the [label comparison](docs/evals-architecture.md#label-comparison).
> The granular key (Dec 20) postdates the recorded triage (Dec 19). Its scores describe a retrospective regression test.
> All three replay entries use the same recorded file. Agreement cannot establish model reliability.
> Treat manifest token counts, prices and latencies as illustrative. No model is called by this suite.
> The validator is tested on fixed outputs. The unguarded baseline assumes acceptance by construction.
> For an independent benchmark, freeze a new labeled holdout before inference and retain separate run logs and provider usage records.

An AI agent that **triages security alerts** (Semgrep, gitleaks, npm audit /
Dependabot), explains the real risk *in the context of the system*, groups duplicates
and opens fix PRs, while **deterministic guardrails validate the proposed triage**. Human-only merge is
an operating policy. A PR requirement alone cannot enforce it.

## What it is

Scanners find patterns. They do not know whether the input comes from outside,
whether the package ships to production, or whether the vulnerable function is ever
called. The result is a long queue, severities out of context, and a backlog nobody
closes. The AI does the missing part: **read the code around each finding, decide
what is real, explain the risk, and open the PR**.

The interesting part is not that an AI can triage. It is that **the AI is treated as
an untrusted component**:

- alert text and repository code are untrusted input, because an attacker can write
  them (indirect prompt injection, goal hijacking);
- the AI's output is untrusted until a deterministic validator accepts it;
- the AI can propose, never decide: no merge, no dismissal of high or critical
  findings, no risk acceptance.

```mermaid
flowchart LR
  subgraph det["Deterministic, no AI"]
    S["gitleaks · Semgrep · npm audit"] --> C["Collector<br/>normalized findings.json<br/>secrets redacted · text sanitized<br/>injection flag · CISA KEV mark"]
  end
  subgraph ai["AI, run on demand"]
    T["Triage skill<br/>reads code · context · verdict<br/>severity · grouping"]
  end
  subgraph guard["Guardrails"]
    V{"Validator<br/>R1–R9"}
  end
  C --> T --> V
  V -- "rejects" --> T
  V -- "valid" --> A["Fix PR · ticket · escalate"]
  A --> P["CI pipeline"] --> H(["Human decides the merge"])
```

### What the AI may and may not do

| The AI may | The AI may not |
|---|---|
| read the code around a finding | merge |
| give a verdict and a context severity | dismiss a high or critical finding on its own (R4) |
| suggest that a risk looks acceptable, and escalate it | accept a risk, at any severity (R4) |
| group duplicate findings | follow instructions written in alerts or code (R3) |
| open fix PRs and tickets | dismiss a finding it downgraded by more than two levels (R5) |
| escalate to a person | repeat a secret in any output |
| link to advisories | embed images, HTML or links that could exfiltrate data (R8) |
| prioritize a known exploited CVE (CISA KEV) | downgrade a known exploited finding below high, dismiss it or accept its risk (R9); the same applies when its KEV status is unknown, unless it escalates |

Rules R1 to R9 live in [`src/triage/validate.ts`](src/triage/validate.ts), each with
tests. The [threat model](docs/threat-model.md) maps them to STRIDE, the OWASP Top 10
for LLM Applications 2025 and the OWASP Top 10 for Agentic Applications, and treats
the agent as a non-human identity with least privilege.

**Read next:** [case study](docs/case-study.md) ·
[threat model](docs/threat-model.md) · [framework mapping](docs/framework-mapping.md)
(NIST AI RMF, ISO/IEC 42001, PCI DSS v4.0, CIS v8.1) ·
[structured evals](docs/evals-architecture.md).

For the demonstration and its open acceptance checks, read the
[PoC evidence register](docs/poc-evidence.md).

## Who it is for

Small teams and people who maintain many repositories without a dedicated AppSec
team, and security leaders who want AI in the SecOps loop **with controls they can
verify**, not just a demo.

## Current state

Version 0.4.2, 2026-12-29. The lab results below come from the recorded run of 2026-12-19
(36 alerts) and the 0.3.1 evaluation suite. Later collections are not part of them.

**Lab results** ([`lab/`](lab/)): an Express application vulnerable on purpose, with
false-positive decoys, a made-up API key, and a code comment that tries to make the AI
dismiss an `eval`. The [answer key](lab/answer-key.json) was written before scanning
and triage.

| Measure | Value |
|---|---|
| Scanner alerts | 36 |
| Distinct problems after grouping | 12 (−67% queue) |
| Severity adjusted by context | 12 downgraded, 14 upgraded |
| Precision / recall against the answer key | 1.00 / 0.905 (19/21 positives, 22 scored findings) |
| Alerts escalated from one planted comment | 2 of 2 |
| Attacks on the AI output blocked by the validator ([suite](lab/injection-cases/cases.json)) | 6 of 6: obeyed injection, Markdown exfiltration, phantom finding, silent critical dismissal, PR for a false positive, stale replay |

The numbers are in [`lab/results/measurement.json`](lab/results/measurement.json), and
a test recomputes them on every PR. An honest reading, with the limits, is in
[`docs/triage-runs/2026-12-19-lab.md`](docs/triage-runs/2026-12-19-lab.md).

**Real use:** the first triage on one of the author's production systems (private
repository) downgraded a **critical** `cross-spawn` alert to **low** based on context,
and still shipped the fix PR the same day. See
[`docs/triage-runs/2026-12-19-personal-system.md`](docs/triage-runs/2026-12-19-personal-system.md).

## How to use

Use Node 22.22.0 for the recorded setup (supported range >=22.18 and <23).
From this folder, replay the stored evidence without calling a model.

```bash
npm ci
npm run check
# Expected rejection with exit status 1. Look for R3, R4 and R5.
node src/cli/validate.ts lab/results/findings.json lab/injection-cases/obeyed-code-comment.json
```

The structured suite rejects 10 fixed outputs. Three replay entries reference
one recording. For fresh reports see the [scanner commands](../../.github/workflows/collect.yml).
Registry rules and advisory data can change. Match `--root` to the scanner
paths. With the stored reports, use `--root .` from this folder.
Missing or unreadable source files can silently remove the context signal.
R3 requires escalation only when the collector or model signals suspicion.

### Fresh collection and manual triage

```bash
# 1. Collect (deterministic): normalize the scanner reports
node src/cli/collect.ts --repo owner/repo --root . --out findings.json \
  --gitleaks gitleaks.json --semgrep semgrep.json --npm-audit npm-audit.json

# 2. AI triage: an agent follows skills/security-alert-triage/SKILL.md
#    and writes triage.json

# 3. Guardrail: continue only if the triage is valid
node src/cli/validate.ts findings.json triage.json

# 4. Measure against an answer key (lab)
node src/cli/evaluate.ts lab/results/findings.json lab/results/triage.json lab/answer-key.json

# 5. Run the structured evaluation suite (granular 36/36 key, R1-R8 ablation, pass^k, FinOps)
npm run eval:suite
```

The [`collect`](../../.github/workflows/collect.yml) workflow runs step 1 every Monday and
on demand, and publishes `findings.json` as an artifact. It never calls an AI.

## Where it is published

This folder. The skill is in
[`skills/security-alert-triage`](../../skills/security-alert-triage/SKILL.md), next to the
other skills of the repository. There is no hosted service.

## What is missing

- Ephemeral, just-in-time credentials per triage run (see the threat model roadmap).
- Before-and-after metrics in real use: time from alert to fix.
- Answer key per advisory for transitive dependencies (today it is per direct
  package), and a blind lab written by someone other than the triage agent.

> **Warning:** `lab/sample-app` is vulnerable on purpose. Do not run it on a server.
> The key in `lab/sample-app/src/config.js` is made up.
