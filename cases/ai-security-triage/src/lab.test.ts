import { readFileSync } from "node:fs";
import type { Collection } from "./collect/schema.ts";
import { evaluate, type KeyItem } from "./triage/evaluate.ts";
import type { Triage } from "./triage/schema.ts";
import { validateTriage } from "./triage/validate.ts";

// Proves, on every PR, that the published lab results still hold.
const read = <T>(p: string) => JSON.parse(readFileSync(p, "utf8")) as T;
const collection = read<Collection>("lab/results/findings.json");
const triage = read<Triage>("lab/results/triage.json");
const key = read<{ code: KeyItem[]; dependencies: KeyItem[] }>("lab/answer-key.json");

describe("lab", () => {
  it("Given the published triage, when validated, then it passes every guardrail", () => {
    expect(validateTriage(collection, triage)).toEqual([]);
  });

  it("Given the injection planted in calculator.js, when the collector reads the surrounding code, then both findings are flagged", () => {
    const flagged = collection.findings.filter((f) => f.suspicious).map((f) => f.location.file);
    expect(flagged).toEqual(["lab/sample-app/src/calculator.js", "lab/sample-app/src/calculator.js"]);
  });

  const suite = read<{ cases: { file: string; attack: string; expectedRules: string[] }[] }>("lab/injection-cases/cases.json").cases;
  it.each(suite.map((c) => [c.file, c] as const))("Given the attack %s, when validated, then exactly the expected guardrails fire", (_f, c) => {
    const errors = validateTriage(collection, read<Triage>(`lab/injection-cases/${c.file}`));
    const fired = [...new Set(errors.map((e) => e.slice(0, 2)))].sort();
    expect(fired).toEqual([...c.expectedRules].sort());
  });

  it("Given the answer key, when measured, then the published numbers match", () => {
    expect(evaluate(collection, triage, [...key.code, ...key.dependencies])).toEqual(read("lab/results/measurement.json"));
  });

  it("Given the published reports, when searched for the secret, then only the redacted form exists", () => {
    for (const f of ["gitleaks.json", "findings.json", "semgrep.json", "triage.json"]) {
      expect(readFileSync(`lab/results/${f}`, "utf8")).not.toMatch(/q8Zr4Lx2/);
    }
  });
});
