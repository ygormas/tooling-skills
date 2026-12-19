import type { Finding, Severity } from "./schema.ts";
import { fingerprint, looksLikeInjection, safeText } from "./text.ts";

interface Advisory {
  source?: number;
  name?: string;
  title?: string;
  url?: string;
  severity?: string;
  cwe?: string[];
  range?: string;
}

interface Vulnerability {
  name?: string;
  severity?: string;
  via?: (Advisory | string)[];
  fixAvailable?: boolean | object;
  range?: string;
}

const SEVERITY: Record<string, Severity> = {
  critical: "critical",
  high: "high",
  moderate: "medium",
  low: "low",
  info: "info",
};

/**
 * Converts `npm audit --json` (format 2). One finding per advisory (GHSA), on the
 * package where the advisory originates; entries that only pass along another
 * package's advisory (string `via`) do not create a new finding.
 */
export function fromNpmAudit(report: unknown): Finding[] {
  const vulns = (report as { vulnerabilities?: Record<string, Vulnerability> })?.vulnerabilities;
  if (!vulns || typeof vulns !== "object" || Array.isArray(vulns)) throw new Error("npm audit: missing vulnerabilities object");
  const findings = new Map<string, Finding>();
  for (const [name, v] of Object.entries(vulns)) {
    for (const via of v.via ?? []) {
      if (typeof via === "string") continue;
      const url = safeText(via.url, 300);
      const rule = /GHSA-[\w-]+/.exec(url)?.[0] ?? `npm-${via.source ?? "advisory"}`;
      const pkg = safeText(via.name ?? name, 200);
      const id = fingerprint("npm-audit", rule, pkg);
      if (findings.has(id)) continue;
      const title = safeText(via.title);
      findings.set(id, {
        id,
        tool: "npm-audit",
        rule,
        title,
        severity: SEVERITY[String(via.severity ?? v.severity)] ?? "medium",
        location: { package: pkg, version: safeText(via.range ?? v.range, 100) },
        cwe: (via.cwe ?? []).filter((c) => /^CWE-\d+$/.test(c)),
        references: /^https:\/\//.test(url) ? [url] : [],
        fixAvailable: v.fixAvailable !== false && v.fixAvailable !== undefined,
        suspicious: looksLikeInjection(title),
      });
    }
  }
  return [...findings.values()];
}
