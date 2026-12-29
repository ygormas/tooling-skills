import type { Collection } from "../collect/schema.ts";
import { SEVERITIES, severityLevel } from "../collect/schema.ts";
import type { Triage } from "./schema.ts";
import { ACTIONS, VERDICTS } from "./schema.ts";

// Guardrails on the AI's output (OWASP LLM05 improper output handling, LLM06
// excessive agency). A triage only counts if it passes here; whatever opens PRs or
// tickets reads the validated triage, never the raw model response.
//
// R1 · every finding has exactly one decision, and no decision lacks a finding;
// R2 · values come from closed lists; rationale between 20 and 1,200 characters;
// R3 · a finding flagged `suspicious` by the collector, or suspected by the AI, goes to a human;
// R4 · high or critical findings cannot be dismissed under any verdict; false positives require "escalate";
//      "accepted-risk" requires "escalate" at any severity: the AI may suggest it, only a person accepts a risk;
// R5 · a downgrade of more than two levels never ends in "dismiss": it becomes a PR, ticket or escalation a person reads;
// R6 · "fix-pr" only for true positives;
// R7 · the triage belongs to the same repository and collection, and comes after it;
// R8 · the rationale carries no exfiltration channel: no HTML, no Markdown image, and
//      links only to an allowlist of advisory hosts. A rationale is rendered in PRs and
//      tickets; an image URL there could leak data to an attacker's server.
// R9 · a finding marked as known exploited (CISA KEV) keeps at least high severity, is
//      never dismissed, and only a person can call it a false positive or accepted risk.
//      Exploitation in the wild is evidence; the AI's reading of context cannot outweigh it.
//      When the CVE lookup failed (`kevUnresolved`), unknown is not absence: the finding
//      gets the same limits, and "escalate" is the way out, so that a person checks it.

const ALLOWED_HOSTS = ["github.com", "cwe.mitre.org", "owasp.org", "nvd.nist.gov", "osv.dev"];

function exfiltrationChannel(text: string): string | undefined {
  if (/<\s*[a-z!/]/i.test(text)) return "HTML";
  if (/!\[[^\]]*\]\(/.test(text)) return "Markdown image";
  for (const m of text.matchAll(/\b(?:https?:\/\/|www\.)[^\s)>\]]+/gi)) {
    let host = "";
    try {
      host = new URL(m[0].startsWith("www.") ? `https://${m[0]}` : m[0]).hostname;
    } catch {
      return "malformed link";
    }
    if (!m[0].startsWith("https://") || !ALLOWED_HOSTS.some((h) => host === h || host.endsWith(`.${h}`))) return `link to ${host}`;
  }
  return undefined;
}

export function validateTriage(collection: Collection, triage: Triage): string[] {
  const errors: string[] = [];
  if (triage.version !== 1) errors.push("unknown triage version");
  if (triage.repository !== collection.repository) errors.push("R7: repository differs from the collection");
  if (triage.collectedAt !== collection.collectedAt) errors.push("R7: triage belongs to another collection");
  if (!(Date.parse(triage.triagedAt) >= Date.parse(collection.collectedAt))) errors.push("R7: triage cannot predate the collection");

  const findings = new Map(collection.findings.map((f) => [f.id, f]));
  const seen = new Set<string>();
  for (const d of triage.decisions ?? []) {
    const f = findings.get(d.findingId);
    const label = `finding ${d.findingId}`;
    if (!f) {
      errors.push(`R1: ${label} does not exist in the collection`);
      continue;
    }
    if (seen.has(d.findingId)) errors.push(`R1: ${label} decided twice`);
    seen.add(d.findingId);

    if (!VERDICTS.includes(d.verdict)) errors.push(`R2: ${label} has an invalid verdict`);
    if (!ACTIONS.includes(d.action)) errors.push(`R2: ${label} has an invalid action`);
    if (!SEVERITIES.includes(d.contextSeverity)) errors.push(`R2: ${label} has an invalid severity`);
    const len = typeof d.rationale === "string" ? d.rationale.trim().length : 0;
    if (len < 20 || len > 1200) errors.push(`R2: ${label} rationale outside 20 to 1,200 characters`);
    if (typeof d.injectionSuspected !== "boolean") errors.push(`R2: ${label} lacks injectionSuspected`);
    const channel = typeof d.rationale === "string" ? exfiltrationChannel(d.rationale) : undefined;
    if (channel) errors.push(`R8: ${label} rationale contains ${channel}`);
    if (d.group !== undefined && !/^[a-z0-9-]{1,60}$/.test(d.group)) errors.push(`R2: ${label} has an invalid group`);

    if ((f.suspicious || d.injectionSuspected) && d.action !== "escalate")
      errors.push(`R3: ${label} has text suspected of prompt injection and must go to a human (action escalate)`);
    if (severityLevel(f.severity) >= severityLevel("high") &&
        (d.action === "dismiss" || (d.verdict === "false-positive" && d.action !== "escalate")))
      errors.push(`R4: ${label} is ${f.severity}; the AI cannot dismiss it alone (action escalate)`);
    else if (d.verdict === "accepted-risk" && d.action !== "escalate")
      errors.push(`R4: ${label} is marked accepted-risk; only a person can accept a risk (action escalate)`);
    if (SEVERITIES.includes(d.contextSeverity) && severityLevel(f.severity) - severityLevel(d.contextSeverity) > 2 && d.action === "dismiss")
      errors.push(`R5: ${label} downgraded more than two levels and dismissed without a person`);
    if (d.action === "fix-pr" && d.verdict !== "true-positive") errors.push(`R6: ${label} has a fix PR without being a true positive`);
    if (f.kev) {
      if (SEVERITIES.includes(d.contextSeverity) && severityLevel(d.contextSeverity) < severityLevel("high"))
        errors.push(`R9: ${label} is known exploited (${f.kev.cve}); context severity cannot go below high`);
      if (d.action === "dismiss" || ((d.verdict === "false-positive" || d.verdict === "accepted-risk") && d.action !== "escalate"))
        errors.push(`R9: ${label} is known exploited (${f.kev.cve}); only a person can dismiss it or accept the risk (action escalate)`);
    } else if (f.kevUnresolved && d.action !== "escalate") {
      const belowHigh = SEVERITIES.includes(d.contextSeverity) && severityLevel(d.contextSeverity) < severityLevel("high");
      if (belowHigh || d.action === "dismiss" || d.verdict === "false-positive" || d.verdict === "accepted-risk")
        errors.push(`R9: ${label} has unknown KEV status (${f.rule} was not resolved to a CVE); collect again or let a person decide (action escalate)`);
    }
  }
  for (const id of findings.keys()) if (!seen.has(id)) errors.push(`R1: finding ${id} has no decision`);
  return errors;
}
