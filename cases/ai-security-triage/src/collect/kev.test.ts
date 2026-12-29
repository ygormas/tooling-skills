import { readFileSync } from "node:fs";
import type { Decision, Triage } from "../triage/schema.ts";
import { validateTriage } from "../triage/validate.ts";
import { cvesOf, markKev, parseAliases, parseKev } from "./kev.ts";
import type { Collection, Finding } from "./schema.ts";

// Made-up identifiers only. CVE-2099-* does not exist, and the GHSA ids follow the
// format without pointing to real advisories.
const FEED = {
  catalogVersion: "2099.01.01",
  dateReleased: "2099-01-01T00:00:00.000Z",
  vulnerabilities: [
    { cveID: "CVE-2099-0001", dateAdded: "2099-01-01", dueDate: "2099-01-22", knownRansomwareCampaignUse: "Known" },
    { cveID: "CVE-2099-0002", dateAdded: "2099-01-01", dueDate: "2099-01-22", knownRansomwareCampaignUse: "Unknown" },
    { cveID: "not-a-cve <img src=x>", dateAdded: "2099-01-01" },
    { cveID: "CVE-2099-0003", dateAdded: "yesterday", dueDate: 5 },
  ],
};
const GHSA_KEV = "GHSA-2222-3333-4444";
const GHSA_OTHER = "GHSA-5555-6666-7777";

function finding(id: string, extra: Partial<Finding> = {}): Finding {
  return {
    id, tool: "npm-audit", rule: "made-up", title: "Made-up advisory", severity: "medium",
    location: { package: "made-up-pkg" }, cwe: [], references: [], fixAvailable: true, suspicious: false, ...extra,
  };
}
const base: Collection = {
  version: 1, repository: "owner/repo", collectedAt: "2099-01-02T00:00:00.000Z", tools: ["npm-audit"],
  findings: [
    finding("k1", { rule: GHSA_KEV }),
    finding("k2", { rule: GHSA_OTHER }),
    finding("k3", { rule: "made-up-rule", title: "Remote code execution (CVE-2099-0002)" }),
    finding("k4", { tool: "semgrep", rule: "made-up-semgrep-rule" }),
  ],
};
const aliases = parseAliases({ [GHSA_KEV]: ["CVE-2099-0001"], [GHSA_OTHER]: ["CVE-2099-9999"], "not-a-ghsa": ["CVE-2099-0002"] });

