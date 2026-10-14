# components — Architecture

## Summary

Feature components mounted into AEM-rendered DOM slots via React portals. Each portal target is registered in `src/App.tsx` by matching a CSS selector from `src/config/config.ts`. If the AEM template omits the target element, the portal silently fails to mount — no React error is thrown.

**File structure:** Portal entry components follow a nested `Prime*` naming pattern — not a flat `ComponentName/ComponentName.tsx`. Example: `Catalog/PrimeCatalogContainer/PrimeCatalogContainer.tsx`. Large feature components (Catalog, TrainingOverview, Widgets, Community) contain 6–30 internal `Prime*` sub-component directories. Shared sub-components that are not portals live in `Common/`.

The AEM template CSS class (second column) must exist on the page for the portal to mount. These are defined in `src/config/config.ts` and consumed by `src/App.tsx`.

| Component (entry point) | AEM template CSS selector | Role |
|---|---|---|
| `Catalog/PrimeCatalogContainer` | `.catalog__container` | Training catalog (search, filter, browse) |
| `TrainingOverview/PrimeTrainingPage` | `.training__page__container` | Training detail page |
| `UserProfile` | `.profile__container` | User profile page |
| `Widgets` | `.prime-widgets__container` | Home page widget grid |
| `NavigationBar` | `.navigationBar__container` | Primary nav bar |
| `Notifications` | `.notification__container` | Notification tray |
| `ALMSkills` | `.skills__container` | User skills page |
| `Instance` | `.instance__container` | Training instance/session page |
| `Author` | `.author__container` | Author dashboard |
| `CategoryBrowser` | `.categoryBrowser__container` | Category navigation |
| `Community` (board page) | `.board__container` | Single community board |
| `Community` (board list) | `.boards__container` | Community board list |
| `Masthead` | `.mastHead__container` | Top masthead/banner |
| `Footer` | `.footer__container` | Site footer |
| `ActiveFields` | `.activeFields__container` | Extended profile fields |
| `PrlPreferenceSection` | `.recommendations__container` | Personalization preferences |

## Common/ Shared Sub-Components

Not portals — shared building blocks used across feature components. All live in `components/Common/`.

| Component | Role | Non-obvious behavior |
|---|---|---|
| `ALMBackButton` | Back navigation button | Calls `window.history.back()` — breaks on first page load or inside iframes with no history |
| `ALMCustomPicker` | Dropdown picker | Non-null assertion on `defaultSelectedOptionId` crashes silently if the ID is not in the options array |
| `ALMEffectivenessDialog` | Training effectiveness modal | Auto-launches via `document.getElementById('showAlert').click()` in `useEffect`; emits `ALM_DISABLE_NAV_CONTROLS` globally on open |
| `ALMErrorBoundary` | React error boundary | Class component; makes a network call to `/loguierror` during error recovery — fails silently if endpoint is down |
| `ALMExtensionIframeDialog` | Extension app iframe modal | Expects post-message events with `data.type === 'ALM_EXTENSION_APP'` and a JWT `extToken`; auto-launches same as ALMEffectivenessDialog |
| `ALMImage` | Image with fallback | Uses a ref to directly mutate `img.src` on error instead of re-rendering |
| `ALMLoader` | Loading spinner | Reads `getALMConfig().customLoaderImage` for a custom spinner image |
| `ALMTooltip` | Tooltip | `isOpen` is hardcoded to `true` — always visible, never hover-triggered |
| `AlmModalDialog` | Generic modal | Emits `MODAL_DIALOG_LAUNCHED` event on mount; does not trap focus — parent is responsible for z-index and focus management |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@hooks` | Domain hooks for data fetching and business logic per feature | Components have no data access |
| `@common` — `APIService` | All API calls proxied through the adapter | Data fetching fails entirely |
| `@contextProviders` | `useUserContext`, `useDeviceTypeContext`, `useDialog` — consumed by most components | Context hooks throw if provider is absent |
| `@almStore` | Redux state access via `useSelector` / `useDispatch` | Cross-portal state unavailable |
| `@utils/global` | `getALMConfig()`, navigation methods, translation utilities | Config reads and navigation fail |
| `@styles/variables.css` | Design tokens for all CSS | Visual tokens unavailable; build will still succeed but values resolve to empty |

## Gotchas

**Guest player-close listener cleanup:** When `getALMConfig().guest` is true, `PrimeTrainingPage` must return its `PLAYER_CLOSE` effect cleanup even when saved email-feedback data is absent. This prevents leaked listeners and repeated training fetches across SPA route mounts. The fix is intentionally guest-only; logged-in mode retains its legacy early return when feedback data is absent.

**Portal silently fails to mount** (`src/App.tsx` — `createPortalConfigs()`, `src/config/config.ts`): React portals call `document.querySelector(selector)` to find their mount target. If the AEM template does not include the matching DOM element, the portal renders nothing and throws no error. When a component appears missing on a page, check the AEM template first before debugging React code.

**CSS module class not applied** (per-component `*.module.css` files): Using `import './ComponentName.css'` instead of `import styles from './ComponentName.module.css'` causes classes to be global and un-scoped; the JSX reference `styles.className` will be `undefined`. Always use the named CSS Modules import.

**`jest.mock('@utils/global')` must appear before all imports in tests** (`src/almLib/utils/global.ts` — module-level side effects): Any test file that renders a component which calls `getALMConfig()` or `getALMObject()` must place the `jest.mock` call before all import statements. Jest hoists mocks, but only if they precede the module imports that trigger the transitive dependency chain.

**No `<BrowserRouter>` inside components** (`src/App.tsx`): AEM owns page-level navigation. React Router is absent at the app level. Components must use `getALMObject().navigate*()` for cross-page navigation. Adding `<BrowserRouter>` causes React Router to fight with AEM's URL management.

**React Spectrum components must be individually mocked in tests** (`src/tests/` — every component test): `@adobe/react-spectrum` components do not work in jsdom. Each test file that renders a component using Spectrum (Checkbox, Button, Picker, etc.) must mock those imports explicitly at the top of the test file, providing an HTML equivalent. A missing mock causes the test to fail with a cryptic error about SVG or CSS parsing, not a missing mock warning.

**`config.ts` has 24 selector constants that are not mounted as portals** (`src/config/config.ts`): Many selectors are exported (`.badges__container`, `.calendar_widget_container`, `.compliance__widget__container`, etc.) but are never passed to `createPortal()` in `App.tsx`. If you add a new portal by copying one of these selectors, it will silently fail to mount. Only selectors that have a matching `createPortal` call in `App.tsx` are live. When adding a new portal, add both the selector to `config.ts` AND the `createPortal` call to `App.tsx`.
