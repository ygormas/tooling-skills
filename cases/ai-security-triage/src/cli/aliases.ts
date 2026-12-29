// Usage: node src/cli/aliases.ts --npm-audit audit.json --out aliases.json
//
// npm audit names advisories by GHSA, while the CISA KEV catalog uses CVE. This looks up
// each GHSA in the OSV database and writes a GHSA -> CVE map for `collect.ts --aliases`.
// It runs in the weekly workflow, not in tests, and calls no AI.
//
// An advisory OSV answered without a CVE is in the map with []. An advisory whose lookup
// failed is NOT in the map: the collector marks its findings `kevUnresolved` (R9).
//
// Exit status: 0 = every advisory checked; 3 = map written, but some lookups failed;
// 2 = wrong usage. Anything else is a crash, and the map cannot be trusted.
import { writeFileSync } from "node:fs";
import { fromNpmAudit } from "../collect/npm-audit.ts";
import { lookupAliases } from "../collect/osv.ts";
import { parseArgs, readJson } from "./io.ts";

const args = parseArgs(process.argv.slice(2));
const auditPath = args.get("npm-audit");
const out = args.get("out") ?? "aliases.json";
if (!auditPath) {
  console.error("Missing --npm-audit");
  process.exit(2);
}

const ghsas = [...new Set(fromNpmAudit(readJson(auditPath)).map((f) => f.rule).filter((r) => r.startsWith("GHSA-")))].sort();
const { aliases, failed } = await lookupAliases(ghsas);
writeFileSync(out, JSON.stringify(aliases, null, 2) + "\n");
const checked = Object.values(aliases);
const withCve = checked.filter((c) => c.length).length;
console.log(
  `${checked.length} of ${ghsas.length} advisories checked in OSV (${withCve} with CVE, ${checked.length - withCve} without); ${failed.length} failed. Map in ${out}.`,
);
if (failed.length) {
  for (const f of failed) console.error(`OSV lookup failed for ${f.id}: ${f.reason}`);
  process.exitCode = 3;
}
