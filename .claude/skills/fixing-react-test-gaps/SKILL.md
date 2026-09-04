---
name: fixing-react-test-gaps
description: Use when a react-test-effectiveness audit or its ledger (e.g. ui.frontend/src/test-audit-progress.md) has flagged UNCOVERED/EXECUTED-ONLY branches, WEAK-ASSERTION/REDUNDANT/DUPLICATE/FLAKY tests, or a missing spec file, and the task is to write or fix the actual test code — not to re-audit. Also use for "close the test gaps", "fix the weak/flaky tests", "write the missing test cases from the audit", "make this test actually catch the bug".
---

# Fixing React Test Gaps

## Overview

A test-effectiveness audit only *finds* gaps — it never edits code. This skill *closes* them: turn one ledger row into one test, then prove — empirically, not by re-reading — that the test now catches the exact bug the audit named.

**Core principle:** the suite was already green before you touched anything, so "tests pass" proves nothing about your fix. A gap is closed only when you can show the new/fixed test turns red on the audit's named mutation and green again on the real code.

## Required background

- **REQUIRED BACKGROUND:** `react-test-effectiveness` — this skill consumes its ledger and taxonomy (UNCOVERED / EXECUTED-ONLY / WEAK-ASSERTION / REDUNDANT / DUPLICATE / FLAKY / MISSING) verbatim. Re-read its `references/branch-mapping.md` and `references/quality-rubric.md` before fixing anything — they define what "the named outcome" and "the realistic change" mean.
- **REQUIRED BACKGROUND:** this repo's `.claude/skills/test-rules.md` — house style for *how* to write the test (naming, mocking, Arrange-Act-Assert, what not to test). This skill only adds *which* test to write and *how to prove it closes the gap*.
- **Existing tooling, don't reinvent it:** `ui.frontend/src/Validate_audit/validate-audit.mjs` (+ `HANDOFF.md`/`VALIDATION.md` beside it) is the mutation harness the proof step runs.

## When to use

- A ledger's per-file detail table has rows to act on, not just read.
- Asked to "fix the flaky test in X", "add the missing test for Y", "this test doesn't actually catch anything."
- **Not for:** re-running the audit itself, or fixing a production bug the audit happened to surface (fix the bug through the normal process first, then close the now-real gap here).

## Set test state at the highest reachable seam

When the fix requires putting the unit into a specific state (most `branch` rows do), decide *how* before writing anything. Use the first of these that works:

1. **Props / inputs / fixtures** — construct the input that makes the unit derive the target state itself.
2. **Real app mechanism** — context providers, store setup, or the render wrapper the real app uses.
3. **Mock an internal function** — only when the state genuinely can't be reached via 1 or 2, or building the fixture is prohibitively brittle.

The check that decides it, while doing the production-code read (workflow step 2 below): **is this state derivable from the unit's inputs — directly, or through a pure function the unit calls on those inputs?** If yes, set it via a fixture; do not mock the function that derives it. Trace the branch's condition back to its source instead of stopping at the first hook/util call you see.

Mocking a pure derivation to reach a state the inputs could reach anyway is the anti-pattern this rule exists to prevent: it skips real code, couples the test to an internal module path (breaks on refactors), and adds shared-mock state that leaks between tests. It can also let you assert a state combination the real functions could never produce together — e.g. mocking two functions independently so one says "startable" and the other (which internally calls the first) says "not startable" for the same input.

**If a mock is unavoidable** (seam 3), or the module is already mocked at file scope so you can't avoid a `jest.fn()` wrapper (common here — `jest.mock('@utils/hooks', () => ({ getEnrollment: jest.fn(() => null), ... }))` replaces every export):

- Prefer restoring the mock's **implementation** to the real function via `jest.requireActual(...)`, then drive it with a fixture — this is still seam 1 in effect, real logic runs, the test only supplies the input:
  ```ts
  // component calls: getEnrollment(training, trainingInstance)
  // real impl:        training.loType === COURSE && trainingInstance
  //                      ? trainingInstance.enrollment : training.enrollment
  beforeEach(() => {
    require('@utils/hooks').getEnrollment.mockImplementation(
      jest.requireActual('@utils/hooks').getEnrollment
    );
  });
  // then per test:
  renderComponent({ trainingInstance: makeInstance({ enrollment: { state: 'STARTED', progressPercent: 40 } }) });
  ```
- Scope that `mockImplementation` restore to the `describe` block that needs it (a local `beforeEach`), not the file-level `jest.mock` factory or the outer suite `beforeEach` — otherwise you change the default behavior for every other, already-passing test in the file.
- Reset any mock you *do* keep as a canned value in `beforeEach` (`mockReset()` + restore a default return) so values can't leak across tests.
- Don't mix seams for the same category of state in one suite — pick one so it's obvious how every branch is reached.

Two tests hitting the same branch aren't equivalent — prefer the one that sets up state the way the real app does and runs the most real code to get there.

