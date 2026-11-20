# UI Frontend Architecture — Adobe Learning Manager Components

## High-Level Overview

This is a React 17 / TypeScript frontend for an enterprise Learning Management System (LMS) embedded in Adobe Experience Manager (AEM). It is **not a standalone SPA**. Instead, it mounts isolated React trees into pre-existing AEM DOM containers via React portals, and integrates with multiple backend systems (Prime REST API, Commerce GraphQL, Elasticsearch) through a pluggable adapter layer.

### Evaluation-plan visibility

`PrimeModuleItem` shows the evaluation-plan link only when the learner is enrolled
in the displayed course instance, `hasRubric` is true, and
`canLearnerSeeEvaluationPlan` is true. Enrollment in another instance or only the
parent learning path does not grant access. Rubric content continues to load on
demand through the dedicated rubric API, which also enforces instance enrollment.

---

## Anonymous Overview and Playback

Login state comes from the host's `isPrimeUserLoggedIn()` callback, not the
optional `guest` flag. Anonymous playback requires both account
`nlPublicContentConfig.nlContentConsumption` and module `publicallyConsumable`;
legacy `previewEnabled` is not an anonymous permission. Logged-in preview and
ordering rules remain separate.

AEM reads anonymous consumption permissions, PRL settings, and custom domain from
the snapshot saved by Sync and published in `accountData`. Sync retains the account
API response, including `data.attributes.nlPublicContentConfig`, without renaming
or dropping public-content fields or fetching public `account.json`.
In this AEM workflow, the account API fields are always unprefixed (for example,
`contentConsumption` and `disableFingerprint`). The runtime host bridge maps them
to the shared `JNLPublicContentConfig` names (`nlContentConsumption` and
`nlDisableFingerprint`), preserving `false` and empty strings. Existing saved
snapshots with canonical `nl...` fields remain supported. When both forms are
present in a snapshot, canonical fields take precedence, including `false` and
empty strings. Invalid canonical values are excluded rather than replaced by API
aliases. Fields are validated independently: missing or invalid
consumption permissions disable anonymous playback without dropping valid metadata
or other settings. Invalid field types are logged and excluded.
The AEM configuration flow makes no `account.json` request; the anonymous player it
launches still loads that file independently. The host sets `useSyncedAccountData`
to opt into synced-account PRL filtering; other hosts retain their historical
behavior. Permission changes require Sync, Save,
and Publish; snapshots without consumption permissions retain browsing/login
but do not enable anonymous playback.

AEM module URLs preserve `trainingId`, `trainingInstanceId`, `childCourseId`,
`childCourseInstanceId`, and `moduleId`. Player module switches replace the
module suffix without reloading. Closing the player uses
`navigateToTrainingOverviewPage(id, instanceId, queryString, { replace: true })`.
Anonymous player account IDs support configured AEM IDs, flat account data, and
JSON:API account data. Resolve the URL before emitting player-launch events;
launch configuration errors show an alert or invoke learner login.

---

## Folder Structure

```
ui.frontend/
├── src/
│   ├── almLib/
│   │   ├── components/        # Feature-organized React components
│   │   │   ├── Catalog/
│   │   │   ├── Community/
│   │   │   ├── TrainingOverview/
│   │   │   ├── Widgets/
│   │   │   ├── CustomPages/
│   │   │   └── ...40+ feature folders
│   │   ├── common/            # Shared components + API adapter layer
│   │   │   ├── APIService.ts  # Pluggable API adapter (delegates to hooks below)
│   │   │   ├── ALMCustomHooks.tsx    # Prime REST API implementation
│   │   │   ├── CommerceCustomHooks.tsx  # Commerce GraphQL implementation
│   │   │   ├── ESCustomHooks.tsx     # Elasticsearch implementation
│   │   │   └── Alert components
│   │   ├── hooks/             # Domain-specific custom hooks
│   │   │   ├── useFocusTrap.ts
│   │   │   ├── useJobAids.ts
│   │   │   └── widgets/
│   │   ├── utils/             # Pure utilities + shared hook collections
│   │   │   ├── hooks.tsx      # 20+ training/UI utility hooks
│   │   │   ├── restAdapter.ts # HTTP client (GET/POST/PATCH/PUT/DELETE)
│   │   │   ├── global.ts      # App initialization + ALM global object
│   │   │   └── dateTime.ts, filters.ts, etc.
│   │   ├── store/             # Redux store
│   │   │   ├── reducers/      # One reducer per domain
│   │   │   ├── actions/       # Redux action creators
│   │   │   ├── state.ts       # Root state interface
│   │   │   └── APIStore.ts    # Store instantiation
│   │   ├── contextProviders/  # React Context providers
│   │   │   ├── UserContextProvider.tsx
│   │   │   ├── CommerceContextProvider.tsx  # Wraps ApolloProvider
│   │   │   ├── DeviceContextProvider.tsx
│   │   │   ├── ALMCustomPageProvider.tsx
│   │   │   └── ALMDialogContextProvider.tsx
│   │   ├── models/            # TypeScript interfaces
│   │   │   ├── PrimeModels.ts # Core domain models (PrimeUser, PrimeLO, etc.)
│   │   │   ├── CustomPages.ts
│   │   │   └── FeedbackModel.ts
│   │   ├── styles/            # Global CSS variables + utility classes
│   │   │   └── variables.css
│   │   └── commerce/          # GraphQL query definitions
│   ├── tests/                 # Mirror of almLib folder structure
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── common/
│   │   └── store/
│   ├── App.tsx                # Root component — portal orchestrator
│   ├── index.tsx              # Entry point — window.onload bootstrap
│   └── i18n/                  # Locale message catalogs
├── config/                    # Webpack, Babel configs
└── scripts/                   # Build scripts
```

