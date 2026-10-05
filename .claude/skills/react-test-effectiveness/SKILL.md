---
name: react-test-effectiveness
description: Audit how effective a React app's unit tests are at catching real bugs and preventing regressions — whether each test would actually fail if a realistic bug were introduced, and whether every meaningful branch of every function (including functions defined inside components) is protected. Use whenever someone asks to audit, review, or improve React/Jest/React Testing Library test quality; asks "how effective are my tests", "are my tests any good / good enough", "do my tests actually catch bugs", "why do my tests pass when the code is broken", "which tests are flaky / useless / redundant / safe to delete"; wants a branch-by-branch protection map; or hands over a repo, a test folder, or individual test files to evaluate. Built to run in batches over large repositories with a resumable ledger, and to stay strictly read-only. Reports a suite-level effectiveness score (a protected-branch ratio), and for each spec file reports how many tests are flaky and how many add no real value, plus concrete before/after fixes — it does not rank or grade individual tests. Prefer this over an ad-hoc read even when the user only says "look at my tests".
---

# React Test Effectiveness Audit

Determine, for a React app, whether the tests provide **real regression protection** — not coverage, not execution, not "a mock was called." The governing question for every test and every branch is:

> If a developer introduced a realistic bug here tomorrow, would a test fail — and fail for the right reason?

A test that renders, executes a line, or asserts only that a mock was invoked earns **no** protection credit. The audit's core lens is a **method-level branch map**: for each branch, does a test reach it *and* meaningfully assert its outcome — and if you made a realistic change to that branch, would an existing test fail? An unasserted branch is one a bug could pass straight through. This reasoning is done by reading the code, not by running any mutation-testing tool.

Default stack: **Jest + React Testing Library.** Detect and adapt if the repo shows otherwise (Vitest, Enzyme, Mocha), noting the divergence.

## Read discipline — mandatory

This is the rule that makes the audit trustworthy. **Only judge files whose actual contents you opened in this session.** Before scoring any test:

- Read the test file.
- Read every production file it exercises or imports — components, hooks, services, reducers, selectors, utilities.
- Read the mocks, fixtures, and helpers it relies on.
- Do **not** infer implementation from names, signatures, imports, or conventions.
- If the evidence needed to judge something was not inspected, mark it **CANNOT DETERMINE**. Prefer CANNOT DETERMINE over any guess.

Never assume business criticality from a file's name or location; criticality is CANNOT DETERMINE unless the repo establishes it.

## Read-only

**Do not modify any code or tests.** This audit only reads source and tests. The one thing it may *execute* is the project's existing test suite — to confirm flakiness (see Classification) — which runs code but changes nothing on disk. It never installs packages, adds config, or edits files.

## This repo's layout (fixed)

- **Audit scope:** `ui.frontend/src` only. Ignore everything outside it.
- **Tests are centralized**, not co-located: specs live under `ui.frontend/src/tests`, while the production code they exercise lives elsewhere under `ui.frontend/src`.
- **Ledger location:** `ui.frontend/src/test-audit-progress.md`.

Because tests are centralized, **batch by production area, not by the flat `tests` folder** — otherwise the whole `tests` tree collapses into one giant batch. A group is one production subtree of `ui.frontend/src` (excluding `tests`) plus the specs under `ui.frontend/src/tests` that import/exercise it. If `tests` mirrors the source layout (e.g. `tests/features/cart/…`), follow that mapping; if it's flatter, resolve each spec to its production area by reading its **imports** — which is another reason to read production first.

## Workflow

The default is **batched**, because a faithful audit must read all the production code behind each test and that will not fit in one pass. Do not try to do it in a single sweep.

### 1. Orient (once per fresh run; on resume, skip to the ledger)

**First, check for an existing ledger** at `ui.frontend/src/test-audit-progress.md`. If one exists, this is a resumed run: read it, treat every file marked `done` as finished (do not re-audit it), and continue from the first `pending` file. Only build the inventory from scratch when no ledger exists.

