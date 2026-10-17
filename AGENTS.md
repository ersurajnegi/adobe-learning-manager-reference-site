# AGENTS.md — adobe-learning-manager-components

## Repo Purpose

AEM-integrated React LMS frontend for Adobe Learning Manager. **NOT a SPA** — React mounts into AEM-rendered DOM slots via portals. 16 portals registered in `ui.frontend/src/App.tsx`. Three pluggable API backends (Prime REST, Commerce GraphQL, Elasticsearch) selected at runtime.

## Architecture Decisions (non-derivable)

### Portal Mounting
App.tsx mounts React trees into AEM DOM elements. If the AEM template omits a target element, the portal silently fails to mount — no error thrown. Always verify the AEM template when a portal-based component doesn't render.

### Local AEM Deployment
When deploying core/UI apps without the full package to preserve authored pages,
also install `ui.config`: it supplies the `alm-components-configuration` service-user
mapping. Without it, config reads fail with `Cannot derive user name`, followed by
authentication errors. The full `ui.content` package replaces `/content/learning`.
Keep `ui.apps` filters scoped to its owned subtrees, not `/apps/learning`:
`/apps/learning/osgiconfig` belongs to `ui.config`. A broad parent filter removes
the mapping on reinstall and renders empty `cp-config`, triggering malformed login
redirects. Application packages cannot use filter include/exclude rules.

### Pluggable API Adapter

Anonymous `/categories` requests rely on backend-enforced public-catalog
eligibility without a frontend opt-in flag. In anonymous `aem-es` catalog widgets,
selected IDs are already sliced by the hook: request
page zero for each slice, skip successful empty slices while IDs remain, and
propagate failures rather than skipping failed slices. Keep this behavior gated
to anonymous catalog sources; authoring and other sources are unchanged.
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

### Anonymous Overview
Use the host's learner login callback, not `ALMConfig.guest`, for anonymous
overview decisions across all integrations. Anonymous playback requires both
account `nlContentConsumption` and module `publicallyConsumable`; legacy
`previewEnabled` is not an anonymous permission. Only anonymous non-author
ES/commerce startup awaits public account settings; `aem-sites` must not depend
on a guest CDN URL. Failures keep browsing/login available, clear anonymous
permissions, and show a localized retry alert. AEM supplies module navigation
through `site-base.js`.
Preserve parent/child instance context in AEM overview suffixes.
The local native app's `src/almLib` points to its own nested component checkout;
changes in a sibling checkout do not automatically reach that app.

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
- Imports in `src/almLib/**` source files: use **relative paths** (`../../utils/global`). See "Import Path Aliases" below for why — TL;DR: the dashboard app consumes `almLib` via symlink and compiles it with its own tsconfig, which doesn't have these aliases.

## Import Path Aliases

The aliases below are defined in `ui.frontend/tsconfig.json` and `ui.frontend/package.json`'s Jest `moduleNameMapper`. They resolve correctly when this repo builds itself, but **break when consumed via symlink** (e.g. by `newLearnerDashboardReactApp/src/almLib` → `adobe-learning-manager-components/ui.frontend/src/almLib`). The consuming app compiles the symlinked source against its own tsconfig, which has no knowledge of `@components`, `@utils`, etc., and emits `TS2307: Cannot find module '@...'`.

**Rule of thumb by file location:**

| Where | Use | Why |
|---|---|---|
| `src/almLib/**` (source, including `.tsx`/`.ts`) | Relative paths (`../../utils/global`) | Compiled by both this repo *and* downstream consumers (symlink). Aliases only work in this repo. |
| `src/tests/**` (specs, `.spec.tsx`/`.spec.ts`) | Aliases (`@utils/global`) | Only ever compiled/run by this repo's Jest, which has `moduleNameMapper` configured. Aliases here are preferred since they survive file moves and match how mocks reference modules. |
| Build-only files outside `almLib` (e.g. `src/almLib/commerce/commerce.gql.ts`, top-level config) | Either, but stay consistent with neighbouring files | Not symlinked into downstream apps. |

Alias table (for use in test files and the few internal files that aren't symlink-consumed):

| Alias | Resolves to |
|---|---|
| `@almLib` | `src/almLib` |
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
3. If adding imports:
   - In `src/almLib/**` source files → use relative paths (the symlink-consumer constraint above).
   - In `src/tests/**` → use the `@…` aliases.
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