---

## Component Hierarchy and Responsibilities

### Entry Point Chain

```
window.onload
  → init() [global.ts]  — loads locale, themes, user profile, registers API adapter
  → ReactDOM.render(<App />)
      → IntlProvider (i18n)
      → CommerceContextProvider (Apollo Client)
      → AppContextProvider (user, device, dialog, custom pages)
      → 15+ <Portal> components  — each mounts a feature tree into an AEM DOM slot
```

### Portal Architecture

Rather than client-side URL routing, the app finds AEM-rendered DOM elements by CSS selector and injects React trees into them:

```tsx
// App.tsx pattern
const portals = [
  { selector: '#notification-container', component: <ALMNotification /> },
  { selector: '#catalog-container',      component: <PrimeCatalogContainer /> },
  { selector: '#training-overview',      component: <PrimeTrainingPage /> },
  // ...15+ more
];

// Each portal uses ReactDOM.createPortal() wrapped in React.Suspense
```

This allows the React app to live inside AEM without controlling the page shell.

### Component Layers

| Layer | Naming | Example | Responsibility |
|---|---|---|---|
| Portal root | `ALM*` or `Prime*` | `PrimeCatalogContainer` | Top-level feature mount; owns data fetching |
| Feature pages | `Prime*Page` | `PrimeTrainingPage` | Full-page views; compose sub-components |
| UI components | `ALM*` | `ALMHeader`, `ALMMasthead` | Presentational; receive data via props/hooks |
| Shared atoms | Any | `ALMImage` | Pure display, no business logic |

---

## Data Flow

```
AEM Page Load
  → window.ALM config object set by AEM HTL
  → init() reads config → initializes APIService adapter
  → Context providers fetch initial data (user profile, account)

User Action (e.g., search)
  → Component calls APIService method (e.g., getTrainings())
  → APIService delegates to active adapter (ALMCustomHooks / Commerce / ES)
  → Adapter calls RestAdapter.get() or Apollo query
  → Response parsed by JSON:API adapter or GraphQL normalizer
  → Data stored in Redux (catalog, search, notification state)
    OR returned directly from hook to component
  → Component re-renders via useSelector / useState
```

### API Layer Detail

`APIService.ts` is an **adapter/facade**. The concrete implementation is selected at boot time:

```
usageType = getALMConfig().usageType

"default"   → ALMCustomHooks   (Prime REST API + JSON:API)
"commerce"  → CommerceCustomHooks (GraphQL via Apollo)
"es"        → ESCustomHooks    (Elasticsearch)
```

All three implement the same interface (getTrainings, enrollToTraining, loadMore, etc.), so feature components are backend-agnostic.

---

## State Management

### Redux (global/cross-feature state)

Domains with their own reducers:

| Reducer | State slice | What it holds |
|---|---|---|
| catalog | CatalogState | Training list, filters, pagination |
| notification | NotificationState | User notifications |
| social | SocialState | Social learning posts |
| badge | BadgeState | User badges |
| search | SearchState | Search results, query |
| skill | SkillState | User skills |
| recommendation | RecommendationState | AI recommendations |
| appState | AppState | Theme, account, access token |

**Pattern:** Action creator → dispatch → reducer → `useSelector` in component.

### React Context (session/auth/device state)

| Provider | What it provides |
|---|---|
| UserContextProvider | Authenticated user, profile refresh |
| CommerceContextProvider | Apollo Client instance, commerce token |
| DeviceContextProvider | `isMobile`, `isTablet`, `isDesktop` |
| ALMDialogContextProvider | Global alert/confirm dialog state |
| ALMCustomPageProvider | Custom page widget config |

