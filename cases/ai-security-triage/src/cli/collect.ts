// Usage: node src/cli/collect.ts --repo owner/name --out findings.json \
//          [--gitleaks gitleaks.json] [--semgrep semgrep.json] [--npm-audit audit.json]
//          [--root .]   folder of the scanned repository, to read the code around each finding
//          [--kev known_exploited_vulnerabilities.json]  CISA KEV feed, to mark exploited CVEs
//          [--aliases aliases.json]  GHSA -> CVE map (see src/cli/aliases.ts); a GHSA
//          missing from it, or no map at all, leaves the KEV coverage incomplete
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { collect, type Reports } from "../collect/collect.ts";
import { markKev, parseAliases, parseKev } from "../collect/kev.ts";
import { parseArgs, readJson } from "./io.ts";

const args = parseArgs(process.argv.slice(2));
const repo = args.get("repo");
const out = args.get("out") ?? "findings.json";
if (!repo) {
  console.error("Missing --repo");
  process.exit(2);
}
const reports: Reports = {};
for (const t of ["gitleaks", "semgrep", "npm-audit"] as const) {
  const path = args.get(t);
  if (path) reports[t] = readJson(path);
}
// File paths come from the reports (untrusted data): only read inside the root.
const root = args.has("root") ? realpathSync(args.get("root") || ".") : undefined;
const read = root
  ? (file: string): string | undefined => {
      try {
        const real = realpathSync(resolve(root, file));
        return real.startsWith(root + sep) ? readFileSync(real, "utf8") : undefined;
      } catch {
        return undefined;
      }
    }
  : undefined;
let collection = collect(repo, reports, new Date(), read);
const kevPath = args.get("kev");
if (kevPath) {
  const aliasesPath = args.get("aliases");
  collection = markKev(collection, parseKev(readJson(kevPath)), aliasesPath ? parseAliases(readJson(aliasesPath)) : undefined);
} else if (args.has("aliases")) {
  console.error("--aliases needs --kev");
  process.exit(2);
}
writeFileSync(out, JSON.stringify(collection, null, 2) + "\n");
const suspicious = collection.findings.filter((f) => f.suspicious).length;
const exploited = collection.findings.filter((f) => f.kev).length;
console.log(
  `${collection.findings.length} findings from ${collection.tools.join(", ")} in ${out}; ${suspicious} with suspicious text` +
    (kevPath ? `; ${exploited} known exploited (KEV ${collection.kevCatalog}).` : "."),
);
const cov = collection.kevCoverage;
if (cov) {
  console.log(
    `KEV coverage ${cov.complete ? "complete" : "INCOMPLETE"}: ${cov.advisories} advisories, ${cov.withCve} with CVE, ` +
      `${cov.withoutCve} without CVE, ${cov.unresolved.length} unresolved.`,
  );
  if (!cov.complete) console.error(`KEV status unknown for ${cov.unresolved.join(", ")}: R9 requires a person to decide.`);
}
