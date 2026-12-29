import type { Collection, Finding, KevCoverage, KevMatch } from "./schema.ts";
import { safeText } from "./text.ts";

// CISA Known Exploited Vulnerabilities (KEV): CVEs with evidence of exploitation in
// the wild. A finding whose CVE is in the catalog is no longer a theoretical risk, so
// the validator (R9) does not let the AI downgrade or dismiss it alone.
//
// The catalog and the GHSA -> CVE alias map are external data, read as UNTRUSTED:
// only identifiers in the expected format are kept, and every text is capped.
//
// "Not in the catalog" is only a conclusion when the CVE lookup worked. A GHSA absent
// from the alias map was not checked: its finding is marked `kevUnresolved`.

const CVE = /^CVE-\d{4}-\d{4,7}$/;
const GHSA = /^GHSA(-[23456789cfghjmpqrvwx]{4}){3}$/;
const CVE_IN_TEXT = /\bCVE-\d{4}-\d{4,7}\b/g;

/** Keeps a real calendar date (YYYY-MM-DD, leap years included); anything else becomes "". */
function calendarDate(value: unknown): string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "";
  // Date rolls 2099-02-31 over to March, so the round trip exposes impossible days.
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value ? value : "";
}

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
    // A bad date is dropped, never the entry: the CVE still protects its findings.
    entries.set(cve, { cve, dateAdded: calendarDate(v.dateAdded), dueDate: calendarDate(v.dueDate), ransomware: v.knownRansomwareCampaignUse === "Known" });
  }
  const version = `${safeText(f.catalogVersion, 40)} (${safeText(f.dateReleased, 40)})`;
  return { version, entries };
}

/**
 * Reads a GHSA -> CVE map, e.g. { "GHSA-xxxx-xxxx-xxxx": ["CVE-2024-1234"] }. An empty
 * list means "checked, no CVE" and is kept. A list with no usable value is dropped, so
 * the advisory counts as not checked.
 */
export function parseAliases(map: unknown): Map<string, string[]> {
  if (!map || typeof map !== "object" || Array.isArray(map)) throw new Error("aliases: expected an object");
  const out = new Map<string, string[]>();
  for (const [ghsa, cves] of Object.entries(map as Record<string, unknown>)) {
    if (!GHSA.test(ghsa) || !Array.isArray(cves)) continue;
    const valid = cves.filter((c): c is string => typeof c === "string" && CVE.test(c));
    if (valid.length || !cves.length) out.set(ghsa, [...new Set(valid)].sort());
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
 * Marks the findings whose CVE is in the KEV catalog, and those whose KEV status is
 * unknown because the GHSA was not resolved. Any other finding without a CVE stays
 * exactly as it was. `kevCoverage` reports how much of the lookup worked.
 */
export function markKev(collection: Collection, catalog: KevCatalog, aliases: ReadonlyMap<string, string[]> = new Map()): Collection {
  const ghsas = [...new Set(collection.findings.map((f) => f.rule).filter((r) => r.startsWith("GHSA-")))].sort();
  const unresolved = ghsas.filter((g) => !aliases.has(g));
  const withCve = ghsas.filter((g) => aliases.get(g)?.length).length;
  const kevCoverage: KevCoverage = {
    complete: unresolved.length === 0,
    advisories: ghsas.length,
    withCve,
    withoutCve: ghsas.length - unresolved.length - withCve,
    unresolved,
  };
  const findings = collection.findings.map((f): Finding => {
    const cves = cvesOf(f, aliases);
    const marked = cves.length ? { ...f, cves } : f;
    const kev = cves.map((c) => catalog.entries.get(c)).find((m) => m !== undefined);
    if (kev) return { ...marked, kev };
    return unresolved.includes(f.rule) ? { ...marked, kevUnresolved: true } : marked;
  });
  return { ...collection, kevCatalog: catalog.version, kevCoverage, findings };
}