**Event bridge:** `UserContextProvider` listens to `ALM_USER_PROFILE_UPDATED` DOM events so AEM page scripts can trigger React state updates without Redux.

### Local State

Use `useState` / `useReducer` for UI-only state (open/closed, hover, form values). Do not put it in Redux.

---

## Styling Strategy

**CSS Modules** for all component styles — class names are scoped at build time.

```tsx
import styles from './ALMHeader.module.css';
<div className={styles.headerContainer}>
```

**Global CSS Variables** in `styles/variables.css` for the design token layer:

```css
:root {
  --prime-color-primary: #0265dc;
  --prime-font-size-16: 16px;
  --prime-layout-gutter-space: 20px;
  --prime-container-max-width-desktop: 990px;
}
```

**Theming:** Multiple named themes (Prime Default, Autumn, Carnival, etc.) are applied by swapping a CSS class on `<body>`. Custom CSS is injected via `cssUrl` from account config.

**Responsive:** CSS breakpoint is 768px (mobile/tablet boundary). `DeviceContextProvider` additionally exposes JS-readable device type for conditional rendering logic.

**React Spectrum** (`@adobe/react-spectrum`) is the Adobe design system component library. Use it for all interactive controls (buttons, dialogs, pickers, sliders) before writing custom equivalents.

---

## Routing

This project does **not use URL-based routing as the primary navigation mechanism**.

- **AEM controls page navigation** — link clicks trigger full AEM page loads
- **React Router v6** is used in limited scopes where in-page tab/view switching is needed
- **ALM global object** exposes navigation methods: `window.ALM.navigateToCatalogPage()`, `window.ALM.navigateToCustomPage()`
- Components should call these methods rather than using `<Link>` or `useNavigate()` for cross-feature navigation

---

## Key Design Decisions and Tradeoffs

### Portal embedding over SPA routing
**Decision:** Mount React trees into AEM DOM slots rather than owning the full page.
**Why:** AEM controls page structure, SEO, and content management. React only owns interactive regions.
**Tradeoff:** Cannot use React's full routing capabilities; navigation is a hybrid between AEM and React.

### Pluggable API adapter
**Decision:** `APIService` delegates to a selected implementation at runtime.
**Why:** Supports multiple deployment configurations (standalone Prime, Commerce-integrated, ES-backed) without forking the UI code.
**Tradeoff:** The adapter interface must stay in sync across all three implementations; adding a new API method requires updating all three.

### Hooks as business logic containers
**Decision:** Heavy use of custom hooks (`useJobAids`, `useCardIcon`, `useTrainingSkills`, etc.) rather than utility functions.
**Why:** Allows business logic to consume React context, Redux state, and side effects cleanly.
**Tradeoff:** Business logic becomes React-only; harder to unit test in isolation (needs renderHook wrapper).

### DOM event bridge for context updates
**Decision:** `UserContextProvider` listens to `ALM_USER_PROFILE_UPDATED` custom DOM event.
**Why:** AEM scripts or external integrations can trigger user refresh without knowing about Redux.
**Tradeoff:** Event names are a contract — renaming breaks external integrations.

---

## Module Aliases

Configured in both Webpack and `tsconfig.json`:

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

Always use aliases in imports. Never use relative `../../../` paths.

---

## How to Use These Files Locally

### Developer Workflows

#### 1. Onboarding a New Developer
1. Open the repo in VS Code or Cursor
2. Read `ui.frontend/ARCHITECTURE.md` (this file) for the full picture
3. Read `ui.frontend/ai/architecture-context.md` for the quick DOs/DON'Ts
4. Open a feature folder in `src/almLib/components/` relevant to your first task
5. Trace the data flow: find the component, its hook, the `APIService` method it calls, and the Redux selector it reads

#### 2. Debugging a Data Issue
1. Identify the component displaying wrong data
2. Check its Redux `useSelector` — what state slice does it read?
3. Find the reducer for that slice in `src/almLib/store/reducers/`
4. Find the action that populates it — trace back to the API call
5. Check which `APIService` method is called and which adapter is active (`getALMConfig().usageType`)

#### 3. Adding a New Feature Component
1. Create a new folder in `src/almLib/components/FeatureName/`
2. Follow the structure: `FeatureName.tsx`, `FeatureName.module.css`, `index.ts`
3. If it needs new API data, add a method to all three adapter implementations in `src/almLib/common/`
4. If it needs cross-feature state, add a reducer in `src/almLib/store/reducers/`
5. Register a portal mount in `App.tsx` if it needs a new AEM mounting point
6. Write tests in the mirrored path under `src/tests/components/FeatureName/`
