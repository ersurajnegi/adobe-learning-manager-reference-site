# Modules Reference

## almLib/components/

Feature components mounted via AEM portals. Each lives in its own directory with `ComponentName.tsx`, `ComponentName.module.css`, `index.ts`.

| Component | Portal ID | Role |
|---|---|---|
| `ALMDialog` | n/a (shared) | Generic dialog wrapper used across features |
| `ALMFeedback` | n/a (shared) | Course feedback form (legacy) |
| `ALMFeedbackV2` | n/a (shared) | Redesigned feedback form |
| `ALMGoToTop` | n/a (shared) | Scroll-to-top button |
| `ALMLpLeaderBoard` | n/a (shared) | Learning path leaderboard |
| `ALMPopup` | n/a (shared) | Generic popup/tooltip container |
| `ALMRatings` | n/a (shared) | Star rating display + submission |
| `ALMSkills` | `user-skills-container` | User skills page portal |
| `ALMWidgetContainer` | dynamic | Wrapper for dynamic AEM widget slots |
| `ActiveFields` | `active-fields-container` | Extended profile fields portal |
| `Author` | `author-container` | Author dashboard portal |
| `Badges` | n/a (shared) | Gamification badge display |
| `CalendarWidget` | n/a (shared) | Calendar/schedule widget |
| `Catalog` | `catalog-container` | Learning catalog portal (search + browse) |
| `CategoryBrowser` | `category-browser-container` | Category navigation portal |
| `Common` | n/a (shared) | Shared sub-components (not a portal; 11 subdirs) |
| `Community` | `board-container` / `boards-container` | Community board page + board list portals |
| `CustomPages` | n/a (shared) | Custom AEM page components |
| `Footer` | `footer-container` | Site footer portal |
| `GamificationModal` | n/a (shared) | Gamification achievements modal |
| `Header` | n/a (shared) | Site header components |
| `Instance` | `instance-container` | Training instance/session page portal |
| `Masthead` | `masthead-container` | Top masthead/banner portal |
| `NavMenu` | n/a (shared) | Navigation menu sub-components |
| `NavigationBar` | `navigation-bar-container` | Primary nav bar portal |
| `Notifications` | `notification-container` | Notification tray portal |
| `Offline` | n/a (shared) | Offline state handling UI |
| `Portal` | n/a (utility) | Generic React portal utility component |
| `PrlPreferenceSection` | `user-recommendations-container` | Personalized recommendation preferences portal |
| `PrlWizard` | n/a (shared) | Personalized recommendation onboarding wizard |
| `SessionConflict` | n/a (shared) | Scheduling conflict resolution UI |
| `Sidebar` | n/a (shared) | Sidebar navigation component |
| `Social` | n/a (shared) | Social learning features |
| `StarRatingSubmitDialog` | n/a (shared) | Star rating submission dialog |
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
