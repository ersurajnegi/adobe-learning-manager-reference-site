---
name: testing-uncommitted-changes
description: Use when the task is to WRITE brand-new unit tests for code you (or the user) just changed but haven't committed yet — the local git working tree — before a commit or PR. Triggers on "write tests for my changes", "cover my uncommitted work", "test my diff before I commit/PR", "add tests for what I just wrote", "I added a function, write its tests", "pre-commit test coverage", "test the code I just changed". Scopes itself to the diff (staged + unstaged + untracked) and proves each new test actually catches a bug in the changed line. NOT for auditing existing tests (use react-test-effectiveness) and NOT for closing rows an audit ledger already flagged (use fixing-react-test-gaps).
---

# Testing Uncommitted Changes

## Overview

You changed production code and haven't committed. This skill writes the **new** tests that
should ship with that change, scoped to exactly what the diff touches — not a full-file rewrite,
not an audit of old tests. It writes each test, then proves — empirically, not by re-reading —
that the test catches the exact kind of bug a developer could introduce on the line you changed.

**Core principle:** the suite was already green before you added a test, so "tests pass" proves
nothing. A new test earns its place only when you can show it turns **red** on a realistic bug in
the changed code and **green** again on the real code.

**Scope discipline:** only the added/changed hunks are in scope. Do not write tests for
unchanged code the diff happens to sit next to — that is scope creep and belongs to the audit
skill, not here. If a changed line's branch is only reachable through an unchanged guard, you
still read that guard (to reach the branch) but you only assert the *changed* behavior.

## Required background — read before writing anything

Reference these; do not duplicate them:

- **House style (mandatory):** `.claude/skills/test-rules.md` — naming
  (`methodName_scenario_expectedResult`), no snapshots, `userEvent` v7 (no `.setup()`), reset
  mocks in `beforeEach`/`afterEach`, test file location/aliases, the per-function test budget.
- **Branch taxonomy + how to enumerate branches inside components:**
  `react-test-effectiveness/branch-mapping.md` and `react-test-effectiveness/quality-rubric.md`
  (MEANINGFULLY PROTECTED / EXECUTED-ONLY / UNCOVERED, and the WEAK-ASSERTION / OVER-MOCKED
  flags to avoid writing).
- **Seam discipline + the mutate/run/revert proof loop + common mocking mistakes:**
  `fixing-react-test-gaps/SKILL.md` — the "Set test state at the highest reachable seam" section
  applies here verbatim.
- **Mutation harness (don't reinvent):** `ui.frontend/src/Validate_audit/validate-audit.mjs`
  with `HANDOFF.md` / `VALIDATION.md` and the `claims-*.json` shape beside it.

This skill's own references (read the one for the step you're on):

- `references/git-scope.md` — full procedure for turning `git status`/`git diff` into the exact
  list of in-scope production files and changed line ranges (step 1).
- `references/proof-claims.md` — the `claims-*.json` shape for new tests and the mutate/run/revert
  proof procedure (step 6).

## When to use

- You just wrote or edited a component / hook / util / reducer / action and want the tests that
  belong with it, before committing or raising a PR.
- "Add tests for the function I added", "cover my diff", "I don't want to commit this untested."

**Not for:**
- Auditing whether existing tests are any good → `react-test-effectiveness`.
- Writing tests for rows an audit ledger already flagged → `fixing-react-test-gaps`.
- Fixing a production bug you found while writing the test → fix the bug through the normal
  process first, then come back and cover it here.

## Repo layout (fixed)

- Production source under `ui.frontend/src` (excluding `ui.frontend/src/tests`).
- Tests are **centralized** under `ui.frontend/src/tests`, mirroring the source path
  (PascalCase `ComponentName/` folder for components; `.ts` specs for non-React utils).
- Spec files use the `@` aliases (`@components`, `@hooks`, `@utils`, …). Source files under
  `almLib/**` use relative paths (see repo `AGENTS.md`), so any test helper you place *inside*
  `almLib` uses relative paths, but specs under `tests/` use aliases.
- All commands (`jest`, `npm run check:tests`, `npm run prettier`, the harness) run from
  `ui.frontend/`.

## Workflow

Work **one changed production file at a time**: fully cover and prove one file's new branches
before starting the next. For a large diff, keep a short in-session checklist (the table at the
end); a persistent ledger is unnecessary — the diff *is* the scope.

### 1. Establish scope from git

Full procedure in `references/git-scope.md`. In short: run `git status --porcelain`, `git diff`,
and `git diff --staged` to enumerate staged + unstaged + untracked changes; keep only production
source under `ui.frontend/src` (drop `tests/**`, `*.spec.*`, build/generated, config, styles-
only and type-only diffs, and anything outside `ui.frontend/src`); and record each surviving
file's exact changed line ranges — or "new file, whole body" for untracked/added files. That
list drives the per-file loop below.

### 2. Read the changed production file + its hunks in context

Open the full file, not just the hunk — a changed branch is often gated by an unchanged sibling
condition you must satisfy to reach it. Per read discipline, judge only what you actually read;
never infer behavior from a name. Note, for each changed hunk, what observable outcome it
produces (rendered output, callback fired, dispatch, thrown/handled error, return value).

