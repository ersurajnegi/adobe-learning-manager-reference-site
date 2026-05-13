# Dev Setup & Workflows

## Prerequisites

- Node.js (version pinned in `ui.frontend/.nvmrc` — currently `v18.20.8`)
- Maven 3.x + Java 11 (for AEM build only)
- AEM 6.5+ instance (for full integration testing)

## Dev Commands (from `ui.frontend/`)

```bash
npm start          # Start dev server with hot reload (standalone React, no AEM)
npm run build      # Production build — outputs to ui.frontend/build/
npm test           # Run Jest test suite (non-interactive, --watchAll=false)
npm run coverage   # Run tests with coverage report
npm run prettier   # Auto-format all source files (run before every commit)
npm run check:tests  # Validate test file naming and structure conventions
```

## AEM Build (from repo root)

```bash
# Install to local AEM author instance
mvn clean install -PautoInstallPackage

# Install to local AEM publish instance
mvn clean install -PautoInstallPackagePublish
```

The Maven build compiles `ui.frontend/` first, then packages the output into AEM clientlibs via `ui.apps/`. You don't need the AEM build for component development — `npm start` is sufficient.

## Pre-Commit Requirement

Always run `npm run prettier` from `ui.frontend/` before committing. The CI pipeline enforces formatting — unformatted commits will fail the build.

## Test Conventions

- Test files go in `src/tests/` mirroring the source path: `src/almLib/components/Catalog/Catalog.tsx` → `src/tests/almLib/components/Catalog/Catalog.spec.tsx`
- Mock `@utils/global` before all imports in any test touching components that use `getALMConfig()` / `getALMObject()`
- Mock `CommerceContextProvider` as passthrough in non-commerce tests
- Test files use `.spec.tsx` or `.test.ts` suffix

## Translation Workflow

Translations live in `src/almLib/i18n/` and `src/i18n/`. String keys are accessed via `useIntl()` from `react-intl`.

To add a new string:
1. Add the key + English value to the base locale file
2. Add the key (value to be translated) to all other locale files
3. Use `intl.formatMessage({ defaultMessage: 'English text', id: 'key' })` in components

Do not hardcode user-visible strings in components — always go through `react-intl`.

## Run-Dev Workflow

`npm start` runs React in standalone mode using mock AEM config from `src/config/`. Portals mount into `public/index.html` stubs instead of real AEM DOM elements. This lets you develop components without a running AEM instance.

To test against a real AEM instance:
1. Run `mvn clean install -PautoInstallPackage` to deploy
2. Access the AEM author at `http://localhost:4502`
3. Navigate to the relevant AEM page to see the component in context
