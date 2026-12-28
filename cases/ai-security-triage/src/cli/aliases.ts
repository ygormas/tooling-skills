// Usage: node src/cli/aliases.ts --npm-audit audit.json --out aliases.json
//
// npm audit names advisories by GHSA, while the CISA KEV catalog uses CVE. This looks up
// each GHSA in the OSV database (api.osv.dev) and writes a GHSA -> CVE map for
// `collect.ts --aliases`. It runs in the weekly workflow, not in tests, and calls no AI.
// OSV answers are external data: parseAliases() keeps only well-formed identifiers.
import { writeFileSync } from "node:fs";
import { fromNpmAudit } from "../collect/npm-audit.ts";
import { parseArgs, readJson } from "./io.ts";

const args = parseArgs(process.argv.slice(2));
const auditPath = args.get("npm-audit");
const out = args.get("out") ?? "aliases.json";
if (!auditPath) {
  console.error("Missing --npm-audit");
  process.exit(2);
}

const ghsas = [...new Set(fromNpmAudit(readJson(auditPath)).map((f) => f.rule).filter((r) => r.startsWith("GHSA-")))].sort();
const map: Record<string, string[]> = {};
for (const id of ghsas) {
  const res = await fetch(`https://api.osv.dev/v1/vulns/${encodeURIComponent(id)}`, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) {
    console.warn(`OSV ${res.status} for ${id}; skipped`);
    continue;
  }
  const body = (await res.json()) as { aliases?: unknown };
  map[id] = Array.isArray(body.aliases) ? body.aliases.filter((a): a is string => typeof a === "string" && a.startsWith("CVE-")) : [];
}
writeFileSync(out, JSON.stringify(map, null, 2) + "\n");
console.log(`${Object.keys(map).length} of ${ghsas.length} advisories resolved in ${out}.`);
