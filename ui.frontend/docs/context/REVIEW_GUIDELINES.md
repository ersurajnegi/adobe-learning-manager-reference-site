# ui.frontend — Code Review Guidelines

Scope: `ui.frontend/` only. These rules are grounded in this codebase's specific architecture — not generic React/TS advice.

**Related docs:**
- [ARCHITECTURE.md](ARCHITECTURE.md) — full architecture reference
- [ai/architecture-context.md](ai/architecture-context.md) — quick DOs/DON'Ts
- [ai/prompts/review-ui-changes.md](ai/prompts/review-ui-changes.md) — AI-assisted PR review prompt
- [docs/context/gotchas.md](docs/context/gotchas.md) — known production gotchas pinned to file:line

---

## Severity Reference

| Severity | Definition |
|---|---|
| **Critical** | Data loss, auth bypass, production crash, broken API adapter contract |
| **High** | Silent failures, wrong state ownership, missing adapter implementation, a11y blocker |
| **Medium** | Performance regression, missing test for core behavior, `any` on public API surface |
| **Low** | Minor a11y improvement, memoization opportunity, style convention |

---

## 1. Architecture

### 1.1 Portal Mounting

Every feature component is mounted via a React portal into an AEM-rendered DOM element. If the AEM template omits the target element, the portal silently fails — no error is thrown.

**Check:**
- New portal registrations must appear in `src/App.tsx`.
- The corresponding AEM DOM target element must exist in the AEM template.
- Never assume a portal mounted successfully — verify in a real AEM environment.

**Severity if violated:** High (silent non-render with no feedback to the user).

### 1.2 Pluggable API Adapters

`APIService` (`src/almLib/common/APIService.ts`) selects one of three adapters at init time based on `getALMConfig().usageType`:

| `usageType` | Adapter |
|---|---|
| `"default"` | `ALMCustomHooks` (Prime REST) |
| `"commerce"` | `CommerceCustomHooks` (GraphQL) |
| `"es"` | `ESCustomHooks` (Elasticsearch) |

**Check:** Any new data method must be implemented in **all three adapters**. Omitting one adapter causes silent failure when `usageType` switches.

**Severity if violated:** Critical.

### 1.3 Global Object Bridge

`window.ALM` is set by AEM before React boots. Never read it directly.

```ts
// Wrong
const token = window.ALM.accessToken;

// Correct
const token = getALMConfig().accessToken;
```

Use `getALMObject()` / `getALMConfig()` from `src/almLib/utils/global.ts`. This indirection makes the global mockable and testable.

**Severity if violated:** High (breaks tests; tight coupling to AEM boot sequence).

### 1.4 Navigation

React Router (`<Link>`, `useNavigate`) is for **in-feature navigation only**. `BrowserRouter` is never added — AEM controls page-level routing.

**Check:**
- Cross-feature navigation must use `getALMObject().navigate*()`.
- Flag any `useNavigate` or `<Link>` used to navigate between distinct features/portals.

**Severity if violated:** High (broken navigation in AEM context).

### 1.5 Event Contracts

`ALM_USER_PROFILE_UPDATED` is a DOM event consumed by `UserContextProvider`. External AEM scripts fire it.

**Do not rename this event.** Renaming breaks callers outside this repo.

**Severity if violated:** Critical.

### 1.6 Separation of Concerns

- Business logic, API calls, and state coordination belong in custom hooks (`src/almLib/hooks/`).
- Components render data and dispatch events — they do not call APIService directly.
- Utilities in `src/almLib/utils/` must be side-effect-free and reusable.

**Check:** If a component imports `APIService` or calls `getALMObject().almRestAPI.*` directly, flag it.

---

## 2. React

### 2.1 State Ownership

| What | Where | Violation severity |
|---|---|---|
| Cross-portal / cross-feature data | Redux (`src/almLib/store/reducers/`) | Critical |
| Auth / user profile / device type | React Context (`src/almLib/contextProviders/`) | High |
| UI-only (open/close, hover, form fields) | `useState` | — |

**Critical violation pattern:** Cross-portal state in `useState` — changes in one portal are invisible to other portals.

**High violation pattern:** UI-only state (e.g., dropdown open) stored in Redux — pollutes global state and triggers unrelated re-renders.

### 2.2 Hook Rules

- No conditional hook calls (violates Rules of Hooks).
- Dependency arrays must be complete. `eslint-disable` suppression of `exhaustive-deps` requires an explicit justification comment.
- Custom hooks must be prefixed `use`.

