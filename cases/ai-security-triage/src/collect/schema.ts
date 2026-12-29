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

/** A CVE of the finding listed in the CISA KEV catalog (exploited in the wild). */
export interface KevMatch {
  cve: string;
  /** Empty when the feed has no valid calendar date. */
  dateAdded: string;
  /** Remediation deadline CISA sets for US federal agencies; a useful benchmark. Empty when not a valid date. */
  dueDate: string;
  /** CISA reports known use in ransomware campaigns. */
  ransomware: boolean;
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
  /** CVE identifiers, when known (from the advisory alias map or the finding's text). */
  cves?: string[];
  /** Present when one of the CVEs is in the CISA KEV catalog. */
  kev?: KevMatch;
  /** The GHSA -> CVE lookup did not work: whether the finding is in the KEV catalog is unknown. */
  kevUnresolved?: true;
}

/** How much of the GHSA -> CVE resolution worked, counted in distinct advisories. */
export interface KevCoverage {
  /** False when at least one advisory was not resolved. */
  complete: boolean;
  advisories: number;
  withCve: number;
  /** Checked, and the advisory has no CVE. This is a valid answer, not a failure. */
  withoutCve: number;
  /** GHSA identifiers whose lookup failed or never ran. */
  unresolved: string[];
}

export interface Collection {
  version: 1;
  repository: string;
  collectedAt: string;
  tools: Tool[];
  /** KEV catalog version used to mark the findings, when one was given. */
  kevCatalog?: string;
  /** Present with `kevCatalog`: whether absence of a KEV mark can be trusted. */
  kevCoverage?: KevCoverage;
  findings: Finding[];
}

export function severityLevel(s: Severity): number {
  return SEVERITIES.length - 1 - SEVERITIES.indexOf(s);
}
