# utils — Architecture

## Summary

44 utility files covering: initialization, global object access, REST/JSON:API adapters,
translations, theme application, domain logic (LO, catalog, pricing, social), and mobile helpers.
The most critical file is `global.ts` — it owns `init()`, `getALMObject()`, `getALMConfig()`, and
all navigation/auth helpers. Everything else in utils is a leaf dependency; `global.ts` is required
by nearly every other module.

| File                     | Owns                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `global.ts`              | `init()`, `getALMObject()`, `getALMConfig()`, auth tokens, navigation, storage, theme init, event helpers, filter defaults                                                                                                                                                                                                                                                         |
| `translationService.ts`  | `GetTranslation()`, `SetupAccountTerminologies()`; account-specific term overrides                                                                                                                                                                                                                                                                                                 |
| `restAdapter.ts`         | Low-level HTTP; used by ALMCustomHooks for all Prime REST calls                                                                                                                                                                                                                                                                                                                    |
| `jsonAPIAdapter.ts`      | JSON:API response parser; converts `data`/`relationships`/`included` into flat objects                                                                                                                                                                                                                                                                                             |
| `lo-utils.ts`            | `PrimeLearningObject` helpers: enrollment state, completion, resource grading                                                                                                                                                                                                                                                                                                      |
| `catalog.ts`             | Catalog domain helpers: filter aggregation, `convertStringToObject()`                                                                                                                                                                                                                                                                                                              |
| `instance.ts`            | Instance helpers: `checkIfEnrollmentDeadlineNotPassed()`                                                                                                                                                                                                                                                                                                                           |
| `themes.ts`              | `InitThemeData()`, `GetTileColor()`, `GetTileImageFromId()`, dark theme detection                                                                                                                                                                                                                                                                                                  |
| `constants.ts`           | App-wide string constants (LO types, statuses, storage keys)                                                                                                                                                                                                                                                                                                                       |
| `price.ts`               | `canShowPriceFilter()`, price formatting                                                                                                                                                                                                                                                                                                                                           |
| `filters.ts`             | Filter state management utilities                                                                                                                                                                                                                                                                                                                                                  |
| `dateTime.ts`            | Date formatting and locale-aware display                                                                                                                                                                                                                                                                                                                                           |
| `timezoneUtils.ts`       | Timezone resolution for session scheduling                                                                                                                                                                                                                                                                                                                                         |
| `inline_svg.tsx`         | **Legacy, frozen.** Originally a 660 KB/154-export SVG icon library; kept unmodified on disk only for backward compatibility with any code that still imports directly from it (e.g. an external symlink consumer). All internal usage has been migrated to `icons/`. Do not add new icons here.                                                                                   |
| `icons/`                 | One file per icon, each a proper `SVGProps<SVGSVGElement>`-accepting component (e.g. `icons/PdfSvg.tsx` exports `PDF_SVG`), used as JSX: `<PDF_SVG />`. This is where new icons go — splitting each icon into its own file is what lets bundlers code-split icons per route instead of pulling a single monolithic file into every bundle (see the `inline_svg.tsx` gotcha below). |
| `template_icons_svg.tsx` | Icon definitions (164 KB); tile and category icons referenced by `themes.ts`. Same monolithic-file bundle-size problem as `inline_svg.tsx` had — a candidate for the same `icons/`-style split if it starts pulling into the wrong chunk.                                                                                                                                          |
| `mobileAppUtils/`        | Mobile-only: app constants, download helpers                                                                                                                                                                                                                                                                                                                                       |
| `widgets/`               | Widget base classes and widget-specific date/util helpers                                                                                                                                                                                                                                                                                                                          |

## Cross-Module Dependencies

| Dependency                     | What it provides                                                         | Breaks if absent                                      |
| ------------------------------ | ------------------------------------------------------------------------ | ----------------------------------------------------- |
| `window.ALM` (set by AEM host) | `getALMConfig()`, `getALMUser()`, navigation callbacks, extension checks | `getALMObject()` returns undefined; entire app breaks |
| `@models`                      | `PrimeConfig`, `PrimeUser`, `PrimeLearningObject` types used throughout  | TypeScript build fails                                |

