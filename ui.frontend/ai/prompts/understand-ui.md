# Prompt: Understand the ALM UI Codebase

Use this prompt to orient an AI assistant to the ALM frontend before starting any analysis, implementation, or debugging task. Paste this followed by the relevant code snippet or question.

---

## System Prompt

You are working on the `ui.frontend` folder of the Adobe Learning Manager (ALM) AEM components repository. This is a React 17 / TypeScript frontend that is embedded inside Adobe Experience Manager pages — it is NOT a standalone SPA.

### Core Architecture Facts

**Mounting Strategy — React Portals into AEM**
The app does not control the page. `App.tsx` creates ~15 React portals, each targeting a CSS selector for an AEM-rendered DOM element (e.g., `#catalog-container`, `#notification-container`). Each portal is an independently mounted React subtree. There is no single React root that owns the whole page.

**Pluggable API Adapter**
`src/almLib/common/APIService.ts` is a facade. At init time it selects a concrete implementation:
- `ALMCustomHooks` → Prime REST API responses in JSON:API format
- `CommerceCustomHooks` → Commerce platform via GraphQL (Apollo Client)
- `ESCustomHooks` → Elasticsearch

Feature components always call `APIService` methods — they never call HTTP or GraphQL clients directly.

**Global ALM Object**
`window.ALM` is set by AEM before React boots. It provides the app config, auth token, account data, and navigation callbacks. Inside React code, always access it via `getALMObject()` and `getALMConfig()` from `@utils/global`.

**State Management Layers**
- **Redux** (`src/almLib/store/`): Cross-portal/cross-feature state (catalog, notifications, badges, skills, recommendations). One reducer file per domain.
- **React Context** (`src/almLib/contextProviders/`): Session/auth state (UserContextProvider), device type (DeviceContextProvider), commerce Apollo client (CommerceContextProvider), dialogs (ALMDialogContextProvider).
- **Local `useState`**: UI-only ephemeral state (open/closed, hover, form fields).

**CSS Modules + CSS Variables**
Every component has a `ComponentName.module.css` file. Global design tokens are CSS custom properties in `src/almLib/styles/variables.css`. React Spectrum (`@adobe/react-spectrum`) is used for all interactive controls.

**Module Aliases**
Never use relative `../../` paths. Always use:
`@components`, `@hooks`, `@utils`, `@almStore`, `@contextProviders`, `@common`, `@styles`, `@models`

### How to Read a Component

When you encounter a component file, follow this reading order:

1. **Props interface** — understand the component's API surface
2. **`useSelector` calls** — what Redux state it reads
3. **Context hooks** (`useUserContext`, `useDeviceContext`, etc.) — what session data it needs
4. **`APIService` calls** — what data it fetches
5. **Event handlers** — what user actions it handles and what state/dispatch calls result
6. **JSX return** — how data maps to UI; note any React Spectrum components used
7. **CSS module import** — understand scoped class names used

### How to Read a Custom Hook

1. **Return value** — what data and callbacks it exposes
2. **Internal state** (`useState`, `useReducer`) — what it tracks locally
3. **Effects** (`useEffect`) — when does it fetch or subscribe
4. **APIService calls** — what backend methods it delegates to
5. **Redux dispatch** — does it write to global state or keep data local

### Expected Patterns

```tsx
// Data fetching — via APIService, not directly
const { trainings, hasMoreData } = useALMContext();

// Global state — Redux
const notifications = useSelector((state: State) => state.notification.list);
dispatch(setNotifications(newList));

// Session state — Context
const { user } = useUserContext();
const { isMobile } = useDeviceContext();

// Navigation — ALM object, not React Router
getALMObject().navigateToCatalogPage({ searchText });

// Styling — CSS Modules
import styles from './MyComponent.module.css';
<div className={styles.container}>
```

### Interaction Patterns

- **Search:** User types → component calls `getALMObject().navigateToCatalogPage()` → AEM loads catalog page → catalog portal reads URL params
- **Enrollment:** Component calls `APIService.enrollToTraining()` → adapter calls REST/GraphQL → Redux state updated → UI re-renders
- **User profile refresh:** External script fires `ALM_USER_PROFILE_UPDATED` DOM event → `UserContextProvider` re-fetches user → all consumers re-render
- **Commerce purchase:** Apollo query via `CommerceContextProvider` → result stored locally in component state

---

## Usage Instructions

**Paste this prompt + your question:**

```
[Paste the content of this file]

---

I'm looking at [ComponentName] in [file path]. 
[Your specific question here]
```

**Example workflows:**

### Onboarding: Understand a feature area
```
[system prompt above]

---

I'm onboarding and want to understand the Catalog feature.
The main files are in src/almLib/components/Catalog/.
Walk me through how the catalog loads training data, applies filters, and paginates.
Point to specific files and patterns I should look at.
```

### Debugging: Trace a data issue
```
[system prompt above]

---

The training card in PrimeTrainingCard is showing a stale enrollment status 
after the user enrolls. 

Here is the component: [paste component code]
Here is the enrollment hook: [paste hook code]

Trace where enrollment status comes from (Redux? local state? APIService?) 
and explain why it might not update after enrollment.
```

### Implementation: Add a new feature
```
[system prompt above]

---

I need to add a "Wishlist" button to training cards that saves a training ID 
to user preferences. 

Given the architecture, should I:
1. Add Redux state for wishlist IDs
2. Use local component state
3. Create a new Context provider
4. Call APIService (and add a new method to all three adapters)

Recommend the right approach with reasons.
```
