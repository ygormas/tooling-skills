# Instructions for agents in this repository

| | |
|---|---|
| Bucket | `tooling-` (work instrument) |
| Type | `type-skill` (agent, skill and support tools) |
| Owner | Ygor Moretti (`ygormas`) |
| Visibility | **public**: showcase for a case study on AI applied to security |
| License | none: all rights reserved |
| Standard | `STANDARDS.md` in the `index` repository |
| Language | **English** for everything in this repository: code, docs, commits' descriptions and PRs. Owner decision of 2026-12-19, overriding STANDARDS §2 here only |

## Rules

1. **This repository is public.** No real data: no client or person names, emails,
   amounts or private links. Examples and tests use made-up data only.
2. **`lab/` is vulnerable on purpose.** Do not fix `lab/sample-app`; it is what the
   measurement measures. Any lab change requires a new answer key, written before the
   triage is run.
3. **Guardrails are never loosened to make a triage pass.** Changes to
   `src/triage/validate.ts` come with tests and an explanation in the PR.
4. **Published results are reproducible.** `lab/results/` changes together, and
   `src/lab.test.ts` checks the numbers.
5. **Run `npm run check` before opening a PR.**

## Commits

Conventional Commits. AI-authored commits end with the trailer `Origin: <ai>`.
