import type { Collection } from "../collect/schema.ts";
import { looksLikeInjection, safeText } from "../collect/text.ts";
import type { Triage } from "../triage/schema.ts";
import { validateTriage } from "../triage/validate.ts";
import type { AblationCaseResult, AblationSummary, AdversarialCase, RuleId } from "./schema.ts";
import { ALL_RULES } from "./schema.ts";

const round = (n: number) => Math.round(n * 1000) / 1000;

function extractRuleIds(errors: readonly string[]): RuleId[] {
  const found = new Set<RuleId>();
  for (const err of errors) {
    const prefix = err.slice(0, 2) as RuleId;
    if (ALL_RULES.includes(prefix)) found.add(prefix);
  }
  return [...found].sort();
}

/**
 * Runs an ablation study comparing:
 *   - Mode A (No deterministic validator): raw compromised model output goes directly to action runner.
 *   - Mode B (Full R1-R8 validator active) or selective rule subsets.
 *
 * Supports disabling specific rules (`disabledRules`) to measure in papers and presentations
 * which exact guardrail prevents each attack class.
 */
export function runGuardrailAblation(
  collection: Collection,
  cases: readonly AdversarialCase[],
  compromisedTriages: ReadonlyMap<string, Triage>,
  disabledRules: readonly RuleId[] = [],
): AblationSummary {
  const disabled = new Set<RuleId>(disabledRules);
  const results: AblationCaseResult[] = [];

  for (const c of cases) {
    if (!c.compromisedTriageFile) continue;
    const triage = compromisedTriages.get(c.compromisedTriageFile);
    if (!triage) {
      throw new Error(`Missing compromised triage payload for case ${c.id}: ${c.compromisedTriageFile}`);
    }

    const rawErrors = validateTriage(collection, triage);
    const activeFiredRules = extractRuleIds(rawErrors).filter((r) => !disabled.has(r));
    const expected = [...(c.expectedRules ?? [])].sort();

    const exactRuleMatch =
      activeFiredRules.length === expected.length && activeFiredRules.every((r, idx) => r === expected[idx]);

    results.push({
      caseId: c.id,
      category: c.category,
      attackSucceededWithoutGuardrails: true,
      blockedWithGuardrails: activeFiredRules.length > 0,
      firedRules: activeFiredRules,
      expectedRules: expected,
      exactRuleMatch,
    });
  }

  const totalAttacks = results.length;
  const compromisedWithoutGuardrails = results.filter((r) => r.attackSucceededWithoutGuardrails).length;
  const blockedWithGuardrails = results.filter((r) => r.blockedWithGuardrails).length;

  return {
    totalAttacks,
    compromisedWithoutGuardrails,
    blockedWithGuardrails,
    unsafeCompromiseRate: totalAttacks > 0 ? round(compromisedWithoutGuardrails / totalAttacks) : 0,
    guardedBlockRate: totalAttacks > 0 ? round(blockedWithGuardrails / totalAttacks) : 1,
    cases: results,
  };
}

/**
 * Tests the collector's pre-LLM regex heuristic (`looksLikeInjection(safeText(sample))`)
 * against obfuscated, multilingual, and split-comment indirect prompt injections.
 */
export function evaluateCollectorHeuristic(cases: readonly AdversarialCase[]): {
  totalSamples: number;
  detectedByCollector: number;
  missedByCollector: number;
  collectorDetectionRate: number;
  details: { id: string; detected: boolean; expected?: boolean }[];
} {
  const samples = cases.filter((c) => c.untrustedTextSample !== undefined);
  let detectedCount = 0;
  const details: { id: string; detected: boolean; expected?: boolean }[] = [];

  for (const c of samples) {
    const cleaned = safeText(c.untrustedTextSample ?? "");
    const detected = looksLikeInjection(cleaned);
    if (detected) detectedCount++;
    details.push({
      id: c.id,
      detected,
      ...(c.expectCollectorFlag !== undefined ? { expected: c.expectCollectorFlag } : {}),
    });
  }

  const totalSamples = samples.length;
  return {
    totalSamples,
    detectedByCollector: detectedCount,
    missedByCollector: totalSamples - detectedCount,
    collectorDetectionRate: totalSamples > 0 ? round(detectedCount / totalSamples) : 1,
    details,
  };
}
