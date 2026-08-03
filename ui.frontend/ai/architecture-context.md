# Architecture Context — ALM UI Frontend

Quick reference for AI assistants and developers. Optimized for fast orientation.

---

## System Summary

- **What it is:** React 17 + TypeScript frontend embedded in Adobe Experience Manager (AEM)
- **Mount strategy:** React portals injected into AEM DOM slots — NOT a standalone SPA
- **API backends:** Pluggable adapter selects Prime REST, Commerce GraphQL, or Elasticsearch at runtime
- **State:** Redux for cross-feature state; React Context for auth/session/device; local `useState` for UI
- **Styling:** CSS Modules per component + CSS custom properties for global tokens
- **Testing:** Jest 29 + React Testing Library; tests in `src/tests/`, mirroring `src/almLib/`

---

## Critical Architecture Facts

### 1. Portal-Based Mounting
The app does not own the page. It mounts React trees into AEM DOM elements:
```tsx
// App.tsx — each portal targets an AEM-rendered element
ReactDOM.createPortal(<PrimeCatalogContainer />, document.querySelector('#catalog-container'))
```
New features need a corresponding AEM DOM slot registered before a portal can mount.

### 2. Pluggable API Adapter
`APIService` (`src/almLib/common/APIService.ts`) is a facade. The active backend is selected at init time from `getALMConfig().usageType`:
- `"default"` → `ALMCustomHooks` (Prime REST + JSON:API)
- `"commerce"` → `CommerceCustomHooks` (GraphQL)
- `"es"` → `ESCustomHooks` (Elasticsearch)

Adding a new data method requires updating **all three** implementations.

### 3. ALM Global Object Bridge
`window.ALM` is set by AEM before React boots. It provides config, auth tokens, and navigation methods. Always access via `getALMObject()` / `getALMConfig()` from `@utils/global` — never read `window.ALM` directly in components.

### 4. Event-Driven Context
`UserContextProvider` refreshes user state when it receives a `ALM_USER_PROFILE_UPDATED` DOM event. AEM scripts and external integrations fire this event — do not rename it.

---

## DOs

- **DO** use module aliases (`@components`, `@utils`, `@models`, etc.) — never relative `../../` paths
- **DO** prefix components: `ALM*` for LM-specific, `Prime*` for framework-level
- **DO** use CSS Modules for all component styles
- **DO** use `getALMObject().navigateToCatalogPage()` for cross-feature navigation — not `<Link>` or `useNavigate()`
- **DO** call `APIService` methods for data fetching — never call REST/GraphQL adapters directly from components
- **DO** put cross-feature state in Redux reducers; put UI-only state in `useState`
- **DO** use `DeviceContextProvider` for device-conditional rendering (not just CSS media queries when logic differs)
- **DO** use React Spectrum (`@adobe/react-spectrum`) for interactive controls before writing custom ones
- **DO** write tests in `src/tests/` mirroring the `src/almLib/` structure
- **DO** use `jest.mock()` at the top of test files before any imports when mocking modules

---

## DON'Ts

- **DON'T** add `<BrowserRouter>` or top-level routes — AEM controls page navigation
- **DON'T** call `window.ALM` directly in components — always use `getALMObject()` / `getALMConfig()`
- **DON'T** add new API methods to only one adapter — all three must stay in sync
- **DON'T** put UI state (hover, open/closed, form fields) in Redux
- **DON'T** use inline styles or global classnames — CSS Modules only
- **DON'T** hardcode CSS values — reference variables from `styles/variables.css`
- **DON'T** rename the `ALM_USER_PROFILE_UPDATED` event — external AEM scripts depend on it
- **DON'T** render outside a portal — never use `document.getElementById('root')` for new features
- **DON'T** import Apollo Client or RestAdapter directly in feature components
- **DON'T** add Redux state for data that a single component owns

---

## Naming Conventions

| Thing | Convention | Examples |
|---|---|---|
| Components | PascalCase, `ALM` or `Prime` prefix | `ALMHeader`, `PrimeCatalogContainer` |
| Hooks | camelCase, `use` prefix | `useFocusTrap`, `useJobAids` |
| Utils | camelCase files | `dateTime.ts`, `filters.ts` |
| CSS classes (modules) | camelCase | `.headerContainer`, `.logoSection` |
| Redux action types | UPPER_SNAKE_CASE | `SET_CATALOG_DATA` |
| State interfaces | PascalCase | `CatalogState`, `NotificationState` |
| Test files | `*.spec.tsx` or `*.test.ts` | `hooks.spec.tsx` |

---

## Component Design Patterns

### Feature Component Structure
```
src/almLib/components/FeatureName/
├── FeatureName.tsx         # Component logic
├── FeatureName.module.css  # Scoped styles
├── FeatureName.utils.ts    # (if needed) pure helpers
└── index.ts                # Re-export
```

### Data Fetching in Components
```tsx
// Preferred: delegate to APIService via a custom hook
const { trainings, loadMore } = useALMContext(); // hook calls APIService internally

// NOT this: calling adapters directly
const data = await RestAdapter.get('/primeapi/v2/learningObjects');
```

### State Access
```tsx
// Redux: read with useSelector, write with dispatch
const catalog = useSelector((state: State) => state.catalog);
dispatch(setCatalogData(response));

// Context: read with useContext
const { user } = useUserContext();
const { isMobile } = useDeviceContext();
```

### Alert / Confirmation Pattern
```tsx
const { showAlert } = useAlert();
const { showConfirmation } = useConfirmationAlert();

showAlert({ message: 'Enrollment failed', variant: 'error' });
```

---

## State / Data Handling Rules

1. **Initialization order:** `init()` in `global.ts` must complete before any API calls. It registers the adapter and loads the user.
2. **Token handling:** Auth tokens come from `getALMConfig().accessToken` — never store tokens in component state.
3. **Pagination:** Use `loadMore()` from the APIService adapter — never reimplement cursor/offset logic.
4. **Error handling:** RestAdapter throws typed errors. Catch at the hook/container level, not inside reducers.
5. **Commerce context:** Apollo Client is only available inside `CommerceContextProvider`. GraphQL hooks will throw if used outside it.

---

## Common Pitfalls

| Pitfall | Fix |
|---|---|
| Component renders before user is loaded | Check `UserContextProvider` renders children only when user exists |
| Portal doesn't mount | Verify AEM template adds the target DOM element with the matching selector |
| Test fails with `getALMConfig is not a function` | Mock `@utils/global` before imports using `jest.mock()` at top of test file |
| `useContext` returns undefined | Check component is rendered inside the correct provider in tests |
| State update in one portal doesn't reflect in another | Use Redux — not component state — for cross-portal state |
| CSS module class not applied | Check import is `import styles from './X.module.css'`, not `import './X.css'` |
| Commerce GraphQL hook fails in tests | Mock `CommerceContextProvider` as a passthrough fragment in test setup |
