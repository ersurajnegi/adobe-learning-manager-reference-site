# CLAUDE.md — ALM (ULTRA STRICT)

## SYSTEM RULE

This is an AEM-integrated React app.
**NOT a SPA. NOT standalone React.**

---

## ❗ ABSOLUTE RULES (VIOLATION = BUG)

### 1. Architecture

* NEVER treat app as SPA
* NEVER add `BrowserRouter`
* React renders ONLY via AEM DOM portals (~15 portals in `App.tsx`)
* Missing AEM DOM target = portal silently fails to mount

---

### 2. API RULES (CRITICAL)

* ALWAYS use `APIService` (`src/almLib/common/APIService.ts`)
* NEVER use `fetch`, `axios`, `RestAdapter`, or Apollo directly in components
* ALL new API methods MUST be implemented in all three adapters:
  * `ALMCustomHooks` (Prime REST + JSON:API)
  * `CommerceCustomHooks` (GraphQL)
  * `ESCustomHooks` (Elasticsearch)
* Backend selected at init via `getALMConfig().usageType` — components must never know which backend is active

---

### 3. GLOBAL ACCESS

* NEVER access `window.ALM` directly
* ALWAYS use `getALMObject()` / `getALMConfig()` from `@utils/global`

---

### 4. NAVIGATION

* NEVER use React Router (`<Link>`, `useNavigate`) for cross-feature navigation
* ALWAYS use `getALMObject().navigate*()`

---

### 5. STATE RULES

* Redux → cross-portal / cross-feature data only (`src/almLib/store/reducers/`)
* Context → auth / user profile / device type (`src/almLib/contextProviders/`)
* Local state → UI-only (open/close, hover, form fields)
* NEVER store UI state in Redux
* NEVER store cross-portal data in component `useState`

---

### 6. STYLING

* ONLY CSS Modules — `import styles from './X.module.css'`
* NEVER inline styles
* NEVER hardcoded colors / spacing / px values
* MUST use design tokens from `src/almLib/styles/variables.css`

---

### 7. IMPORT RULES

* MUST use path aliases — NEVER relative `../../` imports

| Alias | Resolves to |
|---|---|
| `@components` | `src/almLib/components` |
| `@hooks` | `src/almLib/hooks` |
| `@utils` | `src/almLib/utils` |
| `@almStore` | `src/almLib/store` |
| `@contextProviders` | `src/almLib/contextProviders` |
| `@common` | `src/almLib/common` |
| `@styles` | `src/almLib/styles` |
| `@models` | `src/almLib/models` |

---

## COMPONENT RULES

* Components: `ALM*` or `Prime*` prefix, PascalCase
* Hooks: `use*` prefix, camelCase
* Utils: camelCase files

Folder structure:

```
ComponentName/
  ComponentName.tsx
  ComponentName.module.css
  index.ts
```

---

## TEST RULES

Use `/test-rules` to load full testing guidelines.

* Tests in `src/tests/` — must mirror source path
* `jest.mock('@utils/global', ...)` MUST appear before imports when component uses `getALMConfig()` / `getALMObject()`
* `CommerceContextProvider` MUST be mocked as passthrough fragment in non-commerce tests

---

## COMMON FAILURES

| Symptom | Cause |
|---|---|
| `getALMConfig is not a function` in tests | Missing `jest.mock('@utils/global', ...)` at top of test |
| Portal not rendering | AEM template missing the target DOM element |
| State change not visible across portals | Data in `useState` instead of Redux |
| GraphQL hook throws in tests | `CommerceContextProvider` not mocked |
| CSS class not applied | Using `import './X.css'` instead of `import styles from './X.module.css'` |

---

## COMMANDS

From `ui.frontend/`:

```bash
npm start
npm run build
npm test
npm run coverage
npm run prettier
npm run check:tests
```

AEM build from repo root:

```bash
mvn clean install -PautoInstallPackage
mvn clean install -PautoInstallPackagePublish
```

---

## FULL DOCS

* `ui.frontend/ARCHITECTURE.md` — complete architecture reference
* `ui.frontend/ai/architecture-context.md` — quick DOs/DON'Ts
* `ui.frontend/ai/prompts/understand-ui.md` — AI onboarding prompt
* `ui.frontend/ai/prompts/review-ui-changes.md` — PR review prompt
