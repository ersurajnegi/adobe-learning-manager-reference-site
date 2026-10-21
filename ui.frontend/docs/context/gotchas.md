# Cross-Cutting Gotchas

Each entry: what breaks, why the fix must not be reverted, file + approximate line.

---

## Quick enrollment must resolve the learner's instance summary

`PrimeTrainingCardV2.tsx`: course quick Enroll and unenrolled Start fetch the instance summary on click, not while rendering cards. Catalog payloads do not expose a reliable course reservation flag; missing group dates do not mean reservations are disabled. Use the summary's `inReservedGroup` with `getEnrollmentWindowState`, and its personalized counts for the confirmation. Fetch conflicts before showing the confirmation; pass seat/waitlist content as `enrollmentInfo` to the conflict dialog so learners confirm only once. A failed/missing summary blocks enrollment with a retryable error. Cancellation, waitlisting, pending approval, and enrollment failure must never launch the player. Keep the selected instance in the session-conflict callback and release the in-flight guard on cancellation. Show a nonblocking result toast using the actual enrollment state, not the predicted seat availability.

`useConfirmationAlert` owns callbacks per hook instance and cancels the previous confirmation when another owner replaces it in the shared container. `PrimeAlertDialog` treats Escape/close as cancellation, but defers the trigger's close notification because Spectrum closes before invoking primary/secondary button actions. Keep both protections: otherwise a cancelled card can remain loading or a primary action can be mistaken for cancellation. Only ENROLLED/STARTED/COMPLETED outcomes show the enrolled tick.

`PrimeInstancePage` must fetch membership whenever an unenrolled instance has a group opening date, even if open-for-all has passed: a member's applicable group date can be later. Reuse a summary already fetched for classroom/VC counts. The overview keeps enrollment disabled while membership is unresolved. Locale initialization merges English defaults with the selected locale so newly added enrollment messages remain readable before translations arrive.

## 1. `getALMConfig is not a function` in tests

**`src/almLib/utils/global.ts` ~line 1**

`jest.mock('@utils/global', ...)` must appear **before all imports** at the top of any test file that uses a component calling `getALMConfig()` or `getALMObject()`. Jest hoists `jest.mock` calls, but only if they appear before the module imports that trigger the dependency. If you put the mock after an import that transitively calls `global.ts`, the real module runs first and the mock is too late.

```ts
// CORRECT — mock before imports
jest.mock('@utils/global', () => ({
  getALMConfig: () => ({ accessToken: 'test', usageType: 'default' }),
  getALMObject: () => ({ navigateToCatalogPage: jest.fn() }),
}));
import { render } from '@testing-library/react';
import MyComponent from '@components/MyComponent';
```

---

## 2. Portal silently fails to mount

**`src/App.tsx` ~line 66, `src/config/config.ts`**

If a portal-mounted component doesn't appear on page, the cause is almost always a missing AEM DOM target element — not a React error. React portals silently no-op if `document.querySelector(selector)` returns `null`. Check that the AEM page template includes the target element with the matching selector from `config.ts`.

---

## 3. State change in one portal not visible in another

**`src/almLib/store/reducers/`**

Data stored in component `useState` is scoped to that component tree (one portal). Portals are independent React roots — they don't share local state. Cross-portal data must go in Redux. If a state update in Portal A should affect Portal B, put it in a Redux reducer.

---

## 4. Commerce GraphQL hook throws in tests

**`src/almLib/contextProviders/` — CommerceContextProvider**

Apollo Client is only available inside `CommerceContextProvider`. Any hook that calls GraphQL will throw if the component is rendered outside this provider in tests. Mock the provider as a passthrough fragment in non-commerce tests:

```tsx
jest.mock('@contextProviders', () => ({
  ...jest.requireActual('@contextProviders'),
  CommerceContextProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
```

---

## 5. CSS module class not applied

**Per-component `*.module.css` files**

Using `import './X.css'` instead of `import styles from './X.module.css'` causes classes to be global (not scoped) and the generated class names won't match. Always use CSS Modules. The `styles.className` reference in JSX is what creates the scoped hash.

---

## 6. New API method breaks on backend switch

**`src/almLib/common/ALMCustomHooks.ts`, `CommerceCustomHooks.ts`, `ESCustomHooks.ts`**

`APIService` delegates to whichever adapter matches `getALMConfig().usageType` at init time. If you add a new method to only one adapter, calls to it succeed in dev (where `usageType` is usually `"default"`) but throw at runtime when a customer uses a different backend. Always add to all three adapters simultaneously.

---

## 7. `ALM_USER_PROFILE_UPDATED` event — do not rename

**`src/almLib/contextProviders/userContextProvider.tsx`**

`UserContextProvider` listens for the `ALM_USER_PROFILE_UPDATED` DOM event to trigger user state refresh. This event is fired by external AEM scripts outside this repo. Renaming it (even as a refactor) will silently break user profile refresh across all deployments.

---

## 8. `init()` must complete before API calls

**`src/almLib/utils/global.ts`**

`init()` in `global.ts` registers the active adapter and loads initial user state. Any API call made before `init()` completes will use an uninitialized `APIService` and fail silently or throw. Components should not call API methods during their initial render if `init()` might not have completed — check the loading state from `UserContextProvider`.
