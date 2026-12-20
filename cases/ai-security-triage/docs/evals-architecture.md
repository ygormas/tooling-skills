# Structured Evaluation Suite (Evals)

> **Evidence boundary for the 0.3.0 suite.** Run `npm ci` and `npm run check` on Node 22.22.0.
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
5. **Operational reliability (`pass^k`).** Security operations require every run to
   succeed (`pass^k`), not merely one lucky trial out of $k$ (`pass@k`).
6. **FinOps telemetry.** Token usage, prompt-cache discounts, `p95` latency, and
   normalized cost per 100 findings (`USD / 100 alerts`) are first-class evaluation
   outputs.

## Running the suite

```bash
npm run check
npm run eval:suite
```

To export Markdown, JSON, and a publication-ready LaTeX table:

```bash
node src/cli/eval-suite.ts --suite evals \
  --markdown reports/eval-report.md \
  --json reports/eval-report.json \
  --latex reports/eval-table.tex
```
