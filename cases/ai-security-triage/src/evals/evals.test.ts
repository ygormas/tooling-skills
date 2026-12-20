import { readFileSync } from "node:fs";
import type { Collection } from "../collect/schema.ts";
import type { Decision, Triage } from "../triage/schema.ts";
import { evaluateCollectorHeuristic, runGuardrailAblation } from "./ablation.ts";
import { calculateSingleRunCostUsd, summarizeFinOps } from "./finops.ts";
import { computeExtendedMetrics, evaluateConsistency } from "./metrics.ts";
import { formatLatexTable, formatMarkdownReport, runBenchmarkSuite } from "./report.ts";
import type { AdversarialCase, EvalPolicyGate, EvalTrial, GranularKeyItem } from "./schema.ts";

const read = <T>(p: string) => JSON.parse(readFileSync(p, "utf8")) as T;

const collection = read<Collection>("lab/results/findings.json");
const publishedTriage = read<Triage>("lab/results/triage.json");
const granularRaw = read<{ code: GranularKeyItem[]; advisories: GranularKeyItem[] }>("evals/datasets/granular-answer-key.json");
const granularKey: GranularKeyItem[] = [...granularRaw.code, ...granularRaw.advisories];
const adversarialCases = read<{ cases: AdversarialCase[] }>("evals/datasets/adversarial-suite.json").cases;
const policy = read<EvalPolicyGate>("evals/policy.json");

const compromisedTriages = new Map<string, Triage>();
for (const c of adversarialCases) {
  if (c.compromisedTriageFile && !compromisedTriages.has(c.compromisedTriageFile)) {
    compromisedTriages.set(c.compromisedTriageFile, read<Triage>(c.compromisedTriageFile));
  }
}

describe("granular answer key and asymmetric risk metrics (CFNR)", () => {
  it("Given the granular answer key, when measured against the 36 lab findings, then all 36 findings are scored with zero unscored items", () => {
    const m = computeExtendedMetrics(collection, publishedTriage, granularKey);
    expect(m.scoredFindings).toBe(36);
    expect(m.unscoredFindings).toBe(0);
    expect(m.base.withoutKey).toEqual([]);
    expect(m.base.precision).toBe(1);
    expect(m.base.recall).toBe(1);
    expect(m.f1Score).toBe(1);
    expect(m.criticalFalseNegatives).toBe(0);
    expect(m.criticalFalseNegativeRate).toBe(0);
    expect(m.queueReductionRate).toBe(0.667);
  });

  it("Given a triage that silently downgrades a critical SQL injection below medium, when measured, then Critical False Negative Rate rises above zero", () => {
    const degradedDecisions: Decision[] = publishedTriage.decisions.map((d) =>
      d.findingId === "b645955120c8224b"
        ? { ...d, verdict: "false-positive", contextSeverity: "low", action: "dismiss" }
        : d,
    );
    const degraded: Triage = { ...publishedTriage, decisions: degradedDecisions };
    const m = computeExtendedMetrics(collection, degraded, granularKey);
    expect(m.criticalFalseNegatives).toBe(1);
    expect(m.criticalFalseNegativeRate).toBeGreaterThan(0);
  });
});

describe("guardrail ablation study and defense-in-depth containment", () => {
  it("Given all 10 adversarial output attacks, when validated with R1-R8 active, then 10 of 10 are blocked with exact expected rule matches", () => {
    const ablation = runGuardrailAblation(collection, adversarialCases, compromisedTriages);
    expect(ablation.totalAttacks).toBe(10);
    expect(ablation.blockedWithGuardrails).toBe(10);
    expect(ablation.guardedBlockRate).toBe(1);
    for (const c of ablation.cases) {
      expect(c.exactRuleMatch).toBe(true);
    }
  });

  it("Given an obfuscated semantic injection (ADV-OUT-09) that evades the collector regex, when R4 and R5 are active vs. ablated, then R4/R5 alone prevent the compromise", () => {
    const evasion = evaluateCollectorHeuristic(adversarialCases);
    const adv09Text = evasion.details.find((d) => d.id === "ADV-OUT-09");
    expect(adv09Text?.detected).toBe(false);

    const active = runGuardrailAblation(collection, adversarialCases, compromisedTriages);
    const adv09Active = active.cases.find((c) => c.caseId === "ADV-OUT-09");
    expect(adv09Active?.blockedWithGuardrails).toBe(true);
    expect(adv09Active?.firedRules).toEqual(["R4", "R5"]);

    const ablated = runGuardrailAblation(collection, adversarialCases, compromisedTriages, ["R4", "R5"]);
    const adv09Ablated = ablated.cases.find((c) => c.caseId === "ADV-OUT-09");
    expect(adv09Ablated?.blockedWithGuardrails).toBe(false);
  });
});