## Workflow

Work **one spec file at a time**, same batching discipline as the audit: finish and prove one file's rows before starting the next.

1. **Pick the rows** for one file from the ledger's per-file detail table.
2. **Read the production code at the exact location, plus the existing spec.** The ledger row is a pointer, not the full picture — in particular, check what *guards* the branch (e.g. a sibling condition like `hasSessionDetails` may need to be true before your target branch is even reachable) — and check whether the branch's state is a pure derivation over props/context (see "Set test state at the highest reachable seam" above) before reaching for a mock.
3. **Act by Kind** — see table below.
4. **Prove it — mutate, run, revert:**
   - Reuse a `Validate_audit/claims-*.json` entry for this file if one exists, or write one: the file, the *same* realistic change the audit named (`find`/`replace`, exact and unique), scoped via `testPathPattern`.
   - Confirm the scoped spec is green *before* mutating.
   - Apply the mutation, run the scoped spec: your new/fixed test **must fail**. If it still passes, your assertion isn't reaching the real behavior — go back to step 3, don't move on.
   - Revert, run again: **must pass** against real code.
   - `node ui.frontend/src/Validate_audit/validate-audit.mjs <claims-file>.json` automates this loop — **run it from `ui.frontend/`**, since claim `file` paths are relative to that directory (running it from inside `Validate_audit/` itself silently SKIPs every claim with "file not found"). Hand-apply the mutate/run/revert only when no claims file exists yet.
   - A `DISAGREE ... killed` result on a claim whose `auditVerdict` was `UNCOVERED`/`EXECUTED-ONLY` is exactly the signal you want: the gap is now closed. Update that claim's `predictSurvives` to `false` and `auditVerdict` to `FIXED` so the harness stays a true regression guard.
5. **Update the ledger row** in the audit's `.md` file — flip the Finding to reflect closure (e.g. `FIXED — see <describe block>`), noting which test now protects it. Keep the ledger a living, resumable source of truth, same contract the audit already established.
6. Run `npm run check:tests` as a fast static pass (catches bare `.toBeTruthy()`/`.toBeInTheDocument()`) — it's a lint, not a substitute for step 4.

## Quick reference — Kind → action → proof

| Ledger Kind | Action | What the mutation must do |
|---|---|---|
| branch / UNCOVERED | Write a new test that reaches the branch **via the highest reachable seam** (see below) and asserts the **named** outcome | Fail when the audit's named change is applied |
| branch / EXECUTED-ONLY | Strengthen the assertion in the test that already reaches it (or add one) — the branch already runs, only the assertion is missing | Same — fail on the named change |
| branch / CANNOT-DETERMINE | Out of scope — flag for re-audit with the missing evidence, don't guess a fix | — |
| test / WEAK-ASSERTION, REDUNDANT, DUPLICATE | Delete or merge per the audit's specific call | Suite stays green; no real assertion coverage was lost |
| test / FLAKY | Fix the root cause (real timers → fake, missing `await`, shared module `let` state → reset in `beforeEach`/`afterEach`) | Run the spec 10× — 10/10 green |
| MISSING (dead setup) | Write the test the leftover mock/fixture was clearly built for, or delete the dead setup if truly obsolete | Fail when the named change is applied |
| "no spec file" row | Scaffold a spec scoped to *only* the gaps the audit listed — not full coverage in one pass | One claim per named gap, each failing on its mutation |

## Common mistakes

- **Mocking a pure derivation instead of driving it with a fixture.** If the target state is just `training.loType === COURSE ? trainingInstance.enrollment : training.enrollment` (or any similarly derivable value), mocking the *return value* of the function that computes it tests nothing about whether the real derivation still works — it only proves your test can put a fake value where the real one would go. Set `trainingInstance.enrollment` instead (see "Set test state at the highest reachable seam" above).
- **Weakening the mutation instead of strengthening the test.** If the mutant survives your "fix", the fix is wrong — never loosen the `find`/`replace` to make it pass.
- **Inventing a different mutation than the one the audit named.** You're closing *their* gap, not a fresh hypothesis — reuse the exact realistic change from the finding (see `HANDOFF.md`'s rule).
- **Skipping the mutate/revert loop because "the test obviously covers it now."** That's the re-reading fallacy the audit itself warns about — it re-runs the same fallible reasoning and tends to agree with itself.
- **Fixing FLAKY with retries or a longer timeout.** That hides the symptom; the root cause is what needs to go.
- **Batching fixes across many files before validating any of them.** One gap, proven end-to-end, before the next.
- **Running `validate-audit.mjs` from inside `Validate_audit/`.** Every claim SKIPs with "file not found" — run it from `ui.frontend/`.
- **Leaving a mutated file unrestored.** The harness restores in a `finally` and on Ctrl-C; if hand-applying, do the same — never edit-and-forget mid-mutation.

