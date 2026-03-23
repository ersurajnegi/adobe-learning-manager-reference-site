# CLAUDE.md — Adobe Learning Manager Components

## Project Overview

Adobe Learning Manager (ALM) Components is a Maven multi-module AEM project with a React/TypeScript frontend. The frontend (`ui.frontend/`) is a self-contained npm project embedded in the broader AEM build.

## Repository Structure

```
├── core/              # Java OSGi services
├── ui.apps/           # AEM clientlibs (JS/CSS bundles, HTL components)
├── ui.frontend/       # React/TypeScript frontend (main working area)
│   ├── src/
│   │   ├── almLib/
│   │   │   ├── components/   # React components (ALM-prefixed, PascalCase)
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   ├── utils/        # Utility functions
│   │   │   ├── store/        # Redux actions & reducers
│   │   │   ├── models/       # TypeScript interfaces/models
│   │   │   ├── contextProviders/
│   │   │   └── common/
│   │   └── tests/            # All test files live here
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── utils/
│   │       ├── common/
│   │       └── store/
├── ui.config/
├── ui.content/
└── pom.xml
```

## Tech Stack

- **React** 17, **TypeScript** 4.5
- **Redux** 4 + react-redux 7
- **Apollo Client** 3 (GraphQL)
- **Adobe React Spectrum** 3 (UI components)
- **React Router DOM** 6
- **react-intl** 5 (i18n)
- **Jest** 29 + **@testing-library/react** 9
- **Webpack** 5, **Babel** 7
- **Node** 18 (see `.nvmrc`)
- **Maven** (parent build)

## Common Commands

All frontend commands run from `ui.frontend/`:

```bash
npm start           # Dev server
npm run build       # Production build + AEM clientlib generation
npm test            # Jest in watch mode
npm run coverage    # Coverage report
npm run prettier    # Format code
npm run check:tests # Lint test files for anti-patterns (CI-friendly, exit 1 on violations)
```

Full AEM build (from repo root):

```bash
mvn clean install -PautoInstallPackage        # Deploy to AEM Author
mvn clean install -PautoInstallPackagePublish # Deploy to AEM Publish
```

## Code Conventions

- **Components**: PascalCase with `ALM` prefix (e.g. `ALMSidebar`, `ALMFeedback`)
- **Hooks**: camelCase `use` prefix (e.g. `useALMContext`)
- **Utils**: camelCase files (e.g. `dateTime.ts`)
- **CSS**: CSS Modules per component (`ComponentName.module.css`)
- **Component file structure**:
  ```
  ComponentName/
  ├── ComponentName.tsx
  ├── ComponentName.module.css
  ├── ComponentName.utils.ts  (if needed)
  └── index.ts
  ```

## Testing Rules

### Philosophy
- Write tests to catch regressions, not to inflate coverage percentages.
- A test is only meaningful if its failure indicates a real user-facing bug.
- Prefer fewer high-signal tests over many low-value ones.
- Focus test effort on logic, user interactions, state transitions, and API integration points.
- If a test would pass regardless of whether the component works correctly, do not write it.
- Keep tests minimal but complete. Do not explode combinations unless necessary.
- Each significant conditional rendering branch (if/else, ternary, early return) should have at least one test covering both the truthy and falsy paths.

### Before Writing Any Tests
1. State the unit's single responsibility in one sentence
2. List all inputs, outputs, and side effects
3. Map every execution branch (if/else, early returns, loops)
4. Identify dependencies that need mocking vs. ones safe to use real
5. Check existing tests — identify gaps, avoid duplicating coverage
6. Derive edge cases systematically: nulls, boundaries, errors, empty values
7. Output a test plan (what + why) and wait for approval before writing code

### Test File Location & Naming

```
tests/
├── components/ComponentName/ComponentName.spec.tsx   # PascalCase folder matches component name
├── hooks/feature/useHookName.spec.tsx                # grouped by domain (catalog/, customPages/, etc.)
├── utils/utilityName.spec.ts                         # .ts for non-React utilities
├── common/                                           # shared components, hooks, test utilities
└── store/actions/ and store/reducers/
```

- Import paths: use module aliases (`@components`, `@hooks`, `@utils`, etc.) — configured in Jest. Use relative paths only when an alias is unavailable. Be consistent within a file.
- Name tests as: `methodName_scenario_expectedResult`

