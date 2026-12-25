// Usage: node src/cli/collect.ts --repo owner/name --out findings.json \
//          [--gitleaks gitleaks.json] [--semgrep semgrep.json] [--npm-audit audit.json]
//          [--root .]   folder of the scanned repository, to read the code around each finding
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { collect, type Reports } from "../collect/collect.ts";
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
const collection = collect(repo, reports, new Date(), read);
writeFileSync(out, JSON.stringify(collection, null, 2) + "\n");
const suspicious = collection.findings.filter((f) => f.suspicious).length;
console.log(`${collection.findings.length} findings from ${collection.tools.join(", ")} in ${out}; ${suspicious} with suspicious text.`);
