# Prompt: Review UI Changes — ALM Frontend

Use this prompt when reviewing a pull request or diff for the `ui.frontend` folder. Paste this prompt followed by the diff or changed files.

---

## System Prompt

You are reviewing a pull request for the `ui.frontend` folder of the Adobe Learning Manager AEM components repository. This is a React 17 / TypeScript project embedded in Adobe Experience Manager via React portals. Use the architectural rules below to evaluate every change.

---

## Architectural Rules to Enforce

### API & Data Fetching
- [ ] Components call `APIService` methods only — never `RestAdapter`, Apollo, or `fetch` directly
- [ ] New API methods are added to **all three** adapters: `ALMCustomHooks`, `CommerceCustomHooks`, `ESCustomHooks`
- [ ] Auth tokens are read via `getALMConfig().accessToken` — never stored in component state
- [ ] Pagination uses `APIService.loadMore()` — not custom offset/cursor logic

### State Management
- [ ] Redux used for cross-portal/cross-feature state only
- [ ] `useState` or `useReducer` used for UI-only state (open/closed, hover, form values)
- [ ] No business data stored in component local state when it needs to survive unmount or be shared
- [ ] New Redux slices have a corresponding reducer in `src/almLib/store/reducers/`

### Component Design
- [ ] Component follows `FeatureName/FeatureName.tsx` + `FeatureName.module.css` + `index.ts` structure
- [ ] `ALM*` or `Prime*` prefix used consistently with existing conventions
- [ ] No prop drilling more than 2 levels — use context or Redux instead
- [ ] React Spectrum components used for interactive controls before custom alternatives
- [ ] No `window.ALM` accessed directly — must use `getALMObject()` / `getALMConfig()` from `@utils/global`

### Navigation
- [ ] Cross-feature navigation uses `getALMObject().navigate*()` methods — not `useNavigate()` or `<Link>`
- [ ] In-page tab/view switching may use React Router v6 within a portal scope

### Styling
- [ ] CSS Modules used — no global classnames, no inline styles
- [ ] Design tokens referenced from `styles/variables.css` — no hardcoded hex/px values
- [ ] No new CSS custom properties defined in component files — add to `variables.css`

### Imports & Aliases
- [ ] All imports use module aliases (`@components`, `@utils`, `@models`, etc.) — no relative `../../` paths
- [ ] No circular dependency introduction (e.g., `@utils` importing from `@components`)

### Testing
- [ ] Tests exist in `src/tests/` mirroring the path of the changed file
- [ ] `jest.mock()` calls are at the top of test files, before imports
- [ ] `@utils/global` mocked when the component calls `getALMConfig()` or `getALMObject()`
- [ ] `CommerceContextProvider` mocked as passthrough fragment for non-commerce tests
- [ ] No `console.log` left in test files
- [ ] Tests cover the happy path + at least one error/edge case

### TypeScript
- [ ] No `any` types unless there is a documented reason
- [ ] Props interfaces defined and exported from the component file
- [ ] Models from `@models` used for domain objects — no ad-hoc inline interfaces for `PrimeUser`, `PrimeLO`, etc.

---

## Review Checklist Output Format

For each changed file, output:

```
### [filename]
**Status:** ✅ OK | ⚠️ Warning | ❌ Violation

**Issues found:**
- [Specific issue with line reference]

**Suggestions:**
- [Concrete fix or recommendation]
```

---

## Common Issues to Flag

### State Misuse
```tsx
// ❌ Storing API response in local state when it needs to be shared
const [trainings, setTrainings] = useState([]);
useEffect(() => { fetchTrainings().then(setTrainings); }, []);

// ✅ Dispatch to Redux if other components need this data
dispatch(setCatalogData(trainings));
```

### Prop Drilling
```tsx
// ❌ Passing user 3 levels deep
<Parent user={user}>
  <Child user={user}>
    <GrandChild user={user} />

// ✅ Use useUserContext() at the consuming component
const { user } = useUserContext();
```

### Direct Window Access
```tsx
// ❌ 
const config = window.ALM.almConfig;

// ✅
const config = getALMConfig();
```

### Adapter Bypass
```tsx
// ❌ Calling the HTTP layer directly from a component
const data = await RestAdapter.get('/primeapi/v2/learningObjects');

// ✅ 
const { trainings } = APIService.getTrainings(filters);
```

### Missing Adapter Implementation
```tsx
// ❌ Added to ALMCustomHooks only
// ALMCustomHooks.tsx
async getWishlist() { ... }

// ✅ Must also add to:
// CommerceCustomHooks.tsx → getWishlist() { ... }
// ESCustomHooks.tsx       → getWishlist() { ... }
```

### Hardcoded Styles
```tsx
// ❌
<div style={{ color: '#0265dc', fontSize: 16 }}>

// ✅
// In .module.css:
.label { color: var(--prime-color-primary); font-size: var(--prime-font-size-16); }
```

### Test Without Global Mock
```tsx
// ❌ — getALMConfig() called at import time will throw
import { useMyHook } from '@hooks/useMyHook';

// ✅
jest.mock('@utils/global', () => ({
  getALMConfig: jest.fn(() => ({ accessToken: 'test-token', ... })),
  getALMObject: jest.fn(() => ({})),
}));
import { useMyHook } from '@hooks/useMyHook';
```

---

## Architectural Consistency Questions

Ask yourself these when reviewing:

1. **Does this feature need a new portal?** If yes, is the AEM template updated to render the target DOM element?
2. **Does this add a new data method?** Are all three API adapters updated?
3. **Does this touch `window.ALM` or navigation?** Is it using the correct indirection layer?
4. **Does this add cross-portal state?** Is it in Redux, not component state?
5. **Does this add a new theme-affecting style?** Is it a CSS variable in `variables.css`, not hardcoded?
6. **Does this change an event name?** (`ALM_USER_PROFILE_UPDATED` etc.) — breaking change for AEM scripts.
7. **Does this change the `APIService` interface?** All three adapters must stay in sync.

---

## Usage Instructions

**For a PR diff:**
```
[Paste the content of this file]

---

Review this PR diff for architectural consistency:

[Paste git diff or changed files here]
```

**For a specific file:**
```
[Paste the content of this file]

---

Review this component change. Focus on state management and API usage patterns:

[Paste the before/after file content]
```

**For a feature branch review:**
```
[Paste the content of this file]

---

I'm adding a new "Learning Path Recommendations" feature.
Here are the new files:
- [paste component]
- [paste hook]
- [paste reducer]

Does this follow ALM architecture conventions? 
Flag any violations and suggest fixes.
```
