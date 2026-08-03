# Key Files Reference

## Critical Files

| File | Role | Why it matters |
|---|---|---|
| `src/App.tsx` | Portal registry | Defines all 16 AEM DOM mounts; add new portals here |
| `src/config/config.ts` | Mount point selectors | Maps portal IDs to DOM selector strings used by App.tsx |
| `src/almLib/common/APIService.ts` | API facade | Single entry point for all data fetching — always use this, never adapters directly |
| `src/almLib/common/ALMCustomHooks.tsx` | Prime REST adapter | Implements all API methods for default backend |
| `src/almLib/common/CommerceCustomHooks.tsx` | Commerce GraphQL adapter | Implements all API methods for commerce backend |
| `src/almLib/common/ESCustomHooks.tsx` | Elasticsearch adapter | Implements all API methods for ES backend |
| `src/almLib/utils/global.ts` | Global object bridge | Exports `getALMObject()` / `getALMConfig()`; wraps `window.ALM` |
| `src/almLib/store/state.ts` | Redux state shape | TypeScript interfaces for all Redux state slices |
| `src/almLib/store/reducers/` | Redux reducers | One reducer per domain; cross-portal state lives here |
| `src/almLib/contextProviders/` | React Context providers | UserContext, DeviceContext, CommerceContext, etc. |
| `src/almLib/styles/variables.css` | Design tokens | All color, spacing, and typography values — only source |
| `ui.frontend/tsconfig.json` | Path alias definitions | Source of truth for `@components`, `@utils`, etc. |
| `ui.frontend/package.json` | NPM scripts + dependencies | Build, test, prettier commands |

## Import Path Aliases

Defined in `ui.frontend/tsconfig.json`. Must use these — never `../../` relative imports. Full alias table in `AGENTS.md`.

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

## Architecture Decision Records

Significant architectural decisions should be documented in `docs/decisions/` (one Markdown file per decision). No entries yet — the directory does not exist yet; create it when documenting the first decision. When a non-obvious decision is made — choosing a pattern, introducing a constraint, or picking between two valid approaches — create `docs/decisions/<short-name>.md` with: problem statement, decision, why, and what breaks if reverted.