## Gotchas

**`init()` ordering: `SetupAccountTerminologies` must run before any `GetTranslation()` call**
(`global.ts` — `init()`, `translationService.ts` — `SetupAccountTerminologies()`): `init()` calls
`SetupAccountTerminologies(account.accountTerminologies)` after fetching the account. If any code
calls `GetTranslation()` before `init()` completes, account-specific term overrides are missing and
the default English string is used. In practice this means components must not call translation
utilities at module load time — only inside render or effects.

**`init()` auto-runs at module load unless `window.initNotNeeded === true`** (`global.ts` —
module-level `!getWindowObject().initNotNeeded && init()` call): The module executes `init()` as a
side effect when imported. In test environments, set `window.initNotNeeded = true` before importing
any module that transitively imports `global.ts`, or mock `@utils/global` entirely to avoid the REST
call to `getALMUser()`.

**`getALMObject()` assumes the host has set `window.ALM` before module load** (`global.ts` —
`getALMObject()`): There is no guard — if `window.ALM` is absent, `getALMObject()` returns
`undefined` and the first property access throws. AEM sets `window.ALM` via a synchronous script
before React boots. In non-AEM test environments this must be mocked.

**`InitThemeData` depends on `customizationUrl` injection completing** (`global.ts` — `init()`,
`themes.ts`): `init()` passes `getALMConfig().widgetConfig?.customizationUrl` to
`ApplyInjectables()` before calling `InitThemeData()`. If the customization URL fetch is
asynchronous and hasn't resolved, `InitThemeData` runs with incomplete theme overrides. Do not call
`InitThemeData` independently — let `init()` control the sequence.

**`translationService.ts` plural/singular parsing uses a custom delimiter** (`translationService.ts`
— `GetTranslation()`): Translation strings use `|||...|||` for plural and `||...||` for singular
variants. These are parsed by regex inside `GetTranslation()`. Adding strings with `|||` or `||` as
part of their normal content will corrupt the plural/singular split.

**`lo-utils.ts` constants vs. `constants.ts`** (`lo-utils.ts`, `constants.ts`): Both files export
string constants for LO types (`COURSE`, `CERTIFICATION`, etc.). `lo-utils.ts` re-exports some from
`constants.ts` but also defines its own. Import from `lo-utils.ts` when working with LO-specific
logic; import from `constants.ts` for app-wide constants. Mixing the sources can cause
duplicate-declaration lint warnings.

**A single monolithic icon file defeats route-based code splitting in downstream symlink consumers**
(`inline_svg.tsx`, `icons/`): `almLib` is consumed by other apps via a filesystem symlink; those
apps do their own route-level lazy loading. A bundler's minimum chunk-placement unit is a whole
file, not an individual named export — so as long as ALL 154 icons lived in one `inline_svg.tsx`
file, the moment any eagerly-mounted component (e.g. shell/nav) used even one icon, the bundler
pulled the entire 660 KB file into the main chunk, regardless of which icons were only used by
rarely-visited lazy routes. Splitting into one file per icon (`icons/`) lets each icon land in
whichever chunk actually needs it. `inline_svg.tsx` itself is left untouched (not deleted, not
turned into a re-export barrel) purely for backward compatibility with anything still importing it
directly; it has zero internal importers left in this repo. Icons in `icons/` accept
`SVGProps<SVGSVGElement>` and are used as JSX components (`<PDF_SVG />`), not called as plain
functions (`PDF_SVG()`) — the one exception is a couple of plain `.ts` (non-`.tsx`) call sites that
can't contain JSX syntax, which keep the old function-call form; those icons' whole-props-object
parameter defaults to `{}` specifically so a zero-arg call doesn't crash on destructuring
`undefined`. A one-off codemod under `scripts/codemods/` (`split-inline-svg.js`,
`migrate-icon-callsites.js`, `migrate-icon-test-mocks.js`) performed this migration and is kept for
`template_icons_svg.tsx` if it needs the same treatment later.
