# Modules Reference

## almLib/components/

Feature components mounted via AEM portals. Each lives in its own directory with `ComponentName.tsx`, `ComponentName.module.css`, `index.ts`.

| Component | Portal ID | Role |
|---|---|---|
| `ALMDialog` | — | Generic dialog wrapper used across features |
| `ALMFeedback` | — | Course feedback form (legacy) |
| `ALMFeedbackV2` | — | Redesigned feedback form |
| `ALMGoToTop` | — | Scroll-to-top button |
| `ALMLpLeaderBoard` | — | Learning path leaderboard |
| `ALMPopup` | — | Generic popup/tooltip container |
| `ALMRatings` | — | Star rating display + submission |
| `ALMSkills` | `user-skills-container` | User skills page portal |
| `ALMWidgetContainer` | dynamic | Wrapper for dynamic AEM widget slots |
| `ActiveFields` | `active-fields-container` | Extended profile fields portal |
| `Author` | `author-container` | Author dashboard portal |
| `Badges` | — | Gamification badge display |
| `CalendarWidget` | — | Calendar/schedule widget |
| `Catalog` | `catalog-container` | Learning catalog portal (search + browse) |
| `CategoryBrowser` | `category-browser-container` | Category navigation portal |
| `Common` | — | Shared sub-components (not a portal; 11 subdirs) |
| `Community` | — | Community feature components |
| `CustomPages` | — | Custom AEM page components |
| `Footer` | `footer-container` | Site footer portal |
| `GamificationModal` | — | Gamification achievements modal |
| `Header` | — | Site header components |
| `Instance` | `instance-container` | Training instance/session page portal |
| `Masthead` | `masthead-container` | Top masthead/banner portal |
| `NavMenu` | — | Navigation menu sub-components |
| `NavigationBar` | `navigation-bar-container` | Primary nav bar portal |
| `Notifications` | `notification-container` | Notification tray portal |
| `Offline` | — | Offline state handling UI |
| `Portal` | — | Generic React portal utility component |
| `PrlPreferenceSection` | `user-recommendations-container` | Personalized recommendation preferences portal |
| `PrlWizard` | — | Personalized recommendation onboarding wizard |
| `SessionConflict` | — | Scheduling conflict resolution UI |
| `Sidebar` | — | Sidebar navigation component |
| `Social` | — | Social learning features |
| `StarRatingSubmitDialog` | — | Star rating submission dialog |
| `TrainingOverview` | `training-overview-page` | Training detail page portal |
| `UserProfile` | `profile-page-container` | User profile page portal |
| `Widgets` | `home-page-widgets` | Home page widget grid portal |

## almLib/ Sub-packages

| Package | What it owns |
|---|---|
| `common/` | APIService facade; three adapter implementations (ALMCustomHooks, CommerceCustomHooks, ESCustomHooks); shared Alert/Confirmation components |
| `contextProviders/` | React Context providers: AppContext, UserContext, CommerceContext, DeviceContext, CustomPageContext, DialogContext |
| `hooks/` | Domain-specific custom hooks: useFocusTrap, useJobAids, widget hooks |
| `models/` | TypeScript interfaces: PrimeModels.ts (API shapes), CustomPages.ts, etc. |
| `store/` | Redux setup: state.ts (state shape), reducers/, actions/, APIStore.ts |
| `styles/` | Global stylesheets: variables.css (design tokens), shared base styles |
| `utils/` | 34 utility files: global.ts (getALMObject/getALMConfig), constants.ts, dateTime.ts, catalog.ts, lo-utils.ts, translationService.ts, etc. |
| `commerce/` | Commerce-specific integration modules |
| `i18n/` | Internationalization setup |
| `assets/` | Static assets (icons, images) |
