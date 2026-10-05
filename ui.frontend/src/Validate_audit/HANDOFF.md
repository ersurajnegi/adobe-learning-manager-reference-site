# Handoff — Validating the Test-Effectiveness Audit

## What this is for

We ran a test-effectiveness audit over `ui.frontend/src` (report: `ui.frontend/src/test-audit-progress.md`). The audit judges, per branch and per test, whether the suite would actually catch a realistic bug, and reports a suite-level effectiveness score plus per-spec-file flaky and no-value counts.

**The audit's numbers are reasoned estimates, not measured facts.** By design it is read-only — it reads the code and tests and reasons about whether a bug would be caught; it does **not** run a mutation tool. That keeps it safe and fast, but it means the conclusions need spot-checking before anyone acts on them (deletes tests, trusts a "protected" branch, reports a coverage number upward).

This document is how to do that check properly.

## The core principle: validate by running, not by re-reading

Re-reading the component and its tests and reasoning again is **not** an independent check — it re-runs the same fallible method the audit used and tends to agree with itself. A confidence score built that way mostly measures self-consistency.

The honest validation is empirical: **make the change the audit predicted, run the real tests, and see if the prediction held.**

- Audit said a branch is **UNCOVERED / EXECUTED-ONLY** → apply the mutation → tests should **still pass** (the mutation *survives*, confirming it's unprotected). If a test fails, the audit was wrong.
- Audit said a branch is **MEANINGFULLY PROTECTED** → apply a mutation that breaks that branch's asserted behavior → a test should **fail** (the mutation is *killed*). If tests still pass, the audit over-credited protection — the dangerous kind of error.

Agreement between what the audit predicted and what running the mutated code shows is a real, measured confidence signal.

## Tooling

`validate-audit.mjs` (in this folder) automates the mutate → run → restore loop. `VALIDATION.md` has full usage. In brief:

- You describe each check as a **claim** in a JSON file: the file, an exact-and-unique `find`/`replace` mutation, the audit's `predictSurvives` flag, and a test scope.
- The script confirms the scoped tests are green at baseline, backs up the file (in memory + a `.auditbak` sibling), applies the mutation, runs the scoped tests, restores the file in a `finally` and on Ctrl-C, and reports an agreement rate.

Prereq: Node (any recent version) and a working `npx jest`. Commit or stash before running, as a backstop.

## Turning audit rows into claims

For the component under test, take each branch row from the audit and write one claim:

| Audit status for the branch | Mutation to apply | `predictSurvives` |
|---|---|---|
| UNCOVERED | the realistic change the audit named for that branch | `true` |
| EXECUTED-ONLY | a change to that branch's observable effect | `true` |
| MEANINGFULLY PROTECTED | a change that breaks the asserted outcome | `false` |

Rules that keep it honest:
- `find` must be an **exact, unique** substring — the script refuses ambiguous matches so it can't mutate the wrong place.
- Scope each claim to the component's tests (`testPathPattern` / `testNameFilter`) so runs are fast.
- Prefer the *same* mutation the audit named, not a new one you invent — you're testing the audit's claim, not a fresh hypothesis.

See `claims.example.json` for the shape (currently stubbed for `PrimeTrainingPageMetadata` — replace the finds/replaces with the real branch changes from the report).

## Running and reading the result

```bash
node validate-audit.mjs claims.json            # one run per claim
node validate-audit.mjs claims.json --runs 5   # repeat each; flags tests that are themselves flaky
```

Interpret the output:

- **Agreement %** = agreements ÷ evaluated claims. Confidence in *this slice* of the audit.
- **False-negative** (audit said PROTECTED, mutation SURVIVED): the protection isn't real. **Fix these first** — they're where a bug ships despite the audit saying you're covered. The script marks them with ⚠.
- **False-positive** (audit said UNPROTECTED, a test CAUGHT it): audit was over-pessimistic. Harmless, just noise.
- **`[flaky]`** on a claim: the mutated suite passed some runs and failed others — the covering test is nondeterministic, which the audit may also have flagged.
- **SKIP**: usually the scoped tests were already red at baseline (survival is meaningless there) or the `find` string wasn't uniquely present — fix the claim and rerun.

For high-stakes PROTECTED claims, also glance at the failing test's output to confirm it failed **for the right reason** (the assertion about that behavior), not an incidental error.

## Getting a confidence number for the *whole* audit (not just one file)

One component validates only its own rows. For confidence in the report overall, validate a **stratified sample** — a few components spanning the audit's different verdicts:

1. 2–3 files the audit rated **well-protected** (high effectiveness) → catches false-negatives (over-crediting).
2. 2–3 files it flagged with **no-value or flaky** tests → catches false-positives and confirms the removable tests really are removable.
3. 1–2 files it marked **CANNOT DETERMINE** → check whether they were genuinely un-judgeable or just under-read.

Pool the claims across these into one `claims.json` (or run several and combine). The blended agreement rate, and especially the false-negative count, is your defensible confidence figure for the audit as a whole.

Rough reading: **≥90% agreement** → trust the report and act on it; **75–90%** → act, but re-check the false-negatives and any category that skewed; **<75%** → the audit's reasoning is unreliable for this codebase; re-run it with tighter read discipline before trusting the numbers.

## What to do with the findings

- Every **false-negative** → the audit's branch map is wrong there; correct that row and treat that branch as genuinely unprotected (write the missing test).
- A cluster of disagreements in one area → re-audit that area rather than trusting it.
- Clean agreement → you can act on the audit's delete/merge/rewrite recommendations for the validated files with confidence.

## Caveats

- A surviving mutation proves "unprotected"; a killed one proves "some test reacts" — verify it's the *right* test/assertion for the high-value cases.
- The harness edits source in place (safely restored). Never point it at a dirty tree you can't recover; commit first.
- This validates the audit's *branch-protection* claims most directly. Flaky and no-value classifications are best confirmed the way the audit already offers — running the spec repeatedly (flaky) and checking that deleting a "no-value" test breaks nothing that should hold (no-value).
