# AGENTS.md — adobe-learning-manager-components

## Repo Purpose

AEM-integrated React LMS frontend for Adobe Learning Manager. **NOT a SPA** — React mounts into AEM-rendered DOM slots via portals. 16 portals registered in `ui.frontend/src/App.tsx`. Three pluggable API backends (Prime REST, Commerce GraphQL, Elasticsearch) selected at runtime.

## Architecture Decisions (non-derivable)

### Portal Mounting
App.tsx mounts React trees into AEM DOM elements. If the AEM template omits a target element, the portal silently fails to mount — no error thrown. Always verify the AEM template when a portal-based component doesn't render.

### Pluggable API Adapter
`APIService` (`src/almLib/common/APIService.ts`) selects the active backend at init time via `getALMConfig().usageType`:
- `"default"` → `ALMCustomHooks` (Prime REST + JSON:API)
- `"commerce"` → `CommerceCustomHooks` (GraphQL)
- `"es"` → `ESCustomHooks` (Elasticsearch)

**Adding a new data method requires updating all three adapters.** Omitting one causes silent breakage when `usageType` switches.

### Global Object Bridge
`window.ALM` is set by AEM before React boots. Always access via `getALMObject()` / `getALMConfig()` from `@utils/global` — never read `window.ALM` directly. This indirection makes the global testable and mockable.

### Event Contract
`ALM_USER_PROFILE_UPDATED` is a DOM event fired by external AEM scripts. `UserContextProvider` listens for it. **Do not rename this event** — it has callers outside this repo.

### Navigation
Cross-feature navigation uses `getALMObject().navigate*()`. React Router (`<Link>`, `useNavigate`) is for in-feature navigation only. `BrowserRouter` is never added — AEM controls page-level navigation.

## State Ownership Rules

| What | Where |
|---|---|
| Cross-portal / cross-feature data | Redux (`src/almLib/store/reducers/`) |
| Auth / user profile / device type | React Context (`src/almLib/contextProviders/`) |
| UI-only (open/close, hover, form fields) | `useState` |

Never put UI state in Redux. Never put cross-portal data in `useState`.

## Hard Invariants

- `init()` in `global.ts` must complete before any API call
- Auth tokens come from `getALMConfig().accessToken` — never store in component state
- Apollo Client is only available inside `CommerceContextProvider` — GraphQL hooks throw if used outside it
- Styling: CSS Modules only; design tokens from `src/almLib/styles/variables.css`; no hardcoded values
- Imports: path aliases only — never `../../` relative paths

## Import Path Aliases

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

## Pre-Task Checklist

Before modifying any file:
1. Read `ui.frontend/ARCHITECTURE.md` for full context
2. If touching API: check all 3 adapters (`ALMCustomHooks`, `CommerceCustomHooks`, `ESCustomHooks`)
3. If adding imports: use path aliases — never `../../` relative paths
4. If adding state: confirm Redux (cross-portal) vs Context (auth/session) vs `useState` (UI-only)
5. Before commit: run `npm run prettier` from `ui.frontend/`

## Reference Doc Index

| Doc | When to read |
|---|---|
| `ui.frontend/ARCHITECTURE.md` | Full architecture, patterns, conventions |
| `ui.frontend/ai/architecture-context.md` | Quick DOs/DON'Ts, naming table, pitfalls |
| `ui.frontend/ai/prompts/understand-ui.md` | AI onboarding for this codebase |
| `ui.frontend/ai/prompts/review-ui-changes.md` | PR review checklist |
| `ui.frontend/docs/context/modules.md` | All components and almLib sub-packages |
| `ui.frontend/docs/context/key-files.md` | Key file roles, import aliases, package overview |
| `ui.frontend/docs/context/gotchas.md` | Known gotchas pinned to file:line |
| `ui.frontend/docs/context/dev-setup-shared.md` | Dev commands, AEM build, translation workflow |
| `ui.frontend/src/almLib/<module>/AGENTS.md` | Working inside a specific almLib module — architecture, cross-module deps, gotchas. Exists for: common, components, contextProviders, hooks, store, utils, commerce, i18n |
