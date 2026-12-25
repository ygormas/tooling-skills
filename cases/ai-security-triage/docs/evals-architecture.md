# Structured Evaluation Suite (Evals)

> **Evidence boundary for the 0.3.1 suite.** Run `npm ci` and `npm run check` on Node 22.22.0.
> The granular key (Dec 20) postdates the recorded triage (Dec 19). Its scores describe a retrospective regression test.
> All three replay entries use the same recorded file. Agreement cannot establish model reliability.
> Treat manifest token counts, prices and latencies as illustrative. No model is called by this suite.
> The validator is tested on fixed outputs. The unguarded baseline assumes acceptance by construction.
> For an independent benchmark, freeze a new labeled holdout before inference and retain separate run logs and provider usage records.

This document specifies the evaluation harness in `src/evals/` and `evals/`, extending
the initial lab with reproducible security, consistency, ablation, and FinOps
measurements.

## Design principles

1. **Deterministic graders over LLM-as-a-judge.** Critical security properties (rule
   enforcement, escalation of planted prompt injections, zero critical false negatives,
   and exfiltration blocking) are scored by deterministic code, never by another model.
2. **Granular advisory truth.** Every code range and every transitive `GHSA-*`
   dependency advisory is scored individually (`evals/datasets/granular-answer-key.json`),
   eliminating unscored transitive noise.
3. **Asymmetric error cost (CFNR).** Missing a reachable high/critical vulnerability is
   tracked separately through the **Critical False Negative Rate (CFNR)**, gated at `0.00`
   in CI.
4. **Guardrail ablation.** Compare validator results with assumed acceptance. Rule subsets are simulated by filtering reported violations. Collector tests are separate from output tests.
5. **Replay agreement.** For each scored finding, pass@k means at least one
   correct decision and pass^k means all k decisions were correct. The three
   references to one file provide no independent trials.
6. **Simulated telemetry.** Example prices and latency inputs only exercise
   formatting and arithmetic. They cannot affect acceptance.

## Running the suite

```bash
npm run check
npm run eval:suite
```

To export Markdown, JSON, and a regression LaTeX table:

```bash
node src/cli/eval-suite.ts --suite evals \
  --markdown reports/eval-report.md \
  --json reports/eval-report.json \
  --latex reports/eval-table.tex
```

## Label comparison

The recorded response is held fixed. Only the scoring key changes.

| Key | Scored | TP | FN | FP | TN | Recall |
|---|---:|---:|---:|---:|---:|---:|
| Original, before triage | 22/36 | 19 | 2 | 0 | 1 | 19/21 (0.905) |
| Retrospective | 36/36 | 27 | 0 | 0 | 9 | 27/27 (1.000) |

Both original false negatives were relabeled from real to false. The original
key scored all lodash advisories as real. The only direct lodash call in
[templates.js](../lab/sample-app/src/templates.js) is
`_.template(req.body.template)`. The resulting function receives a fixed name.

- GHSA-xxjr-mmjv-4gpg — no application call to unset, omit or pullAt was found.
- GHSA-29mw-wpgm-hmr9 — no direct path from request data to trim or toNumber was found.

This is a narrow direct-use assumption. It cannot establish safety of indirect
library calls or arbitrary template execution. Template compilation remains a risk.

The following 14 previously unscored transitive advisories all agree with the
recorded decisions. These are retrospective assumptions about package use.
The lab handlers alone do not establish the deployed middleware configuration.

| Advisory | Package | Real | Scoring assumption |
|---|---|---|---|
| GHSA-9wv6-86v2-598j | path-to-regexp | true | Assume route matching on request paths. |
| GHSA-37ch-88jc-xwx2 | path-to-regexp | true | Assume route matching on request paths. |
| GHSA-rhx6-c78j-4q9w | path-to-regexp | true | Assume route matching on request paths. |
| GHSA-qwcr-r2fm-qrc7 | body-parser | true | Assume URL-encoded body parsing. |
| GHSA-27r3-jxmh-p828 | body-parser | true | Assume compressed request bodies are accepted. |
| GHSA-v422-hmwv-36x6 | body-parser | false | No custom invalid limit shown. |
| GHSA-hrpp-h998-j3pp | qs | true | Assume Express parses external query strings. |
| GHSA-6rw7-vpxm-498p | qs | true | Assume Express parses external query strings. |
| GHSA-4mjr-xmp4-gh2g | qs | true | Assume Express parses external query strings. |
| GHSA-6pq8-jhm2-2vcw | qs | false | No direct stringify call with comma format. |
| GHSA-w7fw-mjwx-w883 | qs | false | No explicit comma parsing option. |
| GHSA-pxg6-pf52-xh8x | cookie | false | No external input passed to a cookie setter. |
| GHSA-m6fv-jmcg-4jfg | send | false | No static file handler shown. |
| GHSA-cm22-4g7w-348p | serve-static | false | No static middleware shown. |

Critical labels agree with the recorded high/critical classification on 36/36.
The 0/17 critical misses are a regression check. Perfect agreement is circular
evidence for accuracy. No model gain can be inferred. See [ADR 001](adr-001-eval-evidence.md).