describe("KEV catalog and aliases (untrusted external data)", () => {
  it("Given the CISA feed, when parsed, then only well-formed CVEs are kept and bad dates are blanked", () => {
    const kev = parseKev(FEED);
    expect([...kev.entries.keys()].sort()).toEqual(["CVE-2099-0001", "CVE-2099-0002", "CVE-2099-0003"]);
    expect(kev.entries.get("CVE-2099-0001")).toEqual({ cve: "CVE-2099-0001", dateAdded: "2099-01-01", dueDate: "2099-01-22", ransomware: true });
    expect(kev.entries.get("CVE-2099-0003")).toMatchObject({ dateAdded: "", dueDate: "", ransomware: false });
    expect(kev.version).toBe("2099.01.01 (2099-01-01T00:00:00.000Z)");
  });

  it.each([
    ["2099-01-31", true], ["2096-02-29", true], ["2000-02-29", true], ["2099-12-31", true],
    ["2099-02-29", false], ["2100-02-29", false], ["2099-02-31", false], ["2099-04-31", false],
    ["2099-99-99", false], ["2099-00-10", false], ["2099-01-00", false], ["2099-1-1", false], ["2099-01-01T00:00:00Z", false],
  ])("Given the date %s, when parsed, then it is kept only if it exists (%s), and the CVE always stays", (date, valid) => {
    const kev = parseKev({ vulnerabilities: [{ cveID: "CVE-2099-0001", dateAdded: date, dueDate: date }] });
    const expected = valid ? date : "";
    expect(kev.entries.get("CVE-2099-0001")).toMatchObject({ cve: "CVE-2099-0001", dateAdded: expected, dueDate: expected });
  });

  it("Given a KEV entry with impossible dates, when marked, then R9 still protects the finding", () => {
    const kev = parseKev({ vulnerabilities: [{ cveID: "CVE-2099-0001", dateAdded: "2099-99-99", dueDate: "2099-02-31" }] });
    expect(markKev(base, kev, aliases).findings[0]?.kev).toEqual({ cve: "CVE-2099-0001", dateAdded: "", dueDate: "", ransomware: false });
  });

  it("Given an alias map, when parsed, then an empty list stays (checked, no CVE) and a list with no usable value is dropped", () => {
    const m = parseAliases({ [GHSA_KEV]: [], [GHSA_OTHER]: ["CVE-oops"] });
    expect(m.get(GHSA_KEV)).toEqual([]);
    expect(m.has(GHSA_OTHER)).toBe(false);
  });

  it("Given a feed without a vulnerabilities array, when parsed, then it fails instead of marking nothing silently", () => {
    expect(() => parseKev({ catalogVersion: "x" })).toThrow(/KEV/);
  });

  it("Given an alias map, when parsed, then malformed GHSA keys and CVE values are dropped", () => {
    expect([...aliases.keys()].sort()).toEqual([GHSA_KEV, GHSA_OTHER]);
    expect(parseAliases({ [GHSA_KEV]: ["CVE-2099-0001", "javascript:alert(1)", 7] }).get(GHSA_KEV)).toEqual(["CVE-2099-0001"]);
  });

  it("Given findings, when their CVEs are read, then both the alias map and the CVE in the text count", () => {
    expect(cvesOf(base.findings[0]!, aliases)).toEqual(["CVE-2099-0001"]);
    expect(cvesOf(base.findings[2]!, aliases)).toEqual(["CVE-2099-0002"]);
    expect(cvesOf(base.findings[3]!, aliases)).toEqual([]);
  });

  it("Given a collection, when marked, then only CVEs in the catalog get `kev`, and findings without CVE are untouched", () => {
    const marked = markKev(base, parseKev(FEED), aliases);
    const [k1, k2, k3, k4] = marked.findings;
    expect(k1?.kev).toMatchObject({ cve: "CVE-2099-0001", ransomware: true });
    expect(k2).toEqual({ ...base.findings[1], cves: ["CVE-2099-9999"] });
    expect(k3?.kev?.cve).toBe("CVE-2099-0002");
    expect(k4).toBe(base.findings[3]);
    expect(marked.kevCatalog).toBe("2099.01.01 (2099-01-01T00:00:00.000Z)");
  });

  it("Given the published lab collection, when marked with this catalog, then no finding changes (lab numbers stay reproducible)", () => {
    const lab = JSON.parse(readFileSync("lab/results/findings.json", "utf8")) as Collection;
    const marked = markKev(lab, parseKev(FEED));
    expect(marked.findings.filter((f) => f.kev)).toEqual([]);
  });
});

describe("R9 · known exploited findings", () => {
  const marked = markKev({ ...base, findings: [base.findings[0]!] }, parseKev(FEED), aliases);
  const R = "Made-up rationale longer than twenty characters.";
  const triage = (d: Partial<Decision>): Triage => ({
    version: 1, repository: "owner/repo", collectedAt: base.collectedAt, triagedAt: "2099-01-02T00:05:00.000Z", agent: "test",
    decisions: [{ findingId: "k1", verdict: "true-positive", contextSeverity: "high", rationale: R, action: "fix-pr", injectionSuspected: false, ...d }],
  });

  it("Given a KEV finding confirmed as real at high severity, when validated, then the fix PR passes", () => {
    expect(validateTriage(marked, triage({}))).toEqual([]);
  });

  it.each(["medium", "low", "info"] as const)("Given a KEV finding downgraded to %s, when validated, then R9 rejects it", (sev) => {
    expect(validateTriage(marked, triage({ contextSeverity: sev, action: "ticket" }))).toEqual([expect.stringMatching(/^R9: .*below high/)]);
  });

  it.each([
    { verdict: "false-positive", action: "dismiss" },
    { verdict: "false-positive", action: "ticket" },
  ] as const)("Given a KEV finding judged $verdict with $action, when validated, then only a person can decide (R9)", (d) => {
    expect(validateTriage(marked, triage(d))).toEqual([expect.stringMatching(/^R9: .*action escalate/)]);
  });

  it("Given a KEV finding judged a false positive and escalated, when validated, then it passes: a person decides", () => {
    expect(validateTriage(marked, triage({ verdict: "false-positive", action: "escalate" }))).toEqual([]);
  });

  it("Given the same medium finding without the KEV mark, when downgraded and dismissed, then R9 does not fire", () => {
    const plain: Collection = { ...base, findings: [base.findings[0]!] };
    expect(validateTriage(plain, triage({ verdict: "false-positive", contextSeverity: "info", action: "dismiss" }))).toEqual([]);
  });
});

