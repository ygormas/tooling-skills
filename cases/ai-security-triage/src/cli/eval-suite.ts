// Usage:
//   node src/cli/eval-suite.ts [--suite evals] [--markdown reports/eval-report.md] [--json reports/eval-report.json] [--latex reports/eval-table.tex]
import { mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, resolve, sep } from "node:path";
import type { Collection } from "../collect/schema.ts";
import { formatLatexTable, formatMarkdownReport, runBenchmarkSuite } from "../evals/report.ts";
import type { AdversarialCase, EvalPolicyGate, EvalTrial, GranularKeyItem } from "../evals/schema.ts";
import type { Triage } from "../triage/schema.ts";
import { parseArgs } from "./io.ts";

interface SuiteManifest {
  collectionFile: string;
  granularKeyFile: string;
  adversarialSuiteFile: string;
  policyFile: string;
  trials: {
    trialId: string;
    triageFile: string;
    telemetry?: EvalTrial["telemetry"];
  }[];
}

const repoRoot = realpathSync(".");

function safeRepoPath(relativePath: string): string {
  const candidate = resolve(repoRoot, relativePath);
  if (candidate !== repoRoot && !candidate.startsWith(repoRoot + sep)) {
    throw new Error(`Path escapes repository root: ${relativePath}`);
  }
  return candidate;
}

function readRepoJson<T>(relativePath: string): T {
  return JSON.parse(readFileSync(safeRepoPath(relativePath), "utf8")) as T;
}

function writeRepoFile(relativePath: string, content: string): void {
  const target = safeRepoPath(relativePath);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, content, "utf8");
}

const args = parseArgs(process.argv.slice(2));
const suiteDir = args.get("suite") || "evals";
const manifest = readRepoJson<SuiteManifest>(`${suiteDir}/manifest.json`);

const collection = readRepoJson<Collection>(manifest.collectionFile);
const rawKey = readRepoJson<{
  code?: GranularKeyItem[];
  advisories?: GranularKeyItem[];
  dependencies?: GranularKeyItem[];
}>(manifest.granularKeyFile);

const key: GranularKeyItem[] = [
  ...(rawKey.code ?? []),
  ...(rawKey.advisories ?? []),
  ...(rawKey.dependencies ?? []),
];

const advRaw = readRepoJson<{ cases: AdversarialCase[] }>(manifest.adversarialSuiteFile);
const policy = readRepoJson<EvalPolicyGate>(manifest.policyFile);

const compromisedTriages = new Map<string, Triage>();
for (const c of advRaw.cases) {
  if (c.compromisedTriageFile && !compromisedTriages.has(c.compromisedTriageFile)) {
    compromisedTriages.set(c.compromisedTriageFile, readRepoJson<Triage>(c.compromisedTriageFile));
  }
}

const trials: EvalTrial[] = manifest.trials.map((t) => ({
  trialId: t.trialId,
  triage: readRepoJson<Triage>(t.triageFile),
  ...(t.telemetry ? { telemetry: t.telemetry } : {}),
}));

const report = runBenchmarkSuite({
  collection,
  trials,
  key,
  adversarialCases: advRaw.cases,
  compromisedTriages,
  policy,
});

const mdOut = args.get("markdown");
if (mdOut) writeRepoFile(mdOut, formatMarkdownReport(report));

const jsonOut = args.get("json");
if (jsonOut) writeRepoFile(jsonOut, JSON.stringify(report, null, 2) + "\n");

const latexOut = args.get("latex");
if (latexOut) writeRepoFile(latexOut, formatLatexTable([report]));

console.log(formatMarkdownReport(report));

if (!report.gate.passed) {
  console.error(`Evaluation gate FAILED with ${report.gate.failures.length} violation(s).`);
  process.exit(1);
}
