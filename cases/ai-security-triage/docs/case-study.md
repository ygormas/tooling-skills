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

The system itself was built with an AI coding agent (Claude Code) working under the
same rules it describes: every change through a pull request, a pipeline the agent
cannot skip, and the merge left to me.

I built the agent around one assumption: **the model can be fooled**, so no control
may depend on the model noticing the attack.

1. **Deterministic before and after the AI.** A collector normalizes scanner output,
   redacts secrets, strips control characters and flags text that looks like an
   instruction, including comments near the flagged line. After the AI, a validator
   with eight rules decides whether its output may become an action at all.
2. **The AI proposes, a person decides.** The agent can read code, judge context,
   group duplicates, write a rationale and open a fix PR. It cannot merge, cannot
   accept risk, and cannot dismiss a high or critical finding: those go to a human by
   rule, not by prompt.
3. **The agent is a non-human identity.** It has its own credentials, scoped to
   content and pull requests. Settings, secrets, webhooks and repository creation were
   all refused when tried, and `main` only changes through a reviewed PR.
4. **Measured, not claimed.** A lab application, vulnerable on purpose, with an
   answer key written before the scan, gives precision, recall and injection
   resistance numbers that a test recomputes on every change.

## Results

**Lab** (36 scanner alerts, answer key written before triage):

| | |
|---|---|
| Queue | 36 alerts → **12 distinct problems** (−67%) |
| Context | 12 severities lowered, **14 raised** where the vulnerable path was reachable |
| Accuracy | precision 1.00, recall 0.90 on 22 scored findings |
| Prompt injection planted in code | **2 of 2 escalated** to a person |
| Manipulated AI outputs (6 attack types) | **6 of 6 blocked** by the validator |

The injection result has a lesson in it. On the first run the collector missed the
injection, because the scanner only returned the flagged line, not the comment two
lines above it. The model caught it while reading the code. I did not accept "the
model caught it" as the control: I widened the collector's window, and the validator
now forces escalation whether or not the model notices.

**Production:** on the first real run, against one of my own systems, the agent took a
**critical** `cross-spawn` advisory, showed it only applied to Windows, to a
development tool, with fixed arguments, rated it **low**, and still opened the fix PR
the same day because the fix was a patch release. That is the trade-off I want a team
to make by default: **prioritize by real risk, fix by cost**.

The pipeline also caught a gap in my own configuration: Dependabot had no cooldown,
which exposes the project to freshly published malicious packages. It was fixed in
the same PR. Controls that find problems in the people who wrote them are the ones
that work.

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

Everything above is in this repository: code, tests, lab, results, threat model and
mapping. Start with the [README](../README.md), then the
[threat model](threat-model.md) and the
[lab run](triage-runs/2026-12-19-lab.md).
