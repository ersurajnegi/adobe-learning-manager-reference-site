# i18n — Architecture

## Summary

Single file module: `en_US.json` holds all 1300+ English UI strings in flat dot-notation format (`"alm.community.board.lowActivity": "Low Activity"`). This is the base locale file. All user-visible strings must exist here before being referenced in code. Two translation mechanisms exist in this codebase — older components use `GetTranslation()` from `utils/translationService.ts`; newer components use `useIntl()` from `react-intl`. Both read from the same `en_US.json` key namespace.

| File | Owns |
|---|---|
| `en_US.json` | All English UI strings; 1300+ keys; base locale file for all translations |

## Cross-Module Dependencies

| Dependency | What it provides | Breaks if absent |
|---|---|---|
| `utils/translationService.ts` | `GetTranslation(key)`, `GetTranslationsReplaced(key, replacements)`, `SetupAccountTerminologies()` | Older components display raw key strings instead of translated text |
| `react-intl` (npm) | `useIntl()` hook, `IntlProvider` — used by newer components | `intl.formatMessage()` calls throw; newer components break |

## Gotchas

**Missing key renders the key string as UI text — no error** (`utils/translationService.ts` — `GetTranslation()`, `en_US.json`): Both `GetTranslation('key')` and `intl.formatMessage({ id: 'key' })` silently return the raw key string if the key is absent from `en_US.json`. This produces visibly broken UI text (`"alm.catalog.filter.loType.label"` on screen) with no console error. Always add the key to `en_US.json` first, commit it, then reference it in code.

**`|||PLACEHOLDER|||` template syntax** (`en_US.json` — first template substitution entries): Template substitution uses `|||TOKEN|||` delimiters in translation values (e.g., `"alm.community.board.skills": "|||SKILL|||"`). These are replaced at runtime by `GetTranslationsReplaced(key, { SKILL: 'JavaScript' })`. Standard `intl.formatMessage()` uses ICU `{placeholder}` syntax instead. The two syntaxes are not interchangeable — calling `GetTranslationsReplaced` on a value with ICU `{placeholders}` will not substitute them.

**Two translation systems coexist** (`utils/translationService.ts`, `react-intl`): `GetTranslation()` is the older system; `useIntl().formatMessage()` is the newer. Both are in active use. When extending an existing component, match the system already used in that file. Do not mix both in the same component.

**Account-specific term overrides** (`utils/translationService.ts` — `SetupAccountTerminologies()`): Accounts can override display labels (e.g., "Course" → "Module"). `SetupAccountTerminologies()` is called once in `init()` and populates a runtime map that `GetTranslation()` consults. `useIntl()` does NOT apply account overrides — it returns the base `en_US.json` string. For strings that reference ALM entity types (Course, Learning Program, Certification), use `GetTranslation()` so overrides are respected.
