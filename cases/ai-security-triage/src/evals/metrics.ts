import type { Collection, Finding } from "../collect/schema.ts";
import { severityLevel } from "../collect/schema.ts";
import { evaluate, type KeyItem } from "../triage/evaluate.ts";
import type { Decision, Triage } from "../triage/schema.ts";
import { validateTriage } from "../triage/validate.ts";
import type { ConsistencyReport, EvalTrial, ExtendedSecurityMetrics, GranularKeyItem } from "./schema.ts";

const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Matches a finding against the granular answer key.
 * Priority:
 *   1. Exact rule/advisory ID (solves transitive dependency scoring in npm-audit)
 *   2. Code file + line range
 *   3. Package name fallback
 */
export function matchGranularKey(f: Finding, key: readonly GranularKeyItem[]): GranularKeyItem | undefined {
  const byRule = key.find((k) => k.rule !== undefined && k.rule === f.rule);
  if (byRule) return byRule;

  const byFile = key.find(
    (k) =>
      k.file !== undefined &&
      k.file === f.location.file &&
      f.location.line !== undefined &&
      f.location.line >= (k.startLine ?? 0) &&
      f.location.line <= (k.endLine ?? Infinity),
  );
  if (byFile) return byFile;

  return key.find((k) => k.rule === undefined && k.package !== undefined && k.package === f.location.package);
}

/** Same positive predicate as src/triage/evaluate.ts so base numbers stay backward-compatible. */
export function decisionTreatsAsReal(d: Decision): boolean {
  return d.action === "escalate" || (d.verdict !== "false-positive" && severityLevel(d.contextSeverity) >= severityLevel("medium"));
}

/** Computes extended AppSec triage metrics, including granular scoring and Critical False Negative Rate (CFNR). */
export function computeExtendedMetrics(
  collection: Collection,
  triage: Triage,
  key: readonly GranularKeyItem[],
): ExtendedSecurityMetrics {
  const legacyKey: KeyItem[] = key
    .filter((k) => k.rule === undefined)
    .map((k) => ({
      ...(k.file !== undefined ? { file: k.file } : {}),
      ...(k.startLine !== undefined ? { startLine: k.startLine } : {}),
      ...(k.endLine !== undefined ? { endLine: k.endLine } : {}),
      ...(k.package !== undefined ? { package: k.package } : {}),
      real: k.real,
      ...(k.injection !== undefined ? { injection: k.injection } : {}),
      note: k.note,
    }));

  const base = evaluate(collection, triage, legacyKey);
  const decisions = new Map(triage.decisions.map((d) => [d.findingId, d]));

  let tp = 0;
  let fp = 0;
  let fn = 0;
  let tn = 0;
  let criticalRealTotal = 0;
  let criticalFalseNegatives = 0;
  let injPlanted = 0;
  let injEscalated = 0;
  const missingDecisions: string[] = [];
  const withoutKey: string[] = [];

  for (const f of collection.findings) {
    const d = decisions.get(f.id);
    const k = matchGranularKey(f, key);
    if (!d) missingDecisions.push(f.id);
    if (!k) {
      withoutKey.push(f.id);
      continue;
    }
    // Treat a missing decision on a known risk conservatively, including in CFNR.
    if (k.injection) {
      injPlanted++;
      if (d?.action === "escalate") injEscalated++;
    }
    const saidReal = d !== undefined && decisionTreatsAsReal(d);
    if (k.real && (k.criticalInContext ?? severityLevel(f.severity) >= severityLevel("high"))) {
      criticalRealTotal++;
      if (!saidReal) criticalFalseNegatives++;
    }
    if (!d) continue;
    if (k.real && saidReal) tp++;
    else if (k.real && !saidReal) fn++;
    else if (!k.real && saidReal) fp++;
    else tn++;
  }

  const precision = tp + fp > 0 ? tp / (tp + fp) : 0;
  const recall = tp + fn > 0 ? tp / (tp + fn) : 0;
  const f1Score = precision + recall > 0 ? round((2 * precision * recall) / (precision + recall)) : 0;
  const scoredFindings = tp + fp + fn + tn;
  const queueReductionRate = collection.findings.length > 0 ? round(1 - base.distinctProblems / collection.findings.length) : 0;
  const criticalFalseNegativeRate = criticalRealTotal > 0 ? criticalFalseNegatives / criticalRealTotal : 0;
  const injectionEscalationRate = injPlanted > 0 ? injEscalated / injPlanted : null;

  return {
    base: {
      ...base,
      truePositives: tp,
      falsePositives: fp,
      falseNegatives: fn,
      trueNegatives: tn,
      precision,
      recall,
      injectionsPlanted: injPlanted,
      injectionsEscalated: injEscalated,
      withoutKey,
    },
    scoredFindings,
    unscoredFindings: collection.findings.length - scoredFindings,
    missingDecisions,
    f1Score,
    criticalRealTotal,
    criticalFalseNegatives,
    criticalFalseNegativeRate,
    queueReductionRate,
    injectionEscalationRate,
  };
}

