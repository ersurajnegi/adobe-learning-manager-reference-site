# hooks — Architecture

## Summary

Domain-specific custom hooks organized by feature area. Each subdirectory owns one slice of application behavior: data fetching, state management, pagination, or computed values for a specific feature. Hooks fall into four patterns: Redux-based (read via `useSelector`, write via `useDispatch`), APIService-based (direct async calls with local loading/error state), data-enrichment (pure computation from inputs), and page-level (combine multiple sources, manage complex state). Hooks are the correct place for side-effect logic — components should be thin wrappers around hook output.

| Directory | Purpose | Primary pattern |
|---|---|---|
| `catalog/` | Training list, filters, pagination, search | Redux + APIService |
| `profile/` | User profile, skills, recommendations | APIService + event dispatch |
| `instance/` | Training instance / session details | APIService + `useUserContext` |
| `compliance/` | Compliance data | APIService + `useUserContext` |
| `notifications/` | User notifications | Redux + APIService |
| `social/` | Community posts, boards, discussions | Redux + APIService |
| `badges/` | User gamification badges | Redux + APIService |
| `community/` | Community board data | Redux + APIService |
| `author/` | Author dashboard trainings | Redux |
| `widgets/` | Widget-specific data hooks | Mixed |
| `customPages/` | Custom page widget loading | Config-driven |
| `feedback/` | L1 post-course feedback | APIService + `useState` |
| `footer/` | Footer content | APIService |
| `lpLeaderBoard/` | Leaderboard data | APIService + Redux |
| `loadMore/` | Generic pagination helper | Utility (no context) |
| `account/` | Account-level info | APIService |
| `useFocusTrap.ts` *(root)* | Keyboard focus trap for modals/dialogs | Utility (no context) |
| `useSidebarFocusTrap.ts` *(root)* | Sidebar-specific focus trap variant | Utility (no context) |
| `useJobAids.tsx` *(root)* | Job aids data and launch logic | APIService |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@common` — `APIService` | All data fetching | Hooks have no data access |
| `@almStore` | Redux state and dispatch | Redux-based hooks cannot read or write state |
| `@contextProviders` — `useUserContext` | Current user for enrollment checks, locale, user-specific data | Hooks that call it throw if not inside `UserContextProvider` |
| `@contextProviders` — `useDeviceTypeContext` | Screen dimensions for filter UI adaptation | `useFilter` throws if not inside `DeviceTypeProvider` |
| `@utils/global` | Config, navigation, translations | All data and navigation operations fail |

## Gotchas

**Anonymous selected-ID batches:** `useALMCategoryWidget` uses `isAnonymousES()`
to skip successful empty slices while selected Catalog/Product/Role IDs remain.
An error stops the sequence; it must not be interpreted as an empty result.
Adapters request page zero for pre-sliced selections. Logged-in/commerce behavior
is unchanged. This intentionally includes `non-logged-in-experience`, whose host
registers `aem-es` and reports no logged-in learner.

**`useUserContext` throws outside its provider** (`hooks/catalog/`, `hooks/instance/`, `hooks/compliance/` — multiple files): Hooks in these directories call `useUserContext()` directly. If they are used in a component rendered outside `UserContextProvider`, they throw immediately. This is intentional — but it means writing unit tests for these hooks requires wrapping the test render in `UserContextProvider` (or mocking the hook).

**`useDeviceTypeContext` required by `useFilter`** (`hooks/catalog/` — useFilter file): `useFilter` reads screen breakpoints from `DeviceTypeProvider` to adapt the filter UI for mobile/tablet/desktop. Rendering a component that uses `useFilter` without `DeviceTypeProvider` in the tree throws. Tests must wrap in `DeviceTypeProvider` or mock the context.

**`ALM_USER_PROFILE_UPDATED` is dispatched from `useProfile`** (`hooks/profile/useProfile.tsx`): The profile update hook fires the DOM event `ALM_USER_PROFILE_UPDATED` via `PrimeDispatchEvent` after a successful profile save. This is the source of the event consumed by `UserContextProvider`. If this dispatch is removed or renamed, the user context will not re-fetch after profile edits — and there will be no error, just stale data.

**Redux hooks rely on implicit initial state** (`store/reducers/`): Reducers use implicit defaults (`state = []` or `state = null`). If an action is never dispatched, the selector returns the default — not an explicit "loading" or "empty" sentinel. Hooks that read Redux state must handle `null` and `[]` explicitly rather than treating absence as "not yet loaded."

**Pagination uses full URL strings, not offsets** (`hooks/loadMore/`, `hooks/catalog/`): The `next` field in Redux state holds a full pagination URL returned by the API. `loadMore` hooks pass this URL directly to the adapter. Do not compute pagination by incrementing a page number — use the `next` URL. Discard the `next` URL when filters or sort change to prevent appending stale pages.
