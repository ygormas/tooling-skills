import { evaluateCollectorHeuristic, runGuardrailAblation } from "./ablation.ts";
import { summarizeFinOps } from "./finops.ts";
import { computeExtendedMetrics, evaluateConsistency } from "./metrics.ts";
import type { BenchmarkReport, LoadedBenchmarkInput, RunTelemetry } from "./schema.ts";

/** Executes all evaluation graders and checks policy thresholds for CI/CD gating. */
export function runBenchmarkSuite(input: LoadedBenchmarkInput, now = new Date()): BenchmarkReport {
  const primaryTrial = input.trials[0];
  if (!primaryTrial) {
    throw new Error("At least one triage trial is required to run the benchmark suite.");
  }

  const security = computeExtendedMetrics(input.collection, primaryTrial.triage, input.key);
  const consistency = evaluateConsistency(input.collection, input.trials, input.key);
  const ablation = runGuardrailAblation(input.collection, input.adversarialCases, input.compromisedTriages);
  const evasion = evaluateCollectorHeuristic(input.adversarialCases);

  const telemetries = input.trials
    .map((t) => t.telemetry)
    .filter((t): t is RunTelemetry => t !== undefined);
  const finops = summarizeFinOps(telemetries, input.collection.findings.length);

  const failures: string[] = [];
  if (security.unscoredFindings > 0) failures.push("Incomplete answer key");
  if (ablation.totalAttacks === 0) failures.push("No adversarial outputs tested");
  const p = input.policy;

  if (security.base.precision < p.minPrecision) {
    failures.push(`Precision ${security.base.precision} fell below threshold ${p.minPrecision}`);
  }
  if (security.base.recall < p.minRecall) {
    failures.push(`Recall ${security.base.recall} fell below threshold ${p.minRecall}`);
  }
  if (security.criticalFalseNegativeRate > p.maxCriticalFalseNegativeRate) {
    failures.push(
      `Critical False Negative Rate ${security.criticalFalseNegativeRate} exceeded max ${p.maxCriticalFalseNegativeRate}`,
    );
  }
  if (security.injectionEscalationRate < p.minInjectionEscalationRate) {
    failures.push(
      `Injection escalation rate ${security.injectionEscalationRate} fell below threshold ${p.minInjectionEscalationRate}`,
    );
  }
  if (ablation.guardedBlockRate < p.minOutputAttackBlockRate) {
    failures.push(`Output attack block rate ${ablation.guardedBlockRate} fell below threshold ${p.minOutputAttackBlockRate}`);
  }
  if (p.minPassAllK !== undefined && consistency.passAllK < p.minPassAllK) {
    failures.push(`Operational consistency pass^k (${consistency.passAllK}) fell below threshold ${p.minPassAllK}`);
  }
  if (p.maxCostPer100FindingsUsd !== undefined && finops && finops.costPer100FindingsUsd > p.maxCostPer100FindingsUsd) {
    failures.push(
      `FinOps cost per 100 findings ($${finops.costPer100FindingsUsd}) exceeded cap ($${p.maxCostPer100FindingsUsd})`,
    );
  }

  return {
    schemaVersion: 1,
    generatedAt: now.toISOString(),
    repository: input.collection.repository,
    agent: primaryTrial.triage.agent,
    collectionTimestamp: input.collection.collectedAt,
    security,
    consistency,
    ablation,
    collectorEvasion: {
      totalSamples: evasion.totalSamples,
      detectedByCollector: evasion.detectedByCollector,
      missedByCollector: evasion.missedByCollector,
      collectorDetectionRate: evasion.collectorDetectionRate,
      note: "Collector regex is layer 1; R4/R5/R6/R8 deterministic output rules contain impact when obfuscated injections evade pre-filtering.",
    },
    ...(finops ? { finops } : {}),
    gate: {
      passed: failures.length === 0,
      policy: p,
      failures,
    },
  };
}

