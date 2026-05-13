# Key Files Reference

## Critical Files

| File | Role | Why it matters |
|---|---|---|
| `src/App.tsx` | Portal registry | Defines all 16 AEM DOM mounts; add new portals here |
| `src/config/config.ts` | Mount point selectors | Maps portal IDs to DOM selector strings used by App.tsx |
| `src/almLib/common/APIService.ts` | API facade | Single entry point for all data fetching — always use this, never adapters directly |
| `src/almLib/common/ALMCustomHooks.ts` | Prime REST adapter | Implements all API methods for default backend |
| `src/almLib/common/CommerceCustomHooks.ts` | Commerce GraphQL adapter | Implements all API methods for commerce backend |
| `src/almLib/common/ESCustomHooks.ts` | Elasticsearch adapter | Implements all API methods for ES backend |
| `src/almLib/utils/global.ts` | Global object bridge | Exports `getALMObject()` / `getALMConfig()`; wraps `window.ALM` |
| `src/almLib/store/state.ts` | Redux state shape | TypeScript interfaces for all Redux state slices |
| `src/almLib/store/reducers/` | Redux reducers | One reducer per domain; cross-portal state lives here |
| `src/almLib/contextProviders/` | React Context providers | UserContext, DeviceContext, CommerceContext, etc. |
| `src/almLib/styles/variables.css` | Design tokens | All color, spacing, and typography values — only source |
| `ui.frontend/tsconfig.json` | Path alias definitions | Source of truth for `@components`, `@utils`, etc. |
| `ui.frontend/package.json` | NPM scripts + dependencies | Build, test, prettier commands |

## Import Path Aliases

Defined in `ui.frontend/tsconfig.json`. Must use these — never `../../` relative imports.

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

## Package Structure

The repo is an AEM Maven multi-module project:

| Module | What it contains |
|---|---|
| `ui.frontend/` | React + TypeScript source (all component development happens here) |
| `ui.apps/` | AEM component definitions, HTML templates, clientlibs |
| `core/` | AEM backend (Sling models, OSGi services) |
| `ui.content/` | AEM content packages |
| `ui.config/` | AEM OSGi configuration |
| `all/` | Combined package for deployment |

For component work, you only need `ui.frontend/`. For AEM integration (adding new portal DOM slots), you also need `ui.apps/`.

## Styling Structure

```
src/almLib/styles/
  variables.css        ← design tokens (colors, spacing, typography)
  *.css                ← global base styles
```

Per-component styles live in `ComponentName/ComponentName.module.css`. Import as:
```ts
import styles from './ComponentName.module.css';
```
Never `import './ComponentName.css'` — classes won't be scoped.
