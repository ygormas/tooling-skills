# Case study: putting AI in the security loop without trusting it

*Ygor Moretti · December 2026*

## The problem

Security programs tend to hit the same wall: scanners are cheap to turn on
and expensive to listen to. Semgrep, gitleaks, Dependabot and `npm audit` produce a
queue that grows faster than anyone can read it. Severity comes from the tool, not
from the system, so a "critical" in a build tool sits above a real injection on a
public route. Teams learn to ignore the queue, and the one alert that mattered gets
ignored with the rest.

AI can read code and advisories fast enough to fix this. It also brings a new
problem: an agent that reads attacker-controlled text and can open pull requests is
itself an attack surface. Prompt injection, goal hijacking and excessive agency are
not theoretical when the input is a public repository.

So the question I set out to answer was not "can an AI triage alerts?" It was:
**can I let an AI triage alerts in a way I could defend to an auditor, a CTO and a
customer?**

## The approach

The system was built with AI coding agents (Claude Code and ChatGPT), working
through pull requests.

I use pull requests and CI to review proposed changes. I reserve the merge
decision for a person. This is an operating policy. Requiring a pull request
on main prevents a direct push under the rule, but it does not by itself
require a passing check, an independent approval or a human merger.

I built the agent around one assumption: **the model can be fooled**, so no control
may depend on the model noticing the attack.

1. **Deterministic before and after the AI.** A collector normalizes scanner output,
   redacts secrets, strips control characters and flags text that looks like an
   instruction, including comments near the flagged line. After the AI, a validator
   with eight rules decides whether its output may become an action at all.
2. **The AI proposes, a person decides.** The agent can read code, judge context,
   group duplicates, write a rationale and propose a fix PR. The validator rejects
   dismissal of high or critical alerts. Risk acceptance and merging are human
   responsibilities under the operating policy.
3. **Keep permissions separate from policy.** The access checks documented in
   the [threat model](threat-model.md) tested specific operations. They did
   not establish that an identity able to write to a PR cannot merge it.
4. **Score a recording against two keys.** The original labels predate triage.
   Later labels let us detect changes in the evaluation pipeline.

## Results at v0.3.1

**Lab** · One recorded triage of 36 scanner alerts.

| | |
|---|---|
| Queue | 36 alerts → **12 groups proposed by the triage** (−67%) |
| Context | 12 severities lowered, **14 raised** by the recorded triage |
| Accuracy | Original key, 22 scored alerts. Precision 19/19, recall 19/21 (90.5%) |
| Prompt injection planted in code | **One planted comment** produced two alerts. Both were escalated |
| Manipulated AI outputs (6 attack types) | **6 of 6 blocked** by the validator |

**Why the score changed.** The original key left 14 alerts unscored and
counted two lodash alerts as false negatives. The retrospective key added
14 labels and reclassified those two alerts. Recall became 27/27 on the
same output. The 0/17 critical misses use retrospective severity labels too.
Neither figure demonstrates a model improvement.

**What the replay tests.** All three entries reuse one file. The suite
calls no model. The validator rejected all ten fixed adversarial outputs in
the structured suite. Its unguarded comparison assumes acceptance. This is
a regression check, not a measured attack rate. Cost and latency are illustrative.

**Where the control stops.** R3 requires escalation if the collector flags
a finding or the model reports suspicion. The scanner line alone missed a
nearby comment. On the stored reports, running from the case folder
with `--root .` flagged two alerts. Omitting the option or using `--root lab`
flagged zero, still returning 36 alerts. Check source coverage before relying
on this signal. Other rules can reject an output for unrelated reasons.

**Production:** on the first real run, against one of my own systems, the agent took a
**critical** `cross-spawn` advisory, showed it only applied to Windows, to a
development tool, with fixed arguments, rated it **low**, and still opened the fix PR
the same day with a minor update, from 7.0.6 to 7.1.2. That is the trade-off I want a team
to make by default: **prioritize by real risk, fix by cost**.

## Governance

Each control is mapped to NIST AI RMF, ISO/IEC 42001 Annex A, PCI DSS v4.0 and CIS
Controls v8.1 in [`framework-mapping.md`](framework-mapping.md). Two points I would
bring to a leadership discussion:

- **Context severity and compliance clocks must not fight.** PCI DSS 6.3.3 sets
  remediation timelines by risk ranking. An AI that lowers severity needs a documented
  targeted risk analysis behind it, signed by a person. The validator enforces the
  technical half; the process owns the other half.
- **The risk appetite for agents is a policy decision, not a prompt.** Which actions
  an agent may take alone is written in code (rules R3 to R6) and changed only through
  review, the same way a firewall rule would be.

## What I would do next in a company

| Horizon | Step | Why |
|---|---|---|
| 30 days | Run collection weekly on every repository; baseline time from alert to merge | You cannot show improvement without a "before" |
| 60 days | Per-run, one-hour GitHub App tokens; write access only after validation (just-in-time) | Closes the main gap in the agent's identity model |
| 60 days | Require the `ci` check on every protected branch | A fix PR must never merge red |
| 90 days | Blind red team: a second person writes injection cases without seeing the rules | Removes author bias from the lab numbers |
| 90 days | Extend the pattern to SOC triage (enrichment and investigation), with the same rule: the AI proposes, a person acts on anything irreversible | Same control model, larger surface |

## Honest limits

- The lab, its answer key and the triage were produced by the same agent in one
  session; the key was written first, but bias remains until a blind lab exists.
- Scanner taint rules did not fire on most decoys, so precision was measured on a
  small set.
- Time-to-fix is anecdotal today (one real run, fixed the same day). The baseline is
  the next deliverable.

## Evidence

Start with the [reproduction steps](../README.md#how-to-use),
[label comparison](evals-architecture.md#label-comparison),
[recorded lab run](triage-runs/2026-12-19-lab.md) and
[redacted field report](triage-runs/2026-12-19-personal-system.md).
The private system is outside the reproducible lab.
