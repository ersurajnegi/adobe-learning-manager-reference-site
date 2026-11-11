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

**Anonymous ES catalog contract** ([CPRIME-124254](https://jira.corp.adobe.com/browse/CPRIME-124254)):
`POST /categories` must enforce public eligibility on the backend, intersecting
selected IDs with public catalogs without a frontend opt-in. The frontend cannot
infer eligibility from metadata. Preserve the existing `catalog:<id>` request
format for `catalogIds`; normalize bare and prefixed input without double prefixes.
Product/Role ID prefixes are unchanged. Any pre-sliced ID selection uses page
zero; all-mode requests use normal pagination, bounded to 50 pages for cached
lookups. Widget/search failures propagate; optional catalog facet lookups degrade
to an empty catalog list without losing other filters.

**Catalog URL identity:** AEM writes catalog IDs, including before login.
The non-logged-in host and older links may carry names. Anonymous ES accepts both
through public `/categories` metadata and sends names to `/search.catalogNames`.
Resolve AEM numeric ID selections directly; do not make those links depend on
the bounded full-catalog enumeration used for legacy name lookup.
Keep name arrays intact (names may contain commas) and cache successful lookups
per endpoint, locale, and sorted ID set; evict failures for retry. Omitted private
IDs do not hide public siblings; if none resolve, return empty, never unfiltered.
Facet/search values use IDs for the synced AEM host and names for legacy hosts;
chip hydration and checked-state matching accept either. Only catalogs present
in `/filterableData.catalogNames` appear in the initial facets. The ES
search API still matches names, so same-name catalog disambiguation requires
backend support.

**Widget source values:** shared hooks pass authored `sourceDetails` unchanged.
ES normalizes only after logged-in delegation. Resolve authored catalog IDs before
names so renames/localization do not use stale labels; name-only sources remain
supported. Catalog IDs may be arrays; do not
nest them in the authenticated adapter. Missing anonymous source configuration
must not produce an unfiltered search; skills use `loSkillNames`.
Compatible with `staging_m47`'s CPRIME-127219 multi-select contract: source details
may also be a list of strings/objects. Preserve the list through shared hooks;
both adapters filter every selection, keeping legacy scalar values supported.

**Anonymous PRL:** apply account PRL filters only when the host explicitly sets
`useSyncedAccountData`; legacy hosts retain their prior search behavior. AEM sets
this flag in its host bridge and uses `getALMAccount()`, not an absent learner
account. Retain account feature gating and the `accountData` snapshot saved by Sync and
Publish, including consumption permissions and PRL criteria. Do not fetch
`account.json` at runtime to refresh these settings.

**Silent null on unknown `usageType`** (`APIService.ts` — `registerServiceInstance()`): If `getALMConfig().usageType` does not match any registered adapter key (`'aem-sites'`, `'aem-es'`, `'aem-commerce'`), `APIService.customHooks` stays `null` after init. No error is thrown at registration time. Every subsequent API call returns `undefined` or throws silently. Always verify `usageType` matches one of the three string literals.

**Adapter registration is module-load-time** (`ALMCustomHooks.tsx`, `CommerceCustomHooks.tsx`, `ESCustomHooks.tsx` — bottom of each file): Each adapter calls `APIServiceInstance.registerServiceInstance(type, instance)` when its module loads. You cannot swap adapters at runtime. Lazy imports of an adapter file delay registration and may cause null `customHooks` if an API call is made before the import resolves.

**ESCustomHooks delegates to ALMCustomHooks internally** (`ESCustomHooks.tsx` — `ALMCustomHooksInstance` import): The ES adapter holds a reference to `ALMCustomHooksInstance` and calls it for most methods. A breaking change in `ALMCustomHooks` method signatures can silently break the ES adapter even though ESCustomHooks implements the same interface.

**All three adapters must be updated simultaneously** (`ICustomHooks.tsx`): Adding a method to `ICustomHooks` without implementing it in all three adapters causes a TypeScript build error. Implementing in only one adapter compiles but causes a runtime throw when any other `usageType` is active. The method must exist in all three.

**CommerceCustomHooks uses `apolloClient` directly, not `useQuery`** (`CommerceCustomHooks.tsx` — `apolloClient.query()` calls): Queries are fired via `apolloClient.query()` outside React context. This bypasses React's render cycle — errors are not caught by React error boundaries. Handle promise rejections explicitly in Commerce adapter methods.
