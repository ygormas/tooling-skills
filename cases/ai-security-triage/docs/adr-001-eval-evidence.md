# ADR 001 — Separate regression checks from independent evaluation

- Origin: chatgpt · 2026-12-20
- Status: proposed for independent review

## Context

A retrospective key can erase a known error by changing its label. Three
references to a single recording cannot estimate independent success.

## Decision

Preserve the original key and show both scores. Treat the granular key as a
regression fixture. Require every trial to pass the production validator.
Check exact rule sets and collector expectations independently. A missing
critical decision counts as a miss. Missing labels or absent injection evidence
invalidate the gate. Ratios used for thresholds are compared before formatting.

Report schema 2 adds provenance and the original score for the CLI. An
unavailable escalation rate is null. Simulated cache reads use 10% of input
price, omit write premiums and never affect CI. There is no measured spend.
Observed output rejection and assumed unguarded acceptance are separate.
The collector and validator fixtures do not establish end-to-end containment.

## Consequences

Use an independently frozen holdout and separate run logs before claiming
performance. Repeat the checks on the exact PR head after every change.
Run npm ci and npm run check in separate workspaces. The reviewer records
evidence independently. Revert the patch as a unit if needed.
