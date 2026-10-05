# Static Quality Review — Smell Catalog & Scoring

Read this when classifying tests (flaky / not-adding-value) and assigning flags. It maps concrete, observable smells to the properties that make a test protective, and to the audit's flag taxonomy. For each smell you find, record the file, a representative example, roughly how often it occurs, and the flag(s) it triggers. Every "not adding value" or "flaky" call should trace to specific smells cited with evidence.

## Flag taxonomy (assign per test)

- **WEAK-ASSERTION** — asserts nothing meaningful about the outcome (assertion-free, `toBeTruthy`/`toBeDefined` where a value matters, snapshot-only, count-only). Maps to EXECUTED-ONLY branches.
- **IMPLEMENTATION-COUPLED** — asserts on state/props/internals or calls internal methods instead of user-visible behavior; breaks on harmless refactors, passes through real bugs.
- **OVER-MOCKED** — mocks so much that little real code runs; the unit under test or its integration is mocked away.
- **BRITTLE** — selects by CSS class/DOM structure or exact volatile copy; fails on cosmetic change, not behavior change.
- **MISSING-ERROR-PATH** — exercises only the happy path; error/rejection/validation branches unprotected.
- **REDUNDANT** — adds no protection another test doesn't already provide (same branches, same assertions).
- **DUPLICATE** — a near-verbatim copy of another test.

The dimensions below are the reasons a test is flaky or not-adding-value; the flags above are the shorthand carried into the tables. In particular, dimension 6 (determinism & isolation) is the main source of **flaky** classifications, while dimensions 1–2 (behavior focus, assertion strength) and redundancy are the main sources of **not-adding-value** classifications.



## 1. Behavior focus (does the test care what the *user* sees?)

The single most important quality axis. Effective React tests assert on rendered output and user-observable effects; ineffective ones reach into the component's guts.