### 3. Branch-map only the added/changed code

Using the taxonomy in `branch-mapping.md`, enumerate every meaningful branch **introduced or
altered by the diff** — including branches inside functions defined in the component (event
handlers, effects, `useMemo`/`useCallback` bodies, render-time ternaries/`&&`, reducer cases).
For each such branch, name the **realistic change** a developer could make on that line (flip a
conditional, shift a boundary `>`→`>=`, swap `&&`↔`||` or `===`↔`!==`, drop a side effect, alter
a return). That named change is what your test must catch, and what the mutation in step 6 will
apply. Ignore branches the diff didn't touch.

### 4. Locate or scaffold the spec

Map the changed file to its spec under `ui.frontend/src/tests` mirroring the source path. If the
spec exists, you'll add tests to it; if the production file is brand new (untracked), scaffold a
new spec at the mirrored path following `test-rules.md` naming and location, importing via `@`
aliases. Reuse the file's existing render helpers / fixtures / mock setup rather than duplicating
them.

### 5. Write the tests at the highest reachable seam

Follow the seam ladder from `fixing-react-test-gaps` (props / fixtures → real app mechanism
(context, store, render wrapper) → mock only when state genuinely can't be reached otherwise).
Do not mock a pure derivation you can drive with a fixture. Then, per `test-rules.md`:

- Arrange-Act-Assert; one reason to fail per test; assert the **observable** outcome the branch
  produces, never internal state or "a mock was called" alone.
- Budget: one happy path, one edge, one error per changed function; ≤5 per function unless
  justified. Every success path a changed branch adds gets its matching failure path.
- `userEvent` v7 (`userEvent.click(el)`, no `.setup()`); `waitFor` for async, never `setTimeout`;
  reset mocks between tests; test cleanup for any listener/subscription the change adds.

### 6. Prove each new test — mutate, run, revert

The proof loop is what separates this from "wrote a test that renders." Full claim shape and
procedure in `references/proof-claims.md`. In short: write one claim per changed branch in
`ui.frontend/src/Validate_audit/claims-<feature>.json` (`file` relative to `ui.frontend/`, an
exact-unique `find`/`replace` applying the realistic change you named in step 3, scoped by
`testPathPattern`, `predictSurvives: false`); confirm the scoped spec is green at baseline; then
run the harness **from `ui.frontend/`**. The mutant must come back `killed` — your new test
failed on the bug and passes again on the restored code. If it `survived`, strengthen the test,
never weaken the mutation. For a trivial pure util, hand-apply the same mutate/run/revert loop
and never leave the file mutated.

### 7. Finalize

- Run the scoped spec(s) green: `npx jest --runInBand tests/<path>` (from `ui.frontend/`).
- `npm run check:tests` — static lint catching bare `.toBeTruthy()` / `.toBeInTheDocument()`.
- `npm run prettier` — required before commit (repo `AGENTS.md`).
- Emit the coverage checklist below so it's clear every changed branch is covered and proven.

## Coverage checklist (in-session)

One row per changed branch; this is the deliverable that shows the diff is covered:

| Changed file | New/changed branch | Test added (name) | Proven (mutant killed) | Notes |
|---|---|---|---|---|
| `TrainingCard.tsx` | `isLocked ? … : …` (added) | `render_lockedState_showsBadge` | ✅ killed | seam: prop `isLocked` |
| … | … | … | ⚠️ or "n/a — reason" | intentionally skipped branches get a reason |

Mark any branch you deliberately don't cover with an explicit reason (e.g. pure type-narrowing,
trivial delegation per `test-rules.md` "What NOT to Test"). Never leave a changed behavioral
branch silently uncovered.

## Common mistakes

- **Scope creep** — writing tests for code the diff didn't touch. Cover the diff; route
  everything else to the audit skill.
- **Green-suite fallacy** — assuming a test that renders covers the change. Prove it fails on the
  realistic mutation or it protects nothing.
- **Mocking a pure derivation** instead of driving it with a fixture (see
  `fixing-react-test-gaps` "Set test state at the highest reachable seam").
- **Forgetting untracked/new files** — `git diff` alone misses them; use `git status
  --porcelain` and scaffold a spec for any brand-new production file.
- **No spec for a new component** — a new production file with no mirrored spec is an uncovered
  diff, not "done."
- **Weakening the mutation to make a test pass** — if the mutant survives, the test is wrong, not
  the mutation.
- **Running `validate-audit.mjs` from inside `Validate_audit/`** — every claim SKIPs; run from
  `ui.frontend/`.
- **Leaving a hand-mutated file unrestored** before commit.
- **Snapshot tests / trivial "renders without crashing"** — forbidden by `test-rules.md`.

## Rules

- Stay scoped to the uncommitted diff; cover each changed behavioral branch, nothing more.
- Every new test is mutation-proven (killed the realistic change) before it counts.
- Follow `.claude/skills/test-rules.md` for all house style; specs use `@` aliases.
- Base every assertion on production code you actually read; prefer skipping with a stated reason
  over guessing.
- Run `npm run check:tests` and `npm run prettier` from `ui.frontend/` before finishing.