For a fresh run:
- Read `package.json` and the Jest config to confirm the runner and testing-library setup.
- Inventory every spec under `ui.frontend/src/tests` (e.g. `ui.frontend/src/tests/**/*.{test,spec}.{ts,tsx,js,jsx}`).
- **Map specs to production areas** and form groups by production subtree of `ui.frontend/src` (excluding `tests`), as described above. A shared production file exercised from several specs is read with whichever group first needs it and noted, not re-audited.
- Write the ledger at `ui.frontend/src/test-audit-progress.md`, listing **every spec file** with `status: pending`, organized under its production-area group. The ledger tracks completion at the *file* level so a resumed run continues from the exact last position. It is the source of truth the final report is assembled from.

### 2. Per group (one batch at a time)

Read `references/branch-mapping.md` and `references/quality-rubric.md` before your first group; keep them in mind thereafter.

For each group:

1. **Read the production code first**, then the tests, then their mocks/fixtures — per the read discipline above.
2. **Build the branch map**: enumerate every meaningful branch in every function in the group's production files — *including functions defined inside components* (event handlers, effects, render-time conditionals, memo/callback bodies). For each branch record whether a test reaches it and whether it **asserts the observable outcome**, and classify it MEANINGFULLY PROTECTED / EXECUTED-ONLY / UNCOVERED / CANNOT DETERMINE. For every UNCOVERED or EXECUTED-ONLY branch, name **one realistic change to that code** (flip a conditional, shift a boundary, swap an operator, alter a return, drop a side effect) and state whether an existing test would catch it — the caught/missed verdict is what proves the classification. Full method in `references/branch-mapping.md`.
3. **Classify each test**: flaky (confirm by running when the project is runnable; otherwise flag as risk) and/or not-adding-value, with flags and level, per the Classification section. A test that is neither is left off the problem lists.
4. **Append this group's rows** (per-test + per-branch) to the ledger and mark **each test file** in the group `done` as you finish it (not just the group), so an interruption mid-group still resumes at the right file. Save the ledger before moving on.

### 3. Assemble (once, after batches)

When every file is `done`, assemble the final report from the ledger. **If a run must stop before every file is analyzed, always emit a partial report** — the full output format below, populated with what was analyzed, followed by an explicit **Pending** list of the spec files (and their production-area groups) not yet audited, so a later run reads the ledger and resumes exactly where it left off. Never extrapolate over unanalyzed files; state analyzed vs pending plainly.

## Classification (no ranking)

Do not grade or rank tests on a numeric scale. Instead, for each test decide two independent things, and roll them up **per spec file**:

**1. Flaky.** A test that passes or fails nondeterministically. Report it at one of two confidence levels:

