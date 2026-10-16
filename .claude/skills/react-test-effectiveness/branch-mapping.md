# Method-Level Branch Map

This is the core of the audit. Coverage tools tell you a line executed; this map tells you whether a branch is *protected* — reached **and** meaningfully asserted — so that changing it would fail a test. Build it from production code you have actually read (per the read discipline). Do not equate branch execution with branch protection.

## What counts as a meaningful branch

For every function in the group's production files, enumerate each:

- `if` / `else if` / `else`
- ternary (`a ? b : c`) — each side
- `switch` case (and `default`)
- early return / guard clause (`if (!x) return`)
- null/undefined path (`x?.y`, `x ?? fallback`, `x && <.../>`)
- success vs error path (resolved vs rejected promise, `try` vs `catch`)
- loading / pending / fallback path (`isLoading ? <Spinner/> : <Data/>`, Suspense fallback, error boundary)
- state-dependent or prop-dependent render branch (`{items.length ? <List/> : <Empty/>}`)
- meaningful compound-condition outcome (`a && b || c` — the outcomes that change behavior, not every boolean permutation)

Trivial branches that produce no observable difference can be noted and skipped; focus on branches whose two sides a user or caller could tell apart.

## Functions defined inside components — do not skip these

Most React logic lives in functions that are never exported, and audits routinely miss them. Enumerate branches inside:

- **Event handlers** — `handleSubmit`, `onChange`, `onClick`, etc., including validation guards and early returns within them.
- **Effects** — `useEffect`/`useLayoutEffect` bodies, their conditionals, and cleanup functions.
- **Memo/callback bodies** — `useMemo`, `useCallback` computations with conditional logic.
- **Render-time conditionals** — the JSX branches above (`&&`, ternary, mapped empty states).
- **Custom hooks** — treat each hook's internal branches as first-class; they're often the highest-value untested logic.
- **Reducers / state updater functions** — every `case` and guard.
- **Derived helpers** defined in the module scope but not exported.

Reaching these requires driving the component the way a user would (render + interact), not calling them directly. A branch that can only be hit by reaching into internals is itself a design/testability finding.

## Classifying each branch

- **MEANINGFULLY PROTECTED** — a test reaches the branch *and* asserts its observable behavior (rendered output, callback effect, thrown/handled error). A realistic mutation of this branch would fail a test.
- **EXECUTED-ONLY** — a test reaches the branch but does not assert its outcome. This is a surviving mutant: the code runs, nothing checks it. Canonical example:
  ```tsx
  // production
  if (!isValid) { setError('Required'); return; }
  ```
  A test that clicks Submit but never asserts the error message appeared *or* that submission was blocked is EXECUTED-ONLY, not protected.
- **UNCOVERED** — no test reaches or protects the branch.
- **CANNOT DETERMINE** — you did not inspect enough to say (e.g. the test drives an un-read helper). Prefer this over guessing.

## Deriving a realistic mutation per weak branch

For every UNCOVERED or EXECUTED-ONLY branch (and any branch you're unsure about), state one concrete change to the *actual* production code and whether an existing test would catch it. Standard changes to draw from: flip a conditional (`!isValid` → `isValid`), shift a boundary (`>` → `>=`, `<` → `<=`), swap a logical operator (`&&` → `||`) or relational one (`===` → `!==`), change a return (`return total` → `return 0`, a boolean → its negation, an array → `[]`), drop or void a side effect (delete `setError(...)`, an `onSubmit()` call, or a `dispatch`), or alter a constant/string. Pick the change a real developer might plausibly introduce for that branch.

Phrase it as a caught/missed verdict tied to real symbols, e.g.:

> `Cart.tsx` — `handleQuantityChange`: boundary `qty > max` → `qty >= max`. **Missed.** The only test uses `qty = 1`; nothing exercises `qty === max`, so the off-by-one survives. Add a test at exactly `max`.

These verdicts are what make the audit actionable: each surviving mutation is a specific test to add, and each maps to a row in the branch protection table with "Mutation caught?" = No.

## Feeding the tables

Each branch becomes a row in the **branch protection table** (production file, method/function, branch, covering test, meaningfully asserted?, mutation caught?, status). A test's aggregate branch results also decide whether it *adds value*: a test whose targeted branches are all EXECUTED-ONLY protects nothing and is a not-adding-value candidate, however much it appears to cover; a test whose branches are mostly MEANINGFULLY PROTECTED is doing real work and stays off the problem lists.