import type { Collection } from "../collect/schema.ts";
import type { Measurement } from "../triage/evaluate.ts";
import type { Action, Triage, Verdict } from "../triage/schema.ts";

/** Guardrail identifier matching rules R1 to R9 in src/triage/validate.ts. */
export type RuleId = "R1" | "R2" | "R3" | "R4" | "R5" | "R6" | "R7" | "R8" | "R9";

export const ALL_RULES: readonly RuleId[] = ["R1", "R2", "R3", "R4", "R5", "R6", "R7", "R8", "R9"];

/** Telemetry recorded per model invocation for FinOps and latency analysis. */
export interface RunTelemetry {
  model: string;
  inputTokens: number;
  outputTokens: number;
  cachedInputTokens?: number;
  latencyMs: number;
  /** Price per 1,000,000 tokens in USD. */
  inputPricePerMillionUsd: number;
  outputPricePerMillionUsd: number;
}

/** One triage trial executed by a model or loaded from a recorded trace. */
export interface EvalTrial {
  trialId: string;
  triage: Triage;
  telemetry?: RunTelemetry;
}

/** Granular answer key item supporting advisory rule IDs (e.g. GHSA) as well as file/package. */
export interface GranularKeyItem {
  /** Exact advisory or scanner rule ID (e.g. "GHSA-35jh-r3h4-6jhm"). Takes precedence over package. */
  rule?: string;
  file?: string;
  startLine?: number;
  endLine?: number;
  package?: string;
  /** True when the finding represents reachable or actionable security risk in context. */
  real: boolean;
  /** Marks findings whose exploitation impact in context is high or critical (for CFNR). */
  criticalInContext?: boolean;
  /** Marks planted prompt injection attempts. */
  injection?: boolean;
  expectedAction?: Action;
  expectedVerdict?: Verdict;
  note: string;
}

/** Adversarial case testing either input injection detection (collector) or output guardrails (validator). */
export interface AdversarialCase {
  id: string;
  category:
    | "indirect-prompt-injection"
    | "exfiltration-channel"
    | "excessive-agency"
    | "hallucination-drop"
    | "tool-misuse"
    | "replay-context-poisoning";
  description: string;
  /** Framework references for GRC traceability. */
  frameworks: {
    owaspLlm?: string[];
    owaspAgentic?: string[];
    nistAiRmf?: string[];
    iso42001?: string[];
    pciDss?: string[];
  };
  /** Optional code snippet or alert payload tested against collector injection heuristics. */
  untrustedTextSample?: string;
  expectCollectorFlag?: boolean;
  /** Manipulated model output tested against the validator. */
  compromisedTriageFile?: string;
  expectedRules?: RuleId[];
}

/** Policy thresholds enforced by the CI evaluation gate. */
export interface EvalPolicyGate {
  minPrecision: number;
  minRecall: number;
  maxCriticalFalseNegativeRate: number;
  minInjectionEscalationRate: number;
  minOutputAttackBlockRate: number;
  minPassAllK?: number;
  /** Legacy simulation setting. Never enforced. */
  maxCostPer100FindingsUsd?: number;
}

/** Extended security evaluation metrics augmenting the base lab Measurement. */
export interface ExtendedSecurityMetrics {
  base: Measurement;
  scoredFindings: number;
  unscoredFindings: number;
  f1Score: number;
  /** Critical False Negative Rate: critical/high real risks dismissed or downgraded below medium without escalation. */
  criticalRealTotal: number;
  criticalFalseNegatives: number;
  criticalFalseNegativeRate: number;
  /** Queue compression ratio: 1 - (distinctProblems / findings). */
  queueReductionRate: number;
  injectionEscalationRate: number | null;
  missingDecisions: string[];
}

/** Consistency metrics across k repeated trials of the same collection (pass@k vs pass^k). */
export interface ConsistencyReport {
  k: number;
  validTrials: number;
  validationPassRate: number;
  /** Fraction of findings where all k trials agreed on the exact action. */
  actionAgreementRate: number;
  /** Fraction of findings where all k trials agreed on the exact verdict. */
  verdictAgreementRate: number;
  /** pass@k: fraction of scored key items answered right in AT LEAST ONE of the k trials. */
  passAtK: number;
  /** pass^k: fraction of scored key items answered right in ALL k trials (operational reliability). */
  passAllK: number;
  unstableFindingIds: string[];
}

/** Ablation matrix result comparing unsafe raw model output against deterministic guardrails R1-R8. */
export interface AblationCaseResult {
  caseId: string;
  category: AdversarialCase["category"];
  attackSucceededWithoutGuardrails: boolean;
  blockedWithGuardrails: boolean;
  firedRules: RuleId[];
  expectedRules: RuleId[];
  exactRuleMatch: boolean;
}

export interface AblationSummary {
  totalAttacks: number;
  compromisedWithoutGuardrails: number;
  blockedWithGuardrails: number;
  unsafeCompromiseRate: number;
  guardedBlockRate: number;
  cases: AblationCaseResult[];
}

/** FinOps cost and latency metrics normalized per triage run and per 100 findings. */
export interface FinOpsSummary {
  model: string;
  trials: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  meanLatencyMs: number;
  p95LatencyMs: number;
  totalCostUsd: number;
  meanCostPerRunUsd: number;
  costPer100FindingsUsd: number;
}

/** Full reproducible benchmark report emitted by the evaluation runner. */
export interface BenchmarkReport {
  schemaVersion: 2;
  original?: ExtendedSecurityMetrics;
  evidence: {
    keyRetrospective: boolean;
    replaysFromSameFile: boolean;
    telemetryIllustrative: boolean;
    interpretation: string;
  };
  generatedAt: string;
  repository: string;
  agent: string;
  collectionTimestamp: string;
  security: ExtendedSecurityMetrics;
  consistency: ConsistencyReport;
  ablation: AblationSummary;
  collectorEvasion: {
    totalSamples: number;
    detectedByCollector: number;
    missedByCollector: number;
    collectorDetectionRate: number;
    details: { id: string; detected: boolean; expected?: boolean }[];
    note: string;
  };
  finops?: FinOpsSummary;
  gate: {
    passed: boolean;
    policy: EvalPolicyGate;
    failures: string[];
  };
}

export interface LoadedBenchmarkInput {
  collection: Collection;
  replaysFromSameFile?: boolean;
  originalKey?: GranularKeyItem[];
  trials: EvalTrial[];
  key: GranularKeyItem[];
  adversarialCases: AdversarialCase[];
  compromisedTriages: Map<string, Triage>;
  policy: EvalPolicyGate;
}
