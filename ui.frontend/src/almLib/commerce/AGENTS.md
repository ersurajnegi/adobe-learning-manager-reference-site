# commerce — Architecture

## Summary

GraphQL query definitions for the Adobe Commerce (Magento) backend. This module contains only query strings — no business logic. It is consumed exclusively by `CommerceCustomHooks.tsx` in `common/`. The rest of the application is unaware of this module; all commerce behavior is encapsulated behind the `ICustomHooks` interface via the adapter pattern.

| File | Owns |
|---|---|
| `commerce.gql.ts` | All GraphQL query and mutation strings for the Commerce backend |
| `index.ts` | Re-exports the queries from `commerce.gql.ts` |

**Queries defined in `commerce.gql.ts`:**

| Query / Mutation | Purpose |
|---|---|
| `GET_COMMERCE_TRAININGS` | Paginated product search; returns ALM-prefixed attributes (`almskill`, `almlotype`, etc.) alongside Commerce price data |
| `GET_COMMERCE_FILTERS` | Fetches available filter options from Commerce `customAttributeMetadata` |
| `GET_MAX_PRICE` | Single product query sorted by price DESC; used to initialize the price range filter upper bound |
| `ADD_PRODUCTS_TO_CART` | Cart mutation; adds a product by SKU and cart ID |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `@common` — `CommerceCustomHooks.tsx` | The only consumer of these queries | Module is dead code if `CommerceCustomHooks` doesn't import it |
| `@contextProviders` — `CommerceContextProvider` | Apollo client that executes the queries | `apolloClient.query()` throws |

## Gotchas

**Commerce product attributes use ALM-prefixed names** (`commerce.gql.ts` — `GET_COMMERCE_TRAININGS` query fields): Commerce products store ALM metadata as custom attributes: `almskill`, `almtags`, `almdeliverytype`, `almlotype`, `almduration`, `almauthor`, etc. These are not standard GraphQL fields — they are Commerce custom attributes. When adding a new ALM filter that needs Commerce support, the attribute must exist in Magento's catalog, and the query must include its field and its `customAttributeMetadata` entry.

**Filter mapping is maintained in `CommerceCustomHooks`, not here** (`common/CommerceCustomHooks.tsx`): The conversion between ALM filter names (e.g., `loTypes`, `skillName`) and Commerce attribute codes (e.g., `almlotype`, `almskill`) lives in `CommerceCustomHooks.tsx` via `ALMToCommerceTypes` map. If a new filter is added to the ALM side without updating this map, the filter silently drops — Commerce receives no matching attribute filter.

**Cart ID is stored in `localStorage`, not in React state** (`common/CommerceCustomHooks.tsx` — `CART_ID` storage key): Cart persistence relies on `setItemToStorage('CART_ID', ...)` / `getItemFromStorage('CART_ID')`. Cart state is not in Redux. A component that needs to display cart count must read directly from storage or trigger a cart refresh — there is no Redux subscription for cart changes.

**SKU format differs from ALM training ID format** (`utils/global.ts` — `getSkuId()`): ALM training IDs (e.g., `course:12345_1`) are converted to Commerce SKU format by `getSkuId()` in `global.ts` before being passed to `ADD_PRODUCTS_TO_CART`. Passing a raw ALM training ID to the mutation will cause a "product not found" error in Commerce with no descriptive message.