### What NOT to Test
- Snapshot tests — do not write them under any circumstance.
- TypeScript types, interfaces, type declarations, enum values, or constant declarations.
- Purely cosmetic CSS class names — asserting on state-indicator classes (`show`, `active`, `disabled`, `locked`) is fine.
- That third-party libraries (date-fns, lodash, UI component libraries) function correctly — assume they work.
- Trivial render output ("this component renders without crashing") or placeholder assertions like `expect(true).toBe(true)`.
- Getters/setters, logging, trivial delegation, or config values.

### Mocking and Isolation
- Use `jest.fn()` / `jest.mock()` for all mocking — not MSW or any network-level interceptor. Mock only what crosses a boundary (API, filesystem, time, browser APIs).
- Mock all browser APIs (`window.location`, `localStorage`, `sessionStorage`, `navigator`, `IntersectionObserver`, `ResizeObserver`, etc.) and all external services/SDKs.
- When a component uses `getWindowObject()` or any browser API that may be unavailable, add a test for the `null`/unavailable case.
- Reset all mocks in `beforeEach`/`afterEach` to prevent cross-test state leakage. No shared `let` variables mutated across tests without reset.
- For any component or hook that registers event listeners or subscriptions, test that cleanup occurs on unmount.
- Mock a child component only when it has heavy dependencies that make parent test setup prohibitively complex. Use a minimal stub with `data-testid` and the relevant props. Avoid wholesale mocking primary children — it removes integration coverage.

### Writing Tests
- Follow Arrange-Act-Assert structure. Each test has one reason to fail.
- Test observable behaviour — not internal state, private methods, or implementation details.
- Use parametrized tests for variations of the same behaviour. Default budget: one happy path, one edge case, one error case. Max 5 tests per function unless justified; if two tests give the same information, delete one.
- Every success-path test must have a corresponding failure-path test.
- Prefer `userEvent` over `fireEvent` for user interactions (clicks, typing, keyboard). Use `fireEvent` only for events `userEvent` doesn't cover (e.g., `scroll`, `resize`). Installed version is v7 — use `userEvent.click(el)`, **not** `userEvent.setup()`.
- Don't test that `onChange` fires on an `<input>` or that a button is clickable — test what your code does with those events.

#### API Calls
- Verify the correct API function is called after a specific user interaction, with the correct arguments, and the exact expected number of times.
- Test that no API call is made when it should not be (e.g. invalid form input, disabled button).
- Do not assert on HTTP library internals — only on what was passed to the mocked function.

#### State & Async
- Test loading indicators while a call is in flight; test they are replaced by real content once resolved; verify interactive controls are disabled during loading.
- For success responses, assert the confirmation message or UI change. For failures, assert the error message content.
- Await state transitions with `waitFor` — never with hardcoded `setTimeout` delays. Wrap async state updates in `act()` or `waitFor` before asserting.

#### Forms
- Test required-field validation: submission must be blocked and no API call made; each invalid field must show an error message.
- Test valid submission: correct API call with correct field values.
- Test that fields reset after successful submission and that error states clear when the user corrects input.

#### Custom Hooks
- Use `renderHook` from `@testing-library/react`; pass context providers via the `wrapper` option.
- Test return values and side effects — not internal state or implementation details.
- For hooks consuming Redux state, wrap with a real `<Provider store={configureStore(...)}>` rather than mocking `useSelector`.

#### iframe & postMessage
- Assert the full `postMessage` payload (type, data shape, target origin) on the expected interaction.
- Mock `window.parent.postMessage` and verify it is **not** called in scenarios where it should not fire.

### Review Before Finalizing
- Would this test catch a real bug?
- Does every assertion verify behaviour, not just that code ran? (`.toBeTruthy()` / `.toBeInTheDocument()` alone are not sufficient — run `npm run check:tests` to catch these.)
- If this test fails, is it immediately clear what broke?
- Is any existing test already covering this case?
- Remove redundant, tautological, or over-mocked tests.

### Run and Fix
- Run the test file after writing.
- Fix any failures caused by incorrect assertions, wrong mocks, or missing setup.
- If a test cannot be made to pass without modifying the source code, flag it — do not silently delete it.
- Confirm all tests pass before marking the task complete.

## Module Aliases (Jest + Webpack)

| Alias               | Resolves to                        |
|---------------------|------------------------------------|
| `@components`       | `src/almLib/components`            |
| `@hooks`            | `src/almLib/hooks`                 |
| `@utils`            | `src/almLib/utils`                 |
| `@almStore`         | `src/almLib/store`                 |
| `@contextProviders` | `src/almLib/contextProviders`      |
| `@common`           | `src/almLib/common`                |
| `@styles`           | `src/almLib/styles`                |
| `@models`           | `src/almLib/models`                |
