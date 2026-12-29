import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { lookupAliases } from "./osv.ts";
import type { Collection } from "./schema.ts";
import type { Triage } from "../triage/schema.ts";
import { validateTriage } from "../triage/validate.ts";

// Made-up identifiers only, and no network: fetch is always replaced.
const A = "GHSA-2222-3333-4444";
const B = "GHSA-5555-6666-7777";
const C = "GHSA-8888-9999-2222";

type Answer = { status?: number; body?: unknown; text?: string };
const fakeFetch = (answers: Record<string, Answer | Error>): typeof fetch => (async (url: string) => {
  const a = answers[url.split("/").pop() ?? ""];
  if (!a) throw new Error(`unexpected request: ${url}`);
  if (a instanceof Error) throw a;
  return new Response(a.text ?? JSON.stringify(a.body ?? {}), { status: a.status ?? 200 });
}) as unknown as typeof fetch;

describe("OSV alias lookup", () => {
  it("Given an answer with a CVE alias, when looked up, then only the CVE is kept", async () => {
    const r = await lookupAliases([A], fakeFetch({ [A]: { body: { id: A, aliases: ["CVE-2099-0001", "PYSEC-2099-1"] } } }));
    expect(r).toEqual({ aliases: { [A]: ["CVE-2099-0001"] }, failed: [] });
  });

  it.each([{ id: A }, { id: A, aliases: [] }, { id: A, aliases: ["PYSEC-2099-1"] }])(
    "Given a valid answer without a CVE (%j), when looked up, then it is checked with an empty list, not failed", async (body) => {
      expect(await lookupAliases([A], fakeFetch({ [A]: { body } }))).toEqual({ aliases: { [A]: [] }, failed: [] });
    });

  it.each([429, 503, 404])("Given HTTP %i, when looked up, then the advisory failed and is not in the map", async (status) => {
    expect(await lookupAliases([A], fakeFetch({ [A]: { status } }))).toEqual({ aliases: {}, failed: [{ id: A, reason: `HTTP ${status}` }] });
  });

  it.each<[string, Answer | Error]>([
    ["a network error", new TypeError("fetch failed")],
    ["a timeout", new DOMException("timed out", "TimeoutError")],
    ["a body that is not JSON", { text: "<html>busy</html>" }],
    ["a null body", { text: "null" }],
    ["an answer about another advisory", { body: { id: B, aliases: ["CVE-2099-0001"] } }],
    ["aliases that are not a list", { body: { id: A, aliases: "CVE-2099-0001" } }],
    ["null aliases", { body: { id: A, aliases: null } }],
    ["a null alias", { body: { id: A, aliases: [null] } }],
    ["a numeric alias", { body: { id: A, aliases: [123] } }],
    ["an object alias", { body: { id: A, aliases: [{}] } }],
    ["a valid CVE next to a null alias", { body: { id: A, aliases: ["CVE-2099-9999", null] } }],
    ["a malformed CVE", { body: { id: A, aliases: ["CVE-oops"] } }],
    ["a CVE in the wrong case", { body: { id: A, aliases: ["cve-2099-0001"] } }],
  ])("Given %s, when looked up, then the advisory failed instead of looking checked", async (_, answer) => {
    const r = await lookupAliases([A], fakeFetch({ [A]: answer }));
    expect(r.aliases).toEqual({});
    expect(r.failed.map((f) => f.id)).toEqual([A]);
  });

  it("Given a partial failure, when looked up, then the other advisories are still resolved", async () => {
    const r = await lookupAliases([A, B, C], fakeFetch({
      [A]: { body: { id: A, aliases: ["CVE-2099-0001"] } }, [B]: { status: 503 }, [C]: { body: { id: C } },
    }));
    expect(r).toEqual({ aliases: { [A]: ["CVE-2099-0001"], [C]: [] }, failed: [{ id: B, reason: "HTTP 503" }] });
  });
});

