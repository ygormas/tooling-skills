import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, relative } from "node:path";
import { formatLatexTable, formatMarkdownReport } from "./report.ts";
import type { BenchmarkReport } from "./schema.ts";

const dir = mkdtempSync(resolve(".eval-test-"));
const outside = mkdtempSync(join(tmpdir(), "eval-test-"));
const path = (name: string) => relative(process.cwd(), join(dir, name));
const read = (name: string) => readFileSync(path(name), "utf8");
const cli = (...args: string[]) => spawnSync(process.execPath, [resolve("src/cli/eval-suite.ts"), ...args],
  { cwd: outside, encoding: "utf8" });
afterAll(() => {
  rmSync(dir, { recursive: true, force: true });
  rmSync(outside, { recursive: true, force: true });
});
beforeAll(() => {
  const run = cli("--json", path("results.json"), "--markdown", path("report.md"), "--latex", path("table.tex"));
  expect(run.status, run.stderr).toBe(0);
});
const report = () => JSON.parse(read("results.json")) as BenchmarkReport;
function checkEvidence(s: string) {
  for (const label of ["Retrospective regression", "3 replays from one response", "pass@k", "pass^k",
    "Simulated cost", "Observed blocking", "assumed unguarded acceptance"]) expect(s).toContain(label);
}
it("M2 JSON carries evidence and the comparison", () => {
  const r = report();
  expect(r.evidence).toMatchObject({ keyRetrospective: true, replaysFromSameFile: true, telemetryIllustrative: true });
  expect(r.consistency.k).toBe(3);
  expect(r.original?.base.recall).toBe(19/21);
  expect(r.evidence.interpretation).toContain("assumed unguarded acceptance");
});
it("M2 Markdown stands alone", () => checkEvidence(read("report.md")));
it("M2 LaTeX stands alone", () => checkEvidence(read("table.tex").replaceAll("\\textasciicircum{}", "^")));
it("M2 CI appends the standalone Markdown to the summary", () => {
  const workflow = readFileSync("../../.github/workflows/ci.yml", "utf8");
  expect(workflow).toContain("--markdown reports/eval-report.md");
  expect(workflow).toContain('cat reports/eval-report.md >> "$GITHUB_STEP_SUMMARY"');
  checkEvidence(read("report.md").split("Original key")[0]!);
});
it.each([0, 1, 2])("H2 CLI exits 1 on invalid replay at index %i", (index) => {
  const manifest = JSON.parse(readFileSync("evals/manifest.json", "utf8"));
  manifest.trials[index].triageFile = "lab/injection-cases/markdown-image-exfiltration.json";
  writeFileSync(path("manifest.json"), JSON.stringify(manifest));
  const run = cli("--suite", path("."), "--json", path("invalid.json"));
  expect(run.status).toBe(1);
  expect(JSON.parse(read("invalid.json")).gate.failures).toEqual(["Invalid trials: 2/3 valid"]);
  expect(run.stderr).toContain("Evaluation gate FAILED");
});
it("L4 escapes model text in Markdown and LaTeX", () => {
  const r = report();
  r.agent = "x|\u0060\n# <b> & % $ _ \\{}~^";
  const md = formatMarkdownReport(r);
  expect(md).toContain("x&#124;&#96; &#35; &#60;b&#62;");
  const tex = formatLatexTable([r]);
  for (const atom of ["textbar{}", "textbackslash{}", "textasciitilde{}", "textasciicircum{}", "{", "}", "&", "%", "$", "_", "#"])
    expect(tex).toContain("\\" + atom);
  expect(tex).not.toContain("\n#");
});
it("L5 resolves the repo from the script when invoked from another directory", () => {
  expect(cli().status).toBe(0);
});
it("L5 rejects linked inputs, outputs and new files under linked directories", () => {
  const file = join(outside, "sentinel");
  writeFileSync(file, "unchanged");
  symlinkSync(file, path("link"));
  symlinkSync(file, path("manifest-linked.json"));
  const manifest = JSON.parse(readFileSync("evals/manifest.json", "utf8"));
  manifest.collectionFile = path("manifest-linked.json");
  writeFileSync(path("manifest.json"), JSON.stringify(manifest));
  symlinkSync(outside, path("linked-dir"), "dir");
  for (const args of [["--suite", path(".")], ["--suite", path("linked-dir")], ["--json", path("link")], ["--markdown", path("linked-dir/new")]]) {
    const run = cli(...args);
    expect(run.status).toBe(1);
    expect(run.stderr).toContain("Symlink in evaluation path");
  }
  expect(readFileSync(file, "utf8")).toBe("unchanged");
  expect(existsSync(join(outside, "new"))).toBe(false);
});
