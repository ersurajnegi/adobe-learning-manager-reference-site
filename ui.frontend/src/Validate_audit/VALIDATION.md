# Validating the audit empirically

The audit reached its verdicts by *reading and reasoning*. Re-reading to check it isn't independent — it re-runs the same method and tends to agree with itself. The honest check is to **make the change the audit predicted and run the real tests**: if the audit said a branch is unprotected, the mutation should survive (tests still green); if it said protected, a test should fail. This harness automates that and reports how often reality matched the audit — a measured confidence score.

## Turn audit rows into claims

For each branch row the audit produced for a component, write one claim in the JSON:

| Audit said (Status) | The mutation to apply | `predictSurvives` |
|---|---|---|
| UNCOVERED | the realistic change the audit named for that branch | `true` (expect tests still pass) |
| EXECUTED-ONLY | same — a change to that branch's observable effect | `true` |
| MEANINGFULLY PROTECTED | a change that breaks that branch's asserted outcome | `false` (expect a test to fail) |

`find`/`replace` must be an **exact, unique** substring in the file (the script refuses ambiguous matches so it can't mutate the wrong spot). Scope each claim to the component's tests with `testPathPattern` (a Jest path regex) and/or `testNameFilter` (`-t`) so runs are fast.

## Run it

```bash
# from the repo root; commit or stash first as a backstop
node validate-audit.mjs claims.example.json          # one run per claim
node validate-audit.mjs claims.example.json --runs 5 # repeat each (guards against flaky tests)
```

The script, per claim: confirms the scoped tests are **green at baseline** (else it skips — "survival" is meaningless if tests were already failing), backs up the file (in memory + a `.auditbak` sibling), applies the mutation, runs the scoped tests, then restores the file in a `finally` (and on Ctrl-C). It never leaves a file mutated on a normal exit.

## Read the score

- **Agreement %** = agreements ÷ evaluated claims. That's your confidence in *this slice* of the audit.
- **False-negative** (the costly kind): the audit called a branch PROTECTED, but the mutation **survived** — the protection isn't real. These are where a bug would ship despite the audit's reassurance; inspect first.
- **False-positive**: the audit called a branch UNPROTECTED, but a test **caught** the mutation — the audit was over-pessimistic (safe, but noise).
- **`[flaky]`** on a claim (only with `--runs > 1`): the mutated suite passed some runs and failed others — the covering test is itself flaky, which the audit may also have flagged.

## Two caveats

1. **n=1 isn't a suite verdict.** One component validates *that component's* rows. For confidence in the whole audit, sample a few components spanning different verdicts — some it rated protected, some no-value/flaky, some CANNOT DETERMINE — so you catch both over- and under-crediting.
2. **A surviving mutation confirms "unprotected"; a killed one confirms "some test reacts"** — but check it failed for the *right reason* (the assertion about that behavior), not an incidental error. The script tells you pass/fail; spot-check the failing test's output for the high-stakes PROTECTED claims.
