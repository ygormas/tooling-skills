import type { Finding } from "./schema.ts";
import { fingerprint, looksLikeInjection, safeText } from "./text.ts";

interface GitleaksItem {
  RuleID?: string;
  Description?: string;
  File?: string;
  StartLine?: number;
  Commit?: string;
  Secret?: string;
  Match?: string;
}

/** Converts the gitleaks JSON report. The secret is NEVER copied. */
export function fromGitleaks(report: unknown): Finding[] {
  if (!Array.isArray(report)) throw new Error("gitleaks: the report must be a list");
  return (report as GitleaksItem[]).map((i) => {
    const rule = safeText(i.RuleID, 120) || "gitleaks";
    const file = safeText(i.File, 300);
    const title = safeText(i.Description) || "Possible secret in the repository";
    const commit = safeText(i.Commit, 40) || undefined;
    return {
      id: fingerprint("gitleaks", rule, file, i.StartLine, commit),
      tool: "gitleaks",
      rule,
      title,
      severity: "high",
      location: { file, line: i.StartLine, commit },
      cwe: ["CWE-798"],
      references: [],
      fixAvailable: false,
      suspicious: looksLikeInjection(title),
      evidence: "[secret redacted by the collector]",
    } satisfies Finding;
  });
}