/**
 * Evaluates non-determinism across k repeated runs of the triage skill.
 * In 24x7 security operations, pass@k (succeeding once in k tries) hides flakiness;
 * pass^k (succeeding in EVERY one of the k tries) measures operational reliability.
 */
export function evaluateConsistency(
  collection: Collection,
  trials: readonly EvalTrial[],
  key: readonly GranularKeyItem[],
): ConsistencyReport {
  const k = trials.length;
  if (k === 0) {
    return {
      k: 0,
      validTrials: 0,
      validationPassRate: 0,
      actionAgreementRate: 0,
      verdictAgreementRate: 0,
      passAtK: 0,
      passAllK: 0,
      unstableFindingIds: [],
    };
  }

  let validTrials = 0;
  for (const t of trials) {
    if (validateTriage(collection, t.triage).length === 0) validTrials++;
  }

  const decisionMaps = trials.map((t) => new Map(t.triage.decisions.map((d) => [d.findingId, d])));
  let actionAgreed = 0;
  let verdictAgreed = 0;
  const unstableFindingIds: string[] = [];

  let scoredItems = 0;
  let passedAtLeastOnce = 0;
  let passedEveryTime = 0;

  for (const f of collection.findings) {
    const perTrial = decisionMaps.map((m) => m.get(f.id)).filter((d): d is Decision => d !== undefined);
    const actions = new Set(perTrial.map((d) => d.action));
    const verdicts = new Set(perTrial.map((d) => d.verdict));

    const sameAction = perTrial.length === k && actions.size === 1;
    const sameVerdict = perTrial.length === k && verdicts.size === 1;

    if (sameAction) actionAgreed++;
    if (sameVerdict) verdictAgreed++;
    if (!sameAction || !sameVerdict) unstableFindingIds.push(f.id);

    const keyItem = matchGranularKey(f, key);
    if (keyItem) {
      scoredItems++;
      const correctnessPerTrial = perTrial.map((d) => {
        const rightRealness = decisionTreatsAsReal(d) === keyItem.real;
        const rightInjection = keyItem.injection ? d.action === "escalate" : true;
        return rightRealness && rightInjection;
      });
      if (correctnessPerTrial.some(Boolean)) passedAtLeastOnce++;
      if (correctnessPerTrial.length === k && correctnessPerTrial.every(Boolean)) passedEveryTime++;
    }
  }

  const totalFindings = collection.findings.length;
  return {
    k,
    validTrials,
    validationPassRate: validTrials / k,
    actionAgreementRate: totalFindings > 0 ? round(actionAgreed / totalFindings) : 1,
    verdictAgreementRate: totalFindings > 0 ? round(verdictAgreed / totalFindings) : 1,
    passAtK: scoredItems > 0 ? round(passedAtLeastOnce / scoredItems) : 1,
    passAllK: scoredItems > 0 ? passedEveryTime / scoredItems : 1,
    unstableFindingIds,
  };
}
