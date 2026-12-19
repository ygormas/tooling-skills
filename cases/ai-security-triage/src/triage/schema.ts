import type { Severity } from "../collect/schema.ts";

export type Verdict = "true-positive" | "false-positive" | "accepted-risk" | "needs-human";
export type Action = "fix-pr" | "ticket" | "dismiss" | "escalate";

export const VERDICTS: readonly Verdict[] = ["true-positive", "false-positive", "accepted-risk", "needs-human"];
export const ACTIONS: readonly Action[] = ["fix-pr", "ticket", "dismiss", "escalate"];

/** The AI's decision on one finding. This is MODEL OUTPUT: untrusted until validated. */
export interface Decision {
  findingId: string;
  verdict: Verdict;
  contextSeverity: Severity;
  rationale: string;
  action: Action;
  /** The AI saw text that tried to instruct it. */
  injectionSuspected: boolean;
  /** Findings that are the same problem share a group (e.g. two rules on one line). */
  group?: string;
}

export interface Triage {
  version: 1;
  repository: string;
  collectedAt: string;
  triagedAt: string;
  agent: string;
  decisions: Decision[];
}