- *Flaky (risk)* — from static signals only, when the suite wasn't run: uncontrolled `Date.now()`/`Math.random()`; real timers for debounced/throttled/animated code; order dependence or shared mutable state across tests; missing `await` on async queries/user-event (races); reliance on real network, real timers, or localStorage carrying between tests; assertions inside un-awaited callbacks; asserting on nondeterministic output (unstable snapshots, async result ordering). Always cite the specific signal.
- *Flaky (confirmed)* — established by **actually running** the tests. This is the preferred evidence and is compatible with read-only (running the existing suite executes code but changes nothing on disk). Prefer confirming whenever the project is runnable; it needs no install, only the project's own runner. Procedure:
  1. Run the target spec file several times in a row (default 10): `jest --runInBand path/to/file.test.tsx` (or the project's test command scoped to that file). Any run that fails while others pass → **confirmed flaky**; record the pass/fail tally (e.g. "3/10 failed").
  2. To catch order dependence, also run the suspect test *in isolation* (`-t "<test name>"`) and compare with running it inside the full file; a result that flips between the two → confirmed order-dependent.
  3. If all runs agree, the static signal stands as *risk*, not confirmed — a test can still be flaky under CI load or a different seed than local runs reproduce. Note this honestly.

  Confirm the flagged/suspect tests at minimum; confirming the whole file is better when time allows. State how many times you ran and what you observed.

**2. Not adding value (removable).** A test that provides no regression protection worth keeping — deleting it loses little or no confidence. Qualifies when a test: asserts nothing meaningful (WEAK-ASSERTION — assertion-free, snapshot-only of trivial output, or "a mock was called" as the only check); reaches branches but protects none of them (all its branches are EXECUTED-ONLY per the branch map); is REDUNDANT or DUPLICATE (fully subsumed by another test); or is IMPLEMENTATION-COUPLED such that it breaks on refactors yet would miss real bugs (net-negative). For each, state what confidence is lost if removed — usually "none" or "only a false sense of coverage."

A test can be both, one, or neither. Tests that are neither are simply left off the problem lists — the audit reports problems, not praise.

**Flags** (the vocabulary for *why* a test is flaky or removable): WEAK-ASSERTION, IMPLEMENTATION-COUPLED, OVER-MOCKED, BRITTLE, MISSING-ERROR-PATH, REDUNDANT, DUPLICATE. Definitions and detection: `references/quality-rubric.md`.

**Test level:** unit / integration / e2e.

Separately from the per-test view, the **branch map** still runs on the production code (see `references/branch-mapping.md`): it reports which branches of every function — including functions defined inside components — are MEANINGFULLY PROTECTED / EXECUTED-ONLY / UNCOVERED. That is how "will a change be caught?" is answered, independent of whether any single test is kept or dropped. Never treat branch execution as branch protection, or a mock invocation as behavior verification.

## Suite effectiveness score

This is the one headline number that answers "how effective is this suite at catching bugs?" It is a **suite-level** (and per-directory) figure — not a per-test ranking — so it's consistent with the no-ranking rule for individual tests. Report it prominently at the top of the output.

Compute it as the **protected-branch ratio** from the branch map:

> effectiveness = MEANINGFULLY PROTECTED ÷ (all meaningful branches − CANNOT DETERMINE)

State the scope it covers (which directories, how many branches) and how many branches were CANNOT DETERMINE. Read ≥80% strong, 60–80% moderate, <60% weak — but the per-branch and per-test detail below is what makes the number actionable. Because it's derived by reading and reasoning rather than executing an instrumented run, present it as a considered estimate, not a precise metric.

## Batching & resumability

Persist the ledger at `ui.frontend/src/test-audit-progress.md` and update it after every file so the audit is resumable and never depends on holding all state in context. It tracks completion at the **file** level, grouped by production area.

**Keep status and analysis separate** — the single hardest-won readability lesson. Never cram findings onto a checkbox line. The ledger has three parts: (1) a header + per-area **Effectiveness** table, (2) a **Findings** section that, *for each audited area*, shows a rollup line, then a **group summary table** (one row per spec file), then a **separate detail table per spec file** (one row per flagged test / branch gap / cannot-determine), and (3) a **compact Resume checklist** at the bottom (status boxes only, basenames only — no findings). This exact shape:

```markdown
# Test Audit Progress

**Scope** `ui.frontend/src`  ·  **Tests** `ui.frontend/src/tests`  ·  **Runner** jest + RTL + user-event <version + sync/async>
**Progress** <done>/<total> spec files  ·  **Mapping** import-based (name-matched SUT)
**Last updated** <date>

## Effectiveness by area
| Area | Spec files | Est. protected-branch | Verdict |
|------|-----------:|----------------------:|---------|
| <area> | <done>/<total> | ~<score>% | <one-line risk> |

## Findings
_Verdict scale: EXEMPLARY > STRONG > ADEQUATE > WEAK. `Rm` = removable/no-value tests._

## <area>                                      ← one block per AUDITED area
**<done>/<total> · ~<score>% · Verdict: <X>.** <rollup: waste, flakiness, biggest risk, pending>.

### Group summary                              ← one row per spec file
| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeX](#primex) | STRONG | 30 | 0 | 0 | <one-line> |

### Per-file detail                            ← a SEPARATE table for EACH spec file
#### PrimeX — STRONG
30 tests · flaky 0 · removable 0
_Covered:_ <key protected branches/behaviors>

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "<flagged test name>" | test | WEAK-ASSERTION → delete | <why it protects nothing> |
| <branch/function> | branch | UNCOVERED / EXEC-ONLY | <realistic change no test catches> |
| <shared dep> | note | CANNOT-DETERMINE | <why deferred, where judged> |
<!-- a clean file gets a single row: | — | — | CLEAN | all meaningful branches protected; no removable tests | -->

## Resume checklist (all areas)
_Compact status only. Resume = first unchecked box. Findings live in the Findings section above._
### <area>  ·  <pending | in-progress d/t | done> (<n> specs)
- [x] PrimeX.spec.tsx
- [ ] PrimeY.spec.tsx
```

Generating the file mechanically (a small script keyed by area) keeps every area rendering identically and avoids drift. On a fresh run, every box is `[ ] pending` and Findings is empty. On resume, load it, skip `[x]` files, continue at the first `[ ]`. Both the final report and any early-stop partial report are renderings of this ledger, not fresh passes.

Batch sizing: keep a batch to one production area you can read *fully* — its production files plus all the specs that exercise them. It is better to finish four areas faithfully, save the ledger, and list the rest pending than to skim twenty.

## Output format

The report **is a rendering of the ledger** — same structure, not a separate document. Produce Markdown (save to the ledger file; also inline a digest for the user). Three parts, in order:

### 1. Header + Effectiveness by area

Scope / tests dir / runner (name the testing-library **and user-event version + sync-vs-async**, since that decides whether un-awaited `userEvent` is a flakiness signal), progress (files done / total), and the mapping method. Then the per-area effectiveness table:

| Area | Spec files | Est. protected-branch | Verdict |
|------|-----------:|----------------------:|---------|

Effectiveness = MEANINGFULLY-PROTECTED ÷ (all meaningful branches − CANNOT-DETERMINE), by reading not instrumentation — present it as a considered estimate. State whether flakiness was **confirmed by running** (with run counts) or flagged as static **risk**/none.

### 2. Findings — per group: rollup → group summary table → a table per file

For **each audited area**, in this order:

1. **Rollup line** — `<done>/<total> · ~<score>% · Verdict: <X>.` plus one or two sentences: overall waste level, flakiness, the single biggest regression risk, and what's pending.
2. **Group summary table** — one row per spec file (this is the scannable overview):

   | Spec | Verdict | Tests | Flaky | Rm | Headline |
   |------|---------|------:|:-----:|:--:|----------|

   Verdict ∈ EXEMPLARY / STRONG / ADEQUATE / WEAK. `Rm` = removable/no-value test count. Link each spec name to its detail section.
3. **Per-file detail** — a **separate table for every spec file**, never one shared table. Under each file's `#### <Spec> — <Verdict>` heading put a one-line `count · flaky · removable`, a `_Covered:_` caption naming the key protected branches/behaviors, then its own table with **one row per finding**:

   | Item | Kind | Finding | Why / change a bug could slip through |
   |------|------|---------|----------------------------------------|

   `Kind`: `test` (a flagged flaky/no-value test — one row each, with **why it's flagged** and the action: fix / delete / merge / rewrite), `branch` (UNCOVERED or EXEC-ONLY — name the realistic change no test catches), `note` (CANNOT-DETERMINE — why, and where it's judged instead). Include functions defined **inside** components. A file with nothing to flag gets a single `CLEAN` row. When a rewrite is advised, add a before/after sketch in Jest + RTL idioms (`screen.getByRole`, `@testing-library/user-event`, `jest.mock`, `jest.useFakeTimers`) beneath its table.

### 3. Resume checklist + pending

The compact per-area checklist (status boxes, basenames). On an early stop, the areas/files still `[ ]` are the explicit **Pending** list — never extrapolate over them; state analyzed vs pending plainly.

**Top improvements:** after the tables, close with the highest-value fixes (flaky to fix, tests to delete/merge, the most important unprotected branches), each with a concrete before/after test sketch.

## Rules

- Base every conclusion on inspected repository evidence; cite the specific test and production code for every important claim.
- Never confuse line coverage with regression protection, branch execution with branch protection, or mock invocation with behavior verification.
- Prefer CANNOT DETERMINE over guessing.
- Read-only; no installs or edits without explicit consent.
- Adapt depth to the ask — a two-file gut-check shouldn't spawn a full ledger; a repo audit should.