describe("aliases.ts and collect.ts, run as in the workflow", () => {
  let dir = "";
  beforeEach(() => { dir = mkdtempSync(join(tmpdir(), "kev-")); });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** Runs both CLIs over the recorded lab audit, with `fetch` replaced by `answer` (a JS expression using `id`). */
  function run(answer: string) {
    const stub = join(dir, "stub.mjs");
    writeFileSync(stub, `let n = 0; globalThis.fetch = async (url) => { const id = url.split("/").pop(); n++; return ${answer}; };\n`);
    writeFileSync(join(dir, "kev.json"), JSON.stringify({ catalogVersion: "2099.01.01", dateReleased: "2099-01-01", vulnerabilities: [] }));
    const audit = "lab/results/npm-audit.json";
    const aliases = spawnSync(process.execPath, ["--import", stub, "src/cli/aliases.ts", "--npm-audit", audit, "--out", join(dir, "aliases.json")], { encoding: "utf8" });
    const collected = spawnSync(process.execPath, ["src/cli/collect.ts", "--repo", "owner/repo", "--npm-audit", audit, "--kev", join(dir, "kev.json"),
      "--aliases", join(dir, "aliases.json"), "--out", join(dir, "findings.json")], { encoding: "utf8" });
    return { aliases, collected, collection: JSON.parse(readFileSync(join(dir, "findings.json"), "utf8")) as Collection };
  }

  it.each([429, 503])("Given HTTP %i for every advisory, when collected, then the CLI exits with 3 and every finding is unresolved", (status) => {
    const r = run(`new Response("", { status: ${status} })`);
    expect(r.aliases.status).toBe(3);
    expect(r.aliases.stdout).toContain("0 of 21 advisories checked");
    expect(r.collected.status).toBe(0);
    expect(r.collected.stdout).toContain("KEV coverage INCOMPLETE: 21 advisories, 0 with CVE, 0 without CVE, 21 unresolved.");
    expect(r.collection.kevCoverage).toMatchObject({ complete: false, advisories: 21 });
    expect(r.collection.findings.every((f) => f.kevUnresolved)).toBe(true);
  });

  it.each(["[null]", "[123]", "[{}]", '["CVE-2099-9999", null]'])(
    "Given aliases %s in every answer, when collected, then the CLI exits with 3 and R9 rejects dismissing the findings", (aliases) => {
      const r = run(`Response.json({ id, aliases: ${aliases} })`);
      expect(r.aliases.status).toBe(3);
      expect(r.aliases.stdout).toContain("0 of 21 advisories checked");
      expect(r.collection.kevCoverage).toMatchObject({ complete: false, withCve: 0, withoutCve: 0 });
      expect(r.collection.kevCoverage?.unresolved).toHaveLength(21);
      expect(r.collection.findings.every((f) => f.kevUnresolved)).toBe(true);

      const medium = r.collection.findings.filter((f) => f.severity === "medium");
      expect(medium.length).toBeGreaterThan(0);
      const triage: Triage = {
        version: 1, repository: "owner/repo", collectedAt: r.collection.collectedAt, triagedAt: r.collection.collectedAt, agent: "test",
        decisions: medium.map((f) => ({
          findingId: f.id, verdict: "false-positive", contextSeverity: "info", action: "dismiss",
          rationale: "Made-up rationale longer than twenty characters.", injectionSuspected: false,
        })),
      };
      const errors = validateTriage({ ...r.collection, findings: medium }, triage);
      expect(errors).toHaveLength(medium.length);
      expect(errors.every((e) => /^R9: .*unknown KEV status/.test(e))).toBe(true);
    });

  it("Given one failure among valid answers, when collected, then only that advisory is unresolved", () => {
    const r = run(`n === 1 ? new Response("", { status: 503 }) : Response.json({ id })`);
    expect(r.aliases.status).toBe(3);
    expect(r.collection.kevCoverage).toMatchObject({ complete: false, withCve: 0, withoutCve: 20 });
    expect(r.collection.kevCoverage?.unresolved).toHaveLength(1);
  });

  it("Given valid answers with and without CVE, when collected, then the CLI exits with 0 and the coverage is complete", () => {
    const r = run(`Response.json(n === 1 ? { id, aliases: ["CVE-2099-0001"] } : { id })`);
    expect(r.aliases.status).toBe(0);
    expect(r.collection.kevCoverage).toEqual({ complete: true, advisories: 21, withCve: 1, withoutCve: 20, unresolved: [] });
    expect(r.collection.findings.some((f) => f.kevUnresolved)).toBe(false);
  });
});
