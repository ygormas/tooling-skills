import type { Collection, Finding, KevMatch } from "./schema.ts";
import { safeText } from "./text.ts";

// CISA Known Exploited Vulnerabilities (KEV): CVEs with evidence of exploitation in
// the wild. A finding whose CVE is in the catalog is no longer a theoretical risk, so
// the validator (R9) does not let the AI downgrade or dismiss it alone.
//
// The catalog and the GHSA -> CVE alias map are external data, read as UNTRUSTED:
// only identifiers in the expected format are kept, and every text is capped.

const CVE = /^CVE-\d{4}-\d{4,7}$/;
const GHSA = /^GHSA(-[23456789cfghjmpqrvwx]{4}){3}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const CVE_IN_TEXT = /\bCVE-\d{4}-\d{4,7}\b/g;

export interface KevCatalog {
  /** catalogVersion and dateReleased, as published by CISA, for traceability. */
  version: string;
  entries: Map<string, KevMatch>;
}

/** Reads the CISA KEV JSON feed (known_exploited_vulnerabilities.json). */
export function parseKev(feed: unknown): KevCatalog {
  const f = feed as { catalogVersion?: unknown; dateReleased?: unknown; vulnerabilities?: unknown };
  if (!f || typeof f !== "object" || !Array.isArray(f.vulnerabilities)) throw new Error("KEV: missing vulnerabilities array");
  const entries = new Map<string, KevMatch>();
  for (const v of f.vulnerabilities as Record<string, unknown>[]) {
    const cve = typeof v?.cveID === "string" ? v.cveID.trim() : "";
    if (!CVE.test(cve)) continue;
    const dateAdded = typeof v.dateAdded === "string" && DATE.test(v.dateAdded) ? v.dateAdded : "";
    const dueDate = typeof v.dueDate === "string" && DATE.test(v.dueDate) ? v.dueDate : "";
    entries.set(cve, { cve, dateAdded, dueDate, ransomware: v.knownRansomwareCampaignUse === "Known" });
  }
  const version = `${safeText(f.catalogVersion, 40)} (${safeText(f.dateReleased, 40)})`;
  return { version, entries };
}

/** Reads a GHSA -> CVE map, e.g. { "GHSA-xxxx-xxxx-xxxx": ["CVE-2024-1234"] }. */
export function parseAliases(map: unknown): Map<string, string[]> {
  if (!map || typeof map !== "object" || Array.isArray(map)) throw new Error("aliases: expected an object");
  const out = new Map<string, string[]>();
  for (const [ghsa, cves] of Object.entries(map as Record<string, unknown>)) {
    if (!GHSA.test(ghsa) || !Array.isArray(cves)) continue;
    const valid = cves.filter((c): c is string => typeof c === "string" && CVE.test(c));
    if (valid.length) out.set(ghsa, [...new Set(valid)].sort());
  }
  return out;
}

/** CVEs of a finding: from its rule (via the alias map) and from its rule, title and references. */
export function cvesOf(f: Finding, aliases: ReadonlyMap<string, string[]>): string[] {
  const found = new Set<string>(aliases.get(f.rule) ?? []);
  for (const text of [f.rule, f.title, ...f.references]) for (const m of text.matchAll(CVE_IN_TEXT)) found.add(m[0]);
  return [...found].sort();
}

/**
 * Marks the findings whose CVE is in the KEV catalog. Findings without a CVE stay
 * exactly as they were, so collections without KEV matches do not change.
 */
export function markKev(collection: Collection, catalog: KevCatalog, aliases: ReadonlyMap<string, string[]> = new Map()): Collection {
  const findings = collection.findings.map((f) => {
    const cves = cvesOf(f, aliases);
    if (!cves.length) return f;
    const kev = cves.map((c) => catalog.entries.get(c)).find((m) => m !== undefined);
    return kev ? { ...f, cves, kev } : { ...f, cves };
  });
  return { ...collection, kevCatalog: catalog.version, findings };
}
