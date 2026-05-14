# contextProviders — Architecture

## Summary

React Context providers for session-scoped state: user identity, device type, dialog lifecycle, custom page config, and Commerce GraphQL client. All providers are rendered high in the tree in `src/App.tsx`. Components and hooks consume them via dedicated `use*` hooks — throwing if called outside their provider boundary. Each provider is independent except `CommerceContextProvider`, which depends on the active auth token.

| File | Owns |
|---|---|
| `userContextProvider.tsx` | Current `PrimeUser`; fetches on mount; re-fetches on `ALM_USER_PROFILE_UPDATED` DOM event |
| `DeviceContextProvider.tsx` | `isMobile`, `isTablet`, `isDesktop`, `screenWidth`; debounced resize listener (100ms) |
| `ALMDialogContextProvider.tsx` | Open/close state for named dialogs; tracks `currentOpenDialogId` |
| `ALMCustomPageProvider.tsx` | Custom page config, `renderWidget` function, inspect mode; immutable per page load |
| `CommerceContextProviders.tsx` | Apollo client singleton for Commerce GraphQL; auth link; error → redirect on 401 |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@utils/global` | `getALMConfig()` (token, URLs), `getALMUser()`, `redirectToLoginAndAbort()` | User fetch and auth redirect fail |
| `@common` — `APIService` | `getALMUser()` called via service on mount and profile update | `UserContextProvider` has no way to hydrate user state |
| `@almLib/commerce` | GraphQL queries consumed by Apollo client | Commerce queries fail to build |

## Gotchas

**`ALM_USER_PROFILE_UPDATED` — do not rename** (`userContextProvider.tsx` — `ALM_USER_PROFILE_UPDATED` event listener): `UserContextProvider` listens for this DOM event to re-fetch user data. The event is dispatched by `useProfile` inside this repo and also by external AEM scripts outside this repo. Renaming it — even as part of a refactor — silently breaks user profile refresh across all deployments with no React error.

**`UserContextProvider` blocks render until user is loaded** (`userContextProvider.tsx` — `UserContextProvider` render guard): The provider does not render children until `user.account?.id` or `user.id` is truthy. In non-logged-in contexts this prevents blank renders, but it also means any child component that depends on user data will not mount until the initial `getALMUser()` call completes. Avoid relying on a mounted child as a proxy for "user is loaded."

**Apollo client is a module-level singleton, not a React instance** (`CommerceContextProviders.tsx` — `apolloClient` singleton declaration): `apolloClient` is created once at module load time and exported. `CommerceCustomHooks` calls `apolloClient.query()` directly, outside React. This means GraphQL errors are not caught by React error boundaries — they must be handled in the calling code. The provider wraps the tree in `<ApolloProvider>` for any component that uses `useQuery`, but the direct singleton path bypasses it.

**Auth errors in Commerce auto-redirect** (`CommerceContextProviders.tsx` — Apollo error link): The Apollo error link watches for `graphql-authorization` errors and calls `redirectToLoginAndAbort(true)`. This is a side effect that fires during a query — not during a user interaction. Any Commerce GraphQL call that runs while the session has expired will trigger a full-page redirect with no warning to the caller.

**`ALMCustomPageProvider` state is immutable per page load** (`ALMCustomPageProvider.tsx` — memoized context value): The context value is memoized with no update path. It is designed for page-load configuration only. Do not expect `renderWidget` or `pageConfig` to update dynamically after the page mounts.

**`CommerceContextProvider` must mock Apollo in non-commerce tests** (`contextProviders/` — `CommerceContextProvider`): Any test that renders a component tree that includes `CommerceContextProvider` must mock it as a passthrough fragment, or the Apollo client initialization will try to reach a commerce URL. See `docs/context/gotchas.md` #4 for the correct mock pattern.
