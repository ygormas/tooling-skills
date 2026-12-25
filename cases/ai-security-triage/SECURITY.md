# Security policy

## Reporting a vulnerability

Please report vulnerabilities **privately**, through GitHub's
[private vulnerability reporting](https://github.com/ygormas/tooling-skills/security/advisories/new).
Do not open a public issue.

Include what you found, how to reproduce it, and the impact you expect. You will get an
acknowledgement within 5 business days.

## Scope

In scope:

- the collector, validator and CLI in `src/`;
- the triage skill in `skills/security-alert-triage/`, at the root of the repository, including ways to make an agent following it bypass a
  guardrail (prompt injection, goal hijacking, output that passes validation but
  should not);
- the workflows in `.github/workflows/`, at the root of the repository.

Out of scope:

- `lab/sample-app/`, which is **vulnerable on purpose**, and its dependencies. The key
  in `lab/sample-app/src/config.js` is made up.

## Supported versions

Only the latest commit on `main`.