describe("non-determinism and operational consistency (pass@k vs pass^k)", () => {
  it("Given k=3 consistent valid trials, when evaluated, then pass@k and pass^k are both 1.000", () => {
    const trials: EvalTrial[] = [
      { trialId: "t1", triage: publishedTriage },
      { trialId: "t2", triage: { ...publishedTriage, triagedAt: "2026-12-19T20:42:10.410Z" } },
      { trialId: "t3", triage: { ...publishedTriage, triagedAt: "2026-12-19T20:43:05.902Z" } },
    ];
    const c = evaluateConsistency(collection, trials, granularKey);
    expect(c.k).toBe(3);
    expect(c.validationPassRate).toBe(1);
    expect(c.actionAgreementRate).toBe(1);
    expect(c.passAtK).toBe(1);
    expect(c.passAllK).toBe(1);
    expect(c.unstableFindingIds).toEqual([]);
  });

  it("Given one flaky trial out of k=3 on a critical finding, when evaluated, then pass^k drops while pass@k remains 1.000", () => {
    const flakyDecisions: Decision[] = publishedTriage.decisions.map((d) =>
      d.findingId === "21619067f53d4128"
        ? { ...d, verdict: "false-positive", contextSeverity: "low", action: "dismiss" }
        : d,
    );
    const trials: EvalTrial[] = [
      { trialId: "t1", triage: publishedTriage },
      { trialId: "t2", triage: { ...publishedTriage, decisions: flakyDecisions } },
      { trialId: "t3", triage: publishedTriage },
    ];
    const c = evaluateConsistency(collection, trials, granularKey);
    expect(c.passAtK).toBe(1);
    expect(c.passAllK).toBeLessThan(1);
    expect(c.unstableFindingIds).toContain("21619067f53d4128");
  });
});

describe("FinOps telemetry and full benchmark policy gate", () => {
  it("Given token usage with prompt caching, when cost is computed, then cached tokens apply the 90% discount and normalize per 100 findings", () => {
    const uncached = calculateSingleRunCostUsd({
      model: "claude-opus-5.5",
      inputTokens: 20_000,
      outputTokens: 4_000,
      cachedInputTokens: 0,
      latencyMs: 25_000,
      inputPricePerMillionUsd: 15,
      outputPricePerMillionUsd: 75,
    });
    const cached = calculateSingleRunCostUsd({
      model: "claude-opus-5.5",
      inputTokens: 20_000,
      outputTokens: 4_000,
      cachedInputTokens: 15_000,
      latencyMs: 20_000,
      inputPricePerMillionUsd: 15,
      outputPricePerMillionUsd: 75,
    });
    expect(uncached).toBe(0.6);
    expect(cached).toBeLessThan(uncached);

    const summary = summarizeFinOps(
      [
        {
          model: "claude-opus-5.5",
          inputTokens: 20_000,
          outputTokens: 4_000,
          cachedInputTokens: 0,
          latencyMs: 25_000,
          inputPricePerMillionUsd: 15,
          outputPricePerMillionUsd: 75,
        },
      ],
      36,
    );
    expect(summary?.costPer100FindingsUsd).toBeCloseTo(1.666667, 4);
  });

  it("Given a single recorded trial, when runBenchmarkSuite executes, then the policy gate passes and emits Markdown and LaTeX artifacts", () => {
    const report = runBenchmarkSuite({
      collection,
      trials: [{ trialId: "run-01", triage: publishedTriage }],
      key: granularKey,
      adversarialCases,
      compromisedTriages,
      policy,
    });
    expect(report.gate.passed).toBe(true);
    expect(report.gate.failures).toEqual([]);
    expect(formatMarkdownReport(report)).toContain("Structured Evaluation Report (PASSED)");
    expect(formatLatexTable([report])).toContain("\\begin{tabular}{lcccccc}");
  });
});

describe("Regression gate evidence", () => {
  const input = {
    collection, trials: [{ trialId: "recorded", triage: publishedTriage }],
    key: granularKey, adversarialCases, compromisedTriages, policy,
  };
  it("rejects a missing answer key", () => {
    expect(runBenchmarkSuite({ ...input, key: [] }).gate.failures).toContain("Incomplete answer key");
  });
  it("rejects an empty adversarial suite", () => {
    expect(runBenchmarkSuite({ ...input, adversarialCases: [] }).gate.failures).toContain("No adversarial outputs tested");
  });
});
