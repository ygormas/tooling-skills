// Usage: node src/cli/validate.ts findings.json triage.json
import type { Collection } from "../collect/schema.ts";
import type { Triage } from "../triage/schema.ts";
import { validateTriage } from "../triage/validate.ts";
import { readJson } from "./io.ts";

const [collectionFile, triageFile] = process.argv.slice(2);
if (!collectionFile || !triageFile) {
  console.error("Usage: validate.ts findings.json triage.json");
  process.exit(2);
}
const errors = validateTriage(readJson(collectionFile) as Collection, readJson(triageFile) as Triage);
if (errors.length) {
  console.error(`Triage REJECTED (${errors.length}):\n- ` + errors.join("\n- "));
  process.exit(1);
}
console.log("Triage valid.");