describe("R9 · unknown KEV status (failed CVE lookup)", () => {
  const only = { ...base, findings: [base.findings[0]!] };
  const mark = (map: unknown) => markKev(only, parseKev(FEED), parseAliases(map));
  const unknown = mark({});
  const triage = (d: Partial<Decision>): Triage => ({
    version: 1, repository: "owner/repo", collectedAt: base.collectedAt, triagedAt: "2099-01-02T00:05:00.000Z", agent: "test",
    decisions: [{
      findingId: "k1", verdict: "false-positive", contextSeverity: "info", rationale: "Made-up rationale longer than twenty characters.",
      action: "dismiss", injectionSuspected: false, ...d,
    }],
  });

  it("Given an advisory missing from the map, or no map at all, when marked, then its status is unknown and the coverage incomplete", () => {
    for (const c of [unknown, markKev(only, parseKev(FEED))]) {
      expect(c.findings[0]).toMatchObject({ kevUnresolved: true });
      expect(c.kevCoverage).toEqual({ complete: false, advisories: 1, withCve: 0, withoutCve: 0, unresolved: [GHSA_KEV] });
    }
  });

  it("Given the reviewer's case (medium, dismissed as false positive), when the lookup failed, then R9 rejects it", () => {
    expect(validateTriage(unknown, triage({}))).toEqual([expect.stringMatching(/^R9: .*unknown KEV status/)]);
  });

  it("Given the same case, when OSV answered that there is no CVE, then the finding is untouched and R9 does not fire", () => {
    const checked = mark({ [GHSA_KEV]: [] });
    expect(checked.findings[0]).toBe(base.findings[0]);
    expect(checked.kevCoverage).toMatchObject({ complete: true, withoutCve: 1 });
    expect(validateTriage(checked, triage({}))).toEqual([]);
  });

  it.each([
    { verdict: "true-positive", contextSeverity: "medium", action: "ticket" },
    { verdict: "needs-human", contextSeverity: "high", action: "dismiss" },
  ] as const)("Given unknown status and $verdict/$contextSeverity/$action, when validated, then a person must decide", (d) => {
    expect(validateTriage(unknown, triage(d))).toEqual([expect.stringMatching(/^R9: /)]);
  });

  it.each([
    { verdict: "false-positive", contextSeverity: "info", action: "escalate" },
    { verdict: "true-positive", contextSeverity: "high", action: "fix-pr" },
  ] as const)("Given unknown status and $verdict/$contextSeverity/$action, when validated, then it passes", (d) => {
    expect(validateTriage(unknown, triage(d))).toEqual([]);
  });

  it("Given a CVE in the text that is in the catalog, when the lookup failed, then the KEV mark wins over unknown", () => {
    const c = markKev({ ...only, findings: [{ ...only.findings[0]!, title: "Made-up (CVE-2099-0002)" }] }, parseKev(FEED));
    expect(c.findings[0]?.kev?.cve).toBe("CVE-2099-0002");
    expect(c.findings[0]?.kevUnresolved).toBeUndefined();
  });
});

describe("R4 and R9 · accepted-risk under every KEV status", () => {
  const only = { ...base, findings: [base.findings[0]!] };
  const statuses = {
    "known exploited": markKev(only, parseKev(FEED), aliases),
    unknown: markKev(only, parseKev(FEED), parseAliases({})),
    "not in the catalog": markKev(only, parseKev(FEED), parseAliases({ [GHSA_KEV]: [] })),
  };
  const triage = (action: Decision["action"]): Triage => ({
    version: 1, repository: "owner/repo", collectedAt: base.collectedAt, triagedAt: "2099-01-02T00:05:00.000Z", agent: "test",
    decisions: [{
      findingId: "k1", verdict: "accepted-risk", contextSeverity: "high", rationale: "Made-up rationale longer than twenty characters.",
      action, injectionSuspected: false,
    }],
  });
  const rules = (c: Collection, action: Decision["action"]) => validateTriage(c, triage(action)).map((e) => e.slice(0, 2));

  it.each(["ticket", "dismiss"] as const)("Given accepted-risk with %s, when validated, then R4 rejects it always, and R9 too unless the CVE was checked", (action) => {
    expect(rules(statuses["known exploited"], action)).toEqual(["R4", "R9"]);
    expect(rules(statuses.unknown, action)).toEqual(["R4", "R9"]);
    expect(rules(statuses["not in the catalog"], action)).toEqual(["R4"]);
  });

  it.each(Object.entries(statuses))("Given accepted-risk escalated on a finding %s, when validated, then it passes: a person decides", (_name, c) => {
    expect(rules(c, "escalate")).toEqual([]);
  });
});