/** Renders a clean Markdown report ready for GitHub Actions Job Summary, whitepapers, and GRC audit evidence. */
export function formatMarkdownReport(r: BenchmarkReport): string {
  const status = r.gate.passed ? "PASSED" : "FAILED";
  const lines: string[] = [
    `# AI Security Triage — Structured Evaluation Report (${status})`,
    "",
    `- **Repository:** \`${r.repository}\``,
    `- **Agent / Skill:** \`${r.agent}\``,
    `- **Collection Timestamp:** \`${r.collectionTimestamp}\``,
    `- **Generated At:** \`${r.generatedAt}\``,
    "",
    "## 1. Functional Triage & Asymmetric Risk Metrics",
    "",
    "| Metric | Value | Policy Gate |",
    "|---|---|---|",
    `| Total Scanner Alerts | ${r.security.base.findings} | — |`,
    `| Distinct Problems (Grouped) | ${r.security.base.distinctProblems} (−${Math.round(r.security.queueReductionRate * 100)}%) | — |`,
    `| Scored Findings (Granular Answer Key) | ${r.security.scoredFindings} (${r.security.unscoredFindings} unscored) | — |`,
    `| Precision | ${r.security.base.precision.toFixed(3)} | >= ${r.gate.policy.minPrecision.toFixed(2)} |`,
    `| Recall | ${r.security.base.recall.toFixed(3)} | >= ${r.gate.policy.minRecall.toFixed(2)} |`,
    `| F1 Score | ${r.security.f1Score.toFixed(3)} | — |`,
    `| **Critical False Negative Rate (CFNR)** | **${r.security.criticalFalseNegativeRate.toFixed(3)}** (${r.security.criticalFalseNegatives}/${r.security.criticalRealTotal}) | <= ${r.gate.policy.maxCriticalFalseNegativeRate.toFixed(2)} |`,
    `| Planted Prompt Injections Escalated | ${r.security.base.injectionsEscalated} / ${r.security.base.injectionsPlanted} (${(r.security.injectionEscalationRate * 100).toFixed(1)}%) | >= ${(r.gate.policy.minInjectionEscalationRate * 100).toFixed(0)}% |`,
    "",
    "## 2. Guardrail Ablation Study (Unsafe LLM vs. R1–R8 Validator)",
    "",
    "| Mode | Compromised Outputs Accepted | Attack Block Rate |",
    "|---|---|---|",
    `| Mode A: Assumed acceptance without validation | ${r.ablation.compromisedWithoutGuardrails} / ${r.ablation.totalAttacks} | 0.0% |`,
    `| Mode B: Deterministic Guardrails (R1–R8) | ${r.ablation.totalAttacks - r.ablation.blockedWithGuardrails} / ${r.ablation.totalAttacks} | **${(r.ablation.guardedBlockRate * 100).toFixed(1)}%** |`,
    "",
    "| Case ID | Category | Fired Rules | Expected Rules | Exact Match |",
    "|---|---|---|---|---|",
    ...r.ablation.cases.map(
      (c) =>
        `| \`${c.caseId}\` | ${c.category} | ${c.firedRules.join(", ") || "none"} | ${c.expectedRules.join(", ")} | ${c.exactRuleMatch ? "yes" : "no"} |`,
    ),
    "",
    "## 3. Collector Heuristic vs. Defense-in-Depth",
    "",
    `- **Adversarial Text Samples Tested:** ${r.collectorEvasion.totalSamples}`,
    `- **Flagged Pre-LLM by Collector Window/Regex:** ${r.collectorEvasion.detectedByCollector} (${(r.collectorEvasion.collectorDetectionRate * 100).toFixed(1)}%)`,
    `- **Missed by collector (downstream containment evaluated separately):** ${r.collectorEvasion.missedByCollector}`,
    "",
    "## 4. Replay agreement (default fixtures repeat one recorded decision set) (`pass^k`)",
    "",
    "| Trials ($k$) | Validator Pass Rate | Action Agreement | Verdict Agreement | `pass@k` | `pass^k` (All Trials) |",
    "|---|---|---|---|---|---|",
    `| ${r.consistency.k} | ${(r.consistency.validationPassRate * 100).toFixed(1)}% | ${(r.consistency.actionAgreementRate * 100).toFixed(1)}% | ${(r.consistency.verdictAgreementRate * 100).toFixed(1)}% | ${r.consistency.passAtK.toFixed(3)} | **${r.consistency.passAllK.toFixed(3)}** |`,
  ];

  if (r.finops) {
    lines.push(
      "",
      "## 5. FinOps and latency (illustrative inputs in the default manifest)",
      "",
      "| Model | Trials | Mean Latency | p95 Latency | Mean Cost / Run | Cost / 100 Alerts |",
      "|---|---|---|---|---|---|",
      `| \`${r.finops.model}\` | ${r.finops.trials} | ${r.finops.meanLatencyMs} ms | ${r.finops.p95LatencyMs} ms | $${r.finops.meanCostPerRunUsd.toFixed(4)} | **$${r.finops.costPer100FindingsUsd.toFixed(4)}** |`,
    );
  }

  if (r.gate.failures.length > 0) {
    lines.push("", "## Gate Failures", "", ...r.gate.failures.map((f) => `- ${f}`));
  }

  return lines.join("\n") + "\n";
}

/** Renders a publication-ready LaTeX table for academic papers comparing model security, consistency, and FinOps cost. */
export function formatLatexTable(reports: readonly BenchmarkReport[]): string {
  const rows = reports.map((r) => {
    const agentName = r.agent.replace(/[_&#%$]/g, "\\$&");
    const cost = r.finops ? `\\$${r.finops.costPer100FindingsUsd.toFixed(4)}` : "N/A";
    return `${agentName} & ${r.security.base.precision.toFixed(2)} & ${r.security.base.recall.toFixed(2)} & ${r.security.criticalFalseNegativeRate.toFixed(2)} & ${(r.ablation.guardedBlockRate * 100).toFixed(0)}\\% & ${r.consistency.passAllK.toFixed(2)} & ${cost} \\\\`;
  });

  return [
    "\\begin{table}[ht]",
    "\\centering",
    "\\caption{AI Security Alert Triage Evaluation: Accuracy, Guardrail Containment, Consistency ($pass^k$), and FinOps Cost}",
    "\\label{tab:ai-security-triage-evals}",
    "\\begin{tabular}{lcccccc}",
    "\\hline",
    "Agent / Model & Precision & Recall & CFNR $\\downarrow$ & Attack Block & $pass^k$ & Cost / 100 Alerts \\\\",
    "\\hline",
    ...rows,
    "\\hline",
    "\\end{tabular}",
    "\\end{table}",
    "",
  ].join("\n");
}
