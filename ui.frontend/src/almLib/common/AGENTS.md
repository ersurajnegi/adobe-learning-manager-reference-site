# common — Architecture

## Summary

The API layer for the entire application. `APIService` is a singleton dispatcher that holds one active adapter, selected at init time based on `getALMConfig().usageType`. The three adapters (`ALMCustomHooks`, `CommerceCustomHooks`, `ESCustomHooks`) each implement the `ICustomHooks` interface and self-register during module load. All components and hooks call `APIService` — never the adapters directly.

| File | Owns |
|---|---|
| `APIService.ts` | Singleton dispatcher; holds the active `ICustomHooks` instance |
| `ICustomHooks.tsx` | Contract all three adapters must satisfy |
| `ALMCustomHooks.tsx` | Prime REST adapter; registers as `'aem-sites'` |
| `CommerceCustomHooks.tsx` | Adobe Commerce GraphQL adapter; registers as `'aem-commerce'` |
| `ESCustomHooks.tsx` | Elasticsearch adapter; registers as `'aem-es'`; delegates most calls to ALM adapter |
| `AkamaiCustomHooks.tsx` | CDN/image helper; used internally by Commerce adapter |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@utils/global` | `getALMConfig()` for `usageType` and API URLs; `getAccessToken()` | No adapter selected; all API calls fail |
| `@models` | `PrimeLearningObject`, `PrimeUser`, filter types used in method signatures | Type errors; build fails |
| `@contextProviders` — `CommerceContextProvider` | Apollo client singleton used by `CommerceCustomHooks` | GraphQL queries throw; only affects commerce backend |
| `@almLib/commerce` | GraphQL query strings (`GET_COMMERCE_TRAININGS`, etc.) | Commerce adapter cannot make product queries |

## Gotchas

**Silent null on unknown `usageType`** (`APIService.ts` — `registerServiceInstance()`): If `getALMConfig().usageType` does not match any registered adapter key (`'aem-sites'`, `'aem-es'`, `'aem-commerce'`), `APIService.customHooks` stays `null` after init. No error is thrown at registration time. Every subsequent API call returns `undefined` or throws silently. Always verify `usageType` matches one of the three string literals.

**Adapter registration is module-load-time** (`ALMCustomHooks.tsx`, `CommerceCustomHooks.tsx`, `ESCustomHooks.tsx` — bottom of each file): Each adapter calls `APIServiceInstance.registerServiceInstance(type, instance)` when its module loads. You cannot swap adapters at runtime. Lazy imports of an adapter file delay registration and may cause null `customHooks` if an API call is made before the import resolves.

**ESCustomHooks delegates to ALMCustomHooks internally** (`ESCustomHooks.tsx` — `ALMCustomHooksInstance` import): The ES adapter holds a reference to `ALMCustomHooksInstance` and calls it for most methods. A breaking change in `ALMCustomHooks` method signatures can silently break the ES adapter even though ESCustomHooks implements the same interface.

**All three adapters must be updated simultaneously** (`ICustomHooks.tsx`): Adding a method to `ICustomHooks` without implementing it in all three adapters causes a TypeScript build error. Implementing in only one adapter compiles but causes a runtime throw when any other `usageType` is active. The method must exist in all three.

**CommerceCustomHooks uses `apolloClient` directly, not `useQuery`** (`CommerceCustomHooks.tsx` — `apolloClient.query()` calls): Queries are fired via `apolloClient.query()` outside React context. This bypasses React's render cycle — errors are not caught by React error boundaries. Handle promise rejections explicitly in Commerce adapter methods.