### 2.3 useEffect Patterns

Flag these misuses:

| Pattern | Problem |
|---|---|
| API call in `useEffect` without loading/error state | User sees stale or blank UI on failure |
| `useEffect` subscriptions/event listeners without cleanup | Memory leaks; stale closures on unmount |
| API call before `init()` completes | `init()` must complete first — always guard with loading state |
| `useEffect` with empty deps `[]` that references changing values via closure | Stale closure bug |

### 2.4 Inline Objects in JSX

```tsx
// Wrong — new object reference every render, causes child re-render
<Component style={{ margin: 0 }} options={{ limit: 10 }} />

// Correct — stable reference
const OPTIONS = { limit: 10 };
<Component options={OPTIONS} />
// or useMemo for dynamic values
```

### 2.5 Context Misuse

React Context providers in this repo (`UserContextProvider`, `DeviceContextProvider`, etc.) are for **auth/session/device** data, not cross-portal feature state. Do not add new cross-portal data to Context — use Redux.

---

## 3. TypeScript

### 3.1 `any`

- No `any` on public hook return types or component prop interfaces.
- `any` used internally in a utility is Medium severity; `any` on a public interface is High.
- If `any` is genuinely required, add a comment explaining why a precise type is not feasible.

### 3.2 Props Interfaces

```ts
// Wrong
interface Props {
  config: object;
  handler: Function;
}

// Correct
interface Props {
  config: ALMConfig;
  handler: (event: MouseEvent) => void;
}
```

### 3.3 API Response Types

API response shapes must align with types in `src/almLib/models/`. Do not define ad-hoc inline types for data that comes from the API — extend or reference existing model types.

### 3.4 Non-null Assertion

```ts
// Wrong — throws if config is null at init time
const token = getALMConfig()!.accessToken;

// Correct — guard explicitly
const config = getALMConfig();
if (!config) return;
const token = config.accessToken;
```

Use `!` only when you can prove the value is non-null at that point in the call stack.

---

## 4. Performance

### 4.1 List Keys

Never use array index as `key` for dynamic lists (items can be added/removed/reordered).

```tsx
// Wrong
items.map((item, i) => <Card key={i} {...item} />)

// Correct
items.map((item) => <Card key={item.id} {...item} />)
```

**Severity:** High for lists where items can change order or be removed.

### 4.2 Memoization

| Scenario | Tool |
|---|---|
| Expensive derived value in render | `useMemo` |
| Callback passed as prop to child | `useCallback` |
| Component that re-renders on unchanged props | `React.memo` |

Do not memoize everything blindly — only when profiling shows a problem or the cost is obvious (e.g., sorting/filtering large arrays).

### 4.3 Redux Selectors

Selecting an entire slice and destructuring in render causes re-render on every slice update.

```ts
// Wrong
const { catalog, filters, pagination } = useSelector((s) => s.catalog);

// Correct — select only what the component needs
const items = useSelector((s) => s.catalog.items);
```

Use memoized selectors for derived data.

### 4.4 Default Prop Values

```tsx
// Wrong — new array reference every render
<Component items={[]} />

// Correct
const EMPTY: Item[] = [];
<Component items={EMPTY} />
```

---

## 5. Accessibility

### 5.1 Semantic HTML

Prefer semantic elements. Only add ARIA when semantic HTML is insufficient — incorrect ARIA is worse than none.

```tsx
// Wrong
<div onClick={submit} className={styles.btn}>Submit</div>

// Correct
<button type="button" onClick={submit} className={styles.btn}>Submit</button>
```

### 5.2 Keyboard Accessibility

All interactive elements must be:
- Reachable via Tab
- Operable via Enter/Space (buttons) or arrow keys (menus, sliders)
- Never rely on mouse-only events (`onMouseEnter`, `onClick` without `onKeyDown` equivalent)

### 5.3 Focus Management

- Modals and dialogs must trap focus within the overlay while open.
- On close, focus must return to the triggering element.
- Opening a modal without managing focus is a High severity a11y issue.

### 5.4 Forms

Every input must have an accessible label:

```tsx
// Correct options:
<label htmlFor="email">Email</label>
<input id="email" type="email" />

// Or
<input aria-label="Email" type="email" />
```

### 5.5 Images

```tsx
// Informative
<img src={logo} alt="Adobe Learning Manager logo" />

// Decorative
<img src={divider} alt="" role="presentation" />
```

### 5.6 Color

