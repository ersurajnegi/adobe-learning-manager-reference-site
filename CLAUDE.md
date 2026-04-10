# CLAUDE.md — Adobe Learning Manager Components

## Project Overview

Adobe Learning Manager (ALM) Components is a Maven multi-module AEM project with a React/TypeScript frontend. The frontend (`ui.frontend/`) is a self-contained npm project embedded in the broader AEM build.

## Repository Structure

```
├── core/              # Java OSGi services
├── ui.apps/           # AEM clientlibs (JS/CSS bundles, HTL components)
├── ui.frontend/       # React/TypeScript frontend (main working area)
│   ├── src/
│   │   ├── almLib/
│   │   │   ├── components/   # React components (ALM-prefixed, PascalCase)
│   │   │   ├── hooks/        # Custom React hooks
│   │   │   ├── utils/        # Utility functions
│   │   │   ├── store/        # Redux actions & reducers
│   │   │   ├── models/       # TypeScript interfaces/models
│   │   │   ├── contextProviders/
│   │   │   └── common/
│   │   └── tests/            # All test files live here
│   │       ├── components/
│   │       ├── hooks/
│   │       ├── utils/
│   │       ├── common/
│   │       └── store/
├── ui.config/
├── ui.content/
└── pom.xml
```

## Tech Stack

- **React** 17, **TypeScript** 4.5
- **Redux** 4 + react-redux 7
- **Apollo Client** 3 (GraphQL)
- **Adobe React Spectrum** 3 (UI components)
- **React Router DOM** 6
- **react-intl** 5 (i18n)
- **Jest** 29 + **@testing-library/react** 9
- **Webpack** 5, **Babel** 7
- **Node** 18 (see `.nvmrc`)
- **Maven** (parent build)

## Common Commands

All frontend commands run from `ui.frontend/`:

```bash
npm start           # Dev server
npm run build       # Production build + AEM clientlib generation
npm test            # Jest in watch mode
npm run coverage    # Coverage report
npm run prettier    # Format code
npm run check:tests # Lint test files for anti-patterns (CI-friendly, exit 1 on violations)
```

Full AEM build (from repo root):

```bash
mvn clean install -PautoInstallPackage        # Deploy to AEM Author
mvn clean install -PautoInstallPackagePublish # Deploy to AEM Publish
```

## Code Conventions

- **Components**: PascalCase with `ALM` prefix (e.g. `ALMSidebar`, `ALMFeedback`)
- **Hooks**: camelCase `use` prefix (e.g. `useALMContext`)
- **Utils**: camelCase files (e.g. `dateTime.ts`)
- **CSS**: CSS Modules per component (`ComponentName.module.css`)
- **Component file structure**:
  ```
  ComponentName/
  ├── ComponentName.tsx
  ├── ComponentName.module.css
  ├── ComponentName.utils.ts  (if needed)
  └── index.ts
  ```

## Testing Rules

Use `/test-rules` to load the full testing rules and guidelines for this project.

## Module Aliases (Jest + Webpack)

| Alias               | Resolves to                        |
|---------------------|------------------------------------|
| `@components`       | `src/almLib/components`            |
| `@hooks`            | `src/almLib/hooks`                 |
| `@utils`            | `src/almLib/utils`                 |
| `@almStore`         | `src/almLib/store`                 |
| `@contextProviders` | `src/almLib/contextProviders`      |
| `@common`           | `src/almLib/common`                |
| `@styles`           | `src/almLib/styles`                |
| `@models`           | `src/almLib/models`                |
