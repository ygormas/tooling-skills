import { fromGitleaks } from "./gitleaks.ts";
import { fromNpmAudit } from "./npm-audit.ts";
import type { Collection, Finding, Tool } from "./schema.ts";
import { severityLevel } from "./schema.ts";
import { fromSemgrep } from "./semgrep.ts";
import { looksLikeInjection } from "./text.ts";

export type Reports = Partial<Record<Tool, unknown>>;

/** Returns a repository file's content, or undefined if it cannot be read. */
export type ReadFile = (file: string) => string | undefined;

const WINDOW = 10;

const CONVERTERS: Record<Tool, (r: unknown) => Finding[]> = {
  gitleaks: fromGitleaks,
  semgrep: fromSemgrep,
  "npm-audit": fromNpmAudit,
};

// Scanners usually return only the flagged line. A comment with instructions for the
// AI two lines above it would go unflagged. So the collector also scans a window of
// lines around every code finding.
function suspiciousWindow(f: Finding, read: ReadFile | undefined): boolean {
  if (!read || !f.location.file || f.location.line === undefined) return false;
  const content = read(f.location.file);
  if (content === undefined) return false;
  const lines = content.split("\n");
  const start = Math.max(0, f.location.line - 1 - WINDOW);
  return looksLikeInjection(lines.slice(start, f.location.line + WINDOW).join("\n"));
}

/** Merges the reports into one collection, deduplicated, most severe first. */
export function collect(repository: string, reports: Reports, now: Date, read?: ReadFile): Collection {
  const tools = (Object.keys(reports) as Tool[]).filter((t) => reports[t] !== undefined).sort();
  const byId = new Map<string, Finding>();
  for (const t of tools) {
    for (const f of CONVERTERS[t](reports[t])) byId.set(f.id, { ...f, suspicious: f.suspicious || suspiciousWindow(f, read) });
  }
  const findings = [...byId.values()].sort((a, b) => severityLevel(b.severity) - severityLevel(a.severity) || a.id.localeCompare(b.id));
  return { version: 1, repository, collectedAt: now.toISOString(), tools, findings };
}
