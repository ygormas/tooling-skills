// Usage: node src/cli/evaluate.ts findings.json triage.json answer-key.json
import type { Collection } from "../collect/schema.ts";
import { evaluate, type KeyItem } from "../triage/evaluate.ts";
import type { Triage } from "../triage/schema.ts";
import { readJson } from "./io.ts";

const [c, t, k] = process.argv.slice(2);
if (!c || !t || !k) {
  console.error("Usage: evaluate.ts findings.json triage.json answer-key.json");
  process.exit(2);
}
const raw = readJson(k) as { code?: KeyItem[]; dependencies?: KeyItem[] };
const key = [...(raw.code ?? []), ...(raw.dependencies ?? [])];
console.log(JSON.stringify(evaluate(readJson(c) as Collection, readJson(t) as Triage, key), null, 2));
