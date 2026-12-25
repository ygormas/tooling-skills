# Instructions for agents in this case

The root [`AGENTS.md`](../../AGENTS.md) also applies. This file wins inside this folder.

| | |
|---|---|
| What it is | Case study: agent guardrails, lab and evals behind `skills/security-alert-triage` |
| Owner | Ygor Moretti (`ygormas`) |
| Visibility | **public**: showcase for a case study on AI applied to security |
| License | none: all rights reserved |
| Standard | `STANDARDS.md` in the `index` repository |
| Language | **English** for everything in this folder and for `skills/security-alert-triage`: code, docs, and recorded runs. Owner decision of 2026-12-19, overriding STANDARDS §2 here only. PR titles and commits of `tooling-skills` follow the root rules, in Portuguese |

## Rules

1. **This repository is public.** The root rules on public content apply:
   made-up data only, no client or person names, emails, amounts or private links.
2. **`lab/` is vulnerable on purpose.** Do not fix `lab/sample-app`; it is what the
   measurement measures. Any lab change requires a new answer key, written before the
   triage is run.
3. **Guardrails are never loosened to make a triage pass.** Changes to
   `src/triage/validate.ts` come with tests and an explanation in the PR.
4. **Published results are reproducible.** `lab/results/` changes together, and
   `src/lab.test.ts` checks the numbers.
5. **Run `npm ci && npm run check` in this folder before opening a PR.**

## Commits

Same as the root `AGENTS.md`: description in Portuguese and trailer `Origem: <ai>`. Older
commits of this case, from its original repository, use English and `Origin: <ai>`.
