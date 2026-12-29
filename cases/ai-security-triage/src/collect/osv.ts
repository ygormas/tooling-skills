// GHSA -> CVE lookup in the OSV database (api.osv.dev). OSV answers are external data,
// read as UNTRUSTED. Every advisory ends in exactly one of two states:
//   - checked: OSV answered about that advisory. The list is empty when it has no CVE,
//     which is a valid answer (not every GHSA has a CVE);
//   - failed: HTTP error, network error, timeout or malformed answer. It says nothing
//     about the CVE, so it must never be read as "not in the KEV catalog".

const CVE = /^CVE-\d{4}-\d{4,7}$/;

export interface AliasLookup {
  /** GHSA -> CVEs, for checked advisories only. */
  aliases: Record<string, string[]>;
  /** Advisories whose lookup failed, with the reason. */
  failed: { id: string; reason: string }[];
}

export async function lookupAliases(ids: readonly string[], fetchFn: typeof fetch = fetch): Promise<AliasLookup> {
  const out: AliasLookup = { aliases: {}, failed: [] };
  for (const id of ids) {
    try {
      const res = await fetchFn(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(15_000) });
      if (!res.ok) {
        out.failed.push({ id, reason: `HTTP ${res.status}` });
        continue;
      }
      out.aliases[id] = cvesInAnswer(id, await res.json());
    } catch (e) {
      out.failed.push({ id, reason: e instanceof Error ? e.name : "unknown error" });
    }
  }
  return out;
}

/**
 * OSV leaves `aliases` out when there is none. Any other unexpected shape is a failure,
 * element by element: dropping a bad one would turn a malformed answer into "no CVE".
 */
function cvesInAnswer(id: string, body: unknown): string[] {
  const { id: answered, aliases = [] } = (body ?? {}) as { id?: unknown; aliases?: unknown };
  if (answered !== id || !Array.isArray(aliases)) throw new TypeError("malformed OSV answer");
  if (!aliases.every((a): a is string => typeof a === "string")) throw new TypeError("malformed alias in OSV answer");
  const cves = aliases.filter((a) => /^\s*CVE/i.test(a));
  if (cves.some((c) => !CVE.test(c))) throw new TypeError("malformed CVE in OSV answer");
  return cves;
}
