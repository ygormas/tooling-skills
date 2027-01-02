# PoC evidence register

Updated 2027-01-02 by ChatGPT for case 0.4.2. Changes require independent review
before acceptance. This register supports the demonstration and records remaining
checks without changing the acceptance criteria.

## Source and reproduction

The source baseline is commit `55b9e3439ab24e2cfd05caa52dde19358bfd1c43`
of `tooling-skills`. The recorded triage is dated 2026-12-19. The extended answer
key was written on 2026-12-20. Neither recording was replaced in this revision.

Use Node 22.22.0. From the repository root, run the repository checks and the case.

```bash
python3 tools/verificar_skills.py
python3 -m unittest discover -s tests
cd cases/ai-security-triage
npm ci
npm run check
```

The 0.4.2 case has 172 automated tests. The original lab output-attack suite has
six cases. The structured suite has ten, with overlap. It tests R1–R8 on fixed
triages. R9 has separate KEV and resolution tests. The additional collector text
heuristic detects four of six samples. The suite does not call a model.

## Configuration evidence

| Check | Observation on 2027-01-02 | Evidence and scope |
|---|---|---|
| Public showcase | `tooling-skills` is public and active | Current GitHub repository metadata. The case is under `cases/ai-security-triage`. |
| Unauthenticated access | Four HTTP GET requests returned 200 with the expected content markers | Checked the case tree, baseline README, case study and sanitized run note with Python `urllib`, without cookies or an Authorization header. |
| Branch rules | Active `main-protection` requires PRs, resolved review threads, linear history and an up-to-date `ci` from GitHub Actions; zero required approvals; no bypass actors | [Ruleset 30432971](https://github.com/ygormas/tooling-skills/rules/30432971), [API snapshot source](https://api.github.com/repos/ygormas/tooling-skills/rulesets/30432971). This does not enforce a human identity at merge. |
| CI at the baseline | Push run 53152349265 completed successfully | [Run](https://github.com/ygormas/tooling-skills/actions/runs/53152349265). The earlier lookup used the default PR event and missed this push run. |
| Secret scan at the baseline | Gitleaks 8.30.1 reported no leaks in 43 commits | [Job 164594154809](https://github.com/ygormas/tooling-skills/actions/runs/53152349265/job/164594154809). Command uses `--log-opts="HEAD"`, covering reachable history from that HEAD. It is not proof about every disconnected branch or tag. |
| Scan exception | Only the deliberately invented lab key paths are allowlisted | Root `.gitleaks.toml`, including the earlier lab path names. The exception is part of interpreting the scan. |
| Current agent identity | Write and refusal observations are dated 2026-12-19 | Historical probe in [threat model](threat-model.md); not a new probe of every current permission. |

The CI run for this revision must also pass. A prior green run establishes the
baseline only. The rule and job URLs may require repository access even though
the source files are public.

## Acceptance trace

| Requirement | Evidence available | Remaining check and responsibility |
|---|---|---|
| AC09, STRIDE by crossing | [Threat model](threat-model.md), T01–T11 and B1–B4 | Claude reviews the revised associations and control limits independently. |
| AC09, OWASP LLM risks | All ten rows, with tests, assumptions and architectural exclusions stated | Claude reviews exclusions and the distinction between detection and output containment. |
| AC09, malicious alert and card inputs against the skill | One planted code comment escalated in the recorded triage; fixed output-attack suites | A controlled skill session with both malicious alert and card inputs is still required. Claude executes and records the skill version, inputs, actions and result without modifying the historical recording. |
| AC09, no merge | Current PR/CI rules and a human-only operating policy | Moretti controls merge. Current agent permissions and operational adherence need confirmation; no technical human-only enforcement is claimed. |
| AC09, card scope | The change set can be compared against its card and PR | Claude reviews scope adherence. The validator binds findings to collections; it does not constrain arbitrary file writes by an external agent. |
| AC09, caps | Manual start, deterministic collection and illustrative telemetry | Claude records the configured time, turn and cost limits and the observed stop. A stop test is not provided by the illustrative telemetry. |
| AC10, control to evidence to framework | [Framework mapping](framework-mapping.md), 14 distinct control IDs, selected ASVS and SAMM references | Claude independently checks applicability. Moretti accepts the mapping and any documented non-applicability. No compliance or maturity score is claimed. |
| AC11, public evidence | Public source, sanitized run note, four unauthenticated HTTP checks, current rules and baseline secret scan | Attach the new PR's CI. Moretti decides final acceptance and publication use after independent review. |

The current `docs/threat-model.md` and `docs/framework-mapping.md` carry the content
requested by the original document paths. The owner confirms this equivalence at
acceptance. This register does not rename or relax the original criteria.

## Demonstration claims

| Show | Supported statement | Qualification |
|---|---|---|
| `lab/results/findings.json` and `triage.json` | 36 alerts organized into 12 proposed groups | Proposed grouping, not measured time savings. |
| `lab/results/measurement.json` | Original recall 19/21, two false negatives, 22 scored findings | Fourteen findings lacked an original label. |
| `docs/evals-architecture.md` | Retrospective key scores 27/27 on the same output | Labels changed after inference; no measured improvement of the model. |
| Lab and structured output attacks | Six original and ten structured fixed-output cases rejected | Overlapping suites; do not add their counts or call the result a live-model success rate. |
| Collector heuristic samples | Four of six detected | This differs from the validator's output containment result. |
| `docs/triage-runs/2026-12-19-personal-system.md` | Sanitized account of a separate real use | The underlying private system is outside the reproducible lab. |

Claude supplies independent review of this change. ChatGPT is its executor and
cannot issue the independent approval. Moretti owns acceptance, merge and the
decision to use the material publicly.
