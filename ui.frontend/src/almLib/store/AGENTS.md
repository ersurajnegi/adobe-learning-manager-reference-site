# store — Architecture

## Summary

Redux store for cross-portal state. The root reducer combines 14 domain slices — each in its own file under `reducers/`. All portals share one store instance (created in `src/App.tsx`) so state changes in one portal are immediately visible in all others. `actions/` mirrors the `reducers/` structure: one subdirectory per domain with async thunk action creators that call `APIService`, then dispatch the result.

| File | Owns |
|---|---|
| `reducer.ts` | `combineReducers` call — the root reducer |
| `state.ts` | TypeScript interfaces for the entire Redux state tree |
| `reducers/catalog.ts` | Training list, filter state, sort, search query, pagination URL |
| `reducers/user.ts` | Current `PrimeUser` object |
| `reducers/auth.ts` | Auth token string |
| `reducers/notification.ts` | Notifications and announcements arrays |
| `reducers/social.ts` | Discussion threads, posts, comments |
| `reducers/badge.ts` | User badges collection |
| `reducers/skill.ts` | Available skills and user skill interests |
| `reducers/search.ts` | Search-specific state (distinct from catalog search) |
| `reducers/recommendation.ts` | ML-based recommendation data |
| `reducers/author.ts` | Author dashboard trainings |
| `reducers/fileUpload.ts` | File upload progress/state |
| `actions/` | Async thunk action creators, one subdirectory per domain |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@common` — `APIService` | Data fetching inside action thunks | All async actions fail; only synchronous state mutations work |
| `@models` | `PrimeLearningObject`, `PrimeUser`, filter types used in state interfaces | TypeScript build fails |
| `@utils/global` | `getALMConfig()` for API URLs; `getAccessToken()` inside action thunks | Actions cannot construct API requests |

## Gotchas

**`APIStore.ts` lives outside `almLib/` at `src/store/APIStore.ts`** (not inside `almLib/store/`): The Redux store singleton — `createStore(reducer, composeWithDevTools())` — is created here and imported by `src/App.tsx` to wrap the portal tree. `almLib/store/` owns the reducer and state definitions; `src/store/APIStore.ts` owns the store instance. If you move or rename `APIStore.ts`, the portals lose their Redux provider.

**All state is flat at the root** (`reducer.ts`): The `combineReducers` call merges 14 slices directly at the top level — there is no sub-store hierarchy. Adding a new slice requires both a new reducer entry in `reducer.ts` and a new interface field in `state.ts`. Forgetting either causes a type mismatch or a missing-from-Redux-DevTools bug.

**`CatalogFilterState` mixes types — `string` vs `{ [key: string]: boolean }`** (`state.ts` — `CatalogFilterState`): Some filter fields are comma-separated strings (`loTypes: 'course,learningProgram'`), others are boolean maps (`skillName: { 'JavaScript': true }`). Treating a string field as a boolean map (or vice versa) produces a silent runtime bug where the filter is ignored. Check `state.ts` before reading or writing any filter field.

**Pagination is URL-based, not offset-based** (`state.ts` — `CatalogState.next`): The `next` field holds a full API URL for the next page. When filters or sort order change, reset `next` to `null` — do not append the new page to a stale `next` URL. The reducer for `LOAD_TRAININGS` resets `next`; `PAGINATE_TRAININGS` extends it.

**Implicit reducer defaults mask loading state** (`reducers/*.ts`): Reducers use `state = []` or `state = null` as defaults. Before any action is dispatched for a domain, selectors return these defaults — not a sentinel indicating "data not yet loaded." Hooks reading Redux state must treat `null` and `[]` as potentially un-fetched, not as confirmed empty.

**`ESCustomHooks` holds a reference to `ALMCustomHooksInstance`** (`common/ESCustomHooks.tsx` — `ALMCustomHooksInstance` import, affects action thunks): Action thunks that dispatch through `APIService` on the `'aem-es'` backend internally call the ALM adapter for most methods. A breaking change to `ALMCustomHooks` method signatures can break ES-backed thunks even though only one adapter seems affected.