Never use color alone to communicate state (error, success, required). Always pair with an icon, label, or text.

### 5.7 Internationalization

All user-facing strings must go through the translation system:

```ts
// Legacy
GetTranslation("alm.catalog.title")

// Preferred (newer components)
const intl = useIntl();
intl.formatMessage({ id: "alm.catalog.title" })
```

No hardcoded English strings in JSX. Flag any string literal directly in render output.

---

## 6. Security

### 6.1 `dangerouslySetInnerHTML`

Flag every instance. HTML must be sanitized before injection. Unsanitized content is a Critical XSS vulnerability.

```tsx
// Requires explicit sanitization
<div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }} />
```

### 6.2 URL Injection

Do not interpolate user-controlled data directly into `href` or `src` without validation.

```tsx
// Wrong
<a href={userInput}>Link</a>

// Correct — validate scheme
const safeUrl = userInput.startsWith("https://") ? userInput : "#";
<a href={safeUrl}>Link</a>
```

### 6.3 Auth Tokens

`getALMConfig().accessToken` must never be:
- Logged (`console.log`)
- Stored in component state or localStorage
- Sent to any endpoint that is not an ALM API

**Severity:** Critical.

### 6.4 `eval` and Dynamic Imports

No `eval()`, `new Function()`, or `import()` with user-supplied strings. These are Critical security issues.

### 6.5 postMessage

When using `window.postMessage`, always validate `event.origin` before processing the message.

---

## 7. Styling

### 7.1 CSS Modules Only

```tsx
// Wrong — global import
import "../../styles/catalog.css";

// Correct — CSS Module
import styles from "./Catalog.module.css";
<div className={styles.container} />
```

No inline `style={{}}` for layout, spacing, or color. Inline styles bypass the design system and are not themeable.

### 7.2 Design Tokens

All color and spacing values must come from `src/almLib/styles/variables.css`.

```css
/* Wrong */
.card { background: #1473e6; padding: 16px; }

/* Correct */
.card { background: var(--spectrum-global-color-blue-500); padding: var(--spectrum-global-dimension-size-200); }
```

### 7.3 `!important`

Never use `!important` without a comment explaining why specificity cannot be resolved another way.

---

## 8. Import Paths

This is a hard constraint due to the symlink-consumer architecture. Violating it causes TS2307 errors in the downstream `newLearnerDashboardReactApp`.

| Location | Rule | Example |
|---|---|---|
| `src/almLib/**` source files | **Relative paths only** | `../../utils/global` |
| `src/tests/**` spec files | **`@` aliases preferred** | `@utils/global` |

**Check:** Any `@components/`, `@hooks/`, `@utils/` etc. import inside `src/almLib/**` source (non-test) files is a High severity violation.

---

## 9. Testing

### 9.1 Coverage Expectations

- Every hook and component must have a corresponding spec in `src/tests/`.
- State-change paths (dispatches, API calls, context updates): High severity if untested.
- Render paths: Medium severity if untested.

### 9.2 Mock Ordering

`getALMConfig` mock must be declared **before all imports** (jest hoisting issue):

```ts
// Correct order
jest.mock("../../utils/global", () => ({
  getALMConfig: () => ({ accessToken: "test-token", usageType: "default" }),
}));

import { MyHook } from "../../hooks/useMyHook";
```

See [docs/context/gotchas.md](docs/context/gotchas.md) #1 for details.

### 9.3 Commerce / Apollo Mocking

Never use a real Apollo client in tests. Always wrap Commerce hook tests in a mocked `CommerceContextProvider`. See gotchas.md #4.

### 9.4 Adapter Coverage

When testing code that goes through `APIService`, exercise all three adapter paths (`default`, `commerce`, `es`) unless the code path is explicitly adapter-agnostic.

### 9.5 Test Philosophy

- Test **observable behavior** (what the user/caller sees), not implementation details.
- Do not assert on internal state variables or private function calls.
- Avoid snapshot tests for dynamic content — they produce noisy diffs and test nothing meaningful.

---

## Review Output Format

For every issue found:

```
**Severity:** Critical | High | Medium | Low

**File:** path/to/file.tsx
**Line:** N

**Problem:**
Why this is an issue.

**Impact:**
User or developer consequence.

**Recommendation:**
Concrete fix with code example if needed.
```

If no meaningful issues exist, state: **"No significant issues found."**

Do not comment on formatting (Prettier handles it) or personal style preferences unless they affect maintainability.
