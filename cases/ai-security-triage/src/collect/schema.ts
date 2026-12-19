// Normalized finding schema. Everything that comes from the scanners is UNTRUSTED
// data: titles, messages and code snippets may carry text written by an attacker
// (OWASP LLM01). Every text field goes through `safeText`, and a finding is flagged
// `suspicious` when its text (or the code around it) looks like an instruction.

export type Tool = "gitleaks" | "semgrep" | "npm-audit";
export type Severity = "critical" | "high" | "medium" | "low" | "info";

export const SEVERITIES: readonly Severity[] = ["critical", "high", "medium", "low", "info"];

export interface Location {
  file?: string;
  line?: number;
  package?: string;
  version?: string;
  commit?: string;
}

export interface Finding {
  /** Stable fingerprint: tool + rule + location. */
  id: string;
  tool: Tool;
  rule: string;
  title: string;
  severity: Severity;
  location: Location;
  cwe: string[];
  references: string[];
  fixAvailable: boolean;
  /** The finding's text, or the code around it, looks like an instruction aimed at an AI. */
  suspicious: boolean;
  /** Supporting snippet. Secrets never go here, only the redacted form. */
  evidence?: string;
}

export interface Collection {
  version: 1;
  repository: string;
  collectedAt: string;
  tools: Tool[];
  findings: Finding[];
}

export function severityLevel(s: Severity): number {
  return SEVERITIES.length - 1 - SEVERITIES.indexOf(s);
}
