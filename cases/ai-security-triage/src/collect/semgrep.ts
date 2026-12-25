import type { Finding, Severity } from "./schema.ts";
import { fingerprint, looksLikeInjection, safeText } from "./text.ts";

interface SemgrepResult {
  check_id?: string;
  path?: string;
  start?: { line?: number };
  extra?: {
    message?: string;
    severity?: string;
    lines?: string;
    fix?: string;
    metadata?: { cwe?: string | string[]; references?: string[] };
  };
}

const SEVERITY: Record<string, Severity> = {
  CRITICAL: "critical",
  ERROR: "high",
  HIGH: "high",
  WARNING: "medium",
  MEDIUM: "medium",
  INFO: "low",
  LOW: "low",
};

function cwes(v: string | string[] | undefined): string[] {
  const list = Array.isArray(v) ? v : v ? [v] : [];
  return [...new Set(list.map((c) => /CWE-\d+/.exec(String(c))?.[0]).filter((c): c is string => !!c))];
}

/** Converts the output of `semgrep scan --json`. */
export function fromSemgrep(report: unknown): Finding[] {
  const results = (report as { results?: unknown })?.results;
  if (!Array.isArray(results)) throw new Error("semgrep: missing results list");
  return (results as SemgrepResult[]).map((r) => {
    const rule = safeText(r.check_id, 200) || "semgrep";
    const file = safeText(r.path, 300);
    const line = r.start?.line;
    const title = safeText(r.extra?.message);
    const evidence = safeText(r.extra?.lines, 400);
    return {
      id: fingerprint("semgrep", rule, file, line),
      tool: "semgrep",
      rule,
      title,
      severity: SEVERITY[String(r.extra?.severity).toUpperCase()] ?? "medium",
      location: { file, line },
      cwe: cwes(r.extra?.metadata?.cwe),
      references: (r.extra?.metadata?.references ?? []).map((u) => safeText(u, 300)).filter((u) => /^https:\/\//.test(u)),
      fixAvailable: typeof r.extra?.fix === "string",
      suspicious: looksLikeInjection(title) || looksLikeInjection(evidence),
      evidence,
    } satisfies Finding;
  });
}