Smells that lower the score:
- Asserting on component state or props directly (`wrapper.state()`, `wrapper.instance()`, reading a hook's internal value).
- Calling instance methods or invoking internal handlers directly instead of simulating the user action that triggers them.
- Asserting that a specific internal function was called (`expect(handleClick).toHaveBeenCalled()`) as a *substitute* for asserting the resulting UI change. Spying on a callback prop the component receives is legitimate; spying on the component's own internals is not.
- Testing that a child component received particular props rather than testing the behavior those props produce.
- Snapshotting the whole component as a stand-in for "it works".

A 5 here: the test renders the component, drives it through realistic user interaction, and asserts on what appears/disappears/changes in the DOM.

## 2. Assertion strength

A test that runs code but doesn't meaningfully assert is close to worthless — it inflates coverage and catches nothing (the branch map exposes exactly these as EXECUTED-ONLY).

Smells:
- **Assertion-free tests**: a test body that renders or acts but never `expect`s anything. Zero tolerance — each one is a Critical finding.
- **Vague assertions**: `toBeTruthy()`, `toBeDefined()`, `not.toBeNull()` where a specific value or specific DOM content is what actually matters.
- **Tautological assertions**: asserting a mock returns what you told it to return; asserting a constant equals itself.
- **Snapshot overuse**: large/auto-generated snapshots as the only assertion, especially ones that get blindly re-recorded (`--updateSnapshot` in the workflow). Inline snapshots of a small, meaningful string are fine; a 300-line serialized tree is a smell.
- **Count-only assertions**: `toHaveBeenCalledTimes(1)` without checking *what it was called with* or *what resulted*.

## 3. Scenario coverage

Not line coverage — *situation* coverage. Effective suites exercise the states a real component moves through.

Look for whether these are tested where applicable:
- Happy path **and** error/failure path (rejected request, thrown error, validation failure).
- Loading / pending state and the transition out of it.
- Empty state (no data, empty list) and boundary quantities (0, 1, many).
- Edge inputs: null/undefined props, very long strings, unusual characters, disabled/readonly.
- Actual user interaction (click, type, submit, keyboard nav) — not just an initial render assertion.
- Conditional branches in the component: every `&&`, ternary, and early return should have a test that takes each side.

A suite that only ever asserts the initial happy-path render caps at ~2 here regardless of how clean it looks.

## 4. Async & effects correctness

React is asynchronous; getting this wrong produces flaky or falsely-passing tests.

Smells:
- Missing `await` on `findBy*`, `waitFor`, `waitForElementToBeRemoved`, or `user-event` calls (with `@testing-library/user-event` v14+, its methods are async and must be awaited).
- Using `getBy*` for something that appears asynchronously (should be `findBy*`), leading to a false failure or a race.
- Arbitrary `setTimeout` / manual sleeps to "wait for" async work instead of `waitFor`.
- Manually wrapping everything in `act()` (usually a sign RTL's built-in async utilities aren't being used) or suppressing `act` warnings rather than fixing them.
- `waitFor` callbacks with side effects, or with no assertion inside.
- Not awaiting state updates from effects, so assertions run against a stale render.

## 5. Mocking discipline

Mocks should sit at the *boundary* of the unit, not inside it.

Smells:
- Mocking the module under test, or mocking so aggressively that the test exercises almost nothing real.
- Replacing child components with stubs by default (occasionally justified for heavy children, but if everything is stubbed the integration is untested).
- Hand-rolled, brittle `fetch`/`axios` mocks scattered across files instead of a request-mocking layer (MSW is the modern standard) — flag as fragile even if functional.
- Over-specified mocks that assert on exact call arguments unrelated to behavior, making tests break on harmless refactors.
- Leaky mocks: `jest.mock`/`vi.mock` without reset between tests, so state bleeds across tests (also a determinism problem).

Legitimate mocking (don't penalize): network at the boundary, time, randomness, browser APIs not in jsdom, truly external SDKs.

## 6. Determinism & isolation

Flaky tests destroy trust in a suite; order-dependent tests hide real failures.

Smells:
- Shared mutable module-level state or fixtures mutated across tests.
- Order dependence — a test that only passes if another ran first (or `test.only`/`fit`/`fdescribe`/`xit` left committed).
- Uncontrolled time or randomness: `Date.now()`, `Math.random()`, real timers for debounced/throttled code (should use `vi.useFakeTimers()` / `jest.useFakeTimers()` and a fixed seed).
- Missing cleanup for non-RTL-managed resources (event listeners, timers, global patches). RTL auto-cleanup covers rendered components; it does not undo your `jest.spyOn(window, ...)`.
- Reliance on real network, real localStorage carrying over, or environment-specific behavior.

## 7. Query & accessibility hygiene

Feeds behavior focus (#1) and reduces brittleness. React Testing Library defines a query priority; departures are smells:

Preferred, in order: `getByRole` (with `name`), `getByLabelText`, `getByPlaceholderText`, `getByText`, `getByDisplayValue` → then `getByTestId` only as a last resort → never by CSS class or DOM traversal.

Smells:
- `getByTestId` / `data-testid` used where an accessible role or label query would work — the test then passes even if the element is inaccessible to real users.
- Selecting by class name, tag structure, or `container.querySelector` for anything a user can perceive.
- Exact-string matching on volatile copy that will change with translations/wording (prefer role + accessible name, or a stable substring).

A suite that queries mostly by role/label is both more robust and implicitly tests accessibility; heavy `testid` reliance caps behavior focus.

---

## 8. Framework-specific notes

**React Testing Library (the modern default):** the philosophy — "test the software the way users use it" — is the yardstick for dimensions 1, 3, and 7. Reward query-by-role, real user-event interaction, and `findBy`/`waitFor` for async.

**Enzyme (legacy):** `shallow`, `.instance()`, `.state()`, `.find(ComponentName)`, `.setState()` are inherently implementation-coupled. Their presence isn't automatically a failure, but it caps behavior focus and should be flagged as a modernization opportunity (migrate to RTL). Note the cost honestly rather than demanding a rewrite.

**Vitest vs Jest:** the smells are the same; the APIs differ (`vi` vs `jest`, `vi.mock` vs `jest.mock`, config in `vitest.config.ts` vs `jest.config`). Match your fix examples to whichever the project uses. Vitest projects sometimes rely on globals (`globals: true`) — check config before assuming imports.

**component test vs E2E:** if the suite is Cypress/Playwright rather than unit/component tests, the behavior-focus and scenario-coverage dimensions still apply, but async and query patterns follow that tool's conventions and the branch-level protection reasoning fits less cleanly — say so and lean the assessment toward the smell-based review.