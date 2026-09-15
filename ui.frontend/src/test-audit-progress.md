# Test Audit Progress

**Scope** `ui.frontend/src`  ·  **Tests** `ui.frontend/src/tests`  ·  **Runner** jest + RTL 9.5 + @testing-library/user-event v7.2.1 (synchronous)
**Progress** 144 / 251 spec files  ·  **Mapping** import-based (name-matched SUT); full map in `ui.frontend/.test-audit/spec-area-mapping.md`
**Last updated** 2026-09-13

> Read discipline: only files opened this session are judged. Flakiness assessed statically (no suspects found in the audited subset → no suite run performed).

## ▶ How to resume this audit (after a context reset or in a new session)

This ledger is the source of truth and lives in the repo, so it survives session resets. To continue:

1. In a new session, invoke the **`react-test-effectiveness`** skill (or say _"resume the test audit"_).
2. The skill reads this file, treats every `[x]` in the **Resume checklist** below as done (does not re-audit), and continues at the **first `[ ]`**.
3. Audit that area **production-code-first**, then its specs (see the skill's read-discipline). Record verdicts + per-file findings the same way (group summary table → one detail table per spec).

**Durable tooling** (git-ignored, survives resets) lives in `ui.frontend/.test-audit/`:
- `gen-ledger.js` — regenerates THIS file from the `auditedGroups` data + the resume checklist. Run: `node ui.frontend/.test-audit/gen-ledger.js`. Add each newly-audited area as an entry in its `auditedGroups`/`DONE` set, then re-run.
- `mapping2.json` — the import-based spec→area map (data behind the checklist).
- `spec-area-mapping.md` — human-readable version of that map.
- `build-mapping.js` — rebuilds `mapping2.json` from source imports if lost: `node ui.frontend/.test-audit/build-mapping.js`.

_If the tooling is ever missing, you can also just edit this markdown directly: tick the `[ ]` boxes and append a findings block. The generator is a convenience, not a dependency._

---

## Effectiveness by area

| Area | Spec files | Est. protected-branch | Verdict |
|------|-----------:|----------------------:|---------|
| components/TrainingOverview | **21 / 21 ✓** | ~72% | Small/mid components strong→exemplary; the 3 large orchestrators under-tested (CourseOverview WEAK) |
| almLib/common | **7 / 7 ✓** | ~38% | Alert widgets + AkamaiCustomHooks strong→exemplary; the 3 API adapters (ALM/Commerce/ES) each leave roughly half their surface — above all `getFilters` — completely untested, and `APIService.ts` (no spec at all) has zero real coverage of its own dispatch logic |
| almLib/components/ALMDialog | **1 / 1 ✓** | ~55% | Core dialog behavior (overlay/height/sticky/scroll-lock) solidly tested; `ALMDialogHelper.ts` (no spec of its own) has most of its class-lookup branches only partially sampled, and the closing-vs-opening animation swap — the component's defining feature — is never actually asserted |
| almLib/components/ALMFeedback | **3 / 3 ✓** | ~40% | `PrimeFeedbackDialog`/`PrimeFeedbackForm` STRONG (33 + 14 tests); `FeedbackUtil`'s 3 `emit*` side-effect functions untested in isolation; `PrimeFeedbackWrapper.tsx` (427L notification-polling orchestrator, no spec at all) has zero coverage |
| almLib/components/ALMFeedbackV2 | **6 / 6 ✓** | ~67% | Best-tested area so far — all 4 question components + renderer dispatcher + `FormRenderer` extensively covered, incl. exact-pixel responsive boundaries; `getErrorMessagehandler` (no spec) never invoked by any test; `FormRenderer`'s focus-on-mount effect is dead in every test because the mocked `Form` doesn't forward the ref |
| almLib/components/ALMGoToTop | **1 / 1 ✓** | ~100% | CLEAN — tiny component, exact-boundary scroll-threshold testing (300 hidden / 301 shown), debounced listener add/remove with the exact function reference, click-to-scroll all asserted; no gaps found |
| almLib/components/ALMLpLeaderBoard | **2 / 2 ✓** | ~80% | Item component EXEMPLARY; parent's 3-way display-mode state machine (NONE/ALL_LEARNERS/TOP_LEARNERS) thoroughly covered incl. both empty-leaderboard sub-conditions; tie-rank separator styling, empty-`gamificationRules` branch, and a leaked `getWidgetConfig` mock (test-hygiene risk) are gaps |
| almLib/components/ALMPopup | **1 / 1 ✓** | ~45% | Click-outside handling EXEMPLARY (7 tests, every guard sub-condition); the entire trigger-relative positioning effect (`getPositionStyles` — direction/top-bottom/left-right-center math) is completely untested despite a `getBoundingClientRect` mock set up for exactly that purpose; the no-`direction` fallback references CSS classes (`almDialogCenter`/`almDialogBottom`) that look like a copy-paste bug from `ALMDialog` and would never be caught since no test omits `direction` |
| almLib/components/ALMRatings | **1 / 1 ✓** | ~95%\* | STRONG on everything actually rendered (interactive 5-star mode, avg-display, i18n, a11y all thoroughly tested) — but the entire half-star/full-star `numFullStars`/`numHalfStars`/`numEmptyStars`/`template` computation (the `decimalRating > 0.8`/`> 0.2` branching) is dead code, never referenced by any render path, so no test could ever meaningfully protect it |
| almLib/components/ALMSkills | **3 / 3 ✓** | ~38% | `ALMSkillComponent.utils.ts` EXEMPLARY (every function + branch hit); `ALMSkillComponent.tsx` ADEQUATE — mode/tab structure well covered but the entire tooltip-formatting cluster (`getSkillLevelName`/`getFormattedSourceString`/`getCreditsPercent`/`populateUserSkillInterestLevelData`) is dead in every test, plus deselect/ADD-mode-save/PRL-empty-items paths; `ExternalSkillGraphComponent.tsx` WEAK — only mount/structure asserted, the entire interactive 3D graph (canvas click/hover selection, search+typeahead, keyboard nav, account-toggle refetch, node add/remove) is unexercised |
| almLib/components/ActiveFields | **1 / 1 ✓** | ~33% | `ActiveFieldsContainter.tsx` itself ADEQUATE (14 tests: init-map both branches, field-update merge, switch on/off, save gating); but its child `ALMActiveFields.tsx` — the component that actually renders the text/dropdown/multi-value-switch fields — is entirely mocked away and has **no spec of its own anywhere in the repo**, so 100% of its render logic (showTextField/showDropdown/isMultiValuedTextField/hasPredefinedMultiValues branching, `dropDownValue()`) is unprotected |
| almLib/components/Author | **1 / 1 ✓** | ~60% | `PrimeAuthorPage.spec.tsx` (21 tests) covers authorType derivation, avatar/name for both internal/external authors, list-vs-tile rendering, empty/loading states, sort picker (desktop) vs sort icon (mobile), view-toggle, back button, and the feedback wrapper — but the entire mobile sort-dialog `ListBox` subsystem (open-on-click, both `onSelectionChange` branches), the `containsSubstr`-true authorId query-string-split path, and the `navigateToLOPage`/`handleLoEnrollment` card-callback wiring are all unexercised |
| almLib/components/Badges | **3 / 3 ✓** | ~65% | `BadgeList`/`Badges` (BadgesPage) STRONG→EXEMPLARY — mobile-visibility, URL construction, download-count aria/text swap, and the loading/list/empty three-way branch (incl. `rerender` transitions) all solidly covered; `BadgeElement` ADEQUATE — good branch breadth (achieved/in-progress, mobile-checkbox-hidden, course-vs-skill navigation, num increment/decrement) but 7 of 22 tests wrap their key assertion in `if (element) {...}`, silently no-op-ing rather than failing if the target ever isn't found, and the split-based `renderBadgeTypeText` sentence assembly is never meaningfully verified against a realistic (non-identity) translation string; `Badgr.tsx` has no spec but appears unused/orphaned (not imported anywhere outside its own directory, marked "Please Do not use this Component") |
| almLib/components/CategoryBrowser | **1 / 1 ✓** | ~40% | Navigation/query-string building (`navigateToCatalog`'s catalog/skill/tag filter joining, incl. empty and multi-value cases) is thoroughly tested (5 of 9 tests) — but the carousel's entire scroll mechanic (`scroll()`'s left/right index tracking, `disableLeftScroll`/`disableRightScroll` toggling, `getScrollOffset()` DOM measurement) is never exercised, and the fixture's 2-category list never exceeds `ELEMENTS_IN_VIEW` (hardcoded to the `carouselWidth≥900` value of 3 via a fixed `offsetWidth:1000` mock), so the "there's more to scroll" (`disableRightScroll=false`) branch — the main real-world case for this component — never triggers in any test |
| almLib/components/Catalog | **13 / 13 ✓** | ~65% | Small/mid filter components (`PrimeCheckBox`, `PrimeSelectedFiltersList`, `PrimeCatalogFilterListItem`) EXEMPLARY (each also has a **duplicate spec file in two different test directories** testing the exact same production component); `PrimeCatalogFilters`/`Mobile`/`Search`, `PrimeTrainingCard`, `PrimeTrainingList`, `PrimeTrainingsContainer`, `PrimeCatalogContainer` all STRONG on structure; ~~`PrimeTrainingCardV2.helper.ts` (326 lines, 19 exported functions incl. `canStart`, `handleRedirectionForLoggedIn`, `getActiveInstance`) has no spec anywhere and is wholesale-mocked by the card's own spec — zero real coverage~~ — **FIXED**: new `PrimeTrainingCardV2.helper.spec.ts` (81 tests) covers all 19 functions un-mocked, incl. `canStart`'s 5-condition gate and `handleRedirectionForLoggedIn`'s per-loType routing; 9/9 mutation claims agree (`Validate_audit/claims-trainingcardv2-helper.json`); `PrimeTrainingCardV2.tsx` itself now STRONG (65 tests, 2 skipped — click-handler dispatch closed and mutation-validated via `fixing-react-test-gaps`; the 2 skipped rows are blocked on real production bugs, not test gaps: `actionText`'s useMemo missing `isEnrollExtensionPresent` in its deps, and the extra-actions outside-click effect's stale-ref deps); `PrimeCatalogContainer`'s own ~90-line `getSelectedFilters` filter-chip-building logic is 100% dark because `getQueryParamsFromUrl` is mocked to `{}` in every one of its 44 tests; `PrimeCatalogFiltersMobile.tsx` has a confirmed ~60-line dead-code `useMemo` (`selectedFiltersForDialog`) that's computed but never rendered |
| almLib/components/Common | **8 / 8 ✓** | ~72% | All 8 spec'd components (`ALMBackButton`, `ALMLoader`, `ALMImage`, `ALMTooltip`, `ALMErrorBoundary`, `ALMEffectivenessDialog`, `ALMCustomPicker`, `AlmModalDialog`) are CLEAN→EXEMPLARY — every meaningful branch (incl. tricky ones like the floor-percentage math in `ALMEffectivenessDialog` and the no-op-on-no-match guard in `ALMCustomPicker`) is directly asserted. The area's one real gap is structural: **`ALMExtensionIframeDialog.tsx` (134 lines — `postMessage` JWT-token handling, invoke-point/enroll-result branching, mobile-vs-desktop iframe sizing) is actively used by `ALMFooter`, `PrimeInstancePage`, and `PrimeTrainingPage`, but has no spec anywhere.** `StickyActionBar.tsx` (8-line style wrapper, no branches) also has no spec but is too trivial to matter |
| almLib/components/CustomPages | **8 / 8 ✓** | ~50% | The 8 spec'd components are mostly EXEMPLARY→STRONG (`ALMCategoryCard`, `ALMIframeWidget`, `ALMStripWidgetHeader` fully covered; `ALMCategoryWidget`/`ALMCoursePathWidget`/`ALMCustomPage` STRONG with real but narrow gaps, incl. `ALMCoursePathWidget`'s entire card-interaction callback surface — bookmark/enroll/name-click dispatch by loType — being unexercised since the mocked card never invokes those props); **`widgetRegistry.spec.ts` is WEAK — only 1 of the 11 registered widget-type mappings is verified**, and the "unsupported type" `console.warn`+`undefined` fallback branch is untested. Far more consequential: **6 of 13 production components in this area have no spec at all**, several with real branching logic — `ALMCustomWidgetRenderer.tsx` (the widget-dispatch mechanism every custom page routes through, with 3 distinct error branches), `ALMHtmlWidget.tsx` (renders arbitrary widget HTML through `DOMPurify.sanitize`), `ALMLayout.tsx` (the recursive row/column layout renderer), and `ALMRecommendationsWidget.tsx`+`recommendations.helper.ts` (492 lines — a dual-mode AOI-vs-legacy recommendation engine with its own pagination/filtering state machines) are all completely unprotected |
| almLib/components/ExternalLearning | **6 / 6 ✓** | ~68% | Utility/hook-facing files (`externalLearningDetailUtils`, `ExternalLearningBreadcrumb`, `ExternalLearningFormFields`) are EXEMPLARY — the last has ~90 tests covering an unusually intricate date-range/min-date validation matrix down to precedence ordering. But the two page-level orchestrators split sharply: `PrimeExternalLearningDetailContainer` is STRONG (32 tests) while **`PrimeExternalLearningAddForm` is WEAK — its 5 tests cover only a Provider-locale prop, leaving a security-relevant access-denial gate (`canAddExternalLearning`), the entire submit-confirm flow, and mobile/desktop layout switching completely unexercised**. Worse, **`InlineEditForm.tsx` (149 lines) — the edit-flow's near-identical counterpart to that same untested submit-confirm flow — has no spec anywhere**, nor does `AttachmentPreviewDialog.tsx` (111 lines, the actual preview-modal rendering). Net effect: both the add-flow and the edit-flow's core submission logic for external learning are essentially unprotected, even though the form-field rendering they both depend on is exhaustively tested |
| almLib/components/Channels | **1 / 1 ✓** | ~75% | `RecordingDetailView.spec.tsx` (27 tests) thoroughly covers breadcrumb nav, hero banner (pattern precedence/accent/watched badge), watch/like/stats, and the full comment thread (post/Enter/paginate/loading/empty/unavailable/error) — gaps are the `canLike:false` term in isolation, the `resolvedPostId` 3-way fallback's middle case (`recording.postId` used when `stats.postId` is absent), and `isPosting`-disables-the-comment-UI |
| almLib/components/CalendarWidget | **1 / 1 ✓** | ~10% | **Weakest suite audited this session.** 1484-line component (month grid generation, keyboard nav, filtering, per-session detail view, multi-day session date-splitting) has only 20 tests, and roughly half of them are near-duplicate stubs whose names promise behavior they never exercise — all 6 "Filter Functionality" tests, both "Links Disabled" tests, and the "Custom Page Mode" tests never click/toggle anything they claim to and instead re-assert that the (always-rendered) filter button / `nextMonth` button / `role="complementary"` element exists; `isCustomPage` defaults to `false` module-wide and is never forced `true`, so the entire custom-page header branch is untested despite a describe block naming it; the 4 "Month Navigation" tests only assert `getCPrimeCalendarData` `toHaveBeenCalled()` — which is already true from the initial-mount fetch before any click — so they would pass even if the next/prev buttons were completely disconnected. Real protection exists only in "Component Rendering" (5 tests, incl. one genuinely strong `it.each` ARIA-grid-parity check) |
| almLib/components/Community | **29 / 29 ✓** | ~76% | The community board/post/comment/reply system (~28 components). Mostly EXEMPLARY/STRONG with three confirmed production bugs the suite doesn't catch: a broken certification-URL regex (`LinkPreview`), a copy-pasted wrong-prop guard (`ObjectActions`), and a skill-filter visibility guard that only handles `undefined` (not `''`/`,,,`/whitespace) — the last one masked by 3 vacuous assertions that `resetMocks: true` silently defanged. Recurring minor pattern: the "no results found → shows 'No' label" branch of the search-count handler is untested in every container that has one (`BoardList`, `Posts`) |
| almLib/components/Footer | **1 / 1 ✓** | ~60% | ADEQUATE — 16 tests give solid coverage of the styling toggle, link click, disableLinks, and extension-dispatch branches, but the component imports `DOMPurify` and never calls `.sanitize()` before injecting raw HTML via `dangerouslySetInnerHTML` (the spec's own dompurify mock is dead code); the separator CSS-class ternary, the extension button's `disabled` attribute, and an unmatched extension `launchType` are also unasserted |
| almLib/components/GamificationModal | **1 / 1 ✓** | ~50% | ADEQUATE — small file; core points/congrats/image render, leaderboard-link toggle, and both click handlers (Awesome-close, leaderboard-navigate) solidly tested; the 3 misses are peripheral: `DialogContainer`'s native `onDismiss` (ESC/backdrop) is never triggered, and the `themeData?.`/`widgetConfig?.` undefined-fallback paths are unexercised |
| almLib/components/Header | **1 / 1 ✓** | ~75% | STRONG — 22 meticulous tests cover logo/name styling combos, search submit/clear guards (present+absent), children toggle, and JSON-parse-throws; gaps are the SEARCH-page search-text-preserving effect branch (mock always returns non-SEARCH), the neither-LOGO-nor-NAME styling edge case, and one test whose assertion targets the wrong mock (`mockNavigateToCatalogPage` instead of `mockNavigateToCustomPage`) |
| almLib/components/Instance | **4 / 4 ✓** | ~70% | STRONG on the 3 leaf components (`PrimeInstanceItem`/`CardMobile`/`Card` — seat/date/location/progress/instructor/extension branches all well tested); WEAK on the `PrimeInstancePage` orchestrator — sorting, extension-iframe dispatch, the view-toggle buttons, and the language-dropdown/price-gating effects are almost entirely unexercised because the hooks/utils driving them are hardcoded in the mocks to always bypass those branches |
| almLib/components/Masthead | **1 / 1 ✓** | ~15% | WEAK — 5 render-only smoke tests against a 758-line carousel; every test supplies exactly one IMAGE masthead, so multi-slide rendering, arrow/dot click navigation, swipe, keyboard nav, video playback, Brightcove script loading, and real announcement-to-masthead mapping are all unexercised |
| almLib/components/NavMenu | **1 / 1 ✓** | ~55% | ADEQUATE — `isItemActive`'s 7-branch active-state logic and `navigateToItem`'s 4 dispatch branches are exemplary (26 tests total); but the entire responsive overflow ("More" dropdown + nested-submenu positioning) is silently dead code in this spec because the real `setTimeout(100)`+`requestAnimationFrame` that recalculates `visibleCount` never fires without fake timers, so `overflowItems` stays empty in every test — plus a real, comment-documented bug (pageId sub-items can never get their own `dropdownItemSelected` highlight) that's flagged in a code comment but never turned into an actual assertion |
| almLib/components/NavigationBar | **1 / 1 ✓** | ~68% | ADEQUATE — `showLogo`/`showOrgName`'s 3-way styling logic, all 4 link hrefs, registration-URL wiring, and the full mobile-menu open/close cycle are all solidly tested (19 tests); but `setActiveButtonCss`'s entire border-highlight effect (and the `setActiveTab` mount/route-change trigger for it) is structurally unverifiable because the test's `getElementById` mock returns a fresh throwaway `<div>` on every call instead of the real rendered node — plus opening the mobile menu creates duplicate `id="home"`/`id="catalog"` elements that no test ever exercises together |
| almLib/components/Notifications | **5 / 5 ✓** | ~65% | Mixed — `PrimeNotificationList`/`PrimeNotificationContainer` STRONG (loading/empty/polling/click-outside all thoroughly tested); `PrimeAnnouncementContainer`/`PrimeNotificationItem`/`PrimeNotificationText` ADEQUATE — the dialog's own dismiss behavior, the icon-selection switch's 4 non-announcement branches, and `PrimeNotificationText`'s entire "reversed placeholder order" code path are all unexercised; two genuinely dead (unreachable) keyboard/effect handlers found along the way |
| almLib/components/PrlPreferenceSection | **4 / 4 ✓** | ~85% | STRONG-to-EXEMPLARY — the best-tested area so far (80 tests across 4 files); `PrlPreference` and `PrlPreferenceSection` in particular exercise nearly every conditional (mobile/desktop × edit/view × levels-enabled combos, save enable/disable logic, success/error/loading save flow) with exact-value assertions rather than presence checks; the few real gaps are `getLevelString`'s label-text differentiation (switch runs but its output is never asserted), an `isEmptyJson({})` true-branch never exercised in `PrlChips`, and the window-`resize` listener effect in `PrlPreferenceSection` (only initial viewport is ever set, never a live resize) |
| almLib/components/PrlWizard | **1 / 1 ✓** | ~45% | WEAK — the init/`getData` lifecycle (show/cannot-show/error, reload-event re-init, cleanup) is solidly tested, but every test drives the same 2-step products→roles happy path with both criteria always enabled; the entire LEVELS wizard step, the back button, all 4 chip add/remove handlers, `updateLevel`, and the products-only/roles-only step-indicator variants are never reached by any of the 13 tests |
| almLib/components/SessionConflict | **1 / 1 ✓** | ~95% | CLEAN — a small async "component" (called directly, not rendered) with no real conditional logic beyond a list `.map` and a `setTimeout` delay; both are precisely tested, including the exact-boundary delay timing (499ms vs. 500ms) |
| almLib/components/Sidebar | **1 / 1 ✓** | ~78% | STRONG — 20 tests thoroughly cover navigation dispatch (incl. missing-method guards), active-state detection, and submenu hover show/hide/click-close; gaps are the parent item's own `menuLinkSelected` CSS class when a *child* route matches (never asserted via className, only the child's own state is checked), submenu positioning/scroll-reset, and `showIcons={false}` (never tested at the component level) |
| almLib/components/Social | **3 / 3 ✓** | ~65% | Mixed, and the whole area is dead code — all 3 spec'd files (plus 3 more with no spec) are headed "Please Do not use this Component" and confirmed unimported anywhere else in `almLib`. `SectionLine` is EXEMPLARY; `RightSideBar`'s tests only check section-header visibility for the follow/leaderboard sections, missing a real bug where those two `<Section>` calls never pass a `data` prop, so their item lists are silently always empty regardless of `followData`/`leaderBoard` content; `LeftSideBar` has a dead `keyPressHandle` (never wired to `onKeyDown`) and an unasserted hover-class DOM side effect |
| almLib/components/StarRatingSubmitDialog | **1 / 1 ✓** | ~90% | EXEMPLARY — unchanged/changed rating gating, submit success (incl. exact 5-second auto-hide and post-hide rating restoration), and submit-error paths are all precisely tested; the only gaps are the `rating` falsy (`0`) edge case and an `errorOnSubmit` state that's set on error but never actually read/rendered anywhere (dead state) |
_Estimate = MEANINGFULLY-PROTECTED ÷ (all meaningful branches − cannot-determine), by reading not instrumentation._

## Findings

_Verdict scale: EXEMPLARY > STRONG > ADEQUATE > WEAK. `Rm` = removable/no-value tests._

## components/TrainingOverview

**21/21 spec files audited (AREA COMPLETE) · ~72% protected-branch (estimate) · Verdict: STRONG on small/medium components, WEAK-to-ADEQUATE on the large containers.** Zero flakiness across the whole area (user-event v7 is synchronous; every timer/async UI — gradebook popover, share menu, cert-proof, download-gating — uses jest.useFakeTimers / act() correctly; the debounced header handler is mocked to sync). Removable tests: ~5, all low-severity. Clear pattern: **leaf & mid components are well-to-exemplary tested; the big orchestrators are under-tested.** Ranked gaps — (1) **PrimeCourseOverview** WEAK: 661L tabbed component, 2 tests, notes/discussion/testout tabs untested; (2) ~~PrimeTrainingPageMetadata ADEQUATE: 3657L, action-button state machine (12+ actions) + flex-LP enrollment engine + cart/share/unenroll untested~~ — **FIXED**: all 8 originally-named gap rows FIXED; a 2026-09-07 independent single-file re-audit then found 9 more real gaps missed by those "FIXED" rows (`isButtonDisabled()`/`shouldDisableRevisit()` themselves, `showEnrollmentInfoText`, new-style author objects, registerInterest dispatch, extension-blocked enroll text, guest-mode, preview-disable, download-completed delete) — all subsequently closed too, 134 tests total (was 36), 76/76 mutation claims agree (see per-file detail below), no open rows remain; (3) **PrimeTrainingPage** ADEQUATE: 1484L, cert-upload/extension/instance-redirect/flex-LP untested; (4) **PrimeCourseItemContainer** ADEQUATE: flex-LP instance-switch validation untested; (5) ~~PrimeModuleItem EXEMPLARY but file-upload + VC-sessions-template still uncovered~~ — **FIXED**: all 7 original findings plus 3 more found by an independent re-audit (isParentFlexLP, showReattemptButton's dead branch, VC session recordings) closed and mutation-validated, 10/10 (see per-file detail below).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeModuleItem](#primemoduleitem) | EXEMPLARY | 107 | 0 | 0 | all 10 findings (7 original + 3 from re-audit) FIXED and mutation-validated |
| [PrimeGradebookModuleTable](#primegradebookmoduletable) | EXEMPLARY | 57 | 0 | 0 | also the only test of PrimeGradebookModuleRow; essentially fully protected |
| [PrimeNoteItem](#primenoteitem) | STRONG | 30 | 0 | 0 | marker formatting + module-lock timing fully asserted |
| [PrimeTrainingGradebookSummary](#primetraininggradebooksummary) | STRONG | 29 | 0 | 2 | popover deterministic via fake timers; 2 weak/redundant touch tests |
| [PrimeModuleList](#primemodulelist) | STRONG | 17 | 0 | 0 | lock matrix well covered; checklist sub-branches uncovered |
| [PrimeNoteList](#primenotelist) | STRONG | 15 | 0 | 0 | clean list component; separators + passthrough asserted |
| [PrimeDiscussionItem](#primediscussionitem) | STRONG | 14 | 0 | 0 | delete visibility + catch/finally retry asserted |
| [PrimeGradebook](#primegradebook) | STRONG | 14 | 0 | 0 | wrapper + derived-metrics integration asserted |
| [PrimeDiscussionList](#primediscussionlist) | STRONG | 7 | 0 | 0 | clean; empty/sort/delete asserted |
| [PrimeTrainingGradebookBanner](#primetraininggradebookbanner) | ADEQUATE | 6 | 0 | 1 | presentational; 1 mergeable redundant test |
| [PrimeTrainingRelatedLoList](#primetrainingrelatedlolist) | STRONG | 43 | 0 | 2 | thorough modal/see-all behavior; a few always-true / tautological assertions |
| [PrimeTrainingRelatedLO](#primetrainingrelatedlo) | STRONG | 14 | 0 | 0 | bookmark toggle + navigation + keyboard all asserted |
| [PrimeTrainingPageExtraDetailsJobAids](#primetrainingpageextradetailsjobaids) | STRONG | 13 | 0 | 0 | enroll/unenroll + alert effect + hook wiring asserted |
| [PrimeTrainingOverview](#primetrainingoverview) | STRONG | 14 | 0 | 0 | loType dispatcher well covered; external-LO branch untested |
| [PrimeLPItemContainer](#primelpitemcontainer) | STRONG | 19 | 0 | 0 | collapse + section labels + child-prop passthrough + flex visibility asserted |
| [PrimeTrainingItemContainerHeader](#primetrainingitemcontainerheader) | EXEMPLARY | 37 | 0 | 0 | complex header fully asserted; debounce mocked to sync so no flakiness |
| [PrimeCourseItemContainer](#primecourseitemcontainer) | ADEQUATE | 18 | 0 | 0 | collapse/visibility covered; entire flex-LP instance-switch validation untested |
| [PrimeCourseOverview](#primecourseoverview) | WEAK | 2 | 0 | 0 | BIGGEST GAP — 661L tabbed component; only gradebook-tab visibility tested |
| [PrimeTrainingOverviewHeader](#primetrainingoverviewheader) | EXEMPLARY | 36 | 0 | 0 | complex header incl. cert-expiry + share fully asserted; fake timers correct |
| [PrimeTrainingPage](#primetrainingpage) | ADEQUATE | 21 | 0 | 0 | 1484L orchestrator: render-conditionals covered; interactive flows untested |
| [PrimeTrainingPageMetadata](#primetrainingpagemetadata) | STRONG | 134 | 0 | 0 | 3657L: every gap row now FIXED (including 9 found by an independent 2026-09-07 re-audit: `isButtonDisabled()`/`shouldDisableRevisit()`'s own branches, `showEnrollmentInfoText`, new-style author objects, registerInterest dispatch, extension-blocked enroll text, guest-mode, preview-disable, download-completed delete) — no open rows remain |

### Per-file detail

#### PrimeModuleItem — EXEMPLARY (all 10 findings FIXED and mutation-validated)
107 tests (was 103, was 88) · flaky 0 · removable 0

_Covered:_ icons & fallback; inert aria-disabled (5 boundary cases); resourceClickHandler (guest/preview/retired/canLaunch/linkedIn/**isParentFlexLP vs course LP-unenrolled formula**); itemClickHandler (prereq/preview/updatePlayerLoState); 11 deep-link autoplay cases; file-submission switch (4 states) **plus the upload flow itself** (real file-input change event, success + empty-URL paths); checklist status; LTI banner; weightage/scoring/geography/credit-duration; **filename truncation** (>15 chars and ≤15 chars, exact-string asserted); **VC session-link completion-deadline guard** (past → confirmation dialog, future → opens location); **VC session recordings** (visible vs `isHidden`-filtered); **same-day vs multi-day session date formatting**; **calculateAttemptsLeft's PLAYER_CLOSE branch** (exact `attemptsLeft: 1` text asserted); **attemptDescription's no-attempts-left label** and its **infinite+started `showReattemptButton()` branch** (previously dead code for tests).

An independent, from-scratch re-audit (ignoring this ledger, single-file scope) found 3 additional gaps beyond the original 7: `isParentFlexLP` was never once set to `true` anywhere in the spec (making the LP-specific `isNotEnrolled` formula indistinguishable from the course formula), `attemptDescription`'s `infiniteAttempts && dateStarted` branch was unreached (making `showReattemptButton()` fully dead code), and the entire VC session-recordings block (incl. the `isHidden` filter and the real `buildRecordingLaunchUrl`/`isALMVC` helpers) had no test at all. All 10 rows below (7 original + 3 new) were closed via the `fixing-react-test-gaps` skill and empirically validated — every mutation named is killed (`Validate_audit/claims-moduleitem.json`, 10/10 agreement). Two production-adjacent test mocks (`isSameDayInTimezone`, plus `courseIsNotCrVcOrTimingEnabled`/`disableStart`/`filterLoReourcesBasedOnResourceType` used elsewhere in this file) were converted from static functions to `jest.fn()` so they could be overridden per test — they were previously untestable in principle, not just untested.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| fileSelected upload flow (getUploadInfo→uploadFile→setSubmissionState) | branch | FIXED | closed by `fileSelected_uploadSucceeds_flipsStateToPendingApprovalAndStoresUrl` + its empty-URL sibling; mutation (`PENDING_APPROVAL`→`DRAFT`) re-validated killed |
| getSubmissionFileName >15-char truncation | branch | FIXED | closed by the two `getSubmissionFileName_*` tests (exact truncated string + unchanged-short-name); mutation (`substring(0,15)`→`substring(0,5)`) re-validated killed |
| getSessionsTemplate: handleVcUrlClick isSessionPassed guard | branch | FIXED | closed by "VC session link — completion-deadline guard" (past vs future `completionDeadline`); mutation (`isSessionPassed`→`!isSessionPassed`) re-validated killed |
| seat-limit "no limit" fallback (showSeatLimit = seatLimit >= 0) | branch | FIXED | closed by the "Seat limit" describe block — seatLimit=0/20/-1 cases; mutation (`>=0`→`>0`) re-validated killed |
| getTimeInfo same-day vs multi-day date | branch | FIXED | closed by "getTimeInfo — same-day vs multi-day date formatting"; mutation (`isSameDayInTimezone`→`!isSameDayInTimezone`) re-validated killed |
| calculateAttemptsLeft PLAYER_CLOSE→1 | branch | FIXED | closed by "PLAYER_CLOSE criteria with attempts over the max" (asserts the exact `alm.mqa.attemptsLeft: 1` text); mutation (`return 1`→`return 0`) re-validated killed |
| attemptDescription attemptsLeft<=0 (noAttemptLeft) | branch | FIXED | closed by "non-PLAYER_CLOSE criteria with attempts exhausted exactly" (asserts the noAttemptLeft label text directly, previously only executed); mutation (label swap) re-validated killed |
| resourceClickHandler isNotEnrolled: `isParentFlexLP` term (`!isParentFlexLP && !isRootLOEnrolled`) | branch | FIXED | closed by "resourceClickHandler — isParentFlexLP / LP-unenrolled formula" (isParentFlexLP=false vs true, isRootLOEnrolled=false held constant); mutation (drop the `!isParentFlexLP &&` term) validated killed |
| attemptDescription `infiniteAttempts && dateStarted` branch (`showReattemptButton()` vs `displayNoLimitAttempt()`) | branch | FIXED | closed by `multipleAttempt_hasQuiz_infinite_startedWithAttemptInfo_showsReattemptButtonViaShowReattemptButton` (dateStarted + `learnerAttemptInfo` both set); mutation (invert the `loResource.learnerAttemptInfo ?` ternary) validated killed |
| VC session recordings `isHidden` filter (`sessionRecordingInfo` useMemo) | branch | FIXED | closed by the "VC session recordings" describe block (one visible + one `isHidden:true` recording); mutation (drop the `!rec.isHidden` filter) validated killed |

#### PrimeGradebookModuleTable — EXEMPLARY
57 tests · flaky 0 · removable 0

_Covered:_ meta-separator combinatorics (0/1/2 dots); status pill (passed/failed/inProgress/notStarted); score dash/percent/fraction/highest; weight none/zero/positive/fractional-no-round; mobile scroll-fade show/hide/re-show; content-locale fallback; full a11y (scope, aria-label, title, focus order); contribution tooltip toggle.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| asserts absence of a nonexistent gradebook-optional pill | test | LOW (vacuous) | feature never rendered; `hasOptionalLoResources` prop is destructured but unused in the component — keep or drop, no protection either way |
| gradebookUtils helpers (getModuleStatusPill / getModuleScorePercent / …) | note | CANNOT-DETERMINE | exercised real here but their own branch maps belong to the utils area — judged there |

#### PrimeNoteItem — STRONG
30 tests · flaky 0 · removable 0

_Covered:_ marker fmt (video/audio/CP-slide/pdf/non-elearning/unknown); module-lock timing (current/last attempt end, lock passed); whitespace→delete boundary; LP/cert updatePlayerLoState; launch-player args.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| marker-absent junk-format path | branch | EXEC-ONLY (cosmetic) | marker="" produces NaN:NaN text in a hidden span; the visibility branch itself is asserted, so effectively harmless |

#### PrimeTrainingGradebookSummary — STRONG
29 tests · flaky 0 · removable 2

_Covered:_ variant icon/text incl unknown-state null fallback; passing-score no-round boundaries (70.125, 74.9, 0/null/undefined); popover open/hide-after-grace/escape/blur/focus-within — all with jest.useFakeTimers so deterministic.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "opens the popover when the info button is clicked" | test | WEAK-ASSERTION → delete | asserts only `btn` is in the document; the component opens on hover/focus, NOT click, so nothing about the popover is verified |
| "popover contains both tooltip paragraphs (smoke test)" | test | REDUNDANT → delete/merge | the paragraph-content assertion is already made in the main tooltip describe block |
| onFocus={show} (focus opens popover) | branch | EXEC-ONLY | the focus test only checks tabindex / no-throw; remove onFocus → no test fails |

#### PrimeModuleList — STRONG
17 tests · flaky 0 · removable 0

_Covered:_ isModuleLocked matrix via data-can-play: isLocked, order-enforced, first-child-training (parent enforced / not-first / trainingEnforced), prework-testout unlocked, no-enrollment first-unlocked/rest-locked, prereq-enforced lock.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| checklist previous-PENDING → lock | branch | UNCOVERED | flip ===PENDING return true→false → no test fails |
| empty previous-grade → lock | branch | UNCOVERED | no test sets enforced order + empty previous grade |
| non-blocking checklist → unlock | branch | UNCOVERED | isNonBlockingChecklistModule mocked always-false, so its unlock path never runs |
| checkLoResourceForModuleLocking true-return | branch | UNCOVERED | mocked to false; the true (locked) path is never exercised |

#### PrimeNoteList — STRONG
15 tests · flaky 0 · removable 0

_Covered:_ separator count (0/1/2 notes), render order, prop passthrough (update/delete/updatePlayerLoState/isPartOfLP/cert) via mocked child.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeDiscussionItem — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ owner/admin/non-owner delete-button visibility; undefined-roles no-throw; isDeleting double-click guard; catch+finally retry (error re-enables button, retry succeeds); avatar/name fallbacks; timestamp uiLocale fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| user = useUserContext() || {} null-context fallback | branch | UNCOVERED | context is always mocked to return {user}; remove `|| {}` → destructuring throws, but no test renders a null context |

#### PrimeGradebook — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ wrapper + usePrimeGradebookDerivedMetrics integration; summaryState (NOT_STARTED/PASSED), aggregate scoreDash, progressMetrics; gradebookPassingScore boundaries (set / 0 / disabled / undefined).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| usePrimeGradebookDerivedMetrics internal branches | note | CANNOT-DETERMINE | judged only via observable output here; full branch map deferred to the hooks/training area |

#### PrimeDiscussionList — STRONG
7 tests · flaky 0 · removable 0

_Covered:_ empty vs non-empty (no-discussion text + picker hidden), sort new/old → getAllDiscussion(true/false), delete passthrough with (trainingId, discussionId).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeTrainingGradebookBanner — ADEQUATE
6 tests · flaky 0 · removable 1

_Covered:_ onViewGradebook wiring, role=region / aria-label, info icon, body + link text.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "calls onViewGradebook once" | test | REDUNDANT → merge | subsumed by "calls each time (2×)", which already proves per-click invocation |

#### PrimeTrainingRelatedLoList — STRONG
43 tests · flaky 0 · removable 2

_Covered:_ displayed-3 slice + separators; See-All gating (count>3 / ≤3 / undefined / remaining 0); modal open/title/subheader/portal/ALMPopup; loadAllItems (called when unloaded / skipped when loaded / skipped when undefined); body noScroll add on open + remove on close; edge cases (empty/single/exactly-3/negative remaining).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| isLoading → <ALMLoader/> shown during load | branch | UNCOVERED | loader-visible-mid-load never asserted (loadAllItems resolves before the check) |
| "should pass updateBookMark function to related LO components" | test | REDUNDANT/WEAK → delete | child is mocked and ignores updateBookMark; the test only re-checks the child renders — protects nothing about passthrough |
| "should clean up noScroll class on unmount" | test | WEAK-ASSERTION → rewrite | assertion `includes("noScroll") || ===""` is always true — unmount cleanup is never actually verified |
| several `getByTestId(x).getAttribute("data-testid")===x` checks | test | LOW (tautological) | existence already proven by getByTestId; the attribute re-assert is noise — not removable, just style |

#### PrimeTrainingRelatedLO — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ bookmark toggle (updateBookMark true/false + icon switch); bookmarked vs not icon; navigate logged-in vs non-logged; null training-response → no redirect; skill present/absent/missing-level; Enter-key keyboard nav (WCAG 2.1.1); add/remove aria-label.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| navigateToLoOverview catch(e) → throw | branch | UNCOVERED | getTraining-rejection path never exercised; only rethrows, so low impact |

#### PrimeTrainingPageExtraDetailsJobAids — STRONG
13 tests · flaky 0 · removable 0

_Covered:_ enroll/unenroll icon + title by isEnrolled; add/remove click → enroll/unenrollJobAid; name click preventDefault + handler; AI_COACH virtual-coach icon vs not; showAlert effect false/true and false→true rerender; useJobAids called with (training, enroll, fn, unenroll).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| useJobAids hook internals | note | CANNOT-DETERMINE | hook fully mocked; its own branch map belongs to the hooks/useJobAids area |

#### PrimeTrainingOverview — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ loType dispatch COURSE / LEARNING_PROGRAM / unknown→nothing; course skip when showUnselectedLOs && !parentFlexLP; LP skip when non-flex or flex+allSelected; areAllCoursesSelected (empty/all/partial/none); mixed types; empty list; course with no instances.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| EXTERNAL_LEARNING_OBJECT branch (contentUrl present/absent, imageUrl) | branch | UNCOVERED | no test uses loType external; break the external-LO link/thumbnail → no test fails |
| isTrainingLocked / isPartOfFirstChildTraining passthrough | branch | EXEC-ONLY | computed and passed to mocked children; the dispatch decision is asserted but these prop values are not (inherent to a dispatcher unit test) |

#### PrimeLPItemContainer — STRONG
19 tests · flaky 0 · removable 0

_Covered:_ collapse/expand (mount-collapsed → chevron-down + subLOs hidden; expand → subLOs + chevron-up; second click collapse; aria-expanded/label); section labels (optional / partial x-out-of-y / fully-mandatory none); showMandatoryLabel / isTrainingLocked / isParentLOEnrolled(training.enrollment) / parentHasSubLoOrderEnforced passthrough to children; subLO loIds ordering; flex-LP visibility (all-selected section hidden, partial → unselected course shown).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| areAllInstancesOfSectionSelected nested-LP else-branch | branch | UNCOVERED | all fixture subLOs are courses; the nested-LP flexible/subLO check never runs |
| isLocked = isTrainingLocked || checkIsTrainingLocked(...) true path | branch | UNCOVERED | checkIsTrainingLocked mocked false; the OR true-path from the util is not exercised |

#### PrimeTrainingItemContainerHeader — EXEMPLARY
37 tests · flaky 0 · removable 0

_Covered:_ duration (present / prereqLO-hidden / zero-hidden); mandatory label; lock (locked class, lock icon, flex-LP not-disabled); rating (nonzero/zero); status (completed+checkmark / in-progress / hidden when not parent-enrolled); alt-completion (enabled/disabled); preview (shown/hidden/click→launch); header-click player launch (5 branch conditions); locked click → displayPendingRequirements (course vs non-course); title-click navigation (breadcrumb / overview-page / instance-page / multienroll); prerequisite message (shown / completed-hidden / order-locked-hidden / order-unlocked-shown); decorative thumbnail navigates (not launch).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| debounce(onClickHandler) wrapping | branch | UNCOVERED | debounce mocked to (fn)=>fn; rapid-click coalescing behavior itself never verified |
| parentLoId URL parsing: trainingId/ , CERTIFICATION/ , COURSE/ prefixes | branch | UNCOVERED | only the learningProgram/ URL is exercised, and the parsed parentLoId value is not asserted |
| displayedAuthorName external-author branch (shouldShowOnlyExternalAuthor) | branch | UNCOVERED | mocked always-false; the external-author label path never renders |

#### PrimeCourseItemContainer — ADEQUATE
18 tests · flaky 0 · removable 0

_Covered:_ collapse/expand (module count singular/plural, aria, courseInstanceMapping-match & lastPlayingCourseId expansion); flex-LP dropdown label presence + hr separator + collapse-button gating; list-row visibility (showUnselectedLOs + mapping gate); flex-LP enrolled label (parent enrolled on matching instance).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| handleFlexLPValidations (unenrollment-deadline / enrollment-deadline / seat-limit errors) | branch | UNCOVERED | no test fires the Picker onSelectionChange with isFlexLPValidationEnabled — the whole instance-switch validation flow is unprotected |
| updateInstanceIdHandler / isNewInstanceSelected / getSelectedInstance | branch | UNCOVERED | instance switching never exercised; break new-instance detection → no test fails |
| getInstanceInfo error / unenrollment-deadline / seats / enrollment-deadline branches | branch | UNCOVERED | only reachable after an instance switch or error; the deadline + seat displays are untested |
| createInstanceList retired-instance filtering | branch | UNCOVERED | fixtures use ACTIVE instances; retired-with-enrollment inclusion never runs |
| showNotes={isEnrolled} passed to PrimeCourseOverview | branch | EXEC-ONLY | the mock records data-show-notes but no test asserts its value |

#### PrimeCourseOverview — WEAK
2 tests · flaky 0 · removable 0

_Covered:_ gradebook tab + banner shown when the course is standalone (showGradebook && !isPartOfParentLO), hidden inside an LP. That is the entire coverage — 2 tests.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| Discussion tab (comment box, remainingChar, min-length post-disable, postDiscussionHandler async, getDiscussionList / moreDiscussionHandler) | branch | UNCOVERED | the whole discussion flow is untested; break the post-button disable or the async post → no test fails |
| Notes tab (notesByModuleName grouping reduce, marker sort, download/email handlers, noNotes fallback) | branch | UNCOVERED | notes grouping/sorting and the download/email actions are never exercised |
| tabSelectionChangeHandler side effects (DISCUSSION→getDiscussionList, NOTES→getNotes) | branch | UNCOVERED | the mock fires onSelectionChange but no test asserts the fetch is triggered |
| Modules tab: prework section, coreContent duration header, empty-modules InlineAlert | branch | UNCOVERED | only module-list presence is implied; the no-modules alert and prework header are untested |
| showTestout / showNotesTab / showDiscussionTab gating (external user, enableSocial) | branch | UNCOVERED | the social / testout / notes tab visibility conditions are not exercised |
| useCourseGradebook hook internals | note | CANNOT-DETERMINE | mocked; its branch map belongs to the hooks/training area |

#### PrimeTrainingOverviewHeader — EXEMPLARY
36 tests · flaky 0 · removable 0

_Covered:_ format label (LP / internal-cert / external-cert / course-no-resources / mixed→blended); bookmark toggle + isCourseNotEnrollable hide; share (desktop/mobile, menu open, copyURL→clipboard + menu close, email→mailto, handleShareExternally→postMessage) under jest.useFakeTimers; rating zero/nonzero; enrollment count (not-enrolled/enrolled/undefined); progress bar (enrolled / not-enrolled / external-cert-hidden); certification status (external: proof-pending/pending-approval/rejected/completed; internal: expired/expiring via relative dates); breadcrumbs (empty / parent-path / all-instances); a11y aria-labels.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| handleClickOutside (document click closes share menu) | branch | UNCOVERED | the listener is attached but no test clicks outside to verify the menu closes |
| showCopiedUrlMsg effect → almAlert success | branch | EXEC-ONLY | copyURL sets the flag but the success alert is mocked and not asserted |
| external-cert expired/expiring status + getBannerUrlGradient (mobile/desktop) | branch | UNCOVERED | external-cert expiry path and the bannerUrl gradient never run (bannerUrl empty in fixtures) |

#### PrimeTrainingPage — ADEQUATE
21 tests · flaky 0 · removable 0

_Covered:_ loading gate; back button (hide/show); description (show/hide/fallback); duration (LP shown / course hidden / moduleId query-param strip); gamification modal (0 / >0); feedback wrapper (false/true); alternate-completion banner (off / on / more-info toggle); cert-proof section presence (ENROLLED file-submission / PENDING_APPROVAL awaiting); prerequisite label (null / course / expired-filtered).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| startFileUpload cert-proof flow (upload/progress/updateCertificationProofUrl/error) + convertDate/cancel/getSubmissionFileName | branch | UNCOVERED | no test selects a file or clicks upload; the whole proof-upload interaction is unprotected |
| getCertUploadSection COMPLETED (getFileApprovedSection) + getFileUploadNote | branch | UNCOVERED | only ENROLLED and PENDING_APPROVAL states are exercised |
| native extension flow (handleExtensionApp / extToken effect / processEnrollment / iframe proceed+close) | branch | UNCOVERED | activeExtension never set and no extToken query param; the extension-enroll path is entirely untested |
| navigate-to-instance redirect effect (multi-instance / auto-instance / LP-no-active-instance) | branch | UNCOVERED | the redirect to the instance page is never asserted; only the fall-through content path runs |
| handlePlayerClose → L1 feedback launch effect | branch | UNCOVERED | PLAYER_CLOSE event never dispatched; the post-completion feedback trigger is untested |
| flex-LP view (getFlexLpBox / coursesViewHandler / areAllInstancesSelected / recursive getSubLOsDuration) | branch | UNCOVERED | isFlexLPOrContainsFlexLP false in fixtures; the flex-LP course-view radio and duration recursion never run |
| loType routing to child overviews (COURSE / CERTIFICATION / LP sections) | branch | EXEC-ONLY | branches execute but the rendered child overview is not asserted (children mocked, presence unchecked) |
| useTrainingPage / useFeedback hook internals | note | CANNOT-DETERMINE | both fully mocked; their branch maps belong to hooks/catalog and hooks/feedback |

#### PrimeTrainingPageMetadata — STRONG
134 tests (was 36) · flaky 0 · removable 0

_Covered:_ metadata section presence (skills / badge / cert type+validity / authors / completion+unenroll deadlines / who-should-attend / supplementary resources external+local); primary action button (enroll shown / courseNotEnrollable no-button); preview (shown/hidden/enrolled-hidden); bookmark (shown/hidden/toggle→updateBookMark); unenroll button (shown/notEnrolled/completed-hidden); deep-link autoplay enroll (enrollOnClick / courseNotEnrollable / no-id / error-clears / retired / success→player+notifyParent / no-moduleId); download-alert gating (user-initiated completed/failed alert vs not-user-initiated silence) via a live redux store.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| action memo other states (CONTINUE/REVISIT/START/WAITING/PENDING_APPROVAL/PENDING_ACCEPTANCE/UPDATE_ENROLLMENT/REGISTER_INTEREST/UNREGISTER_INTEREST) | branch | FIXED | closed by "Action memo — other enrollment/interest states" (9 tests); mutation re-validated killed (start-boundary, revisit-completed, register-interest-negation) via `Validate_audit/claims-trainingpagemetadata.json`. Corrected to the highest reachable seam: `getEnrollment(training, trainingInstance)` is a pure derivation over those props (for a course, just `trainingInstance.enrollment`), so each test now sets `trainingInstance.enrollment` via `makeInstance(...)` and the describe block restores `getEnrollment`'s real implementation (`mockImplementation(jest.requireActual('@utils/hooks').getEnrollment)`) instead of mocking a canned `getEnrollment` return value. ADD_TO_CART*/BUY_NOW dispatch still deferred to the separate "cart actions" row below |
| flex-LP enrollment engine (getFlexLpPayload / updateOrEnrollFlexibleSubLOs / updateOrEnrollFlexLP / showFlexLpEnrollmentAlert / flexLPInstanceConfirmationMessage) | branch | FIXED | closed the core dispatch path via 3 tests in "Flex-LP enrollment engine": confirmation-dialog open (title/labels/callback), empty-courseInstanceMapping enroll (direct `enrollmentHandler` call), and a mapped course with `isInstanceSwitchAllowed:false` triggering `showFlexLpEnrollmentAlert`. Along the way, confirmed (by testing the code as it actually behaves, not as it "should") that `getFlexLpPayload`'s 3rd parameter `instanceSwitchAllowedForParentLO` is reassigned **inside** the function but that reassignment never propagates to either caller in `updateOrEnrollFlexibleSubLOs` (JS passes booleans by value) — so the root-training `if (instanceSwitchAllowedForParentLO)` gate at PrimeTrainingPageMetaData.tsx:1012 always sees the caller's own (reset-to-`true`) value, meaning `updateOrEnrollFlexLP` fires even when a course was just marked unenrollable; the alert-plus-enroll double-fire this session's third test observes is a direct symptom, not a test artifact — this is a real production bug, left unfixed since fixing it is a production-code change outside this skill's scope (flag for a follow-up ticket). All 4 remaining sub-gaps subsequently closed too: the nested-flex-LP-within-flex-LP recursion ("confirming with a nested flex-LP sub-LO" — asserts the nested LP's own `flexLpEnrollHandler` dispatch, distinct from the root's `enrollmentHandler`), `flexLpEnrollmentHandler`'s extension-redirect branch ("an enroll-time extension is allowed for this LO" — `isExtensionAllowedForLO` converted from a static mock to `jest.fn()`; asserts `setActiveExtension` fires and the normal enroll dispatch does not), `flexLPInstanceConfirmationMessage`'s per-section/per-course rendering ("flex-LP confirmation dialog lists each section's courses..." — restores `getCourseInstanceMapping`/`checkIfEntityIsValid` to real and renders the message element `almConfirmationAlert` was called with directly, since that mock never mounts its own args), and `updateEnrollmentHandler`'s non-empty UPDATE_ENROLLMENT_ACTION path ("primaryEnrollment is waitlisted" — requires `courseInstanceMapping`'s `isInstanceUpdated` set explicitly, since `getFlexLpPayload`'s `isInstanceUpdated = action===ENROLL_ACTION \|\| course.isInstanceUpdated` has a false first operand outside ENROLL_ACTION). 8 new claims total (26→34, then 34→38 for the 4 sub-gaps, see `Validate_audit/claims-trainingpagemetadata.json`); all AGREE. **Still not covered** (separate from this row's named scope): `enrollmentClickHandler`'s own internal error branches (waitlist-full/course-limit-reached/prereqs/linkedIn) and `personalizedPathEnrollmentHandler`'s dispatch — see the "unenroll + instance-switch" row below, which first deferred them here |
| cart actions (addToCart / addToCartNative / buyNowNative) + error handling | branch | FIXED | closed by the "Cart actions" describe block (7 tests: web/ADOBE_COMMERCE success + 2 error-key variants, native success + already-added error, buy-now redirect success + error); mutation re-validated killed (7 new claims, 13/13 total) via `Validate_audit/claims-trainingpagemetadata.json`. Seam: `isPricingEnabled` reads `getALMConfig()` (never mocked in this file — reads the real `window.ALM.getALMConfig()`, which returns the shared `mockALMConfig` object), so tests mutate that object directly + restore in `afterEach`, rather than mocking a hook return value. Uncovered a second, unrelated `getALMAccount()`-driven effect (`computeIsSynced`, PrimeTrainingPageMetaData.tsx:1808-1822) that disables the cart button unless the account fixture sets `lastSyncedDateCreatedForMagento` — all 3 action variants share that fixture requirement now |
| share menu (shareHandler / copyURL clipboard+timeout / sendEmail / almTrainingShareInTeams / copied-url alert) | branch | FIXED | closed by the "Share menu" describe block (4 tests: menu-open vs Teams-postMessage dispatch, copyURL clipboard+close+alert, sendEmail mailto:); mutation re-validated killed (3 new claims, 16/16 total) via `Validate_audit/claims-trainingpagemetadata.json`. `shareButtonHTML()` only renders inside the mobile sticky popup (`isMobile && <ALMPopup isOpen={true}>`), so tests drive `isMobile` via the real `useDeviceTypeContext` mock, reusing the seam+console.error-suppression the "Download alert gating" describe below already established for that same popup. Clipboard mocked once at module scope (`Object.assign(navigator, {clipboard:{writeText:jest.fn()}})`, matching `PrimeTrainingOverviewHeader.spec.tsx`'s established pattern); the sendEmail test wholesale-replaces `window.location` and restores it in `finally` to avoid leaking into the later Deep-Link describes' `window.location.hash` assertions |
| unenroll + instance-switch/multi-enroll confirmation handlers | branch | FIXED | closed by "Unenroll click → confirmation dialog" (4 tests: default vs refund-info copy, confirm→success+offline-cleanup, confirm→error) and "Enroll click → instance-switch / multi-enrollment confirmation" (2 tests, exercising `handleEnrollment`'s dispatch when `hasMultipleInstances && primaryEnrollment`); mutation re-validated killed (3 new claims, 19/19 total) via `Validate_audit/claims-trainingpagemetadata.json`. `training.enrollment` (primaryEnrollment, drives handleEnrollment's dispatch) and `trainingInstance.enrollment` (drives the `action` memo via `getEnrollment`) are deliberately different props here — the multi-instance scenario is exactly "enrolled on training.enrollment's instance, viewing a different trainingInstance". Uncovered a missing mock: `deleteDownloadedContentForTraining` wasn't in the `@utils/mobileAppUtils/downloadUtils` jest.mock factory, so every unenroll-success path threw synchronously inside `removeOfflineContentAfterUnenroll` and silently fell into the *error* branch instead — added `jest.fn(() => Promise.resolve())` for it. `enrollmentClickHandler`'s own internal branches and `personalizedPathEnrollmentHandler` dispatch are now closed too, via the new "Plain enrollment (enrollmentClickHandler / personalizedPathEnrollmentHandler)" describe (6 tests): the 3 catch-block outcomes (waitlist-full → confirmation dialog, course-limit-reached → error alert with the loType-suffixed key, unrecognized error → generic alert), the post-enrollment `hasPrerequisites` early-return (blocks `playerHandler`, converts `doesFirstTrainingHavePrerequisites` from a static mock to `jest.fn()`), the LinkedIn-course external-redirect branch (mocks `@utils/restAdapter`'s `RestAdapter.ajax` — the real I/O boundary `launchContentUrlInNewWindow` calls — so the real redirect logic runs end-to-end, and spies on `window.open`), and `personalizedPathEnrollmentHandler(training.id)`'s dispatch. 6 new claims (45→51), all AGREE |
| completion status (showCompletionStatus / coreContentCompleted / mandatoryModulesCount / alternateCompletedCount) | branch | FIXED | closed the render-gating logic via 6 tests in "Completion status" (mandatoryModulesCount >0/=0 boundary, course-enrolled vs not-enrolled `showCoreContent`, LP subLOs branch, alternate-completed via account flag). The count-arithmetic gap (previously unassertable — `GetTranslationsReplaced`'s file-wide mock ignored its params argument and returned only the translation key) is now closed too: upgraded the mock to echo params (`` `${key}::${JSON.stringify(params)}` ``) and added exact-text assertions to the same 4 tests, proving `coreContentCompleted`'s course `.forEach` and LP `.forEach` bodies and `alternateCompletedCount`'s `.filter` body (the alternate-completed test now uses 3 sub-LOs so its count (1) and the coincidental core-content count (2) are distinguishable). One pre-existing assertion updated for the new mock format (`'alm.instance.switch.confirmation::{"x":"Other Instance","y":"Default Instance"}'`). 3 new claims (23→26, then interleaved with other rows to 34+), all AGREE via `Validate_audit/claims-trainingpagemetadata.json` |
| recommendations / job-aids / alternate-languages / instance-configuration / native-extensions sections | branch | FIXED | closed by "Recommendations / job-aids / alternate-languages / native-extensions / instance-configuration sections" (10 tests: jobAidsForCourse/jobAidsForLp shown + hidden, showResource hidden-when-empty, alternate-languages shown/hidden, native-extensions shown/hidden, instance-configuration shown/hidden). Two permanently-unreachable-by-mock findings, same pattern as `getEnrollment`/`useUserContext` earlier in this file: `getExtension` (`@utils/native-extensibility`) was a static mock always returning `null`, and the real `isExtensionAllowed` (`@utils/global`, spread through unmocked) short-circuits via `getALMObject().isExtensionAllowed` — which `window.ALM`'s mock object never defined — so `showNativeExtensions` could never render regardless of fixtures; converted `getExtension` to `jest.fn()` and added an `isExtensionAllowed` method to the `window.ALM` mock. The recommendations half is now closed too: added a "Recommendations (isRecommendationAvailable / showRecomendations)" describe (4 tests — no products/roles hides the container; products with a level shows the card + `(Intermediate)` level label; roles without a level shows the card with no level suffix; an unrecognized level falls back to `(Beginner)`), catching that every fixture's default `products:[]`/`roles:[]` are both truthy (so `isRecommendationAvailable` was never actually falsified before). `getInstanceLanguage`'s `account.contentLocales` lookup is closed too, via "instance has a locale → getInstanceLanguage resolves the name via account.contentLocales" in the Instance configuration describe. 5 new claims, all AGREE via `Validate_audit/claims-trainingpagemetadata.json` |
| delete-personalized-path flow (handleDeletePath + navigateToHomePage) | test | FIXED | closed by the "Delete personalized path" describe block (not-creator hidden, confirm-dialog copy, success→alert+navigate, error→alert only); mutation re-validated killed via `Validate_audit/claims-trainingpagemetadata.json` |
| isButtonDisabled / disableStartForCourse\|LP\|Lo / shouldDisableRevisit gating | branch | FIXED | disableStartForCourse's CR/VC-first-module + order-enforced logic closed by "Start button disable logic" (3 tests); `disableStartForLPOrCert`/`shouldDisableRevisit`'s AND-vs-OR distinction closed too (per the earlier session's work). **Re-audit (2026-09-07) found `isButtonDisabled()`/`shouldDisableRevisit()` themselves — the functions this row is named for — were never independently exercised**: all 3 original "Start button disable logic" tests only ever reached `isButtonDisabled()` via its `disableStartForLo(training)` term, holding the other 3 top-level OR-terms (and 2 of 3 sub-terms of the first clause) at their no-op defaults. Closed via 4 new tests added to the same describe (`prerequisites not enforced/completed`, `hasPrerequisites` as a direct disable, `courseInstanceNotSelected`, flex-LP `courseInstanceInsideFlexLPSelected`, `timeBetweenAttemptEnabled` — 5 tests total), each driving one term against an otherwise-launchable fixture; `arePrerequisitesEnforcedAndCompleted` converted from a static mock to `jest.fn()`. `shouldDisableRevisit()`'s 2 guard branches (`!lastPlayedloResource` early-return, and the `multipleAttemptEnabled && dateStarted && multipleAttempt` guard-false fallthrough) closed via 2 new tests in "Revisit button disable logic". 9 new claims, all AGREE (58→76 total, see `Validate_audit/claims-trainingpagemetadata.json`) |
| showEnrollmentInfoText (enrollment-status text block, PrimeTrainingPageMetaData.tsx:2058-2113) | branch | FIXED | re-audit (2026-09-07) found this whole function — rendered on nearly every non-certification desktop view — had zero test coverage. Closed by the new "Enrollment info text (showEnrollmentInfoText)" describe (8 tests, one per branch: courseInstanceNotSelected, pending-approval-on-a-different-instance, WAITING enrolled-vs-not-on-this-instance ×2, manager-approval-required, `isSwitchToOtherInstanceDisabled` ×2 via the deadline-passed/already-completed contrast, and the final primaryEnrollment-but-undefined-enrollment fallback). `getEnrollment` restored to real locally, since branches E/F check `enrollment === undefined` by strict equality and the outer default mock returns `null`. 6 new claims, all AGREE |
| renderAuthorDetails "new-style" author objects (`training.authorDetails`/`training.authors`, `getAuthorDetails`, `navigateToAuthorPage`, `isAuthorExternal`, `shouldShowOnlyExternalAuthor`, PrimeTrainingPageMetaData.tsx:1620-1658) | branch | FIXED | re-audit (2026-09-07) found the 3 pre-existing "Author Section" tests only ever exercised the legacy `training.authorNames`/`getAuthorDetailElement` fallback path. Closed by 3 new tests: `training.authorDetails` with an external author (asserts the 3-arg `navigateToAuthorPage` call), `training.authors` (new-style, asserts the 1-arg call), and `shouldShowOnlyExternalAuthor=true` (converted from a static mock to `jest.fn()`). Added `window.ALM.navigateToAuthorPage` mock (previously undefined — clicking any author link would have thrown). 3 new claims, all AGREE |
| registerInterestHandler dispatch (`handleRegisterInterest`, PrimeTrainingPageMetaData.tsx:2906-2917) | branch | FIXED | re-audit (2026-09-07) found the 2 retired-instance tests only asserted button presence, never clicked. Closed by 3 new tests (click register-interest → success alert with POST; handler rejects → error alert; click unregister-interest → success alert with DELETE). 3 new claims, all AGREE |
| `enrollButtonNotAvailableText` extension-blocked branch (`isEnrollExtensionAllowed`, PrimeTrainingPageMetaData.tsx:2260-2269, 2959-2964) | branch | FIXED | re-audit (2026-09-07) found `enrollExtension` was never set to a truthy value in any test, so this whole action-button takeover branch never rendered. Closed by 1 new test arranging `getExtension`(LEARNER_ENROLL)=truthy + `isExtensionAllowedForLO`=true + `isExtensionAllowed`=false, asserting the takeover text replaces the enroll button. 1 new claim, AGREE |
| `guest` config branches (bookmark/preview `!guest` gates, enroll-click `navigateToLoggedInLO` dispatch, PrimeTrainingPageMetaData.tsx:2999, 3148, 3160, 3457) | branch | FIXED | re-audit (2026-09-07) found `mockALMConfig.guest` was `false` in every test in the file. Closed by the new "Guest mode" describe (2 tests: bookmark/preview hidden; enroll click dispatches `navigateToLoggedInLO` not `checkConflictingSessions`). Added `window.ALM.handleLogIn` mock (previously undefined — `navigateToLoggedInLO`'s real implementation calls it and would have thrown). 2 new claims, all AGREE |
| `showPreviewButtonHTML`'s `disabled={!areAllInstancesSelected()}` (PrimeTrainingPageMetaData.tsx:3166) | branch | FIXED | re-audit (2026-09-07) found `areAllInstancesSelected` was a static `jest.fn(() => true)` never overridden. Closed by 1 new test in "Preview Button" overriding it to `false` and asserting the button is disabled. 1 new claim, AGREE |
| `handleOfflineDownloadControlClick`'s `downloadCompleted===true` branch (delete-confirmation dialog + `confirmAndDeleteCompletedDownload`, PrimeTrainingPageMetaData.tsx:3340-3347) | branch | FIXED | re-audit (2026-09-07) found the existing "Download alert gating" tests never clicked the download button while already completed. Closed by 2 new tests in the same describe: clicking it opens the delete-confirmation dialog with the exact args, and confirming it calls `deleteDownloadedContentForTraining`. 2 new claims, all AGREE |

## almLib/common

**7/7 spec files audited (AREA COMPLETE) · ~38% protected-branch (estimate) · Verdict: EXEMPLARY/STRONG on the Alert widgets and the tiny AkamaiCustomHooks adapter, WEAK-to-ADEQUATE on the three pluggable API adapters.** Zero flakiness across the whole area (all 7 specs mock every I/O boundary — RestAdapter, apolloClient, react-dom's `render`, `document.dispatchEvent` — and every `act()`/timer usage is correctly wrapped; the two Alert hooks hold module-level `let` state shared across a file's tests, but every test in both files re-sets that state via its own `almAlert`/`almConfirmationAlert` call before reading it, so no cross-test order-dependence was found). Zero removable tests except one (`CommerceCustomHooks.spec.tsx`'s "should export a singleton instance" — passes for any object, protects nothing). The dominant, repeated pattern across all three adapters (`ALMCustomHooks`, `CommerceCustomHooks`, `ESCustomHooks`) is that each implements the **same ~30-method `ICustomHooks` contract**, but each spec only reaches roughly half of it — and the biggest, highest-branch-count method in every adapter, **`getFilters`**, is either completely unexercised (ALM, Commerce) or exercised-but-unasserted (ES). The single most severe finding in this batch, though, has no spec file at all: **`APIService.ts`** — the singleton dispatcher every component in the app calls through — is never imported un-mocked by any of the 251 spec files in this repo, so its own dispatch logic (including the "silent null on unknown `usageType`" gotcha the module's own `AGENTS.md` calls out, and the cart-deduplication check in `addProductToCartNative`) has zero real coverage anywhere.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [AkamaiCustomHooks](#akamaicustomhooks) | EXEMPLARY | 10 | 0 | 0 | tiny adapter, fully protected incl. logged-in/CDN branches + multi-colon edge case |
| [AlertDialog](#alertdialog) | EXEMPLARY | 8 | 0 | 0 | icon switch + show toggle + html message + theme fallback all asserted |
| [useConfirmationAlert](#useconfirmationalert) | STRONG | 7 | 0 | 0 | 2 gaps: secondaryLabel fallback unasserted, hide-render on dismiss EXEC-ONLY |
| [useAlert](#usealert) | STRONG | 4 | 0 | 0 | timeout boundary precisely tested; initial pre-alert default state uncovered |
| [ESCustomHooks](#escustomhooks) | ADEQUATE | 39 | 0 | 0 | 2 widget methods near-exemplary; `getFilters` guest path EXEC-ONLY; ~8 methods only half-branch-tested |
| [ALMCustomHooks](#almcustomhooks) | WEAK | 41 | 0 | 0 | `getFilters`, `getTrainings`, 7-method external-learning cluster entirely untested |
| [CommerceCustomHooks](#commercecustomhooks) | WEAK | 35 | 0 | 1 | self-described "lean" suite; `getFilters` guest logic, 2 whole methods, external-learning cluster untested |
| [APIService](#apiservice-no-spec-file) | — (no spec) | 0 | — | — | singleton dispatcher every component calls through; zero real test coverage of its own logic |

### Per-file detail

#### AkamaiCustomHooks — EXEMPLARY
10 tests · flaky 0 · removable 0

_Covered:_ logged-in delegation to `ALMCustomHooksInstance.getTraining` (call args, result passthrough, no-CDN-call, error propagation); not-logged-in CDN path (URL construction incl. multi-colon id edge case, parse+return, no-ALM-call, error propagation); `setConfigUrls` refresh.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### AlertDialog — EXEMPLARY
8 tests · flaky 0 · removable 0

_Covered:_ `renderAlert` success/error icon+class switch; `show` true/false toggle incl. rerender; success-vs-error icon exclusivity; `dangerouslySetInnerHTML` message rendering; missing `themeData` → `undefined` theme fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### useConfirmationAlert — STRONG
7 tests · flaky 0 · removable 0

_Covered:_ disable-background event dispatch on show; full prop passthrough (title/body/labels/variant); default-variant fallback when `variantType` omitted; primary/secondary action handlers invoked + enable-background dispatch; missing `#alertDialog` container → no render, no throw; missing primary handler → no-throw fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `alertSecondaryActionLabel = secondaryActionLabel \|\| ''` fallback | branch | EXEC-ONLY | the omitted-label case runs (via the "default variant" test, which passes no secondary label) but no test asserts the rendered `secondaryActionLabel` prop is `''`; change the fallback to `undefined` → no test fails |
| `secondaryActionHandler = onSecondaryAction \|\| function(){}` fallback | branch | UNCOVERED | only the primary-handler-missing no-throw case is tested; no test invokes `onSecondaryAction` without a handler provided |
| `showConfirmation \|\| alertDialogContainer.hasChildNodes()` re-render-to-hide | branch | EXEC-ONLY | after `onPrimaryAction`/`onSecondaryAction` sets `showConfirmation=false`, the effect reruns and this OR-branch is what actually re-renders the dialog with `show:false` to hide it — it executes in the existing tests but no test asserts the resulting `show` prop; drop the `hasChildNodes()` check → the dialog would never visually dismiss and no test would catch it |

#### useAlert — STRONG
4 tests · flaky 0 · removable 0

_Covered:_ `almAlert` renders correct props (message/type) into `#alertDialog`; error type; default 3000ms timeout auto-dismiss; custom timeout boundary (999ms held, 1000ms dismissed).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| initial state before any `almAlert` call (`alertMesssage='Unknown Error'`, `alertType=undefined`, `showAlert=false`) | branch | UNCOVERED | every test calls `almAlert(...)` before reading props; no test asserts the hook's default pre-interaction render — change the default message string → no test fails |

#### ESCustomHooks — ADEQUATE
39 tests · flaky 0 · removable 0

_Covered:_ `setConfigUrls`; `getTraining` always delegates to Akamai regardless of login; `getTrainings` (logged-in delegate / guest ES POST / null-`esBaseUrl` config refresh); `loadMoreTrainings` (delegate / guest POST); `loadMore` (redirect / delegate / guest — full 3-branch coverage); `getCoursePathWidgetTrainings` (delegate, loIds-priority, product/role/catalog source, page+size URL, null-`esBaseUrl` refresh — 8 tests, near-exhaustive); `getCategoryWidgetData` (delegate, all 3 sources incl. id-prefixing, has-more pagination boundary, error branch, null-`esBaseUrl` refresh — 7 tests, near-exhaustive); stub cart methods.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getFilters` guest-mode body (skill/tag/city/catalog/product/role/level list building, the 3 conditional `setALMAttribute` calls, `recommendationLevels` OR-fallback) | branch | EXEC-ONLY | the one guest-mode test only asserts `RestAdapter.get` was called with the right URL — none of the returned filter shape or the `setALMAttribute` side effects are asserted; gut the entire post-fetch transformation and this test still passes |
| `getTrainingsForAuthor` / `getTrainingInstanceSummary` / `getUsersBadges` / `getCatalogsByIds` / `fetchCourseInstanceMapping` logged-in→ALM-delegate branch | branch | UNCOVERED (×5) | each of these 5 methods only has its not-logged-in/guest branch tested; the `isUserLoggedIn()===true` delegate branch is never exercised for any of them |
| `enrollToTraining` / `unenrollFromTraining` / `getAllDiscussions` logged-in and not-logged-in-fallthrough branches | branch | UNCOVERED | only the `redirectToLoginAndAbort()===true` short-circuit is tested for these 3; neither the delegate nor the silent-fallthrough branch runs |
| `loadMoreBadges` / `loadMoreDiscussion` / `postDiscussion` / `deleteDiscussion` | branch | UNCOVERED (whole method, ×4) | none of these 4 near-identical redirect-gated methods has any test at all, not even the redirect-true short-circuit |
| `enrollToPersonalizedPath` / `deletePersonalizedPath` | branch | UNCOVERED (whole method, ×2) | zero tests for either method |
| `getCoursePathWidgetRecommendations` | branch | UNCOVERED (whole method) | a 2-branch method (delegate / return null) with zero tests |
| `getSearchFilterList` | branch | UNCOVERED (whole method) | neither the delegate nor the `getESSearchFilterList` guest branch is tested |
| `getExternalLearningSettings` / `getExternalLearnings` / `getExternalLearningsByUrl` / `getExternalLearningById` / `submitExternalLearning` / `updateExternalLearning` / `getUserById` | branch | UNCOVERED (cluster, ×7) | all 7 are one-line delegates straight to `ALMCustomHooksInstance` with no branch of their own, but a delegate-target typo (e.g. wired to the wrong ALM method) would still go undetected by any test |
| `getCoursePathWidgetTrainings` no-loIds + unmatched-source fallthrough (empty `filters.terms`) | branch | UNCOVERED | all 4 source tests supply a matching `sourceDetails.name`; dropping the `sourceDetails?.name` guard is not caught |
| `item.contentImageUrl` → `imageUrl` spread in `getCategoryWidgetData` | branch | UNCOVERED | all category fixtures omit `contentImageUrl`; the image-URL remap never runs |

#### ALMCustomHooks — WEAK
41 tests · flaky 0 · removable 0

_Covered:_ `getTraining` (enforced fields, certification vs non-cert branch, 400/null-response → `sendLoNotFoundEvent`, personalized-path error propagation incl. 400-still-fires-event); `getTrainingInstanceSummary`; `enrollToTraining`; `unenrollFromTraining` (incl. default-empty-id branch); `enrollToPersonalizedPath`; `loadMore`; `getUsersBadges` (success + swallowed error); `getCatalogsByIds` (empty→null, chunking at 10, dedup, all-fail→null); `loadMoreBadges`; `sendLoNotFoundEvent`; `addProductToCart`/`addProductToCartNative`/`buyNowNative` (success + error); `getAllDiscussions`/`loadMoreDiscussion` (success + swallowed error); `postDiscussion`/`deleteDiscussion` (success only); `getCoursePathWidgetTrainings` (SKILLS source string/object/empty, loIds-priority — but only 1 of 4 source branches); `fetchCourseInstanceMapping` (success + error).

This is the largest production file in the group (~1,158 lines, ~37 interface methods) and the audit's biggest single gap: **roughly half its public surface has no test at all**, and the untested half includes the method most central to the catalog experience.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getFilters` (~215 lines: 10 parallel `catalogAttributes.*` gated fetches, `isMyLearning` branch incl. different `learnerState` filtering + `skillsList.unshift`, `enableAlternateCompletion`, `showPrice`/`structuredLocationEnabled` interplay, `maxPrice` computation, conditional products/roles/levels spread-in) | branch | UNCOVERED (whole method) | the single highest-branch-count method in the entire group has zero tests; break any one of the 10 fetch gates, the `isMyLearning` split, or the price computation and nothing fails |
| `getTrainings` (search vs non-search branch, `searchText && showSearch==='true'` gate, `sendEvent` side effect) | branch | UNCOVERED (whole method) | zero tests |
| `getTrainingsForAuthor` (url-provided vs non-search-request branch) | branch | UNCOVERED (whole method) | zero tests |
| `loadMoreTrainings` (searchText branch rebuilding the request body) | branch | UNCOVERED (whole method) | zero tests |
| `getCoursePathWidgetRecommendations` | branch | UNCOVERED (whole method) | zero tests |
| `getCategoryWidgetData` (CATALOG/PRODUCT/ROLE source branching, sourceIds id-prefixing + re-sort-by-formattedIds) | branch | UNCOVERED (whole method) | zero tests |
| `getCoursePathWidgetTrainings` PRODUCT_SOURCE / ROLE_SOURCE / CATALOG_SOURCE branches; `learnerState`/`bookmarks`/`subLOsLang`/`externalCertifications`/`enrollmentType`/`excludeIgnoredRecommendations`/`recommendationConfig.*` optional filters; cursor-vs-offset pagination | branch | UNCOVERED | only the SKILLS source (and loIds-priority) is tested; the other 3 sources and ~8 optional filter fields never run |
| `deletePersonalizedPath` | branch | UNCOVERED (whole method) | zero tests |
| `getPersonalizedPath` success path (locale extraction, `completedCount`/`progressPercent` calc incl. zero-subLOs guard, `pp.enrollment` truthy branch, `!pp` early-return) | branch | UNCOVERED | `getTraining`'s personalized-path tests only cover the *error* paths (403, 400); the actual object-building success logic never runs |
| `getSearchFilterList` | branch | UNCOVERED (whole method) | a one-line delegation to the `utils/filters` helper, but zero tests |
| `getExternalLearningSettings` / `getExternalLearnings` / `getExternalLearningsByUrl` / `getExternalLearningById` / `submitExternalLearning` / `updateExternalLearning` / `getUserById` | branch | UNCOVERED (cluster, ×7) | zero tests for any of the 7 |
| `postDiscussion` / `deleteDiscussion` catch-and-swallow branch | branch | UNCOVERED | only the success path is tested for these 2; the silent-catch (matching the pattern already tested for `getAllDiscussions`/`loadMoreDiscussion`) is not |
| `getCatalogsByIds` partial-failure aggregation (`Promise.allSettled` mixed fulfilled/rejected) | branch | UNCOVERED | only all-succeed and all-fail are tested; a mixed batch is not |
| `fetchCourseInstanceMapping` falsy-`response`-without-throwing branch (`if (response) { return JsonApiParse(...) }` implicit undefined fallthrough) | branch | UNCOVERED | success and thrown-error are tested; a resolved-but-falsy response is not |

#### CommerceCustomHooks — WEAK
35 tests · flaky 0 · removable 1

_Covered:_ `getTraining` (always delegates to Akamai regardless of login); `getTrainingsForAuthor`/`getCatalogsByIds`/`getCoursePathWidgetTrainings`/`getCategoryWidgetData` (both branches each — logged-in delegate + not-logged-in null/undefined); `getTrainings` guest filter-transform (skillName empty-map omits filter / populated-map includes it); `addProductToCart` very thoroughly (SKU underscore→colon conversion, redirect-gate, cartId-from-storage, Apollo mutation error, success cart data, empty SKU, null cartId — 7 tests); stub `addProductToCartNative`/`buyNowNative`.

The suite's own header comment self-describes as "lean...recommend integration tests for complete Apollo/GraphQL flows" — an accurate self-assessment. Note the header also says the production file is "527 lines"; it is actually 593 (a stale count, likely predating a later addition such as the external-learning/`getUserById` cluster).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `"should export a singleton instance"` (`expect(typeof ...).toBe('object')`) | test | WEAK-ASSERTION → delete | passes for literally any object; provides no regression protection at all |
| `getFilters` guest-mode body (the `ALM_LO`/`ALM_DELIVERY`/`ALM_DURATION`/`ALM_SKILL_LEVELS`/`ALM_SKILLS`/`ALM_TAGS`/`ALM_CATALOG` switch, `maxPrice` computation via `GET_MAX_PRICE`, `items` falsy branch, catch→`{}`) | branch | UNCOVERED (whole guest body) | only the logged-in delegate branch is tested; the entire non-delegated switch/price/catch logic — the largest branch cluster in this file — never runs |
| `enrollToPersonalizedPath` / `deletePersonalizedPath` / `fetchCourseInstanceMapping` / `getCoursePathWidgetRecommendations` / `getSearchFilterList` | branch | UNCOVERED (whole method, ×5) | zero tests for any of these 5 |
| `getExternalLearningSettings` / `getExternalLearnings` / `getExternalLearningsByUrl` / `getExternalLearningById` / `submitExternalLearning` / `updateExternalLearning` / `getUserById` | branch | UNCOVERED (cluster, ×7) | zero tests for any of the 7 |
| `loadMoreTrainings` guest (non-logged-in) branch | branch | UNCOVERED | only the logged-in delegate is tested; the guest Apollo-query + pagination-increment path never runs |
| `getTrainingInstanceSummary` / `getUsersBadges` logged-in→ALM-delegate branch | branch | UNCOVERED (×2) | only the not-logged-in branch is tested for both |
| `enrollToTraining` / `unenrollFromTraining` / `loadMoreBadges` / `getAllDiscussions` / `loadMoreDiscussion` / `postDiscussion` / `deleteDiscussion` logged-in and not-logged-in-fallthrough branches | branch | UNCOVERED (×7) | only the `redirectToLoginAndAbort()===true` short-circuit is tested for all 7; neither the delegate nor the silent-fallthrough branch is exercised for any of them |
| `getTrainings` not-logged-in catch branch + `next`-page-exists pagination boundary | branch | UNCOVERED | only the "no next page" shape is exercised; a real `current_page < total_pages` true case and the Apollo-rejection catch are not |
| `getTransformedFilter` loTypes/loFormat/duration/skillLevel/tagName/price filter branches | branch | UNCOVERED | only `skillName` (empty and populated) is exercised via the 2 guest `getTrainings` tests; the other 6 filter-state branches never build a filter |
| `getOrUpdateFilters` fetch-and-sort-and-cache path (`apolloClient.query(GET_COMMERCE_FILTERS)`, skills/tags `sortList`, `setItemToStorage`, catch) | branch | UNCOVERED | every guest test stubs `getItemFromStorage` to return a (truthy, even if empty) cached array, so the cache-miss fetch branch never runs |

#### APIService (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing directly. `APIService.ts` (~214 lines) is production code inside this group's subtree but has no dedicated spec anywhere in the 251-file suite; the 3 adapter specs only ever `jest.mock('@common/APIService', ...)` it wholesale, so its own logic is never executed for real.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `registerServiceInstance(serviceType, customHook)` guard (`if (getALMConfig().usageType === serviceType)`) | branch | UNCOVERED | this is the exact mechanism behind the module's own documented gotcha ("silent null on unknown `usageType`" — no error thrown, every subsequent call just returns `undefined`); no test anywhere exercises a mismatched/unknown `usageType` |
| ~30 proxy methods' `this.customHooks?.method(...)` optional-chain (null-`customHooks` fallback) | branch | UNCOVERED | every proxy method silently resolves to `undefined` when no adapter is registered; not exercised anywhere |
| `addProductToCartNative` cart-already-added check (`cartItems.find(...)` matching by parsed `loId`) | branch | UNCOVERED | this de-duplication logic lives only here (not in any adapter); a broken split/match would let a duplicate cart-add through with no test failing |
| `addProductToCart` / `addProductToCartNative` / `buyNowNative` null-`customHooks` fallback (`{ ...defaultCartValues, error: true }` / `{ ...defaultCartValues }`) | branch | UNCOVERED | the specific "no adapter registered yet" fallback shape is never asserted |

## almLib/components/ALMDialog

**1/1 spec file audited (AREA COMPLETE) · ~55% protected-branch (estimate) · Verdict: ADEQUATE.** Zero flakiness (the one timer-dependent test correctly uses `jest.useFakeTimers()`/`act()`/`useRealTimers()`; scroll/DOM globals are reset in `beforeEach`). Zero removable tests — every assertion checks a concrete class, style, or callback. The component's structural behavior (overlay-click gating, height/sticky styling, scroll-position save-and-restore) is solidly covered, but `ALMDialogHelper.ts` — the pure class-lookup module this component exists to delegate to, with no spec file of its own — is only partially sampled through the component: 2 of 5 `direction` values and 2 of 5 `borderRadius` values are exercised, the entire non-desktop/mobile device-fallback branch never runs (device context is always mocked `isDesktop:true`), and — most notably — **the closing-vs-opening animation class swap (`isClosing` true vs false), which is the specific reason the component keeps rendering for 300ms after close, is never asserted anywhere**; only the eventual disappearance is checked, not the transitional animation itself.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMDialog](#almdialog) | ADEQUATE | 20 | 0 | 0 | core dialog behavior solid; helper module's class-lookup branches only ~40% sampled |
| [ALMDialogHelper](#almdialoghelper-no-spec-file) | — (no spec) | 0 | — | — | pure class-lookup module, exercised only indirectly and partially via the component spec |

### Per-file detail

#### ALMDialog — ADEQUATE
20 tests (16 `ALMDialog` + 1 `ALMDialogHeader` + 1 `ALMDialogContent` + 2 `ALMDialogFooter`) · flaky 0 · removable 0

_Covered:_ open→shows content / closed-after-300ms-animation→returns null (via `jest.useFakeTimers`); overlay click closes when `overlayClose=true`, not when `false`; click on the dialog body itself does not close (propagation stop); `height` provided/omitted/zero (all correctly resolve min/max height, including the `0` falsy-but-explicit edge case); `stickyPosition` true/false → sticky/relative; `direction` top/bottom explicit classes; `borderRadius` default('all')/explicit('top'); scroll-lock save-on-open (`body.style.top`, `noScroll` class) and restore-on-unmount (`scrollTo`, class removed); `ALMDialogHeader`/`ALMDialogContent` render children; `ALMDialogFooter` explicit `align` and the desktop default (`right`).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| closing-animation class (`isClosing===true` branch of `getAnimationClass`, e.g. `slideOutToBottom`/`fadeOut`) | branch | UNCOVERED | the only close-related test jumps straight from open to fully-elapsed (`advanceTimersByTime(300)`) and checks the dialog is gone; no test ever inspects the DOM *during* the closing window, so the entire opening-vs-closing animation swap — the component's reason for existing — is unverified |
| `direction` = `left` / `right` / `center` (explicit) | branch | UNCOVERED | only `top` and `bottom` are exercised; the other 3 lookup-table entries are not |
| `borderRadius` = `bottom` / `left` / `right` (explicit) | branch | UNCOVERED | only the default (`all`) and `top` are exercised |
| `getDirectionClass`/`getAnimationClass` non-desktop/non-tablet device fallback (mobile → `almDialogBottom`/`slideInFromBottom` or `fadeOut` variants) | branch | UNCOVERED | `useDeviceTypeContext` is mocked `isDesktop:true` for every test in this file; the mobile branch of both helpers never runs |
| `getBorderRadiusClass`/`directionClasses` lookup-miss fallback (`|| ''`) | branch | UNCOVERED | no test passes an unrecognized value to either lookup |
| dialog mounting already-closed (no open→close transition ever occurring) | branch | UNCOVERED | every test's `beforeEach` defaults `mockIsOpen` to `true`; the "renders null on first paint, no animation ever triggered" path is only reached indirectly, never as its own scenario |
| `savedScrollPositionRef.current !== undefined` cleanup guard | note | DEAD BRANCH | the ref is initialized via `useRef<number>(0)`, so this condition can never evaluate false — not a coverage gap, just an unreachable check worth removing if noticed during a refactor |
| `ALMDialogFooter` mobile fallback (`justifyContent: 'space-around'`) | branch | UNCOVERED | `isMobile` is always mocked `false`; only the desktop (`right`) default is exercised |

#### ALMDialogHelper (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing directly. `ALMDialogHelper.ts` is a small, pure, trivially-unit-testable module (3 lookup functions, no dependencies beyond a CSS-module import) but has no dedicated spec; every branch discussed above is only ever reached as a side effect of rendering `ALMDialog`, which is why so much of its lookup-table surface (3/5 directions, 3/5 border radii, the mobile device path, both `|| ''` fallbacks, and the `isClosing` animation swap) goes unexercised — a direct unit spec would be able to assert all of these cheaply and directly, without needing to render the full dialog or fake timers at all.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| see `ALMDialog` detail table above | note | (same gaps, listed once) | this module has no independent test surface — every finding above applies here too |

## almLib/components/ALMFeedback

**3/3 spec files audited (AREA COMPLETE) · ~40% protected-branch (estimate) · Verdict: STRONG on the two spec'd components, WEAK on the utility file, and a total blind spot on the orchestrator.** Zero flakiness (fake timers correctly scoped with `act()`/`useRealTimers()`; user-event v7 sync so un-awaited clicks are safe, matching this repo's established pattern). Zero removable tests — every assertion in all 3 specs checks concrete, specific output. `PrimeFeedbackDialog.spec.tsx` (33 tests) and `PrimeFeedbackForm.spec.tsx` (14 tests) are both genuinely thorough — all 3 question types (scaleTen/likeability/qualitative), both form variants (legacy inline form vs. `FormRenderer` V2), the 2s-timer close, and 2 layers of enrollment-override resolution are all exercised with real assertions. But `FeedbackUtil.spec.ts` only unit-tests 2 of its 5 exported functions (thoroughly); the other 3 — all side-effecting `emit*` functions — are never called for real anywhere in the suite, only referenced as jest mocks from the Dialog spec. And **`PrimeFeedbackWrapper.tsx` (427 lines) — the component that actually decides whether/when a feedback dialog appears at all, polls for notifications via `setInterval` retries, sequences feedback across multiple sub-LOs in a Learning Program, and handles the email deep-link entry point — has no spec file anywhere in the 251-file suite.** This is architecturally more consequential than the Dialog it wraps (which is exhaustively tested), yet it is a complete blind spot.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeFeedbackDialog](#primefeedbackdialog) | STRONG | 33 | 0 | 0 | all 3 question types × both form variants × success/error paths tested; mobile-layout branch entirely unexercised |
| [PrimeFeedbackForm](#primefeedbackform) | STRONG | 14 | 0 | 0 | all 3 render modes + char-counter tested; 500-char truncation clamp never exercised at its actual limit |
| [FeedbackUtil](#feedbackutil) | WEAK | 11 | 0 | 0 | `mapQuestionType`/`getPrimeFeedbackAnswer` exemplary; all 3 `emit*` functions untested in isolation |
| [PrimeFeedbackWrapper](#primefeedbackwrapper-no-spec-file) | — (no spec) | 0 | — | — | 427L notification-polling orchestrator; zero coverage anywhere |

### Per-file detail

#### PrimeFeedbackDialog — STRONG
33 tests · flaky 0 · removable 0

_Covered:_ mount → `L1_FEEDBACK_DIALOG_LAUNCHED` postMessage; header title (course vs. LP) + resolved loName; legacy-form rendering (one `PrimeFeedbackForm` per question) vs. V2 `FormRenderer` (mutually exclusive with the "done" footer); close button (calls `closeFeedbackPopUp` + `emitL1FeedbackClosed([])`); legacy-form mandatory-question validation (error shown, submit blocked); legacy-form submission for all 3 question types (scaleTen score×10, likeability, qualitative-textarea) incl. success banner, `updateNotificationAPI` call (and its skip when `getUserId` resolves null), and the 2s-timer close+`emitL1FeedbackClosed`; "already given" error (failure banner, still updates notification, still closes after timer) vs. unrelated error (silently swallowed, no banner, no close) for the legacy form; V2-form submission success/already-given/cancel; two layers of enrollment resolution (`isParentCourse` selecting `training.enrollment` vs `trainingInstance.enrollment`, and `enrolledInstance.enrollment` override when non-null).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| mobile layout (`getWidgetConfig().isMobile` footer-column swap; `!isMobileBreakpoint` dialog-width style) | branch | UNCOVERED (whole branch, both call sites) | `isMobile`/`isMobileBreakpoint` are mocked `false` in every single test in the file; the entire mobile rendering path — footer column layout and the 780px width override — never runs |
| `enrolledInstance` falsy guard (`enrolledInstance && launchL1Feedback(...)`) | branch | UNCOVERED | every fixture's `loInstance` is truthy; no test omits it to verify `launchL1Feedback` is skipped |
| V2-form (`handleSubmitButtonV2`) unknown-error branch | branch | UNCOVERED | the "unknown error → silently swallowed" scenario is tested only for the legacy form; the identical catch logic in the V2 handler is not separately exercised |
| `feedbackInfo.showAutomatically` truthy value in the submission payload | branch | EXEC-ONLY | always `false` in fixtures; no test's `submitL1Feedback` assertion checks this field when it's `true` |

#### PrimeFeedbackForm — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ mandatory/optional class toggle; question-number-from-index; current-locale text vs. fallback-to-`en-US`; scaleTen (10 radios + rating labels), likeability (5 radios + vertical class), qualitative-text (textarea + maxLength) — mutually exclusive render branches; char-counter initializes at full limit and updates on `keyUp`; counter update skipped when the counter `div` is missing from the DOM.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| neither-locale-matches fallback (current locale absent AND `en-US` absent from `localizedMetadata`) | branch | UNCOVERED | every fixture supplies at least an `en-US` entry; the both-undefined case (rendering an undefined question label) is not exercised |
| 500-char truncation clamp (`Math.min(value.length, characterLimitValue)`) at or beyond the actual limit | branch | UNCOVERED | the only `keyUp` test types 5 characters; remove the `Math.min` clamp entirely and no test fails, since no test ever types near/over 500 characters |

#### FeedbackUtil — WEAK
11 tests · flaky 0 · removable 0

_Covered:_ `mapQuestionType` — all 4 known `questionType` values (SCALE_TEN/LIKEABILITY/L1_QUALITATIVE/NPS) incl. NPS min/max range and mandatory true/false, unknown-type → `null`, empty-`localizedMetadata` → throws; `getPrimeFeedbackAnswer` — full field mapping, missing-answer → `undefined`, empty-questions → `[]`, locale hyphen→underscore replacement (incl. only-first-hyphen boundary with a multi-hyphen locale).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `emitL1FeedbackLaunchSetup` (`hideBody()` + `sendEvent(ALM_DISABLE_NAV_CONTROLS)`) | branch | UNCOVERED (whole function) | never called for real anywhere in the suite; break either side effect and no test fails |
| `emitL1FeedbackLaunched` (`SendMessageToParent({type: L1_FEEDBACK_LAUNCHED}, ...)`) | branch | UNCOVERED (whole function) | never called for real; only ever appears as a `jest.fn()` stub in other specs |
| `emitL1FeedbackClosed` (`showBody()` + `sendEvent(ALM_ENABLE_NAV_CONTROLS)` + `SendMessageToParent(...)`, incl. default `notificationIds=[]`) | branch | UNCOVERED (whole function) | `PrimeFeedbackDialog.spec.tsx` mocks this function wholesale and only asserts *callers* pass the right args to the mock — the real function's own side effects (and its default-parameter behavior) are never exercised |

#### PrimeFeedbackWrapper (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. `PrimeFeedbackWrapper.tsx` (427 lines) is production code in this group's subtree with no dedicated spec anywhere in the 251-file suite, and nothing else in the repo imports it un-mocked either — it is a genuine, total blind spot.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `fetchLoDetails` orchestration (instance resolution from `trainingInstanceId` vs. enrollment's own instance; no-enrollment → immediate close; LP-with-per-course-feedback branch vs. single-LO branch; `emitL1FeedbackLaunchEvent`-config branch that hands off to the parent instead of polling) | branch | UNCOVERED (whole function) | this is the entry-point decision tree for whether feedback shows at all; every branch is unexercised |
| `getFeedbackEnabledSubLOs_lxpv` (per-sub-LO `shouldShowFeedbackPopup` gate incl. `dateCompleted` vs. `playerLaunchTimeStamp` comparison; recursive nested-LP `fetchCurrentLo` expansion) | branch | UNCOVERED (whole function) | the recursive LP-within-LP feedback aggregation and its completion/timestamp gating logic has zero coverage |
| `getNotificationsForLOs` retry/poll state machine (immediate-close when 0 LOs; immediate-launch when all notifications already present; the `setInterval` 3-retry loop at 3000ms incl. the retry-exhausted "taking longer" dialog vs. found-some-notifications-then-launch paths) | branch | UNCOVERED (whole function) | this is the core async polling logic (real `setInterval`, not mocked/faked anywhere) — every one of its ~5 distinct outcomes is unverified |
| `getAndRetryNotificationsForLOs` (per-LO notification matching by `modelIds`, `actionTaken` filtering, "already have enough" bail-out at `size>=10`) | branch | UNCOVERED (whole function) | the matching/filtering logic that decides which sub-LOs still need feedback is unverified |
| `processL1FeedbackEmailNotification` (email deep-link entry point: notification found-and-unactioned → launch, found-and-actioned → close, not-found → falls through) | branch | UNCOVERED (whole function) | the entire email-notification launch path (a distinct entry point from the normal polling flow) has zero coverage |
| `onL1FeedbackClose` sequencing (LP multi-course queue: pops the completed LO, re-launches for the next one, or closes the wrapper when the queue is empty; non-LP → always closes) | branch | UNCOVERED (whole function) | the "show feedback for course 2 of 3 in this LP" sequencing logic is unverified |
| `launchL1Feedback` empty-queue / missing-LO guards | branch | UNCOVERED | both early-`return null` guards are unexercised |
| `modalDialogBody` / `openAlmModalDialog` (generating-feedback vs. taking-longer dialog variants, incl. `showCrossButton`/`showCloseButton` gating) | branch | UNCOVERED | neither of the two modal states this component can show is ever rendered in a test |

## almLib/components/ALMFeedbackV2

**6/6 spec files audited (AREA COMPLETE) · ~67% protected-branch (estimate) · Verdict: STRONG — the best-tested area of the audit so far.** Zero flakiness (fake timers scoped correctly with `afterEach(jest.runOnlyPendingTimers)`; no order-dependence). Zero removable tests — every one of the ~78 tests across 6 files asserts something specific and non-trivial, and several go well beyond the norm: `ALMLikertQuestion.spec.tsx` tests the responsive orientation switch at the *exact* 750px/749px pixel boundary, and `ALMQuestionRenderer.spec.tsx` verifies each of the 4 question-type branches renders its component **and** that the other 3 do not. The one small shared helper, `getErrorMessagehandler` in `question-renderer-props.ts`, has no spec of its own and is never invoked by any of the 4 question-component specs (all of them stub out `RadioGroup`/`TextArea` without calling the `errorMessage` prop function), so its TEXT-vs-other branching and `isInvalid` true/false paths are entirely unverified. The most interesting finding is in `FormRenderer`: its "focus the first question on mount" `useEffect` never actually executes meaningfully in any test, because the spec mocks `@react-spectrum/form`'s `Form` as a plain function component that doesn't forward the `ref` — so `formRef.current` stays `null` throughout the whole suite, and the effect's entire body (the very feature it exists to implement) is dead code as far as the tests are concerned.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMLikertQuestion](#almlikertquestion) | EXEMPLARY | 15 | 0 | 0 | exact-pixel responsive boundary (750/749) tested; `useMemo`'s incomplete deps never exercised via rerender |
| [ALMNPSQuestion](#almnpsquestion) | EXEMPLARY | 17 | 0 | 0 | full min/max/theme/disabled/required matrix |
| [ALMTextQuestion](#almtextquestion) | EXEMPLARY | 10 | 0 | 0 | char-counter incl. live typing; `errorMessage` prop never invoked |
| [ALMQuestionRenderer](#almquestionrenderer) | EXEMPLARY | 8 | 0 | 0 | all 4 type branches + mutual-exclusivity + locale fallback chain |
| [ALMCourseEffectivenessQuestion](#almcourseeffectivenessquestion) | STRONG | 11 | 0 | 0 | the "always mandatory / always required" hardcoding (no ternary, unlike its siblings) is never itself asserted |
| [FormRenderer](#formrenderer) | STRONG | 12 | 0 | 0 | submit/cancel/theme/locale/dividers all solid; focus-on-mount effect is dead code in every test |
| [getErrorMessagehandler](#geterrormessagehandler-no-spec-file) | — (no spec) | 0 | — | — | shared error-message factory, never invoked by any of the 4 question-component specs |

### Per-file detail

#### ALMLikertQuestion — EXEMPLARY
15 tests · flaky 0 · removable 0

_Covered:_ label/locale/mandatory-class true+false; order passed to aria span; all 5 translation-key pairs requested; responsive orientation+labelPosition (wide→horizontal/top, narrow→vertical/side) with exact boundary tests at 750px (wide) and 749px (narrow); `radio_label` class present/absent by width; click→`onAnswerChange`; disabled; required-false.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `useMemo(..., [onAnswerChange])` incomplete dependency array (the memo ignores `isNarrow`/`disabled`/`question.required` changes) | branch | UNCOVERED (as a regression) | every width variant is tested via a **fresh mount**, never a rerender of the same instance with a changed `screenWidth`; the tests would pass identically even if the memo were reactive or fully broken, so a real-world "resizing the window doesn't update the layout" regression would slip through undetected |
| `getErrorMessagehandler(QuestionType.LIKERT)` | branch | UNCOVERED | passed to the (mocked) `RadioGroup` but never invoked |

#### ALMNPSQuestion — EXEMPLARY
17 tests · flaky 0 · removable 0

_Covered:_ label/locale/mandatory-class true+false; order + min/max passed to aria spans; radio count for default (0-10=11) and custom (1-5=5) ranges incl. min/max passed through to the description; theme light/dark class; click→`onAnswerChange`; disabled true+false; required-false; both helper labels requested.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getErrorMessagehandler(QuestionType.NPS)` | branch | UNCOVERED | passed to the (mocked) `RadioGroup` but never invoked |

#### ALMTextQuestion — EXEMPLARY
10 tests · flaky 0 · removable 0

_Covered:_ label/locale/mandatory-class true+false; order passed to aria span; char-counter initializes at full `maxLength` and updates live while typing; `onAnswerChange` called with typed value; disabled; required-false → textarea not required.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getErrorMessagehandler(QuestionType.TEXT)` | branch | UNCOVERED | passed to the (mocked) `TextArea` but never invoked |
| char-counter at/beyond the 500-char `maxLength` | branch | UNCOVERED | the only typing test types 5 characters; the clamp-to-zero (or negative) boundary at the actual limit is never exercised |

#### ALMQuestionRenderer — EXEMPLARY
8 tests · flaky 0 · removable 0

_Covered:_ all 4 `QuestionType` branches (TEXT/NPS/LIKERT/COURSE_EFFECTIVENESS) each render their own component **and** verified not to render any of the other 3; `questionText` locale-match / no-match-falls-back-to-`questionText` / empty-`translations`-falls-back, all 3 explicitly distinguished; order passed to the question-number translation call.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `question.type` matching none of the 4 known types | branch | UNCOVERED | all 4 conditionals would be false and nothing would render; no test exercises an unrecognized/future type |

#### ALMCourseEffectivenessQuestion — STRONG
11 tests · flaky 0 · removable 0

_Covered:_ label/locale; order passed to aria span; exactly 10 radio options with values 1–10 in order; click→`onAnswerChange`; disabled true+false; theme light/dark class; both helper labels requested.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| unconditional `className={styles.feedback_mandatory}` (unlike its 3 sibling components, this one has no `required`-ternary — it is always styled mandatory) | branch | UNCOVERED | no test queries for the mandatory class at all here; remove the class entirely and no test fails |
| `isRequired={true}` hardcoded on `RadioGroup` (ignores `question.required`) | branch | UNCOVERED | this spec's own `RadioGroup` mock doesn't destructure/render `isRequired`, so even a test that wanted to verify "always required regardless of the question's own flag" has no way to observe it |
| `getErrorMessagehandler(QuestionType.COURSE_EFFECTIVENESS)` | branch | UNCOVERED | passed to the (mocked) `RadioGroup` but never invoked |

#### FormRenderer — STRONG
12 tests · flaky 0 · removable 0

_Covered:_ renders one entry per question with 1-based order; divider shown between questions (N-1 count) for 2 questions, hidden for 1; locale and theme (`getModalTheme` result) passed to `Provider`; submit collects all `handleAnswerChange` updates into one object (incl. last-write-wins on repeated changes to the same question) and calls `onFormSubmit`; cancel calls `onCancel` and never `onFormSubmit`; cancel button is `type="button"` (won't trigger native submit) while the other is `type="submit"`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| focus-on-mount `useEffect` (focuses the first `textarea` when `questions[0].type===TEXT`, else the first `input`) | branch | UNCOVERED (whole effect, both branches) | the spec mocks `@react-spectrum/form`'s `Form` as a plain function component, which does not forward the `ref` prop; `formRef.current` is therefore always `null`, so `formRef.current?.UNSAFE_getDOMNode()?.children` short-circuits and neither focus branch — nor the `clearTimeout` cleanup — ever actually runs in this suite |
| `getALMConfig()?.themeData.name` (optional-chained on the config call, but **not** on `.themeData` itself) | branch | UNCOVERED | if `getALMConfig()` ever returns an object without a `themeData` field, this throws (`Cannot read properties of undefined`) instead of degrading gracefully; every test's mock always supplies `themeData`, so this latent crash path is never exercised |

#### getErrorMessagehandler (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing directly. `getErrorMessagehandler` (in `question-renderer-props.ts`) is a tiny pure factory (TEXT → one required-message key, all other types → another) called by all 4 question components as their `RadioGroup`/`TextArea` `errorMessage` prop, but every one of those 4 specs mocks `RadioGroup`/`TextArea` down to a plain wrapper that never calls the `errorMessage` function it's handed — so neither branch, nor either `isInvalid` true/false path inside them, is ever executed anywhere in the suite.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `questionType === QuestionType.TEXT` branch vs. the `else` (LIKERT/NPS/COURSE_EFFECTIVENESS) branch, and each branch's `isInvalid` true/false | branch | UNCOVERED (whole function) | swap the two translation keys, or invert either `isInvalid` check, and no test anywhere fails |

## almLib/components/ALMGoToTop

**1/1 spec file audited (AREA COMPLETE) · ~100% protected-branch (estimate) · Verdict: EXEMPLARY.** Zero flakiness (the debounced scroll handler is captured and invoked manually via a mock, so no real timers or real `scroll` events are needed; `act()` wraps every state-changing call). Zero removable tests. This tiny component (one `useState`, one debounced scroll listener, one memoized class string, one click handler) is fully and precisely protected, including the one detail that's easy to get wrong: the `>300` (strict) threshold is verified at the exact boundary (300 → still hidden, 301 → shown), not just with comfortably-clear values.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMGoToTop](#almgototop) | EXEMPLARY | 9 | 0 | 0 | exact scroll-threshold boundary (300/301); debounced listener add/remove with the exact function reference; click-to-scroll |

### Per-file detail

#### ALMGoToTop — EXEMPLARY
9 tests · flaky 0 · removable 0

_Covered:_ initial render hidden + accessible `aria-label`; scroll above/at/just-above/back-below the 300px threshold (incl. the exact 300-vs-301 boundary, proving the comparison is strictly `>` not `>=`); click calls `scrollTo({top:0, behavior:'smooth'})`; mount registers the scroll listener via `debounce(toggleVisible, 100)` with the exact debounced function; unmount removes that same exact listener reference.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

## almLib/components/ALMLpLeaderBoard

**2/2 spec files audited (AREA COMPLETE) · ~80% protected-branch (estimate) · Verdict: STRONG on the parent, EXEMPLARY on the item component.** No confirmed flakiness, but one static test-hygiene risk: `ALMLpLeaderBoard.spec.tsx`'s "should not render 'View All' when widget link is disabled" test calls `getWidgetConfig.mockReturnValue({disableLeaderBoardWidgetLink: true})` and never resets it — `jest.clearAllMocks()` in the file's `beforeEach` clears call history but **not** a configured `mockReturnValue`, so every test declared after this one in the file silently runs with `disableLeaderBoardWidgetLink: true` instead of the intended default. No currently-failing test depends on the polluted value (the 4 tests that run afterward don't check "View All" visibility), so nothing is broken today — but it's exactly the kind of missing-reset/shared-mutable-state signal that turns into a real flaky failure the next time someone adds or reorders a test in this file. Zero removable tests. The parent's 3-way display-mode logic (`NONE`/`ALL_LEARNERS`/`TOP_LEARNERS`) is unusually well covered: both independent sub-conditions of "is the leaderboard empty" (zero-length list vs. top learner has 0 points) are tested separately rather than assumed equivalent.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMLpLeaderBoardItem](#almlpleaderboarditem) | EXEMPLARY | 6 | 0 | 0 | rank-tie styling, avatar fallback, current-user highlight all asserted |
| [ALMLpLeaderBoard](#almlpleaderboard) | STRONG | 20 | 0 (1 risk) | 0 | display-mode state machine thoroughly covered; leaked `getWidgetConfig` mock is a latent order-dependence risk |

### Per-file detail

#### ALMLpLeaderBoardItem — EXEMPLARY
6 tests · flaky 0 · removable 0

_Covered:_ rank differs from previous → shows rank number + `leaderBoardItem` class (not `leaderBoardExistingItem`); rank same as previous → hides rank + uses `leaderBoardExistingItem` class; image URL present → renders `<img>`; empty image URL → renders the default-avatar SVG instead (and no `img` role); `isCurrentUser` true/false → highlight class present/absent.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMLpLeaderBoard — STRONG
20 tests · flaky 0 (1 hygiene risk) · removable 0

_Covered:_ `isGamificationEnabled` true→renders / false→`null`; collapse/expand toggle (both directions); the full 3-way `learnersDisplay` derivation — empty list→`NONE`, all-top-learner-points-zero→`NONE` (tested as a **separate** case from the empty-list case), current-user-in-list→`ALL_LEARNERS` (top 5 shown), current-user-not-in-list→`TOP_LEARNERS` (top 3 + current-user-with-dots-separator shown); rules modal open/display-rules/close; gamification rule enabled/disabled display for all 3 rule types; "View All" link shown/hidden by both its gating conditions (`learnersDisplay!=NONE` and `disableLeaderBoardWidgetLink`) and its click wiring to `handleLpLeaderBoardSeeAllModal(training.id, trainingInstanceId.id)`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| tie-rank separator (`user.rank === leaderBoardUserList[index+1].rank` → `smallSeparator` vs. `seperator`) | branch | UNCOVERED | every fixture list has strictly distinct, ascending ranks; no test gives two adjacent entries the same rank to verify the tied-rank styling |
| `getSpecifiedRuleItem` empty-`gamificationRules`-array branch (`gamificationRules.length > 0 ? find(...) : {}`) | branch | UNCOVERED | no test passes an empty `gamificationRules` array; only "has rules" (some enabled, some effectively absent) is exercised |
| `getALMObject().handleLpLeaderBoardSeeAllModal &&` guard when the handler is falsy/undefined | branch | UNCOVERED | every test's `getALMObject` mock supplies the handler; the safe-no-op path when the parent doesn't provide one is never exercised |
| `getCollapseOrExpandImage` (`ChevronDown` vs. `ChevronUp` selection by `isCollapsed`) | branch | EXEC-ONLY | both toggle states are exercised (via the collapse/expand test) but neither asserts *which chevron icon* is actually rendered — only that the unrelated body text appears/disappears |
| `getWidgetConfig` mock leak (test-hygiene) | test | FLAKY (risk) → add reset | `getWidgetConfig.mockReturnValue({disableLeaderBoardWidgetLink:true})` set in one test is never restored to the default; `jest.clearAllMocks()` doesn't undo a configured return value, so later tests in the file silently inherit it (harmless today only because none of them check "View All" visibility) |

## almLib/components/ALMPopup

**1/1 spec file audited (AREA COMPLETE) · ~45% protected-branch (estimate) · Verdict: ADEQUATE.** Zero flakiness (no real timers; `getBoundingClientRect` is mocked deterministically; unmount/listener-cleanup explicitly tested). Zero removable tests — all 14 tests assert something concrete. The click-outside interaction — arguably the most bug-prone part of any popup component — is exemplary: 7 tests exercise essentially every sub-condition of the compound guard (outside click, inside click, feature disabled, post-unmount no-op, not-open means no listener at all, missing-`onClose` doesn't throw, click on the trigger element itself is excluded). But the component's *other* major piece of logic — the `useEffect` that positions the popup relative to its trigger (`getPositionStyles`: top-vs-bottom placement, left/right/center horizontal offset, the `.closest('.alm-popup-almPopupContent')`-vs-fallback trigger-rect resolution) — has **zero** assertions anywhere, even though the spec's global `beforeEach` mocks `Element.prototype.getBoundingClientRect` with specific, deliberately-shaped values that only this effect would ever consume. Nothing in the suite ever reads `popup.style.top`/`.left`/`.right`/`.bottom` to confirm the math is right. Compounding this, the no-`direction`-prop fallback branch of `getDirectionClass` returns `styles.almDialogCenter` / `styles.almDialogBottom` — class names that match `ALMDialog`'s CSS module, not `ALMPopup.module.css`'s own naming convention (`almPopupTop`, `almPopupBottom`, etc., used everywhere else in this same file) — a strong signal of a copy-paste bug from the sibling `ALMDialogHelper.ts`. No test ever omits the `direction` prop, so this likely-broken fallback (probably resolving to an undefined/no-op class) is invisible to the suite.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMPopup](#almpopup) | ADEQUATE | 14 | 0 | 0 | click-outside exemplary; trigger-relative positioning effect entirely untested; likely copy-paste bug in the no-direction fallback goes uncaught |

### Per-file detail

#### ALMPopup — ADEQUATE
14 tests (13 `ALMPopup` + 1 `ALMPopupContent`) · flaky 0 · removable 0

_Covered:_ `isOpen` false→renders nothing / true→renders children; `direction` top/bottom explicit classes; `borderRadius` default(`all`)/explicit(`top`) classes; combined class application (`almPopup` + direction + borderRadius together); click-outside closes (outside click calls `onClose`, inside-popup click doesn't, `closeOnClickOutside=false` disables it entirely, no listener attached at all when not open, listener removed after unmount so a later click is a no-op, missing `onClose` doesn't throw); clicking the exact trigger element is excluded from "outside"; `ALMPopupContent` renders children.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| trigger-relative positioning `useEffect` (`getPositionStyles`: `direction==='top'` → `top`/`bottom:auto` vs. default → `bottom`/`top:auto`; `position` left/right/center → left/right offset incl. the `25%` `CENTER_POSITION` constant and `24px` `POPUP_OFFSET`; `trigger.closest('.alm-popup-almPopupContent')` vs. `trigger.getBoundingClientRect()` fallback; `!popup` early return) | branch | UNCOVERED (whole effect) | despite the spec mocking `getBoundingClientRect` with specific `top`/`bottom`/`left`/`right` values seemingly for this exact purpose, no test ever reads the popup's resulting inline `style.top`/`.left`/`.right`/`.bottom`; break the top-vs-bottom branch, the offset math, or the trigger-rect resolution and no test fails |
| `getDirectionClass` no-`direction` fallback returning `styles.almDialogCenter`/`styles.almDialogBottom` | branch | UNCOVERED — likely real bug | these class names follow `ALMDialog.module.css`'s naming, not this file's own `almPopup*` convention used for every other class in the component; almost certainly a copy-paste artifact from `ALMDialogHelper.ts` that silently resolves to `undefined` in `ALMPopup.module.css`. No test ever renders `<ALMPopup>` without a `direction` prop, so this is invisible |
| `direction` = `left` / `right` / `center` (explicit) | branch | UNCOVERED | only `top` and `bottom` are exercised |
| `borderRadius` = `bottom` / `left` / `right` (explicit) | branch | UNCOVERED | only the default (`all`) and `top` are exercised |
| `directionClasses`/`borderRadiusClasses` lookup-miss fallback (`|| ''`) | branch | UNCOVERED | no test passes an unrecognized value to either lookup |
| `handleClickOutside`'s `!triggerRef?.current?.contains(target)` sub-condition, isolated from the `!==` exact-match check | branch | UNCOVERED | only a click on the trigger element *itself* is tested; a click on a child/descendant of the trigger (which `.contains()` — but not `!==` — would also need to exclude) is not |
| `dialogClass` prop | branch | UNCOVERED | no test supplies a custom `dialogClass` and checks it's applied to the popup's className |

## almLib/components/ALMRatings

**1/1 spec file audited (AREA COMPLETE) · ~95% protected-branch on live code (estimate, dead code excluded) · Verdict: STRONG.** Zero flakiness (no timers; `userEvent.click`/`fireEvent.mouseEnter`/`mouseLeave` are all synchronous and consistent with this repo's user-event v7 sync behavior). Zero removable tests. Every code path that actually reaches the DOM is thoroughly tested: the interactive 5-star radio mode (radio count, per-index `aria-label`, click→`submitRating(index)`, `checked` state from `ratingGiven`, hover-shows-full-stars-up-to-index, hover-leave-reverts, the `ratingGiven===-1`→empty-container edge case), the average-rating display (`avgRating===0`→"No Rating" text incl. Spanish i18n, truthy `avgRating`→icon+"`X/5`" text), and accessibility (`aria-hidden` on the display container, `label[for]`↔`input[id]` association).

**The single most important finding isn't a coverage gap at all: it's dead code.** `numFullStars`/`numHalfStars`/`numEmptyStars` state and the `template` array built from them (ALMStarRating.tsx:38-42, 72-93) — including all the `decimalRating > 0.8` / `> 0.2` half-star-rounding branches inside the first `useEffect` (lines 56-66) — are computed on every render but **`template` is never read anywhere in the component's return value**. `avgRatingRender()` only ever renders the single `AVG_RATING_STAR` icon plus a plain "`X/5`" text string; it does not consult `template` at all. This means the whole half-star computation is vestigial: no test could ever meaningfully protect it, not because of a test-writing gap, but because changing it has zero observable effect on anything the app renders. This is excluded from the protected-branch estimate above (treated like CANNOT-DETERMINE) rather than counted as an UNCOVERED gap, since no test — however written — could close it without the component also being fixed to actually use `template`.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMStarRating](#almstarrating) | STRONG | 16 | 0 | 0 | everything actually rendered is thoroughly tested; the half-star computation feeding `template` is dead code no test can protect |

### Per-file detail

#### ALMStarRating — STRONG
16 tests · flaky 0 · removable 0

_Covered:_ avg-rating text (`5/5`) and icon presence; "No Rating" text when `avgRating===0` incl. Spanish-locale translation; interactive mode: exactly 5 radio inputs, per-index `aria-label` (`"1 star"`…`"5 star"`), click sets `checked`/calls `submitRating(index)`, initial `checked` state from `ratingGiven`; hover shows full stars up to the hovered index and empty beyond, reverts to `ratingGiven` on mouse-leave; `ratingGiven===-1` with no `avgRating` renders an empty container; `submitRating` called on mount for both `ratingGiven` and `avgRating` props; `aria-hidden` on the avg-display container; `label`↔`input` `htmlFor`/`id` association.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `numFullStars`/`numHalfStars`/`numEmptyStars`/`template` computation, incl. `decimalRating > 0.8` (round up to next full star) and `> 0.2` (half star) branches | note | DEAD CODE | `template` (built by the second `useEffect`) is never read by any render path — `avgRatingRender()` only shows the single `AVG_RATING_STAR` icon + "`X/5`" text, never the computed full/half/empty star array. No `avgRating` value (e.g. 4.9 to hit the `>0.8` branch) could ever make a test observe a difference here without the component itself being fixed to render `template` |
| `avgRatingStars()`'s `avgRating !== undefined && avgRating !== null` guard | branch | DEAD BRANCH | only ever called from `avgRatingRender()`, which is only reached when `displayRating()` has already confirmed `avgRating` is truthy — the guard's false path is unreachable from any caller |

## almLib/components/ALMSkills

**3/3 spec files audited (AREA COMPLETE) · ~38% protected-branch (estimate) · Verdict: ADEQUATE overall — EXEMPLARY utils, ADEQUATE container, WEAK 3D graph.** Zero confirmed flakiness across all 3 files (no `jest.useFakeTimers` misuse observed; `ExternalSkillGraphComponent.spec.tsx` correctly fakes timers/rAF for its 3D loop). One static **risk** flag: `ALMSkillComponent.spec.tsx`'s `selectingExternalTab_loadsExternalSkillFrame_rendersExternalSkillGraph` test relies on a real (unmocked) 300ms `setTimeout` inside `updateFrameLoaded` completing within `waitFor`'s polling window rather than advancing fake timers — reliable today but a real-timer dependency, not a deterministic wait. Zero removable tests found. The area's shape is bimodal: `ALMSkillComponent.utils.ts` (pure DOM/string helpers) is thoroughly tested including every branch of `getCssFromParentFrame` and all 4 combinations of `sendSkillsSkipLinks`; `ALMSkillComponent.tsx` (the 900-line container) has solid mode/tab/save/remove/search structural coverage but an entire cluster of tooltip-formatting functions (`getSkillLevelName`, `getFormattedSourceString`, `getCreditsPercent`, `populateUserSkillInterestLevelData`) is dead in every test because the only fixture (`DEFAULT_ITEMS`) has `source: 'USER_SELECTED'` (the one value that suppresses the source label) and `userSkills: []` (which makes the level/credits loop a no-op); **biggest risk in the whole area**: `ExternalSkillGraphComponent.tsx` (~1,370 lines of three.js graph interaction logic) has only 13 tests, all checking initial render structure and the two mount-time API calls — every interactive path (canvas click/hover node selection, search+typeahead with keyboard nav, account-specific-checkbox refetch, node add/remove + reset-graph, the thundering-effect interval) is completely unexercised.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMSkillComponent.utils](#almskillcomponentutils) | EXEMPLARY | 33 | 0 | 0 | every helper + branch combination covered, incl. all 4 `sendSkillsSkipLinks` combos |
| [ALMSkillComponent](#almskillcomponent) | ADEQUATE | 25 | 0 (1 real-timer risk) | 0 | mode/tab/save/search structure well covered; tooltip-formatting cluster entirely dead; deselect/ADD-save/PRL-empty untested |
| [ExternalSkillGraphComponent](#externalskillgraphcomponent) | WEAK | 13 | 0 | 0 | only mount/structure asserted; the entire interactive 3D graph is unexercised |

### Per-file detail

#### ALMSkillComponent.utils — EXEMPLARY
33 tests · flaky 0 · removable 0

_Covered:_ `getCssFromParentFrame` (first-match / append-join / multi-match-join / no-match empty / STYLE-vs-LINK ownerNode filter / empty stylesheets); `getExternalSkillFrameCss` template content (class names, hover states, media query, checkbox styling, keyframes); `getAttrStyle` (present / null); `addBodyStyles` (copies styles / empty / multiple props); `addExternalFontLink` (link found+copied incl. all attributes / no link found → no-op); `addExternalSkillFrameCss` (style element created with generated CSS); `copyStyleSheetsToChildFrame` (copies N links / no links → no-op / correct selector query); `sendSkillsSkipLinks` (all 4 combinations of `isPrlEnabled`×`hasItems`, correct label per PRL state, correct event type + emit-links target).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMSkillComponent — ADEQUATE
25 tests · flaky 0 (1 real-timer risk) · removable 0

_Covered:_ VIEW-mode structure (heading, skill-interest item id/role, name, Go-to-Home, Add-Interest shown/hidden by PRL+exploreSkills, empty-state icon, View-more-when-hasMoreItems, tab-menu shown when `enableExternalSkills`); external-tab iframe mount (`ExternalSkillGraphComponent` rendered inside the iframe's own `contentDocument`); PRL-enabled hides standard header; ADD-mode-from-URL heading; Add-Interest→update-mode transition (calls `fetchSkills`, shows search input); Back→VIEW-mode (calls `fetchUserSkillInterest`); Add/save (empty-selection error message + no save call, vs. selecting a skill → `saveUserSkillInterest(['1'])`); Remove-skill-interest (calls `removeUserSkillInterest` with id); search Enter-with-term→`searchSkill` / Enter-empty→`fetchSkills`; View-more→`loadMoreUserSkillInterest`; Go-to-Home→`SendLinkEvent`; a11y skip-link target attribute.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| tooltip-formatting cluster: `getSkillLevelName` (1/2/3/default switch), `getFormattedSourceString` (ADMIN_ASSIGN/LO_ENROLL/USER_SELECTED/default switch), `getCreditsPercent`, `populateUserSkillInterestLevelData` | branch | UNCOVERED (whole cluster dead) | `getSkillToolTip` only calls `getFormattedSourceString` when `skillInterest.source !== 'USER_SELECTED'`, and only iterates `populateUserSkillInterestLevelData` output when `userSkillInterest.userSkills` is non-empty — the only fixture (`DEFAULT_ITEMS`) has `source:'USER_SELECTED'` and `userSkills:[]`, so all 4 functions are dead in every test; swap the switch's return strings, invert the `!==` guard, or break the `id.split('_')[2]` level-parsing and nothing fails |
| `toggleSkillSelection` deselect path (`skillIndex > -1` → splice + `removeHighlight`) | branch | UNCOVERED | the "Add button (save)" test only selects a skill once; no test clicks the same skill twice to exercise deselection |
| `highlightSelectedSkill`/`removeHighlight`/`highlightAllSelectedSkills` DOM mutations (className, `ariaPressed`, `children[1].style.display`) | branch | UNCOVERED | `selectedInterest` never becomes non-empty at the point `highlightAllSelectedSkills` runs in any test, so the visual-selection side effects are never asserted |
| `saveSkillInterest`'s `isAddMode() ? goToHomeHandler() : loadDefaultState()` — ADD-mode branch | branch | UNCOVERED | every save test reaches update mode via "Add Interest" (mode=`update`); no test saves while in ADD mode (`?mode=add` from URL) to verify it navigates home instead of resetting to view |
| `getAccount` effect's `prlCriteria.enabled \|\| recommendationAccountType===CPENEW/CPE` short-circuit forcing `shouldShowTabs=false` | branch | UNCOVERED | the "PRL enabled" test never asserts tab-menu absence, and `CPENEW`/`CPE` recommendation-type values are never used in any fixture |
| `noSkillInterestPresent`'s single-GENERAL-item branch; `getViewModeSection`'s GENERAL-name filter; `noSkillPresent`/`getNoSkillSection('...noSkill')` (all-filtered-out skills) | branch | UNCOVERED | `DEFAULT_ITEMS`/`DEFAULT_SKILLS` never include a `GENERAL`-named or non-`ACTIVE`-state entry, and `hasMoreSkills` is always `false`, so the "Explore more" button and the no-skill empty state are never rendered |
| `landingPage` useMemo (`getALMObject()?.getLandingPageFromMenu` truthy+function branch) | branch | UNCOVERED | the mock's `getLandingPageFromMenu` is always `null` (not a function), so `showHomePageLink`'s false path and `goToHomeHandler`'s `navigateToCustomPage` branch never run |
| `selectingExternalTab_loadsExternalSkillFrame_rendersExternalSkillGraph` relies on the real 300ms `updateFrameLoaded` timeout resolving inside `waitFor` | test | Flaky (risk) | real-timer dependency for an async UI transition; reliable locally but not a deterministic wait — converting to `jest.useFakeTimers()` + `act(() => jest.advanceTimersByTime(300))` would remove the risk |

#### ExternalSkillGraphComponent — WEAK
13 tests · flaky 0 · removable 0

_Covered:_ initial render structure (search input type, graph-area element, account-specific checkbox, selected-skills heading, search role+aria-label); `learnerMobileApp` config toggling the `displayNone` class on the graph area; `stopThreeJS` imperative handle (cancels animation frame, disconnects the `ResizeObserver`); `fetchGraphData` on mount (calls `/cc/init_external_skill_graph`, omits `account_id` when `ALL_ACCOUNTS` default); `selectedExternalInterest` pre-population (fetches `/cc/get_node_meta` for a pre-selected id not yet in the graph, skips the fetch when the prop is empty).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `handleClickOnCanvas` (node select/deselect via raycaster intersection, camera move, edge redraw, `hideNonRelatedNodes`) | branch | UNCOVERED | the entire click-to-select-a-node flow — arguably this component's core interaction — has no test; break the select-vs-deselect branch (`selectedNodes.indexOf(nodeId) > -1`) and nothing fails |
| `handleMouseOverOnCanvas` (hover label add/remove) | branch | UNCOVERED | no test simulates a `mousemove` on the canvas |
| `handleAccountSpecificCheckboxClick` (stops timers, clears graph, toggles `ALL_ACCOUNTS`, refetches) | branch | UNCOVERED | no test clicks the account-specific checkbox to verify the graph is cleared and refetched with `account_id` |
| search + typeahead (`handleSkillInput`'s min-character guard, `search()`'s API call + result-count capping, `handleKeydown`'s arrow-up/down/enter navigation, `handleClickOutsideTypeahead`) | branch | UNCOVERED | no test types into the skill-input, so the entire typeahead subsystem (including the `MAX_SEARCH_OPTIONS_TO_SHOW` cap and the no-results branch) is unexercised |
| `handleClickOnSkillsArea` (remove-via-close-button vs. select-via-node-chip, `getNodeId`'s parent-tag branching) | branch | UNCOVERED | no test clicks inside the selected-skills chip area |
| `handleResetButtonClick`/`showResetGraphIcon`/`showAllHiddenNodes` (reset-graph icon shown once, restores all hidden nodes) | branch | UNCOVERED | no test drives `hideNonRelatedNodes` far enough to make the reset icon appear or click it |
| `getAllNodesBelongingToNearbyClusters` (paginated cluster-loading on camera movement) | branch | CANNOT-DETERMINE (untestable without simulated camera movement + `isPaginated` fixture) | `startIntervalTimer`'s 750ms poll never fires in any test (fake timers not advanced), so this pagination path is unreachable as currently structured |

_Rewrite sketch for the highest-value gap (canvas node selection) — the raycaster path can be driven deterministically by mocking `Raycaster.intersectObjects` to return a fixed object, then firing a real `click` on the rendered `<canvas>`:_

```tsx
(Raycaster as unknown as jest.Mock).mockImplementation(() => ({
  setFromCamera: jest.fn(),
  intersectObjects: jest.fn(() => [{ object: { name: 101, material: { color: { setHex: jest.fn() } } } }]),
}));
// ...render with a node already present in `nodes` (via fetchGraphData mock returning nodes_data for id 101)...
const canvas = mockCanvas; // the WebGLRenderer.domElement mock, appended to GRAPH_AREA
fireEvent.click(canvas);
expect(props.setSelectedExternalInterest).toHaveBeenCalledWith([101]);
```

## almLib/components/ActiveFields

**1/1 spec file audited (AREA COMPLETE) · ~33% protected-branch (estimate) · Verdict: ADEQUATE container, but the area as a whole is WEAK because its render-logic-heavy child has zero coverage.** Zero flakiness (all 14 tests are synchronous `fireEvent` + one `waitFor` on a resolved promise). Zero removable tests — every assertion checks a concrete outcome. `ActiveFieldsContainter.spec.tsx` mocks `ALMActiveFields` completely (`jest.mock('@components/ActiveFields/ALMActiveFields', ...)`), which is the right call *for testing the container in isolation*, but there is no companion spec anywhere in the repo that renders the real `ALMActiveFields.tsx` — confirmed via a repo-wide grep for the name. That file (~200 lines) contains all of the field-type-dispatch logic (plain text vs. dropdown vs. multi-value text vs. predefined-multi-value switches) and is 100% unprotected. Within the container itself, one asymmetry is worth flagging: `onSwitchValueUpdate`'s "switch turned on" branch mutates `fields[fieldName]` in place but **never calls `setUserFieldData`** (only the "switch off" branch does) — the suite's own `onSwitchValueUpdate_valueSelected_noDataUpdate` test explicitly asserts this *is* the current behavior, which locks in the asymmetry as "expected" rather than flagging it as a state-management smell (the on-path only "works" because the mutated array object is shared by reference with whatever `useProfile()` returns, so it surfaces on the next unrelated re-render rather than being explicitly committed).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ActiveFieldsContainter](#activefieldscontainter) | ADEQUATE | 14 | 0 | 0 | container logic well covered; its child `ALMActiveFields.tsx` has no test at all |

### Per-file detail

#### ActiveFieldsContainter — ADEQUATE
14 tests · flaky 0 · removable 0

_Covered:_ two-section render with config-driven titles; save button shown when fields exist / hidden when the fields array is empty; `getConfigurableAttributes` called with the config's CSS selector; `predefinedMultiValues` map init — null `user.fields` → all entries `false`, existing `user.fields` → matching allowed values `true`, values not in `allowedValues` excluded from the map; `onActiveFieldUpdate` merges a new field and preserves existing ones; `onSwitchValueUpdate` deselect removes the attr from the array (incl. when the array is `undefined`); `updateSelectedMultiValues` updates the map only (no `setUserFieldData` call); save-button click calls `updateAccountActiveFields` with the current fields + user id.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `ALMActiveFields.tsx` — entire component (showTextField/showDropdown/isMultiValuedTextField/hasPredefinedMultiValues branch selection, `dropDownValue()`'s option-list building, the multi-value label text, per-allowed-value `Switch`/bold-vs-normal styling) | note | NO SPEC EXISTS | `ActiveFieldsContainter.spec.tsx` mocks this component away entirely and no other spec file in the repo renders it (confirmed via repo-wide search); every one of its render branches is unprotected — break `showDropdown`'s `allowedValuesPresent && !isMultiValue` condition, or the `dropDownValue()` option builder, and nothing fails |
| `onSwitchValueUpdate`'s attrValue-truthy ("switch on") branch never calling `setUserFieldData` | branch | UNCOVERED (asymmetry only asserted as absence, not verified correct) | the suite proves the call is skipped but never verifies the resulting `fields` mutation is actually visible to a subsequent save — e.g. via a follow-up save-button click after a "switch on" — so a fix that made this path *also* forget to mutate `fields` correctly would not be caught |
| useEffect's else-branch `multiValues` variable reused across `accountActiveFields.fields.forEach` iterations (declared outside the loop, never reset per-field) | branch | UNCOVERED — latent bug | only one active field exists in every fixture; with 2+ multi-value fields where the first has a `userFields` entry and the second doesn't, the second would incorrectly inherit the first's filtered `multiValues` array (the `if (userFields[activeField.name])` guard only reassigns `multiValues`, never clears it) |
| `showActiveFieldButton = accountActiveFields?.fields \|\| user?.fields` OR-fallback (falling through to `user?.fields` when `accountActiveFields.fields` is nullish, as opposed to just empty) | branch | UNCOVERED | `renders_noSaveButton_whenNoFields` uses `accountActiveFields.fields: []` (truthy, just empty) — the button hides because `.length > 0` is false, not because the OR actually fell back to `user?.fields`; no fixture ever makes `accountActiveFields.fields` itself `undefined`/`null` |
| `getActiveFieldAttributes`'s `getConfigurableAttributes(cssSelector) || {}` fallback | branch | UNCOVERED | the mock always returns a populated object; no test makes `getConfigurableAttributes` return a falsy value to confirm the `{}` default prevents a destructure crash |

## almLib/components/Author

**1/1 spec file audited (AREA COMPLETE) · ~60% protected-branch (estimate) · Verdict: ADEQUATE.** Zero flakiness (`userEvent.click` used directly without explicit `act()` wrapping, consistent with this repo's synchronous user-event v7 — no timers, no unresolved promises left dangling). Zero removable tests — all 21 tests assert a concrete, specific outcome (text content, `aria-label`, presence/absence of a testid, or a mock's call args). The component's structural surface (author-type derivation from props vs. URL, avatar/name for both author types, list-vs-tile rendering, empty/loading states, desktop-vs-mobile sort controls, view-toggle, back button, feedback wrapper) is thoroughly exercised. The biggest gap is that the entire **mobile sort dialog** — `ALMDialog`/`ListBox` rendered when `isOpen('alm-sort-dialog')` is true, plus its `onSelectionChange` handler's two branches (empty selection → close-only, vs. a real selection → `handleOptionSelected` + close) — is never reached, because `useDialog`'s `isOpen` mock always returns `false` and no test ever clicks the mobile sort-icon button to open it.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeAuthorPage](#primeauthorpage) | ADEQUATE | 21 | 0 | 0 | structural coverage strong; mobile sort-dialog subsystem and card-callback wiring untested |

### Per-file detail

#### PrimeAuthorPage — ADEQUATE
21 tests · flaky 0 · removable 0

_Covered:_ `useAuthor` called with external type from props / internal type derived from URL params when props absent; external author → default-avatar span (not `<img>`) + `authorName` prop text with correct `aria-label`; internal author → `<img>` with hook's `avatarUrl` + hook's `authorDetails.name` with correct `aria-label`; list view renders `PrimeTrainingList` not `PrimeTrainingCardV2` and vice versa for tile view; "no results" shown only when empty + not loading; loader shown when `isLoading` or `hasMoreItems`, hidden otherwise; desktop shows the sort picker (hides the sort icon) and non-desktop the reverse; sort-option click calls `fetchTrainings` with the option id; both view-toggle buttons call `setTrainingsLayout` with the correct view + a setter function; back button calls `window.history.back`; feedback wrapper shown/hidden by `shouldLaunchFeedback`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| mobile sort dialog: opening (`openDialog('alm-sort-dialog')` on sort-icon click), `ALMDialog`/`ListBox` rendering when `isOpen(...)` is true, and `onSelectionChange`'s two branches (`selectedSort.length===0` → close-only vs. a real selection → `handleOptionSelected` + close) | branch | UNCOVERED (whole subsystem) | `useDialog().isOpen` is mocked to always return `false` and no test clicks the sort-icon button; break the empty-selection guard, or make selecting a sort option forget to call `closeDialog`, and nothing fails |
| `containsSubstr(pathParams[AUTHOR_ID_STR], '?')` true branch (`authorId.split('?')[0]`) | branch | UNCOVERED | `containsSubstr` is mocked to always return `false`; no test supplies a `pathParams.author` value containing `?` to verify the trailing query string is stripped |
| `navigateToLOPage`/`handleLoNameClick` and `handleLoEnrollment`/`enrollmentHandler &&` guard, passed into `PrimeTrainingCardV2` | branch | UNCOVERED | the `PrimeTrainingCardV2` mock only renders `training.id`/`.name` and never invokes the callback props it receives, so neither the navigation wiring nor the `enrollmentHandler` truthy-guard (what happens if the hook ever returns a falsy handler) is exercised |
| `useUserContext() || {}` null-context fallback | branch | UNCOVERED | the mock always returns `{ user: {...} }`; no test renders with `useUserContext` returning `null`/`undefined` to confirm the destructure doesn't throw |
| partial props / URL-param mix (`if (!(authorId && authorName && isLegacyAuthor))` guard, when only *some* of the three props are supplied) | branch | UNCOVERED | both tests supply either all three props or none; a call with e.g. only `authorId` set (forcing `authorName`/`isLegacyAuthor` to still be pulled from the URL) is not exercised |

## almLib/components/Badges

**3/3 spec files audited (AREA COMPLETE) · ~65% protected-branch (estimate) · Verdict: STRONG→EXEMPLARY on `BadgeList`/`Badges`, ADEQUATE on `BadgeElement`.** Zero confirmed flakiness (all synchronous `fireEvent`/`userEvent.click`, no timers). Zero fully-removable tests, but a real structural risk in `BadgeElement.spec.tsx`: 7 of its 22 tests wrap the assertion in `if (element) { fireEvent.click(element); expect(...) }` — since `element` is always found today, these currently do protect what they claim to, but the pattern means a future change that makes the target *stop rendering* (e.g. a translation-key/text change breaking the `find(a => a.textContent === ...)` lookup) would make the guard false and the test pass vacuously instead of failing loudly. `BadgeList.spec.tsx` (11 tests) and `Badges.spec.tsx` (7 tests) are both excellent for their size: every visibility branch, URL-substitution, count-driven aria-label/text swap, and the loading/populated/empty three-way branch (including `rerender`-driven transitions between all three) are covered with direct, unconditional assertions. `Badgr.tsx` (a Badgr-integration dialog, also marked "Please Do not use this Component") has no spec anywhere in the repo, but a repo-wide search found no import of it outside its own directory — it appears to be dead/orphaned code rather than an active gap, so it's excluded from the effectiveness estimate rather than counted as UNCOVERED.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [BadgeElement](#badgeelement) | ADEQUATE | 22 | 0 | 0 | good branch breadth; brittle `if (element)`-guarded assertions in 7 tests; split-based sentence assembly not meaningfully verified |
| [BadgeList](#badgelist) | STRONG | 11 | 0 | 0 | mobile-visibility, URL construction, count-driven text/aria-label swap, list rendering all covered |
| [Badges (BadgesPage)](#badges-badgespage) | EXEMPLARY | 7 | 0 | 0 | loading/list/empty three-way branch + `rerender` transitions + useLoadMore wiring all asserted |

### Per-file detail

#### BadgeElement — ADEQUATE
22 tests · flaky 0 · removable 0

_Covered:_ badge image render; achieved-vs-in-progress status text; PDF/Badge download link click → handler call (and no-op when unachieved); download-link `tabIndex` 0 (achieved) vs -1 (unachieved); checkbox disabled-when-unachieved / enabled-when-achieved / hidden entirely in `learnerMobileApp`; `handleSelect` increments/decrements `num` via `setNum` (incl. a non-zero starting `num`); course-loType → `navigateToTrainingOverviewPage(loDetails)` vs skill-type → `navigateToMyLearningPage({skillName})`; `SKILL_LEVEL` type renders `skill.name`, other types render `localizedMetadata.name`; aria-label/aria-hidden on download links and the checkbox.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "should call handleDownloadPdfClick...", "...handleDownloadImgClick...", "...not call download handlers...", "should increment num...", "should decrement num...", "should navigate to training overview...", "should navigate to my learning..." (7 tests) | test | BRITTLE (`if (element) {...}` guard) | each wraps its `fireEvent.click` + `expect` inside an `if (foundElement) {...}` with no `else`/fail branch; today the element is always found so the assertion does run, but if a future change (translation-key rename, restructured DOM) made the `find()` lookup fail, the test would pass with zero assertions executed instead of failing — `expect.hasAssertions()` in `beforeEach`, or asserting via `getByText`/`getByRole` (which throw when not found) instead of `find()`, would close this |
| `renderBadgeTypeText`'s split-based sentence assembly (`completedText.split(badgeAquiredForType)` / `notCompletedText.split(...)`, then re-interpolating `parts[0]` + text + link + `parts[1]`) | branch | EXEC-ONLY (not meaningfully verified) | the spec's `GetTranslationsReplaced` mock does a literal `{token}` substring replace, but the *key itself* (e.g. `'alm.badge.type.completed'`) contains no such tokens, so the mocked "translated" string never actually contains `badgeAquiredForType` — `.split(...)` finds no match and always returns a single-element array, silently making `parts[1]` `undefined` in every test; a real translation string (which legitimately embeds the type name mid-sentence) would exercise a 2-element split whose ordering is never checked here |
| `badgeName = badge?.name \|\| ''` fallback | branch | UNCOVERED | no test supplies a `badge` without a `name` |
| `uiLocale = user?.uiLocale \|\| ENGLISH_LOCALE` fallback | branch | UNCOVERED | the mocked `useUserContext` always returns `uiLocale: 'en-US'` |
| `useUserContext() || {}` null-context fallback | branch | UNCOVERED | the mock never returns `null`/`undefined` |

#### BadgeList — STRONG
11 tests · flaky 0 · removable 0

_Covered:_ download section shown/hidden by `learnerMobileApp`; PDF/img link `href` correctly substitutes `accountId`/`userId`; header text switches from "downloadAll" to a count once a badge is selected (via the mocked `BadgeElement`'s `setNum`); PDF link's aria-label/text switch from the "all" variant to the count variant on selection; one `BadgeElement` rendered per badge with the correct id, and zero when `badges` is `null`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| img-link's count-driven aria-label/text swap (`alm.badge.downloadNumImg` / `alm.text.badgeNum`) | branch | UNCOVERED | only the PDF link's post-selection aria-label/text is asserted in `downloadLinks_showCountAriaLabel_andLinkText_whenBadgeSelected`; the img link's symmetric branch is inferred, not checked |
| `handleDownloadPdfClick`/`handleDownloadImgClick` passthrough to `BadgeElement` | branch | EXEC-ONLY | the mocked `BadgeElement` never reads these props, so the wiring itself is unverified |

#### Badges (BadgesPage) — EXEMPLARY
7 tests · flaky 0 · removable 0

_Covered:_ loading branch shows the loader and hides both list and empty-state; populated branch shows `BadgeList` with the correct count and hides the other two; empty branch shows the empty-state icon/link and hides the other two; empty-state link's `href`/`target`/`rel`; `useLoadMore` called with `{items, callback, containerId:'badges', elementRef}`; `rerender`-driven transitions from loading→populated and loading→empty both verified end-to-end.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

## almLib/components/CalendarWidget

**1/1 spec file audited (AREA COMPLETE) · ~10% protected-branch (estimate) · Verdict: WEAK — the weakest suite found so far.** Zero confirmed flakiness in the traditional sense (no dangling timers — the December/January rollover tests correctly use `jest.useFakeTimers()`/`jest.setSystemTime()` and restore real timers), but the suite has a much more serious problem than flakiness: roughly half its 20 tests are **confidence theater** — specifically named, plausible-sounding tests whose body never exercises the behavior the name promises, and instead re-asserts that an always-present element (the filter button, the `nextMonth` button, or the outer `role="complementary"` section) exists. This is worse than a missing test, because it makes 1484 lines of month-grid generation, keyboard navigation, session filtering, multi-day date-splitting, and per-session detail rendering *look* covered in a summary table without actually being protected. Nothing here is a removable/redundant test in the classic sense (each has a distinct name and passes), so none are marked `Rm` below — but nearly all of them should be rewritten, and that's called out per-row.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [CalendarWidget](#calendarwidget) | WEAK | 20 | 0 | 0 | ~11 of 20 tests are misleadingly-named stubs that assert only "the filter/nav button exists"; keyboard nav, filtering, and detail-view rendering are entirely unprotected |

### Per-file detail

#### CalendarWidget — WEAK
20 tests · flaky 0 · removable 0

_Covered:_ calendar header renders with a translated month/year title; filter button present; single-card vs. double-card layout renders a `role="grid"`; a genuinely valuable `it.each([1,2])` check that the rendered grid is a valid ARIA grid for *both* layouts — exactly 7 `columnheader`s, every body row has exactly 7 `gridcell`s (padding verified), and every day button has a unique id.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| all 6 "Filter Functionality" tests ("should open filter view...", "...toggle enrolled sessions filter", "...display locations in filter view", "...toggle city selection", "...apply filters when apply button is clicked", "...show filter indicator when filters are applied") | test | WEAK-ASSERTION / misleadingly named → rewrite | none of the 6 ever clicks the filter button, a city checkbox, the "view enrolled only" checkbox, or the apply button; each just re-asserts the filter button (or, for "display locations", that `getCities` was called on mount — unconditional, not gated by opening the filter view) is present. The entire `renderFilterView()` output (city checkboxes, `toggleCitySelection`, `viewEnrolledSessionChange`, `handleApplyFilterClick`, the filter-applied `styles.dot` indicator) and `applyFilters()`'s 3 branches (no filter, city-filter, enrolled-only-filter) are completely unexercised — break any of them and nothing fails |
| both "Links Disabled" tests ("should not navigate when links are disabled", "...respect disableLinks prop") | test | WEAK-ASSERTION / misleadingly named → rewrite | neither test ever clicks a session/course-name link inside the detail view; both just assert `role="complementary"` or the `nextMonth` button exists, which is true regardless of `disableLinks`. `isCalendarLinkDisabled()`'s guard (`config?.disableLinks \|\| disableLinks`) and `handleClickOnSessions`'s early-return are unprotected — remove the guard entirely and no test fails |
| both "Custom Page Mode" tests ("should render widget header in custom page mode", "...standard header in non-custom page mode") | test | WEAK-ASSERTION / test doesn't isolate the branch it names → rewrite | `getIsCustomPage()` reads a module-level `let _isCustomPage = false` (in `utils/widgets/utils.ts`) that is never set to `true` anywhere in this spec (no `setIsCustomPage` import/call, no mock) — so **every test in the entire file**, not just these two, renders the `!isCustomPage` branch only; the custom-page branch (`<ALMStripWidgetHeader>` + conditional `<ALMWidgetInspectMode>`) is never rendered once. Compounding this, the first test's assertion (`role="complementary"`) is on the *outer* section that renders identically regardless of `isCustomPage`, so even if the branch were exercised this assertion wouldn't distinguish it |
| "should show empty state when no sessions for selected date" | test | WEAK-ASSERTION / test doesn't check what it names → rewrite | asserts only that `role="grid"` (the month grid, always present) exists; never asserts the empty-state message (`emptyCalendar()` / `cw.empty.detail.message` / `calendarEmptyBody`) that `generateDetailView` renders when `entriesForDate` is empty — the empty-detail-view branch is unverified |
| 4 "Month Navigation" tests (next/prev month, December→next-year rollover, January→previous-year rollback) | branch | WEAK-ASSERTION (initial-mount call satisfies the assertion) | each only asserts `getCPrimeCalendarData` `toHaveBeenCalled()` after the click — but the component's own mount-time `useEffect` already calls `fetchAndRenderCalendar(year, month)` → `getCPrimeCalendarData` once before any click happens; the assertion doesn't check a call *count increase* or the *args* of the post-click call, so completely disconnecting the next/prev button's `onClick` would not be caught. The December/January year-rollover tests are explicitly weaker still: the comment says "year rollover is internal logic" and doesn't attempt to verify `year`/`month` state actually changed |
| keyboard navigation (`keydown` handler: Escape, Shift+Tab / Tab focus-trap at the detail-view boundary, ArrowUp/Down/Left/Right via `handleArrowKeys`, including the `generateNextMonth`/`generatePreviousMonth` rollover from `handleArrowKeys`) | branch | UNCOVERED (whole subsystem, ~8 branches) | no test dispatches a `keydown` event anywhere; this is a fully separate, sizeable piece of logic (its own `useCallback` with a 6-way `if/else if` chain) with zero coverage |
| `DetailView` sub-component (enrolled/pending/waitlisted status badges, VC-vs-CR session-type label + `TransformToUpperCase`, image-vs-`GetTileImageFromId`-fallback thumbnail, room/city location string, `formatTimeRangeWithTimezone` composition) | branch | UNCOVERED | no test ever reaches a populated detail view (no test clicks a day-with-sessions or asserts detail-view content); every conditional inside `DetailView` is dead in this suite |
| `getLoViewRefLink`'s 5-way `switch` (course incl. the enrolled/course-instance/no-instance sub-branches, learningProgram, certification, jobAid→`null`, default→`null`) | branch | UNCOVERED | `handleClickOnSessions`/`SendLinkEvent` is never reached, so none of these 5 URL-construction branches are exercised |
| `processCalendarData`'s multi-day session splitting (the `diffBetweenDays > 0` loop, `DAYS_IN_A_YEAR` cap, `isAfter` break, and the `try/catch` error fallback) | branch | UNCOVERED | the single fixture session is a same-day (1-hour) session; the multi-day-spanning loop, its year cap, and the catch-block's `[]` fallback are never exercised |
| day-button `tabIndex` nested ternary (session-present → `0`; else today+in-view-month → `0`; else `focusDates && day===1` → `0`; else `-1`) for both the `noOfCards===2` and `noOfCards===1` button templates | branch | UNCOVERED (not asserted) | the `it.each` grid test checks *structure* (7 gridcells, unique ids) but never reads `tabIndex` values, so this 3-way priority ternary (duplicated once per layout) is unprotected |

_Rewrite sketch for the highest-value fix (Filter Functionality) — actually drive the UI instead of re-checking the button exists:_

```tsx
it('toggles a city selection and reflects it as checked', async () => {
  mockUseCalendarReturn.getCities.mockResolvedValue(['New York']);
  const { container } = render(<TestWrapper><CalendarWidget widget={mockWidget} doRefresh={false} /></TestWrapper>);
  await waitFor(() => expect(container.querySelector('#calendar-filter-sessions')).not.toBeNull());

  userEvent.click(container.querySelector('#calendar-filter-sessions')!); // open filter view
  await waitFor(() => expect(screen.getByText('New York')).toBeInTheDocument());

  const cityCheckbox = container.querySelector('#New York') as HTMLInputElement;
  userEvent.click(cityCheckbox);
  expect(cityCheckbox.checked).toBe(true); // toggleCitySelection actually ran
});
```

## almLib/components/Catalog

**13/13 spec files audited (AREA COMPLETE) · ~65% protected-branch (estimate) · Verdict: STRONG overall — EXEMPLARY on the small filter components, ADEQUATE on the two largest orchestrators (`PrimeTrainingCardV2`, `PrimeCatalogContainer`).** Zero confirmed flakiness across all 13 files (synchronous `userEvent`/`fireEvent`, no dangling timers). Two structural findings stand out. First, **`PrimeCheckBox` and `PrimeSelectedFiltersList` each have two separate spec files** — one under `tests/components/Catalog/`, one under `tests/components/PrimeCatalogFilters/` — that both exhaustively (and almost identically) test the same production component; neither is wrong, but one of each pair is pure duplication and could be deleted with zero loss of protection. Second, and far more consequential: **`PrimeTrainingCardV2.helper.ts`** — a 326-line, 19-function module holding the card's core business logic (`canStart`'s 5-condition eligibility gate, `handleRedirectionForLoggedIn`'s per-loType routing, `getActiveInstance`'s deadline-checking loop, `getLoViewRefLink`'s 4-way switch, `isExtensionAllowed`, `launchPlayerHandler`) — had no spec file anywhere in the repo and was wholesale-mocked (`jest.mock(...PrimeTrainingCardV2.helper...)`) by the one spec that imports it — **FIXED**: `PrimeTrainingCardV2.helper.spec.ts` now exercises all 19 functions for real (see per-file detail below). Within the two large orchestrators, both follow the same shape: extensive, well-built coverage of *what renders*, but the *interactive* layer (click-driven enrollment/download/extra-actions flows in the card; the container's own `getSelectedFilters` filter-chip builder, fed a permanently-empty query-params mock) goes untested. One more dead-code finding, smaller in scope: `PrimeCatalogFiltersMobile.tsx`'s `selectedFiltersForDialog` `useMemo` (~60 lines building CATALOGS/PRICE_RANGE/generic filter chips) is computed every render but never actually passed to anything — the component renders `getSelectedFilters(filterState)` (a prop function) instead.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeCheckBox (Catalog/)](#primecheckbox-catalog) | EXEMPLARY | 9 | 0 | 0 | every branch covered; duplicate of the PrimeCatalogFilters/ spec below |
| [PrimeCheckBox (PrimeCatalogFilters/)](#primecheckbox-primecatalogfilters) | EXEMPLARY | 9 | 0 | 0 | near-identical duplicate of the Catalog/ spec above |
| [PrimeSelectedFiltersList (Catalog/)](#primeselectedfilterslist-catalog) | EXEMPLARY | 9 | 0 | 0 | every branch incl. show-more/less boundary + 3-way removeFilter dispatch |
| [PrimeSelectedFiltersList (PrimeCatalogFilters/)](#primeselectedfilterslist-primecatalogfilters) | EXEMPLARY | 9 | 0 | 0 | near-identical duplicate of the Catalog/ spec above |
| [PrimeCatalogFilterListItem](#primecatalogfilterlistitem) | EXEMPLARY | 20 | 0 | 0 | store-vs-list checked-state precedence, device/store visibility matrix all covered |
| [PrimeCatalogFilters](#primecatalogfilters) | STRONG | 25 | 0 | 0 | all visibility-gating branches covered; interactive price-range slider/NumberField math untested |
| [PrimeCatalogFiltersMobile](#primecatalogfiltersmobile) | STRONG | 16 | 0 | 0 | dialog/labels/buttons/cleanup all covered; ~60-line `selectedFiltersForDialog` memo is dead code |
| [PrimeCatalogSearch](#primecatalogsearch) | STRONG | 25 | 0 | 0 | exhaustive on the 1/2/3-char + 200-char-truncation input thresholds; "Search In" checkbox interaction untested |
| [PrimeTrainingCard](#primetrainingcard) | STRONG | 24 | 0 | 0 | exhaustive job-aid/price/progress/hover matrix; `completionDeadline`'s `loInstance` fallback untested |
| [PrimeTrainingCardV2](#primetrainingcardv2) | STRONG | 65 (2 skipped) | 0 | 0 | click-handler dispatch (enroll, card/job-aid click, extra-actions, bookmark-undo, player-close) now closed and mutation-validated; 2 rows blocked on real production bugs found while writing their tests; helper module still has zero coverage |
| [PrimeTrainingList](#primetraininglist) | STRONG | 33 | 0 | 0 | best interactive-click coverage in the group (guest/error paths tested); ctrlKey-new-tab + closeModal+RAF branches untested |
| [PrimeTrainingsContainer](#primetrainingscontainer) | STRONG | 17 | 0 | 0 | list/card dispatch, feedback wrapper, nav callbacks all covered; `trainings===null` (vs. `[]`) edge case untested |
| [PrimeCatalogContainer](#primecatalogcontainer) | STRONG | 44 | 0 | 0 | very thorough structural/layout coverage; its own `getSelectedFilters` logic never runs (query params always mocked to `{}`) |

### Per-file detail

#### PrimeCheckBox (Catalog/) — EXEMPLARY
9 tests · flaky 0 · removable 0

_Covered:_ translated vs. raw (`isListDynamic`) label; checked true/false; `changeHandler` called with `{filterType, checked, label}` on both check and uncheck; `automationId` present/absent.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; duplicated (not contradicted) by the PrimeCatalogFilters/ spec below |

#### PrimeCheckBox (PrimeCatalogFilters/) — EXEMPLARY
9 tests · flaky 0 · removable 0 (whole file arguably removable as a duplicate)

_Covered:_ identical surface to the Catalog/ spec above, via a different render helper (`withProviders`) and `getByRole('checkbox')` instead of a custom checkbox mock.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| entire file | test | DUPLICATE of `tests/components/Catalog/PrimeCheckBox.spec.tsx` | both files exercise the same component with the same branch coverage; keeping both provides no additional regression protection over keeping one — safe to delete either (recommend keeping whichever convention — `withProviders` vs. custom Checkbox mock — the rest of the suite favors) |

#### PrimeSelectedFiltersList (Catalog/) — EXEMPLARY
9 tests · flaky 0 · removable 0

_Covered:_ ≤5 filters shows all with no toggle; >5 shows first 5 + Show More; click Show More reveals all + Show Less; click Show Less collapses back; `null` `selectedFilters` renders without crashing; `removeFilter`'s 3-way dispatch (standard → `updateFilters({checked:false})`; `PRICE_RANGE` → `updatePriceRangeFilter` with start/end reset to 0; `CATALOGS` with `data.id` → `updateFilters({label:data.id})`; `CATALOGS` without `data.id` → falls through to standard).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; duplicated (not contradicted) by the PrimeCatalogFilters/ spec below |

#### PrimeSelectedFiltersList (PrimeCatalogFilters/) — EXEMPLARY
9 tests · flaky 0 · removable 0 (whole file arguably removable as a duplicate)

_Covered:_ identical branch surface to the Catalog/ spec above (same 3-way `removeFilter` dispatch, same show-more/less boundary), via a `withProviders` render helper and a `getRemoveButtons()` aria-label filter instead of `getByRole('button', {name})`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| entire file | test | DUPLICATE of `tests/components/Catalog/PrimeSelectedFiltersList.spec.tsx` | same branch coverage as its sibling; no additional protection from keeping both |

#### PrimeCatalogFilterListItem — EXEMPLARY
20 tests · flaky 0 · removable 0

_Covered:_ `null` filter → renders nothing; aria-labelledby/levels-class structural branches; checkbox rendering + checked-state from filter list; `isListDynamic` skips translation; `showNoResultsFound` message replaces checkboxes; `isLoading` on a searched filter type shows the loader; the `SEARCHED_FILTER_TYPES.has(filterType)` precedence switch — list-state wins for searched types, Redux-store state wins for non-searched types (both directions explicitly distinguished); checkbox click → `updateFilters`; search input → `searchFilters`; clear → `clearFilterSearch`; search-field shown/hidden by `canSearch`; the full device×store visibility matrix (desktop always shows; mobile+`ALL` shows; mobile+matching-type shows; mobile+different-type hides).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCatalogFilters — STRONG
25 tests · flaky 0 · removable 0

_Covered:_ `filterState.isLoading` → loader only; `areFiltersLoading` (desktop) → skeleton, hides filter items; desktop heading + enabled-filter-item rendering; mobile/tablet dialog open→`PrimeCatalogFiltersMobile` / closed→nothing; "Clear All" button — active query-param match shows it, no match hides it, catalogs-disabled-attribute skips catalogs and hides it, click→`resetFilters`; catalog-attribute-false hides an item; empty list hides a non-searchable filter but still shows `SKILL_NAME`/`CATALOGS`/`TAG_NAME` (their "no results" branch); Levels visibility (products-can-show / roles-can-show / neither→hidden); Learner-state visibility by login; Price visibility; Price-range visibility (all 4 gating conditions: attribute, `maxPrice`, `canShowPriceFilter`, each isolated); the levels-reset `useEffect` (reset-true→calls `resetFilterList`+dispatches, reset-false→no-op, `prlCriteria` disabled→no-op).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `changeTrainingPriceHandle`'s START/END min/max clamping (`Math.max(0, Math.min(...))` / `Math.min(maxPrice, Math.max(...))`) and `inputEnterKeyHandler`'s comma-stripping Enter-key parse | branch | UNCOVERED | no test interacts with the real `RangeSlider`/`NumberField` inputs (only the price-range *label*'s presence/absence is asserted); break the clamp math or the comma-replace and nothing fails |
| `priceRange` sync `useEffect`'s `list[1].value \|\| priceRange.maxPrice` fallback | branch | UNCOVERED | the fixture's `priceRange.list[1].value` is always truthy (100); the maxPrice-fallback branch never runs |
| mobile/tablet `PRICE_RANGE` branch (`isMobileOrTablet ? (showPriceRangeFilter(filter) ? filter.type : null) : ...`) and `getEnabledFilters()`'s null-filtering | branch | UNCOVERED | the mobile layout test only asserts `PrimeCatalogFiltersMobile` renders, not that its `filterOrder` prop is built correctly |

#### PrimeCatalogFiltersMobile — STRONG
16 tests · flaky 0 · removable 0

_Covered:_ dialog id/overlayClose/stickyPosition static attrs; mobile→height 80/top-radius vs. tablet→height 60/all-radius; left-pane label list (one per `filterOrder` entry, empty-non-searchable hidden, empty-searchable shown, missing-filterState-entry skipped); chevron shown only for the selected filter; label click dispatches `updateShowFilterLists(type)`; right pane — non-price shows `PrimeCatalogFilterListItem` with the selected filter, price-range calls `renderPriceRangeFilter(selectedFilter)`; selected-filters-list passthrough; Cancel resets to the captured initial filters + closes; Apply calls `updateFilterList` + closes; unmount calls `clearFilterSearch` for both `SKILL_NAME` and `TAG_NAME`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `selectedFiltersForDialog` `useMemo` (CATALOGS-name resolution, PRICE_RANGE chip building, static-vs-dynamic label translation — ~60 lines) | note | DEAD CODE | the memo is computed on every `filterState` change but its result is never passed to `<PrimeSelectedFiltersList>` — the component instead passes `getSelectedFilters(filterState)` (a prop function). No test could ever meaningfully protect this memo without the component being fixed to actually use it |

#### PrimeCatalogSearch — STRONG
25 tests · flaky 0 · removable 0

_Covered:_ Enter-key search with both `autoCorrectMode` values; search-icon click with non-empty/empty input; `query` prop rerender syncs the input; `openSuggestionList`'s full branch set — 1–2 chars → close+skip-fetch, 3+ chars → fetch+dispatch, >200 chars → truncated to 200, empty input → fetches `''`, guest user → no fetch at all; autocomplete rendering (user-history-only, popular-only, both-with-divider, one-without-divider, both-empty, autocomplete-disabled, guest-user — all distinct); suggestion click/Enter-key selection; "Search In" filter button visibility by login + click-to-open; 4 end-to-end typing-progression tests (threshold-exactly-3, latest-value-wins, per-query dispatch payloads, full pipeline through to rendered suggestions); click-outside dispatches close + listener registered with the capture flag.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "Search In" dropdown's `Checkbox onChange={checked => updateSnippet(checked, item)}` | branch | UNCOVERED | no test opens the filter dropdown and toggles a checkbox; `updateSnippet` is never asserted to be called |
| `handleClickOutside`'s second condition (`searchFilterDropdownRef` contains-check → `setShowSearchInDropdown(false)`) | branch | UNCOVERED | only the first condition (closing the *autocomplete* dropdown) is exercised by the click-outside test; closing the *filter* dropdown via an outside click is not |

#### PrimeTrainingCard — STRONG
24 tests · flaky 0 · removable 0

_Covered:_ card click → `cardClickHandler`; price shown/hidden by commerce-enabled × null-price; rating shown/hidden by `useCanShowRating`; skills value shown/hidden; progress-percent vs. "Complete" vs. nothing (3-way, by enrollment/hasPassed); due-date shown/hidden; hover add/remove class on mouse enter/leave; the full job-aid matrix (view/add/remove buttons + their clicks, no-instances hides download, `contentType==='OTHER'` hides download vs. other types show it, course-type hides all job-aid UI, `hasPassed`+jobAid suppresses "Complete").

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `completionDeadline` memo's `loInstance?.completionDeadline` fallback (used when `enrollment.completionDeadline` itself is falsy) | branch | UNCOVERED | only the direct `enrollment.completionDeadline` case is exercised |
| `descriptionHtml`/`imageUrl`-truthy backdrop branches | branch | UNCOVERED | neither the description paragraph's presence/absence nor the image backdrop div is directly asserted |
| the "extra" header's exclusivity (`hasCompletedTrainingHtml \|\| (skillsAsString ? ... : extraIconHtml)` — an in-progress enrollment's progress bar suppresses the skills-icon header entirely) | branch | EXEC-ONLY | no test confirms that an enrolled-but-not-passed card hides the skills/three-dots row in favor of the progress bar there |

#### PrimeTrainingCardV2 — STRONG (6 of 8 findings FIXED and mutation-validated; 2 BLOCKED on real production bugs)
65 tests, 2 skipped (was 47) · flaky 0 · removable 0 · plus a new `PrimeTrainingCardV2.helper.spec.ts` (81 tests, see its own row below) closing the "no spec exists" finding for the helper module

_Covered:_ title (anchor vs. button for job aids, `tabIndex`/`href` under `disableLinks`); description shown/hidden; job-aid action-button text (View vs. AI-Coach "Start"); format label + virtual-coach icon; progress bar shown/hidden; enrolled tag; duration badge shown/hidden by `showDurationInfo`×duration; due-vs-published date id; price shown/hidden; completion status (standard/alternate icon + text); skills (shown/hidden, and both PRL-recommendation branches — CPENEW-skill vs. heart-in-circle-product); rating/effectiveness (shown/hidden, `effectivenessIndex===0` hidden); job-aid add/remove icons (as real `<button>`s with a discernible name — a regression pin for a prior a11y fix); bookmark save/unsave rendering **and** click → `handleAddBookmark`/`handleRemoveBookmark` with the training id; action-button text (`text.start` / hidden / `lo.strip.view` for `PERSONALIZED_PATH_STRIP`); author info shown/hidden by `isAuthorPage`; downloadable-training extra-options button + its aria-label's non-doubled-space construction; **`actionClickHandler`'s full dispatch** (PERSONALIZED_PATH_STRIP navigate, not-logged-in redirect, enrolled-and-startable direct launch, unenrolled-and-startable checkConflictingSessions→enroll→launch chain, canStart-false redirect); **`cardClickHandler`'s full dispatch** (widget.attributes.disableLinks early-return, not-logged-in redirect, jobAid enroll-then-open, non-jobAid redirect); **`jobAidActionHandler`/`handleClickForJobAidDownload`** (guest redirect, enroll-then-open, enroll-then-download from the extra-actions menu, catch→almAlert error); **the extra-actions menu's open state and its block/undo/unblock recommendation flow**; **`removeBookmarkHandler`'s undo flow** (BOOKMARKS-widget removeItemFromList+toast vs. auto-clearing undo banner, via fake timers); **`handlePlayerClose`** (ignores other trainings' events, updates+focuses without launching feedback below 100%, launches L1 feedback at 100%).

Fixed via the `fixing-react-test-gaps` skill; all 6 mutation claims agree (`Validate_audit/claims-trainingcardv2.json`, 6/6 killed as predicted). Two ledger rows below are **BLOCKED**, not fixed: writing their named tests surfaced real production bugs (not test gaps) — per the skill's scope, those are left for a separate fix; the two tests are `it.skip()`ed in the spec with comments explaining exactly what's broken and why, rather than deleted or silently forced to pass.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `PrimeTrainingCardV2.helper.ts` — all 19 exported functions (`canStart`, `handleRedirectionForLoggedIn`/`ForNonLoggedIn`, `getActiveInstance`, `hasSingleActiveInstance`, `getLoViewRefLink`, `isExtensionAllowed`, `launchPlayerHandler`, `checkIfRecoOrCPENEWDiscoveryStrip`, `getAuthorName`, `openJobAid`, `showToast`, etc.) | note | FIXED | closed by a new `PrimeTrainingCardV2.helper.spec.ts` (81 tests, un-mocked, one describe block per function); mutation claims sampling `canStart`'s 5-condition gate + flexible-instance guard, `handleRedirectionForLoggedIn`'s per-loType routing (4 branches), `isExtensionAllowed`, `getActiveInstance`'s last-match loop, `ratingFormatter`'s threshold, and `showToast`'s default timeout — 9/9 agree (`Validate_audit/claims-trainingcardv2-helper.json`) |
| `actionClickHandler` (PERSONALIZED_PATH_STRIP→navigate / not-logged-in→redirect / `canStart`→launch-or-enroll-then-launch / else→redirect-for-logged-in, incl. the `checkConflictingSessions`→`handleEnroll` chain) | branch | FIXED | closed by the `actionClickHandler (action button click)` describe block (5 tests); mutation (`canStart(...)` →`!canStart(...)`) validated killed |
| `cardClickHandler` (`widget.attributes.disableLinks` early-return, not-logged-in redirect, jobAid-enroll-then-open vs. `handleRedirectionForLoggedIn`) | branch | FIXED | closed by the `cardClickHandler (title/thumbnail click)` describe block (4 tests); mutation (`training.loType === JOBAID` →`!==`) validated killed |
| `jobAidActionHandler`/`handleClickForJobAidDownload` (enroll-then-open / enroll-then-download, guest redirect, catch→`almAlert` error) | branch | FIXED | closed by the `job aid action button` describe block (4 tests, incl. the download-from-menu flow and the fetchJobAidResource-rejects→almAlert error path); mutation (login guard inverted) validated killed |
| `toggleExtraActions` + outside-click-closes-menu, `blockLORecommendationHandler`/`unblockLORecommendationHandler`, the download/dontRecommend extra-action buttons | branch | PARTIALLY FIXED | menu-open and the block→undo→unblock-recommendation flow closed by the `extra actions menu` describe block; mutation (`setUndoContainerType(UNDO_ACTIONS.dontRecommend)` → `''`) validated killed. **Outside-click-to-close is BLOCKED**: the effect at `PrimeTrainingCardV2.tsx:407` depends on `[extraActionsContainerRef?.current, showExtraActions]`; empirically the `mousedown` listener is never attached the *first* time the menu opens (0 registrations observed) — only from the second open onward (1 registration after a close+reopen cycle). A stale-ref-in-deps bug, not a test gap; the written test is `it.skip()`ed with this explanation pending a source fix |
| `removeBookmarkHandler`'s undo flow (`UNDO_ACTIONS.unSaved`, the 3-second `setTimeout` → `removeItemFromList` when `widget.type===BOOKMARKS` vs. auto-clearing the undo banner otherwise) | branch | FIXED | closed by the `bookmark removal undo flow` describe block (2 tests, fake timers + `advanceTimersByTime`); mutation (`widget?.type === WidgetTypeNew.BOOKMARKS` →`!==`) validated killed |
| `handlePlayerClose` (`PrimeEvent.PLAYER_CLOSE` document listener → `updateLearningObject` → 100%-progress check → `handleL1FeedbackLaunch`) | branch | FIXED | closed by the `handlePlayerClose` describe block (3 tests: ignores other trainings, <100% no-feedback, 100%→feedback launched); mutation (`HUNDERED_PERCENT !== ...` →`===`) validated killed |
| `isEnrollExtensionPresent`/`isLinkedinLO` branches feeding `actionText` | branch | BLOCKED | the `isLinkedinLO` half is now covered (closed alongside this row). The `isEnrollExtensionPresent` half is **blocked on a real bug**: `actionText`'s `useMemo` at `PrimeTrainingCardV2.tsx:313` depends on `[training, enrollment, widget]`, omitting `isEnrollExtensionPresent` (and `account`). The effect that flips `isEnrollExtensionPresent` to `true` runs *after* the first render, but since none of the memo's actual deps change as a result, React never recomputes it — confirmed empirically (`actionText` stays `"text.start"` even with the extension mocked present). The written test is `it.skip()`ed with this explanation pending a source fix |

#### PrimeTrainingList — STRONG
33 tests · flaky 0 · removable 0

_Covered:_ completion-status icon (standard/started-hides/alternate/jobAid-always-hides); price shown/hidden; rating/effectiveness shown/hidden + click-open/click-close the effectiveness dialog; state-button label (Explore for jobAid, Visit for enrolled, Explore otherwise); job-aid metadata actions (guest hides both, not-enrolled shows add, enrolled shows remove, downloadable content-type shows download icon, `OTHER` type hides it); job-aid click handlers — `exploreClick` guest→`redirectToLoginAndAbort`, non-guest→enroll-then-`handleJobAidClick`, `addToMyList` success→success alert, error→error alert; progress bar shown/hidden by enrollment; snippets-vs-description mutual exclusivity; published-date source (LP uses `dateUpdated`, course uses `datePublished`); title/thumbnail anchor-vs-button for job aids incl. click→enroll+`handleJobAidClick` (not `cardClickHandler`); skills value / "not applicable" fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `redirectActionHandler`'s ctrl/meta-key "open in new tab" branch (`getALMObject().getTrainingUrl && (event.ctrlKey \|\| event.metaKey)` → let default happen) | branch | UNCOVERED | no test simulates a ctrl/meta-modified click |
| `redirectActionHandler`'s `closeModal` branch (`closeModal()` + `requestAnimationFrame(...)` deferred click) | branch | UNCOVERED | no test supplies a `closeModal` prop |
| `downloadClickHandler` (not-enrolled→enroll-then-alert, then `downloadFile(jobAidDownloadUrl)`) | branch | UNCOVERED | the download icon's *presence* is tested, not a click on it |
| `getMetaDataHtml`'s device-based due-date visibility (`(isMobile && dueDate.value) \|\| isTablet \|\| isDesktop`) | branch | UNCOVERED | no test varies `useDeviceTypeContext` for this component |
| `dueDate` memo's `loInstance?.completionDeadline` fallback | branch | UNCOVERED | same gap as `PrimeTrainingCard`'s equivalent memo — only the direct `enrollment.completionDeadline` path is exercised |

#### PrimeTrainingsContainer — STRONG
17 tests · flaky 0 · removable 0

_Covered:_ list-view renders the list container + one item per training (not the card container); tile-view renders the card container + one card per training (not the list) with the correct per-`li` width style and per-training `showProgressBar` (enrollment-driven); empty-state message shown only when not loading; `useLoadMore` called with `{items, callback, elementRef}`; feedback wrapper shown/hidden by `shouldLaunchFeedback`; `handleActionClick`→`navigateToLo`, `handleLoNameClick` jobAid→`openJobAid` vs. course→`navigateToLo` (both directions, each asserting the other wasn't called); `showRating`/`showEffectivenessIndex` called per training with the account.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `trainings === null` (as opposed to `trainings === []`) | branch | UNCOVERED | the empty-state test only uses `[]`; with `null`, `trainings?.length === 0` is `false` (since `undefined !== 0`), so the code falls through to `getListViewHtml()`/`getCardViewHtml()`, which then safely no-op via `trainings?.map(...)` — the "no results" message is silently skipped for `null` rather than shown; no test catches this inconsistency |

#### PrimeCatalogContainer — STRONG
44 tests · flaky 0 · removable 0

_Covered:_ page heading (props heading / default-translated / search-results text / query-in-quotes / corrected-query-in-quotes); description shown only without an active query; search component shown/hidden by `showSearch` attribute and by `hideSearchInput` config; clear-search click→`resetSearch`; social-learning link click→`navigateToSocial`, hidden when `learnerMobileApp`; autocorrect "search instead for" link→`handleSearch(original, false)`; filters panel shown/hidden by `showFilters`; selected-filters-list shown on desktop, hidden on mobile; trainings container shown only when `user` present; loader shown/hidden by `isLoading`; view-toggle buttons (initial `aria-pressed`, click→`setTrainingsLayout` both directions); sort widget (desktop picker vs. mobile button); mobile dialogs (sort/filter buttons call `openDialog`, sort-dialog content renders when open); mount effects (`hydrateSelectedCatalogs` called, default sort dispatched, invalid-stored-sort reset to context default); focus handler dispatches `closeSuggestionsList`; DOM-position assertions proving the sort picker and view toggles live inside `catalogTrainingsContainer` on desktop but not inside `catalogDescription`; description HTML rendering (tags vs. plain text) via `dangerouslySetInnerHTML`; external-learning button placement (desktop shown+positioned correctly, click→`navigateToExternalLearningPage`, hidden on mobile in the desktop-only slot).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getSelectedFilters`'s entire ~90-line implementation (canSearch mobile-vs-desktop selection-state merge, `CATALOGS` persisted-name resolution, `PRICE_RANGE` chip parsing, generic per-filter-array chip building) | branch | UNCOVERED (whole function body) | `getQueryParamsFromUrl` is mocked to return `{}` in every one of this file's 44 tests, so the `for (let qp in queryParams)` loop never executes even once — every one of the 4 filter-type branches inside is dead in this spec; the "renders selected-filters-list on desktop" test only checks that the (mocked) child component renders, not what it's given |
| `handleJobAidParam` / the `PrimeEvent.ALM_TRAININGS_LOADED` listener (only registered when `params[JOB_AID_ID]` is present and the user is logged in) | branch | UNCOVERED | no test supplies a `JOB_AID_ID` query param |
| mobile sort dialog's `ListBox onSelectionChange` (`selectedSort.length===0`→close-only vs. a real selection→`handleSelectedOption`+close) | branch | UNCOVERED | "renders sort dialog content when open" only checks presence; no test selects an option from the mobile `ListBox` |
| desktop `ALMCustomPicker`'s `onOptionSelected`→`handleSelectedOption` (dispatch + `updateURLParams`) | branch | UNCOVERED | the desktop sort test only asserts the picker renders, not that selecting an option dispatches/updates the URL |

## almLib/components/CategoryBrowser

**1/1 spec file audited (AREA COMPLETE) · ~40% protected-branch (estimate) · Verdict: ADEQUATE.** Zero flakiness (all synchronous `fireEvent`, no timers). Zero removable tests. The component has two halves with very different treatment: `navigateToCatalog`'s query-string building (`getFormatedData`'s comma-joining, the `?`/`&` separator logic for catalog/skill/tag filters) is thoroughly exercised — all-filters, no-filters, catalog-only, and multi-value-per-filter are each their own test, plus a same-behavior check for the image click vs. the Explore-button click. The carousel-scrolling half (`scroll()`, `getScrollOffset()`, the `disableLeftScroll`/`disableRightScroll`/index state machine) has no interaction tests at all — only the *static initial* disabled state of the left arrow is checked. Compounding this, every test's `#carousel` mock returns a fixed `offsetWidth:1000`, so `ELEMENTS_IN_VIEW` is always 3; since the fixture never supplies more than 2 categories, `initCategoryIndex`'s "more categories than fit" branch (which would enable the right-arrow) never fires in any test — the right arrow is *always* rendered disabled in this suite, which is a plausible but unverified assumption about the component's real-world default state.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMCategoryBrowser](#almcategorybrowser) | ADEQUATE | 9 | 0 | 0 | navigation/query-building thoroughly tested; the entire scroll mechanic is untested and never even reaches its "more to scroll" state |

### Per-file detail

#### ALMCategoryBrowser — ADEQUATE
9 tests · flaky 0 · removable 0

_Covered:_ heading + category titles render; Explore-button navigation with all 3 filter types, with all filters empty (`search:'?'`), with only a catalog filter, and with multiple values per filter (comma-joined); clicking the category image navigates with the same params as Explore; left arrow starts disabled; `categoryBrowsers===undefined` renders the section without crashing.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `scroll(1)`/`scroll(-1)` (index tracking, `getScrollOffset()`'s DOM-width measurement, `categoryList.scrollLeft` mutation) | branch | UNCOVERED (whole function) | no test clicks either carousel arrow; the entire left/right scrolling behavior — this component's core interaction — is unprotected |
| `disableLeftScroll`/`disableRightScroll` state transitions as the user scrolls (enabling the opposite arrow, re-disabling at the ends) | branch | UNCOVERED | only the initial static state is checked; no test scrolls forward then back to verify the arrows re-enable/re-disable correctly |
| `initCategoryIndex`'s "categories.length > ELEMENTS_IN_VIEW" branch (→ `disableRightScroll=false`, the "there's more to scroll" state) | branch | UNCOVERED | every test's fixture has exactly 2 categories against a hardcoded `ELEMENTS_IN_VIEW=3` (from the fixed `offsetWidth:1000` carousel mock); this branch — arguably the component's most common real-world state, since carousels typically hold more items than fit — never fires |
| `ELEMENTS_IN_VIEW`'s `<500`/`<900` breakpoints | branch | UNCOVERED | the carousel mock always returns `offsetWidth:1000`, so only the `≥900→3` branch is ever computed |
| `getHeadingElement(DESCRIPTION)` | branch | EXEC-ONLY | the heading *title* text is asserted; the description text is rendered but never checked |

## almLib/components/Channels

**1/1 spec file audited (AREA COMPLETE) · ~75% protected-branch (estimate) · Verdict: STRONG.** Zero flakiness (synchronous `fireEvent`, one `await Promise.resolve()` microtask flush for an `onPress` async handler — a standard, not risky, pattern). Zero removable tests. This is a thorough spec (27 tests) for a fairly complex component: breadcrumb navigation, hero banner (pattern-image precedence, accent color, watched badge), watch/like/stats interactions, and a full comment thread (post, Enter-to-submit, pagination, loading/empty/unavailable/error states) are all covered with concrete assertions. `useRecordingSocial`/`useRecordingComments`/`useRecordingView` are mocked wholesale here — their own internals are deferred to `almLib/hooks/channels` (not yet audited).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [RecordingDetailView](#recordingdetailview) | STRONG | 27 | 0 | 0 | breadcrumb/hero/like/comments thoroughly covered; `canLike`-false and the `resolvedPostId` mid-fallback are the notable gaps |

### Per-file detail

#### RecordingDetailView — STRONG
27 tests · flaky 0 · removable 0

_Covered:_ renders without throwing; title/speaker/tag/duration/date; breadcrumb `onBackToList` vs. `onBack` (each asserting the other wasn't called); watch-video opens a safe URL in a new tab, and does *not* open a `javascript:` URL (`safeHttpUrl` gating); deleted recording shows the unavailable button; watched badge shown when `viewedAtMs` provided; hero pattern — none when both `patternUrl`/`thumbUrl` are empty, falls back to `thumbUrl`, prefers `patternUrl` over `thumbUrl`; hero accent color from `titleBg`; stats view/like counts shown, hidden entirely when `stats` is `null`; like toggle calls `toggleLike` + `onLikeToggled`; unlike label when already liked; like button disabled while `isLiking`; comment submit via button and via Enter key (+ `onChange` wiring); comments list renders author/text; load-more reveals the 6th (page-size-exceeding) comment; loading spinner while comments load; empty-comments message; "unavailable, no post id" message hides the comment input; comment error alert; singular comment-count label.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `isDisabled={isLiking \|\| !canLike}`'s `!canLike` term in isolation | branch | UNCOVERED | only `isLiking=true` is tested for disabling the like button; no test sets `canLike:false` (with `isLiking:false`) to verify that term alone disables it |
| `resolvedPostId = stats?.postId \|\| recording.postId \|\| null` — the middle fallback (`stats.postId` falsy, `recording.postId` truthy) | branch | UNCOVERED | the one "no post id" test sets *both* `stats.postId` and `recording.postId` to `null` together, jumping straight to the final `null` case; the case where `recording.postId` alone supplies a valid id is never exercised |
| `isPosting`-disables-UI (`TextField`/`ActionButton` `isDisabled={isPosting}` / `isPosting \|\| !commentText.trim()`) | branch | UNCOVERED | no test sets `mockComments.isPosting = true` to verify the input/post-button disable while a comment is in flight |
| `trackView()` call on watch-video press | branch | EXEC-ONLY | the "opens watch video" test asserts `window.open` was called but never asserts `mockView.trackView` was called, even though the handler calls it first |
| plural comment-count label (`evc.learner.comments.count.plural`) | branch | EXEC-ONLY | the 6-comment load-more test exercises this branch (count≠1) but never asserts the label text itself — only the singular case (count===1) is directly checked |
| comment `initials`-missing→`'U'` fallback and `dateCreated`-missing→no-date-span branch | branch | EXEC-ONLY | the load-more fixture sets `initials:''`/`dateCreated:null` for all 6 synthetic comments (exercising both fallbacks) but the test never queries for the `'U'` placeholder or asserts the date span is absent |
| `useRecordingSocial`/`useRecordingComments`/`useRecordingView` internals | note | CANNOT-DETERMINE | fully mocked here; their own branch maps belong to `almLib/hooks/channels` (not yet audited) |

## almLib/components/Common

**8/8 spec files audited (AREA COMPLETE) · ~72% protected-branch (estimate) · Verdict: EXEMPLARY across every spec'd component.** Zero flakiness (the one timer-dependent case, `ALMEffectivenessDialog`'s `hideDialog` setTimeout, correctly uses `jest.useFakeTimers()`/`act()`). Zero removable tests. This is the strongest area in the whole audit so far in relative terms: all 8 small, focused components have every meaningful branch directly asserted, including easy-to-miss ones — `ALMEffectivenessDialog`'s floor-percentage math (100%/50%/32%-floored/0-completions-falls-back), `ALMCustomPicker`'s no-op-on-unmatched-selection-key guard, `ALMErrorBoundary`'s logged-in-vs-guest error-logging branch and the loadOldUI-true-vs-false distinction (retry-button click sends the reload message; the initial auto-retry from `componentDidCatch` does not), and `AlmModalDialog`'s mount-effect-fires-once-not-on-rerender guard. The one real structural gap in this area: **`ALMExtensionIframeDialog.tsx`** — a 134-line component handling `postMessage`-based JWT extension-token validation, invoke-point/enroll-result branching, and mobile-vs-desktop iframe sizing, actively imported by `ALMFooter`, `PrimeInstancePage`, and `PrimeTrainingPage` — **has no spec file anywhere in the repo.** `StickyActionBar.tsx` also has no spec, but at 8 lines with zero branches (a pure className wrapper) it isn't a meaningful gap.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMBackButton](#almbackbutton) | EXEMPLARY | 3 | 0 | 0 | click→history.back, translated label, default-message fallback all covered |
| [ALMLoader](#almloader) | EXEMPLARY | 5 | 0 | 0 | custom/null/empty loader image, classes prop, alt text all covered |
| [ALMImage](#almimage) | EXEMPLARY | 4 | 0 | 0 | className, onError fallback (present/absent/empty) all covered |
| [ALMTooltip](#almtooltip) | EXEMPLARY | 8 | 0 | 0 | a11y wiring (role/tabindex/aria-describedby resolving to real text), unique per-instance ids, click-stopPropagation all covered |
| [ALMErrorBoundary](#almerrorboundary) | EXEMPLARY | 8 | 0 | 0 | catch→error UI, retry logged-in/guest/API-error, retry-button vs. auto-retry loadOldUI distinction all covered |
| [ALMEffectivenessDialog](#almeffectivenessdialog) | EXEMPLARY | 18 | 0 | 0 | full helperText branch matrix (no-data/no-L1/100%/50%/floored-32%/zero-completions), toggle expand/collapse, hideDialog timer flow all covered |
| [ALMCustomPicker](#almcustompicker) | EXEMPLARY | 16 | 0 | 0 | selection, no-match guard, rerender-driven aria-label update, empty/single/duplicate-name option lists all covered |
| [AlmModalDialog](#almmodaldialog) | EXEMPLARY | 18 | 0 | 0 | both buttons' show/hide/click, mount-once effect, a11y, edge cases (empty title, missing handler) all covered |
| [ALMExtensionIframeDialog (no spec)](#almextensioniframedialog-no-spec-file) | — (no spec) | 0 | — | — | JWT-token `postMessage` handling + iframe sizing, actively used by 3 consumers, zero coverage |

### Per-file detail

#### ALMBackButton — EXEMPLARY
3 tests · flaky 0 · removable 0

_Covered:_ click calls `window.history.back()`; localized label rendered; missing translation falls back to the default message.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMLoader — EXEMPLARY
5 tests · flaky 0 · removable 0

_Covered:_ `customLoaderImage` provided → used as `src`; absent (`null`) and empty-string → both fall back to the bundled default image; `classes` prop appended to the container; alt text from `formatMessage`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMImage — EXEMPLARY
4 tests · flaky 0 · removable 0

_Covered:_ `UNSAFE_className` applied; `onError` with `defaultImageSrc` swaps the `src`; `onError` with no `defaultImageSrc` leaves `src` unchanged; `onError` with an empty-string `defaultImageSrc` also leaves `src` unchanged (the falsy-string case, distinct from `undefined`).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMTooltip — EXEMPLARY
8 tests · flaky 0 · removable 0

_Covered:_ message text rendered; empty message doesn't crash; icon rendered via `ALM_TOOLTIP()`; prop-change rerender swaps the text; full a11y wiring (`role="img"`, `tabindex=0`, `aria-label`, and — going beyond attribute-presence — resolving `aria-describedby` to a real element that actually carries the tooltip text); two instances get distinct `aria-describedby` ids (protects the module-level `tooltipIdCounter`); click on the trigger does not bubble to a clickable ancestor.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMErrorBoundary — EXEMPLARY
8 tests · flaky 0 · removable 0

_Covered:_ no error → renders children; child throws → shows error UI, hides children; `retryHandler` (auto-invoked from `componentDidCatch`) when logged-in calls the log-error API with the correct account/user ids; when not logged-in, skips the API call entirely; when the API call itself rejects, logs to console without crashing and still shows the error UI; clicking the visible Retry button (which passes `loadOldUI=true`) calls `SendMessageToParent`; the initial automatic retry from `componentDidCatch` (`loadOldUI` defaulting `false`) does **not** call `SendMessageToParent` — both sides of that boolean distinction are explicitly asserted.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `userResponse?.user?.account \|\| {}` / `userResponse?.user \|\| {}` optional-chaining fallbacks | branch | UNCOVERED | every test's `getALMUser` mock resolves a full `{user:{id, account:{id}}}` shape; a response missing `user` or `account` (producing `accountId=undefined`/`userId=undefined` in the logged URL) is never exercised |

#### ALMEffectivenessDialog — EXEMPLARY
18 tests · flaky 0 · removable 0

_Covered:_ mount disables nav controls; the `showAlert` button is auto-clicked exactly once on mount, not again on rerender (protects the `showDialog` ref guard); effectiveness index displayed when truthy, "not rated" for both `null` and `0`; loType-driven translation keys for `course` and `learningProgram`; `helperText`'s full branch set — no `effectivenessData` → meaning-only, `effectivenessData` present but no `L1` → meaning-only, 100%-of-completions gave feedback, a partial 50%, a non-round percentage explicitly floored (25/77→32, not 33), and the zero-completions/zero-percent case correctly falling back to meaning-only rather than showing "0%"; toggle link expands (chevron swap + description/pie-chart section appears) and collapses on a second click; `hideDialog` (via the dialog's `onDismiss`) enables nav controls and calls `onClose` after the fake-timer-flushed `setTimeout(0)`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `typeof onClose === 'function'` guard | branch | UNCOVERED | every test supplies a real function; the defensive no-throw-when-missing path is untested (low value — the prop is typed as required) |

#### ALMCustomPicker — EXEMPLARY
16 tests · flaky 0 · removable 0

_Covered:_ renders all option items with automation ids; default-selected key passed to `Picker`; aria-label seeded from the default selection via `GetTranslationsReplaced` (exact key + replacement args asserted); selection change calls `onOptionSelected` with the new id and updates the aria-label; selecting a key with **no matching option is a no-op** (`selectedOption && onOptionSelected(...)` guard); rapid sequential selection changes fire in order; no call on initial render; aria-label updates correctly when `options`/`defaultSelectedOptionId` change via rerender; empty/single-option/duplicate-name option lists all render correctly.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### AlmModalDialog — EXEMPLARY
18 tests · flaky 0 · removable 0

_Covered:_ body content rendered; cross button shown/hidden by `showCrossButton` + click→`closeDialog`; close (OK) button shown/hidden by `showCloseButton` + click→`closeDialog`, translation call for its label; mount sends `MODAL_DIALOG_LAUNCHED` exactly once, not again on rerender; a11y (overlay `tabIndex=-1`, title text); edge cases (empty title, missing `closeDialog` doesn't crash, both buttons hidden simultaneously); rerender updates the title text.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMExtensionIframeDialog (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. `ALMExtensionIframeDialog.tsx` (134 lines) is production code actively imported by `ALMFooter.tsx`, `PrimeInstancePage.tsx`, and `PrimeTrainingPage.tsx`, but has no dedicated spec anywhere in the 251-file suite (confirmed via repo-wide search — none of those consumers' specs render it un-mocked either).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `handleMessageFromIframe`'s `postMessage` handler — JWT-token parsing (`getParsedJwt`), `invokePoint===LEARNER_ENROLL` gate, `extResult===1` success-vs-error branching | branch | UNCOVERED (whole handler) | this is the security/correctness-critical path — a malformed or wrong-invoke-point token, or an inverted `extResult` check, would never be caught; nothing calls `window.postMessage` in any test |
| mobile-vs-desktop iframe sizing (`isScreenBelowDesktop()` → 90% width/height override vs. the `width`/`height` props) | branch | UNCOVERED | no test exercises either device context |
| `themeData`-driven background color (`getModalBackgroundColor(themeData.name)`) | branch | UNCOVERED | no test supplies `themeData` |
| `extension` falsy → renders nothing (`{extension && (...)}`) and the `extensionLocalizedMetadata` memo's `!extension` early-return | branch | UNCOVERED | no test omits the `extension` prop |
| `hideDialog`'s `loadOldUI`-equivalent message parameter (`message` passed through to `onClose`) | branch | UNCOVERED | neither the null-message nor the `tokenObject.extError`-message path is exercised |

## almLib/components/Community

**29/29 spec files audited (AREA COMPLETE) · ~76% protected-branch (estimate) · Verdict: mostly EXEMPLARY/STRONG, with three real production bugs found, zero removable tests beyond 3 flagged-for-rewrite.** This was the largest remaining group (29 specs across ~28 production components — the community board/post/comment/reply system). Three concrete, previously-unknown bugs surfaced by reading production code against its tests: (1) **`PrimeCommunityLinkPreview.tsx`'s certification-link regex** (`'/certificationId=(d+)/'`) is missing the backslash on `\d+` — it matches the literal character `'d'`, not digits, so it can never actually extract a certification id from a real URL; the certification-link branch has no test, so this has never been caught. (2) **`PrimeCommunityObjectActions.tsx`'s `actionClickHandler`** guards on `typeof props.downVoteButtonClickHandler === 'function'` instead of `props.actionClickHandler` (a copy-paste artifact) — the one test that exercises this path always supplies both props together in its fixture, so the wrong-guard bug is invisible to the suite. (3) **`PrimeCommunityBoardFilters.tsx`'s skill-dropdown visibility guard** (`!skills || skills.length === 0`) only correctly hides the dropdown for a truly `undefined` `skills` prop — for `''`, `,,,`, or whitespace-only skills it still renders an empty dropdown (confirmed by direct render: 2 dropdowns instead of 1 in all three cases). The three tests meant to catch this ("hides skills dropdown when...") are vacuous: this repo's Jest config sets `resetMocks: true`, which silently wipes the custom implementation given to `jest.mock('@utils/translationService', () => ({ GetTranslation: jest.fn(realImpl) }))` before every test (any `jest.fn(impl)` set inline at mock-factory time, rather than inside `beforeEach`, is reset to return `undefined`) — so the dropdown's label is always blank, and `screen.queryByText('Skills')` trivially returns null regardless of whether the dropdown actually rendered. A recurring minor pattern across containers: the search-count handler's falsy-results ("No" label) branch is untested in both `PrimeCommunityBoardList` and `PrimeCommunityPosts`. The final batch (Poll/Post/PostFilters/Posts/PostsContainer/Search) was the strongest of the area — `PrimeCommunityPoll`'s tricky percentage-rounding math (`getVotePercent`, incl. `.00`-trimming and 2-decimal truncation) and `PrimeCommunityPosts`'s 3-condition `isNewPostAllowed()` OR-gate are both exhaustively covered branch-by-branch; the one gap found there is `PrimeCommunityPoll`'s `pollSubmitCss` DOM-style mutation (fill-bar width/border), which is never asserted even though the parallel percentage-text computation is. Zero flakiness observed across all 29 files (synchronous `userEvent`/`fireEvent`, `wait`, or `act`; two files correctly use `jest.useFakeTimers()` for their debounce). Zero removable tests except the 3 vacuous BoardFilters assertions (flagged for rewrite, not deletion — they test something real, just incorrectly).

### Group summary (29 of 29 audited — AREA COMPLETE)

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeAlertDialog](#primealertdialog-community) | STRONG | 11 | 0 | 0 | show/hide, both action handlers (incl. handler-absent no-throw), light/dark theme derivation all covered; mount-once ref-guard and `classes` prop untested |
| [PrimeCommunityAddPost](#primecommunityaddpost) | EXEMPLARY | 4 | 0 | 0 | desktop/mobile save wiring, event-listener lifecycle (incl. no-fire-after-unmount), confirmation dialog all covered |
| [PrimeCommunityAddPostButton](#primecommunityaddpostbutton) | EXEMPLARY | 5 | 0 | 0 | label passthrough, save-handler guard (incl. null-prop no-throw), mobile-view forwarding all covered |
| [PrimeCommunityAddPostDialogTrigger](#primecommunityaddpostdialogtrigger) | STRONG | 9 | 0 | 0 | visible/hidden button modes, mobile-toggle state machine, save/close arg-dropping all covered; the `openDialog=true` hidden-button auto-click effect itself is untested |
| [PrimeCommunityLinkPreview](#primecommunitylinkpreview) | ADEQUATE | 11 | 0 | 0 | debounce timing + external/ALM-URL routing covered; **certification-link regex bug found**; 2 of 3 URL-classification branches, `copiedUrl`-true rendering, and several `setPreviewData` sub-branches untested |
| [PrimeCommunityMobileBackBanner](#primecommunitymobilebackbanner) | EXEMPLARY | 4 | 0 | 0 | click→history.back, i18n label + fallback all covered |
| [PrimeCommunityMobileScrollToTop](#primecommunitymobilescrolltotop) | EXEMPLARY | 1 | 0 | 0 | click→scrollTo(0,0); trivial, no-branch component |
| [PrimeCommunityObjectActions](#primecommunityobjectactions) | STRONG | 12 | 0 | 0 | type-based visibility, vote-icon toggling, RIGHT ANSWER badge all covered; **`actionClickHandler`'s wrong-prop guard bug found**, masked by the fixture always providing both props together |
| [PrimeCommunityObjectBody](#primecommunityobjectbody) | EXEMPLARY | 49 | 0 | 0 | description-by-type, view-more truncation math, link/poll integration, fullscreen, all 4 resource-type iframes, edge cases — near-total branch coverage |
| [PrimeCommunityObjectHeader](#primecommunityobjectheader) | EXEMPLARY | 31 | 0 | 0 | delete/report/edit for all 3 object types with confirmation flow, right-answer handler, unknown-type default branch, edge-case throws — near-total branch coverage |
| [PrimeCommunityObjectOptions](#primecommunityobjectoptions) | EXEMPLARY | 22 | 0 | 0 | every owner/poll/QUESTION-type visibility combination, click-outside, one-time user fetch — near-total branch coverage |
| [PrimeDropdown](#primedropdown) | EXEMPLARY | 6 | 0 | 0 | toggle open/close, option click + close, non-function-handler guard, click-outside-closes all covered |
| [PrimeCommunityAddPostDialog (no spec)](#primecommunityaddpostdialog-no-spec-file) | — (no spec) | 0 | — | — | 436-line post-composition form (question/poll type, file upload+progress, bad-word confirmation, update-mode hydration) — zero coverage |
| [PrimeCommunityBoard](#primecommunityboard) | EXEMPLARY | 26 | 0 | 0 | visibility/activity/skills/options/report/copy-URL/tooltip all covered |
| [PrimeCommunityBoardFilters](#primecommunityboardfilters) | ADEQUATE | 23 | 0 | 3 | comma-parsing/sort/i18n solid; **real bug found** — 3 "hides dropdown" tests are vacuous (`resetMocks` wipes their `jest.fn(impl)`) and miss that the skill dropdown wrongly renders for `''`/`,,,`/whitespace |
| [PrimeCommunityBoardList](#primecommunityboardlist) | STRONG | 18 | 0 | 0 | sort/skill/search/load-more wiring covered; falsy-results branch of search count untested |
| [PrimeCommunityBoardOptions](#primecommunityboardoptions) | EXEMPLARY | 9 | 0 | 0 | copy-URL construction, report, click-outside (incl. listener cleanup), i18n all covered |
| [PrimeCommunityBoardPage](#primecommunityboardpage) | STRONG | 4 | 0 | 0 | boardId derivation + item null/present gating both covered |
| [PrimeCommunityBoardsContainer](#primecommunityboardscontainer) | EXEMPLARY | 6 | 0 | 0 | null/list boards, hasMoreItems both states, load-more click, i18n all covered |
| [PrimeCommunityComment](#primecommunitycomment) | STRONG | 18 | 0 | 0 | vote toggling, reply/edit/delete flows all covered; downvote's upvote-clearing mirror branch + 3 no-op prop guards untested |
| [PrimeCommunityComments](#primecommunitycomments) | STRONG | 12 | 0 | 0 | filtering, right-answer state, load-more, i18n, error path all covered; the delete-comment wrapper is entirely unexercised |
| [PrimeCommunityReplies](#primecommunityreplies) | EXEMPLARY | 12 | 0 | 0 | filtering (incl. null items), load-more, both prop-guards (present/absent) for delete, update all covered |
| [PrimeCommunityReply](#primecommunityreply) | EXEMPLARY | 21 | 0 | 0 | vote toggling incl. both switch-directions, edit/cancel, both prop-guards (present/absent) for delete + update all covered |
| [PrimeCommunityObjectInput](#primecommunityobjectinput) | STRONG | 23 | 0 | 0 | char-limit/overflow-undo, send/cancel incl. bad-word confirmation, enable/disable callbacks, link-preview show/hide all covered; toolbar-config ternary and tooltip-placeholder effect entirely untested |
| [PrimeCommunityPoll](#primecommunitypoll) | EXEMPLARY | 22 | 0 | 0 | percentage math (rounding/truncation/`.00`-trim), pre-loaded-vs-fresh stats, guard-absent all covered; `pollSubmitCss`'s DOM style mutation untested |
| [PrimeCommunityPost](#primecommunitypost) | STRONG | 24 | 0 | 0 | vote toggling incl. both switch-directions, comments show/hide/add/delete, edit+confirmation, poll submit, layout all covered |
| [PrimeCommunityPostFilters](#primecommunitypostfilters) | EXEMPLARY | 6 | 0 | 0 | sort mapping, guard-absent, clearSortFilter reset/preserve all covered |
| [PrimeCommunityPosts](#primecommunityposts) | STRONG | 17 | 0 | 0 | `isNewPostAllowed()`'s 3 OR-conditions each independently covered; falsy-results "No" label branch untested |
| [PrimeCommunityPostsContainer](#primecommunitypostscontainer) | EXEMPLARY | 5 | 0 | 0 | null/list posts, hasMoreItems both states, load-more click all covered |
| [PrimeCommunitySearch](#primecommunitysearch) | EXEMPLARY | 10 | 0 | 0 | button/Enter/debounce search paths, debounce-reset-on-keystroke, empty-vs-short-vs-valid input all covered |

### Per-file detail

#### PrimeAlertDialog (Community) — STRONG
11 tests · flaky 0 · removable 0

_Covered:_ renders when `show=true`, renders nothing when `show=false`; sends `ALM_DISABLE_NAV_CONTROLS` on mount only when `show=true`; primary/secondary action click calls the handler **and** always sends `ALM_ENABLE_NAV_CONTROLS` — tested both with the handler provided and **explicitly absent** (guards `typeof props.onXAction === 'function'`); theme/colorScheme derived from `getALMConfig().themeData.name` via `getModalTheme`/`getModalColorScheme`, tested for light, dark, and absent `themeData` (passing `undefined` through).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `showDialog.current` ref guard (prevents re-sending `ALM_DISABLE_NAV_CONTROLS`/re-clicking `showAlert` on rerender) | branch | UNCOVERED | no rerender test exists for this component (unlike the sibling `ALMEffectivenessDialog`, which does test this exact guard) |
| `props.classes` truthy branch building the dialog's extra className | branch | UNCOVERED | no test supplies `classes` and checks it's applied |

#### PrimeCommunityAddPost — EXEMPLARY
4 tests · flaky 0 · removable 0

_Covered:_ desktop button click calls `addPost(boardId, ...args)`; mobile button click calls the same; unmount removes the `ALM_SHOW_POST_CONFIRMATION` listener (dispatching the event post-unmount does not call the alert); the event handler calls `almConfirmationAlert` with the correct i18n strings and `props.reloadPosts`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityAddPostButton — EXEMPLARY
5 tests · flaky 0 · removable 0

_Covered:_ localized `buttonLabel` passed through; `saveHandler`'s `typeof savePostHandler === 'function'` guard, both with a real handler (call args verified) and `null` (no-throw); `inMobileView` forwarded true/false.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityAddPostDialogTrigger — STRONG
9 tests · flaky 0 · removable 0

_Covered:_ visible trigger button (with label) shown when `openDialog=false`; hidden trigger button shown instead when `openDialog=true`; `onClickHandler` calls `getUploadInfo`; mobile view disables the trigger button after click and re-enables it after both save and close; desktop view never disables it; `savePostHandler` drops the `event`/`close` args before forwarding to `props.savePostHandler`; `closeDialogHandler` invoked on dialog close.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `openDialog=true`'s `useEffect` (`showDialog.current` guard → auto-clicks the hidden `#hiddenActionButton` exactly once) | branch | UNCOVERED | the hidden button's *presence* is asserted, but no test verifies the auto-click fires (or fires only once, not on every rerender) |
| `closeDialogHandler`'s and `savePostHandler`'s `typeof ... === 'function'` guards when the prop is absent | branch | UNCOVERED | both props are always provided in this file's fixtures |

#### PrimeCommunityLinkPreview — ADEQUATE
11 tests · flaky 0 · removable 0

_Covered:_ container shown/hidden by `showLinkPreview` (incl. toggling via rerender); no API call when `currentInput` is empty or has no linkified URLs; iframely API called for an external URL; the ALM-internal `app/learner` URL routes to the `/learningObjects/:loId` endpoint instead; debounce fires at exactly 1000ms, not before; rapid input changes are debounced to only the final value; a successful response with a thumbnail renders the title text; a rejected API call doesn't crash.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| certification-link id extraction: `` const regex = '/certificationId=(d+)/' `` | branch | UNCOVERED — **real bug** | the pattern is missing the backslash on `\d+` (it currently matches the literal character `'d'` one-or-more, not digits), so `url.match(regex)` can never capture a real numeric certification id from a URL like `...?certificationId=123`; `match![1]` would be `undefined` and `loId` would become `"certification:undefined"`. No test ever supplies a `certificationId=` URL, so this has never been exercised |
| the "AEM training links" branch (`url.indexOf(getALMConfig().trainingOverviewPath) !== -1`) | branch | UNCOVERED | only the external-URL and ALM-`app/learner`-URL branches are tested; this third URL-classification branch is not |
| `props.viewMode && currentInput.indexOf('href="') > -1` (extracting the URL from an `href="..."` attribute string, used when rendering already-posted HTML content) | branch | UNCOVERED | every test uses `viewMode: false` |
| `copiedUrl===true` rendered output (the ALM-internal/certification preview's own JSX branch — thumbnail + title + `alm.community.post.thumbnail.description.${postLoType}`) | branch | EXEC-ONLY | the "ALM internal URL" test asserts only the outgoing API call args, never the resulting rendered preview content |
| `setPreviewData`'s `lo.imageUrl` truthy branch (sets `backgroundImage` from the LO's own image) vs. the falsy theme-color-fallback branch | branch | UNCOVERED (truthy side only) | the one sharedUrl fixture has `imageUrl: ''`, so only the theme-color fallback runs, and even that isn't asserted |
| empty/falsy `description` fallback (`GetTranslation('alm.no.description.available', true)`) in the sharedUrl branch | branch | UNCOVERED | the fixture's `localizedMetadata[0].description` is always truthy |
| `postPreviewUrl !== '' && url === postPreviewUrl` de-dup early-return | branch | UNCOVERED | no test re-submits the same already-previewed URL |

#### PrimeCommunityMobileBackBanner — EXEMPLARY
4 tests · flaky 0 · removable 0

_Covered:_ click calls `window.history.back`; i18n label rendered; non-English locale translation; missing-translation falls back to the default message.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityMobileScrollToTop — EXEMPLARY
1 test · flaky 0 · removable 0

_Covered:_ click calls `window.scrollTo(0, 0)`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | trivial component, no branches to protect |

#### PrimeCommunityObjectActions — STRONG
12 tests · flaky 0 · removable 0

_Covered:_ view button click; upvote/downvote click; reply (comment-type-only) button shown + click, hidden for non-comment types; view button hidden for reply type; filled-vs-unfilled vote icons by `myUpVoteStatus`/`myDownVoteStatus` (both toggle directions via rerender); RIGHT ANSWER badge shown/hidden by `object.id===answerCommentId`, hidden when `object` is absent, translated for non-English locale.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `actionClickHandler`'s guard checks `typeof props.downVoteButtonClickHandler === 'function'` instead of `props.actionClickHandler` | branch | UNCOVERED — **real bug**, masked by the fixture | `defaultProps` always supplies both `downVoteButtonClickHandler` and `actionClickHandler` together, so the (wrong) guard happens to pass whenever the (correct) one would have; no test isolates `actionClickHandler` present while `downVoteButtonClickHandler` is absent (would wrongly skip the call) or vice versa (would throw calling `props.actionClickHandler()` when undefined) |

#### PrimeCommunityObjectBody — EXEMPLARY
49 tests · flaky 0 · removable 0

_Covered:_ description source by type (POST/COMMENT/REPLY/BOARD); CSS class by type/QUESTION; question icon shown/hidden; link-formatting (`target="_blank"`, `rel="noopener noreferrer"`, no links when none present); view-more threshold (450 chars) shown/hidden, initial truncation, expand-on-click, hides once fully expanded, re-syncs on `description` prop change; link-preview integration shown for non-BOARD / hidden for BOARD, with `viewMode`/`showLinkPreview` passed correctly; poll integration shown only for POLL-type non-BOARD posts, `submitPoll` wiring; image resource (src + lazy loading); fullscreen toggle (`requestFullscreen`/`exitFullscreen`, body-overflow set/restored, `fullscreenchange` listener removed on unmount); video/audio/document iframe attributes and `src` construction; BOARD type suppresses link-preview/poll/media entirely; edge cases (null/undefined object throws, no `resource`, unrecognized `contentType`, description >10000 chars, whitespace-only description); i18n for "View more".

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | essentially every meaningful branch is protected; no removable tests |

#### PrimeCommunityObjectHeader — EXEMPLARY
31 tests · flaky 0 · removable 0

_Covered:_ avatar/name/date rendering (incl. missing `avatarUrl`, locale-driven date formatting); options-menu toggle (open/close); delete flow for POST/COMMENT/REPLY — each shows the correctly-worded confirmation, calls the right server function, and (for comment/reply) calls `deleteObjectHandler`; no API call before confirmation; delete-error propagation; report-abuse flow for all 3 types, no-API-before-confirmation, error propagation; edit flow for all 3 types (POST opens the update dialog, COMMENT/REPLY call `updateObjectHandler` directly), dialog close, save-then-close; `updateRightAnswerHandler` provided/absent (no-throw); edge cases (`object` null/undefined throws, missing `createdBy` throws, unknown `type` logs "object type is missing" via the switch's default branch).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | essentially every meaningful branch is protected; no removable tests |

#### PrimeCommunityObjectOptions — EXEMPLARY
22 tests · flaky 0 · removable 0

_Covered:_ Report option always rendered (owner and non-owner) + click; Edit option shown only for the owner with no poll vote submitted, hidden for non-owners and for a submitted poll vote (but shown again for an *empty* `myPoll` object), + click; Delete option shown only for the owner (regardless of poll-vote state) + click; poll Mark/Unmark options shown only when owner + `parentPost.postingType===QUESTION` + `object.id===answerCommentId` (each of the 3 conditions individually falsified and shown to hide the options) + both clicks with the correct boolean arg; the separator shown when either Edit or the poll options are visible, hidden when neither is; click-outside calls `toggleOptions`, click-inside does not; `getALMUser` called once on mount, not again on rerender.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | essentially every meaningful branch is protected; no removable tests |

#### PrimeDropdown — EXEMPLARY
6 tests · flaky 0 · removable 0

_Covered:_ label + selected option shown, option list hidden initially; toggle opens/closes on repeated clicks; all options rendered when open; `optionClickHandler` called with the option text + closes the dropdown; `typeof props.optionClickHandler === 'function'` guard — when absent, clicking an option doesn't throw and doesn't close the dropdown; clicking outside the dropdown closes it.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityAddPostDialog (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. `PrimeCommunityAddPostDialog.tsx` (436 lines) is the actual post-composition form rendered by `PrimeCommunityAddPostDialogTrigger` — it owns posting-type selection (including QUESTION/POLL sub-modes with dynamic poll-option fields), file upload with progress tracking, a bad-word-detection confirmation flow (`getAlmConfirmationBadwordParams`), a 4000-char comment limit, and update-mode hydration from an existing post (including re-parsing `otherData` back into poll options) — but has no dedicated spec anywhere in the repo; the Trigger's own spec mocks it away entirely.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| entire component | note | NO SPEC EXISTS | none of the posting-type switching, file-upload progress/cancel flow, bad-word confirmation, character-limit enforcement, or update-mode hydration logic is exercised anywhere |

#### PrimeCommunityBoard — EXEMPLARY
26 tests · flaky 0 · removable 0

_Covered:_ board name span + navigation on click + a11y (role=button, tabIndex=0); options toggle open/close on repeated click, report/copy-url buttons rendered when open; report → confirmation alert with exact args, confirmation callback → `reportBoard(board.id)`; copy-URL → success alert; visibility PUBLIC/PRIVATE/RESTRICTED (icon + title text, all 3); activityLevel HIGH/NORMAL/LOW + unrecognised-value fallback to LOW (all 4); showBorder true/false; post/view/user counts incl. zero; creation date formatting + creator name incl. empty-name→"Anonymous" fallback; skills join (multi with comma, single without comma, absent→section hidden); tooltip show-on-touch, hide-on-outside-click, content text.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `useBoardOptions().reportBoard` internals | note | CANNOT-DETERMINE | hook fully mocked; its own branch map belongs to the hooks/community area (pending) |
| `getTooltipElement()` returning null (`element?.setAttribute`) | branch | EXEC-ONLY | the element always exists in every test render; the defensive optional-chaining guard itself is never exercised, but it's a pure safety no-op |

#### PrimeCommunityBoardFilters — ADEQUATE
23 tests · flaky 0 · removable 3

_Covered:_ comma-splitting incl. empty-entry filtering and special characters; skill-click / sort-click handlers incl. missing-handler no-throw guards; independent skill vs. sort routing; `firstRun` guard (skills prop changes post-mount are ignored); i18n for sort label + defaultMessage fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `showSkillFilter` hide-condition (`!skills \|\| skills.length === 0`) for `''` / `,,,` / whitespace-only `skills` | branch | UNCOVERED — **real bug, confirmed by direct render** | verified by rendering the component with a mocked `PrimeDropdown` and a `resetMocks`-safe `GetTranslation` mock: `skills=''`, `skills=',,,'`, and `skills='   ,   ,   '` all render **2** dropdown instances (skill dropdown wrongly shown, with an empty option list) — only `skills=undefined` correctly renders 1. Only the `undefined` case is a genuine no-op fix target; the other three are live UI bugs (an empty, useless dropdown shown to users) that no test catches |
| "hides skills dropdown when skills prop is empty string" | test | WEAK-ASSERTION → rewrite | asserts `screen.queryByText('Skills')` is null, which is true in **every** case (including when skills are genuinely present) because `resetMocks: true` wipes this file's inline `jest.mock('@utils/translationService', () => ({ GetTranslation: jest.fn(realImpl) }))` before each test, so `GetTranslation` always returns `undefined` and the dropdown label is always blank — the assertion is vacuous, not evidence of hiding |
| "hides skills dropdown when skills contains only commas" | test | WEAK-ASSERTION → rewrite | same root cause; should assert `screen.queryAllByTestId('prime-dropdown')` (or an unmocked equivalent) has length 1, not check label text |
| "hides skills dropdown when skills contains only whitespace entries" | test | WEAK-ASSERTION → rewrite | same root cause as above |
| GetTranslation mock pattern (`jest.mock(..., () => ({ Fn: jest.fn(realImpl) }))` with no `beforeEach` re-application) | note | TEST-INFRA GOTCHA | this repo's `jest.config.js` sets `resetMocks: true`; any module mock in this codebase that inlines its implementation this way (instead of setting it via `mockFn.mockReturnValue(...)`/`mockImplementation(...)` inside `beforeEach`) silently degrades to returning `undefined` on every call, in every test of the file — worth grep-checking other spec files for the same pattern during future batches, though not verified beyond this file this session |

Suggested rewrite (Jest + RTL):
```tsx
// before (vacuous — passes regardless of showSkillFilter):
it('hides skills dropdown when skills prop is empty string', () => {
  renderComponent({ skills: '' });
  expect(screen.queryByText('Skills')).toBeNull();
});

// after — assert on dropdown count (mock-independent) and fix the underlying
// GetTranslation mock so label assertions become meaningful too:
jest.mock('@utils/translationService', () => ({ GetTranslation: jest.fn() }));
beforeEach(() => {
  (GetTranslation as jest.Mock).mockImplementation((key: string) =>
    key === 'alm.community.board.skills' ? 'Skills' : key
  );
});

it('hides skills dropdown when skills prop is empty string', () => {
  renderComponent({ skills: '' });
  expect(screen.getAllByTestId('prime-dropdown')).toHaveLength(1); // sort dropdown only
  expect(screen.queryByText('Skills')).toBeNull();
});
```

#### PrimeCommunityBoardList — STRONG
18 tests · flaky 0 · removable 0

_Covered:_ filters/search/mobile children rendered; boards passed through to container; "No boards found" empty state; sort-change and skill-change both call `fetchBoards` with correct args (incl. cross-retention of the other filter) and show the loader mid-fetch; load-more click + hasMoreItems true/false passthrough; search mode shows result count/query/Clear and hides the boards container, renders posts when present; Clear and the search component's own `resetSearchHandler` both re-fetch with the previously-selected skill retained; URL query-param skill passed to `useBoards`, defaulting to `''` when query params are `null`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `searchCountHandler`'s falsy-`results` branch (`formatMessage({id: 'alm.community.search.no.label', defaultMessage: 'No'})`) | branch | UNCOVERED | every search test supplies a non-empty results array; break the "No" fallback text → no test fails |
| loader visibility *during* search (`isSearchMode && showLoader` state) | branch | EXEC-ONLY | the mocked search button always calls `showLoaderHandler(false)` synchronously as part of the same click that sets search mode, so the loader-still-shown-during-search state is never independently observable |

#### PrimeCommunityBoardOptions — EXEMPLARY
9 tests · flaky 0 · removable 0

_Covered:_ Copy URL/Report options rendered; Copy URL constructs the exact protocol+host+port+path+boardId URL and writes to clipboard, calls `props.copyBoardUrlHandler` when provided and still writes when it's absent; Report calls `props.reportBoardHandler`; click-outside calls `boardOptionsHandler`, click-inside does not, listener removed on unmount (via `removeEventListener` spy); i18n for both labels + defaultMessage fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected (commented-out favourite/delete code is dead, not live); no removable tests |

#### PrimeCommunityBoardPage — STRONG
4 tests · flaky 0 · removable 0

_Covered:_ `boardId` derived from `getALMConfig().communityBoardDetailsPath` via `getPathParams`/`customEncode` and passed to `useBoard`; board + posts rendered with correct data when `item` exists; both hidden when `item` is null; mobile banners always rendered regardless of `item` state.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `useBoard` internals | note | CANNOT-DETERMINE | hook fully mocked; its own branch map belongs to the hooks/community area (pending) |

#### PrimeCommunityBoardsContainer — EXEMPLARY
6 tests · flaky 0 · removable 0

_Covered:_ renders all boards with `showBorder=true`; renders nothing when `boards` is `null`; "Load more" shown/hidden by `hasMoreItems`; click calls `loadMoreBoards`; i18n translation + defaultMessage fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityComment — STRONG
18 tests · flaky 0 · removable 0

_Covered:_ up/downvote toggle in both directions with count +/-1 (incl. clearing an active downvote when upvoting); reply-input show + save (addReply, replyCount+1, fetchReplies, section shown); view-replies toggle (label swap, fetchReplies on open) + auto-hide when replyCount reaches 0 (via delete) + suppressed when replyCount is already 0; edit-comment show/save (updateComment call, text updates, exits edit mode)/cancel (restores original text); delete-comment click.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `downVoteButtonClickHandler`'s mirror guard (`if (!myDownVoteStatus && myUpVoteStatus) setMyUpVoteStatus(false)`) | branch | UNCOVERED | the symmetric case is tested for upvote (clearing an active downvote) but never for downvote clearing an active upvote; invert/drop this guard → no test fails |
| `updateComment`'s `typeof setComment === 'function'` guard, `deleteCommentHandler`'s and `updateRightAnswerHandler`'s own `typeof ... === 'function'` guards | branch | UNCOVERED (absent-prop side) | `defaultProps` always supplies all three handlers; no test omits them to exercise the no-op guard path |

#### PrimeCommunityComments — STRONG
12 tests · flaky 0 · removable 0

_Covered:_ filters comments by `parent.id===postId`; "Show more comments" shown/hidden by `hasMoreItems` + click calls `loadMoreComments`; `answerCommentId` derived from the `isCorrectAnswer` item on mount (incl. none-correct → stays empty); `markCommentAsRightAnswer` success updates `answerCommentId` (and clears the previous answer), rejection is caught and logged; `patchComment` called via `updateComment`; i18n + defaultMessage fallback.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `deleteCommentHandler` wrapper (`typeof props.deleteCommentHandler === 'function'` guard calling through) | branch | UNCOVERED (entire function) | the mocked `PrimeCommunityComment` in this spec has no delete affordance and `defaultProps` never supplies `deleteCommentHandler`; neither the guard-true nor guard-false path is ever exercised — delete a comment in production and this wrapper's wiring to the real `PrimeCommunityComment` is unverified from this file |

#### PrimeCommunityReplies — EXEMPLARY
12 tests · flaky 0 · removable 0

_Covered:_ filters replies by `parent.id===commentId`, incl. `items` being `null`; "Show more replies" shown/hidden by `hasMoreItems` + click calls `loadMoreReplies`; `deleteReplyHandler`'s `typeof ... === 'function'` guard tested **both** with a real handler and explicitly absent (no-throw); `patchReply` called via `updateReply` with the reply id + new value.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityReply — EXEMPLARY
21 tests · flaky 0 · removable 0

_Covered:_ initial vote-state derivation (UPVOTE/DOWNVOTE/absent, all 3); up/downvote toggle in both directions incl. **both** switch-directions (up→down and down→up, each clearing + decrementing the opposite count); edit show/save (`updateReply(id, value)` call, text updates, exits edit) tested **both** with the prop present and explicitly absent (stays in edit mode, no call); cancel restores header without saving; delete click tested both with the handler present and absent (no-throw).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected — notably more complete than its `PrimeCommunityComment` sibling (which misses the symmetric downvote-clears-upvote case); no removable tests |

#### PrimeCommunityObjectInput — STRONG
23 tests · flaky 0 · removable 0

_Covered:_ placeholder/defaultValue/characterLimit(custom+default); Send/Cancel button presence gated by handler props; character countdown incl. HTML-stripping for accurate counts; overflow → quill `history.undo()` + state left unchanged; send blocked when editor empty (`characterCount<=0`); successful send clears editor/counter/link-preview via `exitActions`; `BAD_WORD_FOUND` error shows the confirmation alert with exact params, unrelated errors don't; cancel mirrors the same reset + calls `secondaryActionHandler` with current text; `enablePrimaryAction`/`disablePrimaryAction` callbacks for non-empty vs. whitespace-only input; link-preview hidden initially for empty `defaultValue`, shown on first input, shown on mount for a non-empty `defaultValue`; lazy-loaded (`React.lazy`) export resolves and renders.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `toolbarOptions` ternary (`props.concisedToolbarOptions` true vs. false — two different Quill toolbar configs) and the paired `.ql-tooltip { position: absolute vs fixed }` style | branch | UNCOVERED | no test ever passes `concisedToolbarOptions`; swap the two toolbar arrays or invert the position ternary → no test fails |
| `processInput`'s `else if (userInputText === emptyString)` branch (hiding the link preview when the user manually clears the input back to empty, as opposed to via `exitActions` after send/cancel) | branch | UNCOVERED | every "hides link preview" test goes through `exitActions` (send/cancel), not through typing text back down to `''` |
| tooltip-placeholder click-listener effect (`handleTooltipClick` rewriting the Quill link-tooltip's placeholder) | branch | UNCOVERED | no test clicks while the Quill tooltip input is present in the DOM |

#### PrimeCommunityPoll — EXEMPLARY
22 tests · flaky 0 · removable 0

_Covered:_ one radio per option, all enabled pre-vote; submit button hidden until an option is selected, remains visible when switching options; `submitPoll(index)` called with the correct 1-based index for multiple options, guarded by `typeof props.submitPoll === 'function'` (tested both present and absent); post-submission hides the submit button, shows "submitted" message, disables all radios; `updatePostStats`'s both branches — fresh stats (`pollStats.length===0` → initialize to 1) and existing stats (increment, incl. the `isNaN` sub-branch for an option with no prior votes in a sparse loaded array); pre-voted-on-mount state (`myPoll.optionId`) disabling radios and showing the submitted message via `postSubmitActions`; `getVotePercent`'s full math — 2-decimal truncation (not rounding, 1/7→14.28% not 14.29%), `.00` trimming to a bare integer (50% not 50.00%), and zero-vote options correctly omitted from stats display.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `pollSubmitCss`'s direct DOM mutation (`selectedElement.style.borderBottom` / `.style.width` on the `#{postId}-fill-{i}` bar element) | branch | UNCOVERED | every percentage assertion reads the *text* rendered by the separate `getVotePercent()` call in JSX, not the fill-bar's actual inline style; break the `pollSubmitCss` width/border-setting logic entirely (e.g. wrong element id, dropped assignment) and no test would fail |

#### PrimeCommunityPost — STRONG
24 tests · flaky 0 · removable 0

_Covered:_ initial vote-state derivation (all 3); up/downvote toggle in both directions incl. **both** switch-directions (this component, unlike its `PrimeCommunityComment` sibling, tests the downvote-clears-upvote mirror case too); comments show/hide/no-show-at-zero, `fetchComments` call; add-comment (call args, count+1, section shown, shown-even-if-previously-hidden); delete-comment (decrement, hide-at-zero); post edit → `patchPost` with exact args + confirmation dialog with exact message args; poll submission → `submitPollVote(postId, optionId)`; border-vs-no-border layout (wrapper class + `hr` presence, both directions).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `showConfirmationDialog`'s success callback (`() => setPostText(input)`, updating `postDescription`) | branch | EXEC-ONLY | the mock's `mockAlmConfirmationAlert` auto-invokes the callback (so `setPostText` does run), and the call args to `almConfirmationAlert` are asserted, but no test then checks that the rendered description actually changed to the new text — `ObjectHeader`/`ObjectBody` are mocked without surfacing the `description` prop, so this update is invisible to the suite |

#### PrimeCommunityPostFilters — EXEMPLARY
6 tests · flaky 0 · removable 0

_Covered:_ defaults to "Date Created" with both options listed; click maps to the correct sort value and updates the selected option (both options, incl. switching back); `typeof props.sortFilterChangeHandler === 'function'` guard tested with the prop absent (still updates local state, doesn't throw); `clearSortFilter` prop resets the selection on `true` and preserves it when it stays `false` across a rerender.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrimeCommunityPosts — STRONG
17 tests · flaky 0 · removable 0

_Covered:_ empty vs. populated posts (container/filters shown or hidden, "No post found"); `isNewPostAllowed()`'s all 3 OR-conditions independently exercised (`PUBLIC` visibility, `postingAllowed`, moderator-membership) plus the all-false case; mount effect calling `getALMUser` + `fetchBoardModerators(boardId)`; loader shown/hidden across add-post reload, sort-filter apply, and search start/finish; search result count + query display, Clear button; sort filter builds the comma-joined post-id list and resets `clearSortFilter`; reset-search hides status, sets `clearSortFilter`, and re-fetches with default args.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `searchCountHandler`'s falsy-`results` branch (`formatMessage({id: 'alm.community.search.no.label', defaultMessage: 'No'})`) | branch | UNCOVERED | same pattern as `PrimeCommunityBoardList` — every search test supplies a non-empty results array; break the "No" fallback text → no test fails |
| loader visibility *during* search (`isSearchMode && showLoader`) | branch | EXEC-ONLY | the mocked search-finish button always calls `showLoaderHandler(false)` in the same click that delivers results, so the loader-still-shown-during-search state is never independently observable (same structural gap as `PrimeCommunityBoardList`) |

#### PrimeCommunityPostsContainer — EXEMPLARY
5 tests · flaky 0 · removable 0

_Covered:_ renders one `PrimeCommunityPost` per item; renders nothing when `posts` is `null`; "Load more" shown/hidden by `hasMoreItems`; click calls `loadMorePosts`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests (i18n defaultMessage-fallback isn't separately tested here, unlike its `BoardsContainer` sibling, but the component is trivial enough that this doesn't matter) |

#### PrimeCommunitySearch — EXEMPLARY
10 tests · flaky 0 · removable 0

_Covered:_ button-click search (call args, loader shown-then-hidden in order, results delivered), incl. an empty-string query; Enter-key triggers the full search flow and clears the input; debounced keyUp fires at exactly 1500ms for ≥3 non-whitespace characters, does **not** fire for <3, and resets the debounce timer on each keystroke so rapid typing produces exactly one search (with the final value); empty-input keyUp calls `resetSearchHandler`, non-empty content does not.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected, including the debounce-reset and empty/short/valid three-way input split; no removable tests |

## almLib/components/CustomPages

**8/8 spec files audited (AREA COMPLETE) · ~50% protected-branch (estimate) · Verdict: EXEMPLARY→STRONG on the 8 spec'd components, but the area as a whole is WEAK because 6 of its 13 production components have no spec at all.** Zero flakiness across all 8 files (synchronous `fireEvent`/`userEvent`, no timers). Zero removable tests among the 8 spec'd files, but `widgetRegistry.spec.ts` itself is a near-vacuous single-test file. The pattern here differs from most other areas: it isn't that individual test *files* are weak — `ALMCategoryCard`, `ALMIframeWidget`, and `ALMStripWidgetHeader` are all essentially fully covered, and `ALMCategoryWidget`/`ALMCoursePathWidget`/`ALMCustomPage` are STRONG with only narrow, real gaps (the `element.learningObject`-wrapped recommendation-item branch, the `onMetaReceived`/`hideList` props, the `sendCustomPageSkipLinks` call, the `loadMore` pagination callback itself). The real risk is structural: **`widgetRegistry.ts` registers 11 widget-type mappings but its spec verifies only 1 (`BOOKMARKS`)**, leaving 10 mappings and the "unsupported type" fallback branch free to silently break, and **6 production components have no spec anywhere in the repo** — most consequentially `ALMCustomWidgetRenderer.tsx` (the widget-dispatch mechanism every single custom-page widget routes through, with its own 3-branch error-handling chain), `ALMHtmlWidget.tsx` (renders arbitrary per-widget HTML through `DOMPurify.sanitize` — a security-relevant sanitization boundary), `ALMLayout.tsx` (the recursive row/column layout renderer used by every custom page), and `ALMRecommendationsWidget.tsx` + `recommendations.helper.ts` (492 combined lines implementing two entirely separate recommendation-rendering modes — AOI strips vs. legacy CPENEW/PRL-filtered strips — each with its own pagination and API-response-filtering logic).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMCategoryCard](#almcategorycard) | EXEMPLARY | 10 | 0 | 0 | image-header 3-way branch, description visibility, navigation (catalog/custom-page/disabled) all covered |
| [ALMCategoryWidget](#almcategorywidget) | STRONG | 16 | 0 | 0 | content/nav-icons/inspect-mode/card-attribute branches covered; translation-fallback derivation and the itemsPerPage-calculation effect untested |
| [ALMCoursePathWidget](#almcoursepathwidget) | STRONG | 22 | 0 | 0 | 5-way content-rendering branch, BOOKMARKS empty state, feedback wrapper, inspect mode all covered; the `element.learningObject`-wrapped item branch, `onMetaReceived`, `hideList`, and the entire card-interaction callback surface (bookmark/enroll/name-click dispatch) are untested |
| [ALMCustomPage](#almcustompage) | STRONG | 17 | 0 | 0 | batch-size slicing, inspect-mode toggle, mount effects, Alt+1-4 shortcut all covered; the `loadMore` pagination callback and the `sendCustomPageSkipLinks` call are untested |
| [ALMIframeWidget](#almiframewidget) | EXEMPLARY | 13 | 0 | 0 | logged-in/guest URL params, invalid-URL error handling, layout, inspect-mode (all 3 combos), hover all covered |
| [ALMStripWidgetHeader](#almstripwidgetheader) | EXEMPLARY | 15 | 0 | 0 | null-heading guard, nav-icon visibility/disabled/click (incl. disabled-blocks-click), aria-labels all covered |
| [ALMWidgetEmptyState](#almwidgetemptystate) | STRONG | 3 | 0 | 0 | full-props render+click, description-omitted covered; the two "only one of actionLabel/onAction provided" combinations aren't individually tested |
| [widgetRegistry](#widgetregistry) | WEAK | 1 | 0 | 0 | only 1 of 11 registered widget-type mappings is verified; the "unsupported type" fallback (`console.warn` + `undefined`) is untested |
| [ALMCustomWidgetRenderer (no spec)](#almcustomwidgetrenderer-no-spec-file) | — (no spec) | 0 | — | — | the widget-dispatch mechanism every custom-page widget routes through — 3 error branches, zero coverage |
| [ALMHtmlWidget (no spec)](#almhtmlwidget-no-spec-file) | — (no spec) | 0 | — | — | renders arbitrary widget HTML via `DOMPurify.sanitize` — zero coverage of a security-relevant boundary |
| [ALMLayout (no spec)](#almlayout-no-spec-file) | — (no spec) | 0 | — | — | recursive row/column layout renderer used by every custom page — zero coverage |
| [ALMPageNotFound (no spec)](#almpagenotfound-no-spec-file) | — (no spec) | 0 | — | — | 3-way page-name derivation + conditional nav link — zero coverage |
| [ALMRecommendationsWidget + helper (no spec)](#almrecommendationswidget-no-spec-file) | — (no spec) | 0 | — | — | 492-line dual-mode (AOI vs. legacy) recommendation engine with its own pagination/filtering — zero coverage |
| [ALMWidgetInspectMode (no spec)](#almwidgetinspectmode-no-spec-file) | — (no spec) | 0 | — | — | dev-only inspect overlay, 10-entry widget-type-name map — zero coverage, low business risk |
| [ALMNoAccessContainer / ALMWidgetLoader (no spec)](#trivial-no-spec-files) | — (no spec) | 0 | — | — | trivial static markup, no branches — no spec, but not a meaningful gap |

### Per-file detail

#### ALMCategoryCard — EXEMPLARY
10 tests · flaky 0 · removable 0

_Covered:_ anchor rendering with title/description from the hook; hook called with `{item, source, hideImage}`; image header's 3-way branch (imageUrl present+shown → `role="img"` + background-image + color; `hideImage=true` → height-only, no role/background; empty `imageUrl` → background-color kept, no background-image/role); description shown/hidden by `hideDescription`; navigation dispatch (no-`pageId` → `navigateToCatalog`; `pageId` present → `navigateToCustomPage`, each asserting the other wasn't called) and `disableLinks` blocking both + setting `tabIndex=-1`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMCategoryWidget — STRONG
16 tests · flaky 0 · removable 0

_Covered:_ content rendering (items-present / loading+empty / no-access+empty, mutually exclusive); nav-icons shown/hidden by `items.length` vs. `itemsPerPage`; inspect-mode overlay (all 3 combinations of `isInspectMode`×`isHovered`); card attributes (`hideImage`/`hideDescription` both directions from `showImage`/`showDescription`, `disableLinks` passthrough); the `fetchMore`-on-mount side effect's both branches (`items.length < itemsPerPage*2` true/false).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `heading`/`widgetDescription`'s `GetTranslation(...) || widget.attributes?.X || ''` fallback chain | branch | UNCOVERED | the mock always returns a truthy translation; no test verifies the fallback to `widget.attributes.title`/`.description` when the translation is absent |
| the `widgetContainerWidth`-driven `itemsPerPage` calculation `useEffect` (`noCardsWithGap`/`cardWithoutGap` math → `updateItemsPerPage`) | branch | UNCOVERED | no test asserts `mockUpdateItemsPerPage` was called with the value computed from a given `widgetContainerWidth` |

#### ALMCoursePathWidget — STRONG
22 tests · flaky 0 · removable 0

_Covered:_ content rendering's full 5-way branch (items-present / loading+empty / no-access+empty / loader-before-first-fetch / loader-during-post-reset-refetch); BOOKMARKS-type empty state + its action button navigating to the catalog; nav-icons shown/hidden; feedback wrapper shown/hidden by `shouldLaunchFeedback`; inspect-mode overlay (all 3 combinations); `disableLinks` passthrough to cards (both values); the `fetchMore`-on-mount effect's both branches.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `isPrimeLearningObject(element.learningObject) ? element.learningObject : element` branch in `rowTemplate` | branch | UNCOVERED | every fixture item is a plain LO with no `.learningObject` wrapper, so the recommendation-wrapped-item branch (used when items come from a recommendation API response) never runs |
| `onMetaReceived` effect (`if (onMetaReceived && meta) onMetaReceived(meta)`) | branch | UNCOVERED | no test supplies `onMetaReceived` or asserts it's called with the hook's `meta` |
| `hideList` inline style (`display: hideList ? 'none' : ''`) | branch | UNCOVERED | the hook mock never sets `hideList: true` |
| `recoReason`/`recoReasonModel` passthrough (`element?.reason`/`element?.reasonModel`) | branch | EXEC-ONLY | the mocked `PrimeTrainingCardV2` doesn't capture these props, so the wiring is unverified |
| `handleLoNameClick`'s `training.loType===JOBAID` branch (`openJobAid`) vs. default (`handleLinkCLick`) | branch | UNCOVERED | the mocked `PrimeTrainingCardV2` never invokes `handleLoNameClick`/`handleActionClick` at all; swap or delete the JOBAID dispatch → no test fails |
| `handleAddBookmark`/`handleRemoveBookmark`/`handleLoEnrollment` (each guards `prop && await prop(...)`) | branch | UNCOVERED | same root cause — the mocked card stub has no affordance wired to these props, so the entire bookmark/enroll callback surface is unexercised |

#### ALMCustomPage — STRONG
17 tests · flaky 0 · removable 0

_Covered:_ empty-layout returns `null`; `BATCH_SIZE`(4)-row slicing into `visibleRows`; loader shown/hidden by whether more rows remain beyond the batch; inspect-mode toggle shown/hidden by `disableLinks`, initial "Off" state, toggling on and off via the switch; mount effects (`setIsCustomPage(true)`/`(false)` on mount/unmount, `setupALMConfigEventListener`/`setupHTMLWidgetNavigationListener` called with `pageConfig.widgets`, both cleanups run on unmount, page-title `SendMessageToParent` call); keyboard shortcut (Alt+1-4 fires `KEYBOARD_SHORTCUTS`, non-Alt doesn't, Alt+key-outside-1-4-range doesn't).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `loadMore` callback itself (the infinite-scroll pagination that appends the next `BATCH_SIZE` rows to `visibleRows`) | branch | UNCOVERED | `useLoadMore` is entirely mocked, so its `callback` argument is captured but never invoked by any test — the actual pagination slicing logic never runs |
| `almObject.sendCustomPageSkipLinks(visibleRows, pageConfig)` call | branch | UNCOVERED | the mock wires up `mockSendCustomPageSkipLinks` but no test asserts it was called, despite being set up specifically for that purpose |
| `almObject &&`/`almObject.sendCustomPageSkipLinks &&` guards when either is falsy | branch | UNCOVERED | `getALMObject()` always returns a fully-populated object in this file's fixtures |
| `pageConfig.desktop || []` fallback (undefined `desktop`) | branch | UNCOVERED | every fixture supplies `desktop` as an array |

#### ALMIframeWidget — EXEMPLARY
13 tests · flaky 0 · removable 0

_Covered:_ iframe `src` URL construction — logged-in appends `userId`/`authToken`/`accountId`/`locale`, guest omits `userId`/`authToken` but keeps the rest, existing query params are preserved, empty `url` → empty `src`, an invalid URL is caught and logged (`console.error`) with an empty `src` fallback; layout (`section` id, height style present/absent); inspect-mode overlay (all 3 combinations); hover (`mouseEnter`/`mouseLeave` both call `changeHoverState`).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `user.id \|\| ''` / `account.id \|\| ''` / `config.locale \|\| ''` fallbacks | branch | UNCOVERED (low severity) | every fixture supplies non-empty values for all three; the empty-string fallback terms are never exercised |

#### ALMStripWidgetHeader — EXEMPLARY
15 tests · flaky 0 · removable 0

_Covered:_ returns `null` when `heading` is falsy; heading rendered via `dangerouslySetInnerHTML` with all attributes (title/aria-label/automationid/skip-link-target/tabindex), incl. that HTML markup in the heading is preserved verbatim; description shown with correct attributes / omitted when falsy; nav icons shown/hidden by `showNavIcons`; both buttons' disabled+`aria-disabled` state; both buttons' click → `rollAPage(false/true)`, and — critically — that a **disabled** button's click does *not* call `rollAPage` (both directions); aria-labels combining heading + translated direction text.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ALMWidgetEmptyState — STRONG
3 tests · flaky 0 · removable 0

_Covered:_ full props (icon/title/description/action) render and the action button click fires `onAction`; `description` omitted when not provided; action button omitted when *both* `actionLabel` and `onAction` are absent.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `actionLabel && onAction` — the two "only one provided" combinations | branch | UNCOVERED | the one "omits the action button" test omits *both* props together; supplying only `actionLabel` (no `onAction`) or only `onAction` (no `actionLabel`) is not tested separately, so a change that dropped one half of the `&&` (e.g. showing the button with no click handler) would not be caught |

#### widgetRegistry — WEAK
1 test · flaky 0 · removable 0

_Covered:_ `getWidget(WidgetType.BOOKMARKS)` returns `ALMCoursePathWidget`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| 10 of the 11 registered widget-type mappings (`HTML_WIDGET`, `CUSTOM_CONTENT_BOX`, `CATEGORY`, `COURSES_AND_PATHS`, `IFRAME`, `CALENDAR`, `COMPLIANCE`, `SOCIAL`, `LEADERBOARD`, `MYLEARNING`) | branch | UNCOVERED | only `BOOKMARKS` is checked; swapping any other registration (e.g. `MYLEARNING`↔`COURSES_AND_PATHS`, both mapped to the same component today) would go undetected |
| `getWidget()`'s "not found" branch (`console.warn` + returns `undefined`) | branch | UNCOVERED | no test queries an unregistered `WidgetType` |
| `registerWidget()` overwrite behavior (registering the same type twice) | branch | UNCOVERED | no test re-registers an existing type to confirm last-write-wins |
| `getInstance()` singleton reuse | branch | UNCOVERED | not tested that two `getInstance()` calls return the same instance (minor, implementation-detail) |

Suggested additions (Jest, no rewrite needed — this file just needs more `it()` blocks):
```ts
it.each([
  [WidgetType.HTML_WIDGET, ALMHtmlWidget],
  [WidgetType.CATEGORY, ALMCategoryWidget],
  [WidgetType.COURSES_AND_PATHS, ALMCoursePathWidget],
  [WidgetType.IFRAME, ALMIframeWidget],
  // ...remaining 6 types
])('registers %s', (type, component) => {
  expect(widgetRegistry.getWidget(type)).toBe(component);
});

it('warns and returns undefined for an unregistered widget type', () => {
  const warnSpy = jest.spyOn(console, 'warn').mockImplementation();
  expect(widgetRegistry.getWidget('NOT_A_REAL_TYPE' as WidgetType)).toBeUndefined();
  expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('NOT_A_REAL_TYPE'));
  warnSpy.mockRestore();
});
```

#### ALMCustomWidgetRenderer (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. This 68-line component is the dispatch mechanism `ALMLayout` calls for every leaf widget in a custom page: it resolves `componentProps` from `widgets[widgetId]`, looks up the component via `widgetRegistry.getWidget(componentProps.widgetRef)`, and renders it through `withSuspense`, with 3 distinct `handleError`-driven early-return branches (missing `widgetId`/`widgets`, missing `componentProps`, unsupported `widgetRef`) plus a `try/catch` around the render itself.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| all 3 `handleError` branches + the render `try/catch` | branch | UNCOVERED (whole component) | every custom page on the site routes through this dispatcher; a broken lookup or a regression in the error-fallback path would surface as a blank/crashed widget in production with no test catching it first |

#### ALMHtmlWidget (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. Renders admin-authored widget HTML/CSS/JS: sanitizes `html` via `DOMPurify.sanitize` before `dangerouslySetInnerHTML`, injects `css` via `useStyleInjection` and `javascript` via `useScriptExecution` (both hooks, not covered here either), and shows the inspect-mode overlay under the same `isInspectMode && isHovered` condition seen elsewhere in this area.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `DOMPurify.sanitize(html)` sanitization boundary | branch | UNCOVERED — security-relevant | no test supplies HTML containing a script tag or an event-handler attribute to confirm it's actually stripped before rendering; this is the one place in the widget system where admin-authored markup is rendered as raw HTML |

#### ALMLayout (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. Recursively renders `Row`/`Column` trees: a `Column` either nests further `Row`s (recursion) or renders a leaf widget via the injected `renderWidget` (i.e. `ALMCustomWidgetRenderer`) inside a `try/catch`, and a `Row` applies a full-width class when `isFullStretchRow`. `ALMLayout` itself early-returns `null` for a falsy `layout`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| the `Column` recursion vs. leaf-widget branch, the `try/catch` around `renderWidget`, `isFullStretchRow` styling, and the top-level `!layout` guard | branch | UNCOVERED (whole component) | this is the layout engine every custom page's row/column tree passes through; only ever exercised indirectly (and shallowly, since it's mocked) via `ALMCustomPage.spec.tsx` |

#### ALMPageNotFound (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. `getPageName`'s 3-way branch (no `page` → "HOME" default; `page.isDefault` → type-specific translation key; otherwise → `getLocalizedData` on the page's own metadata), the conditional navigation link (`showNavigationLink`, `url` fallback to `javascript:void(0)`, the `handleNavigation` presence guard), and the not-found image/message are all unexercised.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getPageName`'s 3-way branch and the navigation-link's guards | branch | UNCOVERED (whole component) | swap any of the 3 name-derivation branches, or break the `handleNavigation` guard, and nothing fails |

#### ALMRecommendationsWidget + recommendations.helper (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. This is the largest unprotected surface found in this area (297 + 195 = 492 lines): the component renders in one of **two entirely separate modes** depending on `isAoiRecoWidget(widget)` — an AOI-strips mode (consolidated-vs-individual view, per-strip `onMetaReceived` title/count updates via `getHeading`, its own `handleAoiLoadMore` pagination capped at `MAX_AOI_STRIP_COUNT`) and a legacy mode (fetches `/users/:id/recommendationStrips`, then for `CPENEW`-without-`prlCriteria` accounts filters out `DISCOVERY_STRIP` and further filters to/from `SUPER_RELEVANT_STRIP` depending on `widget.attributes.view`, caps at a different `MAX_STRIPS_TO_SHOW`/`STRIPS_TO_LOAD_COUNT` per account type, and has its own `handleLoadMore`/`renderLoadMore` pagination) — plus a `showSkillInterestViewUpdate` gate for the skills-view/update links.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| the AOI-vs-legacy mode dispatch, both modes' independent pagination/load-more logic, the CPENEW/prlCriteria strip-filtering rules, and `showSkillInterestViewUpdate`'s gating | branch | UNCOVERED (whole component + helper) | this is a real recommendation-serving surface with account-type-dependent business rules; any of the filtering/pagination branches could silently break with no test failing |

#### ALMWidgetInspectMode (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. A dev-only overlay shown when authoring a custom page in inspect mode: a 10-entry `WidgetType → translated label` map lookup, and a `dimension ? dimension+PIXEL_SYMBOL : NOT_APPLICABLE` formatter for width/height.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| the widget-type-name map lookup and the dimension-formatting ternary | branch | UNCOVERED | lower business risk than the other no-spec files here (it's an authoring-time-only overlay), but a wrong/missing map entry or a broken `NOT_APPLICABLE` fallback would still go unnoticed |

#### ALMNoAccessContainer / ALMWidgetLoader (no spec files)
0 tests · flaky — · removable —

_Covered:_ nothing, but neither file has any conditional logic (both are pure static markup — an icon + translated text, and a loading spinner div respectively). Not a meaningful gap.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CANNOT-DETERMINE (low priority) | no branches exist to protect; a spec would only guard against accidental markup deletion |

---

## almLib/components/ExternalLearning

**6/6 spec files audited (AREA COMPLETE) · ~68% protected-branch (estimate) · Verdict: sharply split — EXEMPLARY on pure logic/utility files, WEAK on the add-flow orchestrator.** The area's utility and presentational files (`externalLearningDetailUtils`, `ExternalLearningBreadcrumb`, `ExternalLearningFormFields`) are extremely well tested — `ExternalLearningFormFields.spec.tsx` alone runs ~90 tests covering file-upload state machines, a 3-way date-type radio group, and a min-date/date-range validation matrix down to precedence ordering (min-date error takes priority over reversed-range error). `externalLearningConstants.spec.ts` thoroughly covers the attachment-type/duration-label helpers but never exercises the real `getLocalizedRecord` (6-branch locale-fallback cascade) or `safeGetFileName` (try/catch URL parsing) — both are only ever invoked through jest mocks in every other spec that needs them. The two page-level orchestrators diverge sharply: `PrimeExternalLearningDetailContainer` is STRONG (32 tests, thorough on attachment-type/device-responsive dispatch) but **`PrimeExternalLearningAddForm` is WEAK — all 5 of its tests exercise only the `Provider`'s locale-normalization prop; the `accessDenied` gate (`canAddExternalLearning`), the entire submit-confirm flow (validate → confirm dialog → API call → toast → delayed navigation, success and error paths), the loading state, and mobile-vs-desktop layout switching are completely unexercised.** Confirmed by reading `InlineEditForm.tsx` (149 lines, no spec anywhere) — it duplicates that exact same submit-confirm flow for the edit path (`updateExternalLearning` instead of `submitExternalLearning`), meaning **both the add-flow and the edit-flow's core submission logic are unprotected**, not just one. `AttachmentPreviewDialog.tsx` (111 lines, also no spec) — the actual image/PDF preview-modal renderer, with its own safe-URL/supported-type/load-error branch matrix — is mocked away in the one spec that references it. Zero flakiness (synchronous `fireEvent`/`userEvent`; `resetMocks: true` gotcha correctly worked around via `beforeEach` re-application in every file here, unlike the `PrimeCommunityBoardFilters` case found earlier this session). Zero removable tests.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [externalLearningConstants](#externallearningconstants) | STRONG | 25 | 0 | 0 | image/pdf/previewable + duration-label helpers exhaustively covered; `getLocalizedRecord` and `safeGetFileName` never exercised in their own real implementation |
| [externalLearningDetailUtils](#externallearningdetailutils) | EXEMPLARY | 45 | 0 | 0 | isNullish/isSafeUrl/safeParseDate/getFieldLabel/renderFieldValue/buildInitialFormState/handleDownload all covered in depth; the CHECKBOX branch of `renderFieldValue` is the one gap |
| [ExternalLearningBreadcrumb](#externallearningbreadcrumb) | EXEMPLARY | 11 | 0 | 0 | with/without onExternalLearningClick, with/without currentLabel, both nav callbacks, separator counts all covered |
| [ExternalLearningFormFields](#externallearningformfields) | EXEMPLARY | ~90 | 0 | 0 | file-upload state machine, score/date/duration fields, custom-field type dispatch, and date-range validation precedence all exhaustively covered; 2 tests named around the mandatory-field indicator don't actually assert it |
| [PrimeExternalLearningAddForm](#primeexternallearningaddform) | WEAK | 5 | 0 | 0 | **only the Provider locale-normalization branch is tested — the access-denial gate, submit-confirm flow, loading state, and responsive layout are all unexercised** |
| [PrimeExternalLearningDetailContainer](#primeexternallearningdetailcontainer) | STRONG | 32 | 0 | 0 | attachment-type dispatch (image/pdf/doc/docx), mobile-pdf-suppression, status-based edit-button visibility, responsive layout all covered; load-error state, reviewed-by line, and the edit-mode Submit-button wiring untested |
| [InlineEditForm (no spec)](#inlineeditform-no-spec-file) | — (no spec) | 0 | — | — | 149-line duplicate of the AddForm's submit-confirm flow for the edit path — zero coverage |
| [AttachmentPreviewDialog (no spec)](#attachmentpreviewdialog-no-spec-file) | — (no spec) | 0 | — | — | the actual preview-modal renderer (safe-URL/supported-type/load-error branch matrix) — zero coverage |

### Per-file detail

#### externalLearningConstants — STRONG
25 tests · flaky 0 · removable 0

_Covered:_ `isImageAttachment`/`isPdfAttachment`/`isPreviewableAttachment` across image/pdf/doc/docx/zip/no-extension/case-insensitivity; `DURATION_PERIODS` ordering and label-key mapping; `getDurationPeriodLabelKey` for all 6 periods plus the unknown-period fallback to MINUTES.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getLocalizedRecord` (locale match → normalized → denormalized → `en_US` → `en-US` → first value → `''`, 6-deep fallback cascade) | branch | UNCOVERED (real implementation) | this spec never imports it; every *other* spec that needs it (`ExternalLearningFormFields.spec.tsx`) replaces it with a 1-line mock (`record?.en_US || ''`) — the real cascade has never been exercised by any test in the repo |
| `safeGetFileName` (URL-parse happy path vs. the `catch` → plain-string-split fallback) | branch | UNCOVERED (real implementation) | same pattern — every consumer mocks it; the try/catch itself, and specifically what happens when `new URL()` throws on a relative/malformed path, is never verified |

#### externalLearningDetailUtils — EXEMPLARY
45 tests · flaky 0 · removable 0

_Covered:_ `isNullish` across null/undefined/''/'null'/0/'0'/false/object; `isSafeUrl` for https/http/javascript:/malformed/empty; `safeParseDate`'s valid-ISO/date-only/malformed/empty cases; `getFieldLabel`'s TIMESTAMP-vs-JSON_OBJECT-by-id dispatch and its start-only/end-only/both/neither sub-branches; `renderFieldValue` for TIMESTAMP (empty/both/JSON_OBJECT-alias), score (both-present/nullish-incl-string-"null"), duration (named period/unknown-period-fallback/nullish), DROPDOWN (matched/locale-fallback-to-en_US), and the default raw-value/null-dash cases; `buildInitialFormState`'s full date-type inference matrix (both/start-only/end-only, incl. both new-API-shape-missing-key variants, and malformed-date survival dropping just the bad side); `handleDownload`'s unsafe-URL/non-ok-response/success paths including real `Blob`/`URL.createObjectURL`/`revokeObjectURL` interaction.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `renderFieldValue`'s `type === 'CHECKBOX'` branch (`<Checkbox isReadOnly isSelected={...}>`) | branch | UNCOVERED | no test in this spec supplies a CHECKBOX-type field to `renderFieldValue`; break the `rawValue === true \|\| rawValue === 'true'` check → no test fails |

#### ExternalLearningBreadcrumb — EXEMPLARY
11 tests · flaky 0 · removable 0

_Covered:_ My Learning button always rendered + click callback; without `onExternalLearningClick` → External Learning renders as a leaf span (not a button), one separator; with it → renders as a button + click callback, still one separator; `currentLabel` adds a second separator and a titled span (incl. long-title `title` attribute matching).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### ExternalLearningFormFields — EXEMPLARY
~90 tests · flaky 0 · removable 0

_Covered:_ FILE_UPLOAD's default/uploading/uploaded/error render states (incl. filename-from-submissionUrl fallback, fileErrors-takes-precedence-over-fieldErrors), drop-zone file-vs-non-file filtering, both FileTrigger call sites' null-selection no-op vs. with-file dispatch; `getUploadedFileIcon`'s pdf/doc/docx/image/generic dispatch; title/description_notes TEXT field incl. record-label via `getLocalizedRecord`; score field's negative-value-accepted / non-numeric-rejected input filtering and its cross-field `validateScore` (exceeded/cleared/negative-vs-positive, incl. the absent-achievedScore `|| ''` branch); date field's 3-way radio (startDate/endDate/both) each with the correct `DatePicker`/`DateRangePicker` swap, `minValue`/`validate` presence exactly on the branches that need it, and the state-clearing behavior on every radio transition; the full min-date/range `validate` matrix (underflow, valid, null, reversed, both-underflow-and-reversed with min-date-error precedence, French-locale min-date formatting); duration field's numeric filtering and period picker; `renderCustomField`'s TEXT/NUMBER/CHECKBOX/DROPDOWN/unknown-type dispatch, incl. record-vs-string label/description and the no-options → renders-nothing case.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| "title_mandatory_rendersRequiredIndicator" / "customText_mandatory_rendersField" | test | WEAK-ASSERTION | both only assert the field renders at all (e.g. checks the placeholder exists) — neither asserts the `fieldLabelRequired` class is actually applied when `mandatory=true`, despite the test name promising to verify the indicator; a regression that drops the required-styling class on mandatory fields would not be caught |
| `getUploadedFileIcon`'s uppercase-extension handling (`.toLowerCase()` before the switch) | branch | EXEC-ONLY (low severity) | only lowercase extensions are tested; the lowercasing itself is simple enough that this is low-risk |

#### PrimeExternalLearningAddForm — WEAK
5 tests · flaky 0 · removable 0

_Covered:_ `Provider`'s `locale` prop normalization — hyphenated locale forwarded as-is, underscore locale converted to BCP-47, empty/undefined locale falls back to `en-US`, non-English locale forwarded unchanged. That is the **entire** test surface.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `accessDenied` gate (`!!account && !canAddExternalLearning(account)` → `navigateToHomePage()` + render `null`) | branch | UNCOVERED — **security/business-logic-relevant** | `canAddExternalLearning` is hardcoded to `() => true` and `useUserContext` always returns a populated account; the entire deep-link-defense gate that this component's own comment says exists specifically to guard against unauthorized direct entry has never been exercised by any test |
| `!account` branch (user context still loading) | branch | UNCOVERED | `useUserContext` never returns a falsy/missing account |
| `handleSubmitConfirm`'s full try/catch/finally (API call, toast-info-then-delayed-navigation on success, toast-negative on error, `isSubmitting` reset in `finally`) | branch | UNCOVERED (whole flow) | the confirm dialog and its Yes/No buttons are never clicked in this spec; a broken submit call, a stuck toast, or a navigation that never fires would not be caught |
| `isLoading` branch and `!isLoading && externalLearningForm` branch (loader vs. form-fields rendering) | branch | UNCOVERED | `useExternalLearningAddForm` is hardcoded to `isLoading: false` with a populated form; the loader is never shown, and `ExternalLearningFormFields` is only rendered as an inert mocked stub, never verified to actually receive live state |
| `isMobileOrTablet` layout branch (`StickyActionBar` vs. inline header actions, `disabled={isUploading \|\| isSubmitting}` on both submit buttons) | branch | UNCOVERED | `useDeviceTypeContext` is hardcoded to desktop; the entire mobile layout and both buttons' disabled-state wiring are unexercised |
| unmount cleanup (`clearTimeout(navTimerRef.current)`, `dismissActiveToast()`) | branch | UNCOVERED | no test unmounts mid-flow |

Suggested rewrite direction (Jest + RTL) — the spec needs a second describe block entirely, e.g.:
```tsx
describe('PrimeExternalLearningAddForm – access gate', () => {
  it('redirects home and renders nothing when canAddExternalLearning is false', () => {
    mockCanAddExternalLearning.mockReturnValue(false);
    mockUseUserContext.mockReturnValue({ user: { account: {} } });
    const { container } = render(<PrimeExternalLearningAddForm />);
    expect(container.firstChild).toBeNull();
    expect(mockNavigateToHomePage).toHaveBeenCalledTimes(1);
  });
});
```

#### PrimeExternalLearningDetailContainer — STRONG
32 tests · flaky 0 · removable 0

_Covered:_ loading state; title/status rendering, edit button shown only when PENDING + not mobile; attachment actions dispatched by type — image/pdf show View+Download, doc/docx show Download-only, no-attachment shows neither, View click opens the preview dialog; mobile/tablet PDF-view suppression (mobile, tablet, and the desktop non-leak guard, plus image-still-shown-on-mobile); view/edit toggle (edit shows inline form + hides edit button, cancel returns to view); `renderFieldValue`'s null-string-date edge cases integrated end-to-end; `buildInitialFormState` invoked without crashing across 3 date-shape variants; responsive layout structurally verified via DOM position (status-badge placement relative to heading/submitted-line on desktop vs. mobile, sticky bars shown/hidden by status); Provider locale normalization.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `hasLoadError` state (`!isLoading && !submission && (errorCode || !id)`) | branch | UNCOVERED | every test either has `isLoading: true` or a populated `submission`; no test simulates "fetch finished, nothing came back" — the component's own comment says without this branch the page would render blank looking like an infinite loader, and that exact regression wouldn't be caught |
| reviewer-remarks `reviewedByOn` line (`(reviewerName || submission?.reviewedAt) &&`) | branch | UNCOVERED | `reviewerName`/`reviewedAt` are always empty in fixtures; the line never renders in any test |
| `modifiedAt` falsy branch (submitted-on line hidden) | branch | UNCOVERED | `modifiedAt` is always populated in `makeSubmission()` |
| clicking "Submit" while editing → `setPendingSubmit(true)` → passed to `InlineEditForm` | branch | UNCOVERED | tests confirm the Submit button *renders* while editing, but none click it; combined with `InlineEditForm` having no spec of its own, the entire pendingSubmit→validate→confirm chain triggered from this button is unverified anywhere |
| `InlineEditForm`'s `onSuccess` callback (`() => getALMObject().navigateToExternalLearningPage()`) | branch | UNCOVERED | `InlineEditForm` is mocked away without invoking any of its props |

#### InlineEditForm (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. 149 lines, structurally a near-duplicate of `PrimeExternalLearningAddForm`'s inner `AddFormContent`: `pendingSubmit`-triggered `validateForm()` → confirm dialog, `handleSubmitConfirm`'s try/catch/finally around `updateExternalLearning(submissionId, buildPayload())` with the same toast-info-then-delayed-`onSuccess()` on success and toast-negative on error, and the same unmount-cleanup pair (`clearTimeout` + `dismissActiveToast`).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| entire component | note | NO SPEC EXISTS | this is the edit-path's submit-confirm flow — structurally identical in risk to `PrimeExternalLearningAddForm`'s own untested submit-confirm flow (see above); together they mean neither of the two ways a user submits external-learning data to the server has any real protection |

#### AttachmentPreviewDialog (no spec file)
0 tests · flaky — · removable —

_Covered:_ nothing. 111 lines: `isSupported` (image or pdf) × `safe` (`isSafeUrl`) × `hasLoadError` 3-factor branch matrix deciding between a generic "unsupported/unsafe" error, a load-error message, or the actual `<img>`/`<object>` preview; the `open`/`url`-change effect that resets `isLoading`/`hasLoadError` each time the dialog reopens for a new attachment; the image's own `onLoad`/`onError` handlers.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| entire component | note | NO SPEC EXISTS | the safe/supported/load-error branch matrix, and the loading-state-reset-on-reopen effect, are unprotected; the one spec that references this component (`PrimeExternalLearningDetailContainer.spec.tsx`) mocks it down to a single `open` boolean |

---

## almLib/components/Footer

**1/1 spec files audited (AREA COMPLETE) · ~60% protected-branch (estimate) · Verdict: ADEQUATE.** `ALMFooter.spec.tsx` (16 tests) thoroughly covers the two headline UI switches — custom-HTML styling toggle and the `disableLinks` button state — plus link-click url-vs-mailto branching and extension dispatch by `launchType`. Zero flakiness (synchronous `fireEvent`, no timers/async, no shared state). Zero removable tests. Biggest real risk: the component imports `DOMPurify` but never calls `.sanitize()` before `dangerouslySetInnerHTML={{ __html: html }}` — the spec's own `jest.mock('dompurify', ...)` mocks a call that is never made in production code, so the raw-HTML injection path is completely unverified. Secondary gaps: the `getSeparator()` CSS-class ternary and the extension button's `disabled` attribute are never asserted, and an extension click with an unrecognized `launchType` (no matching branch) is untested. `useFooter`'s own internals are fully mocked here and deferred to the `almLib/hooks/footer` group.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMFooter](#almfooter) | ADEQUATE | 16 | 0 | 0 | strong interaction coverage; sanitize-before-inject gap, separator class, extension `disabled` attr, and unmatched `launchType` all unasserted |

### Per-file detail

#### ALMFooter — ADEQUATE
16 tests · flaky 0 · removable 0

_Covered:_ custom-styling-enabled vs. default-footer toggle; link-click url-vs-mailto branching; `disableLinks` true/false button class + disabled attribute; accountJson-derived links taking precedence over prop links; extension `invocationType` match/no-match gating which extension renders; `extensionClickHandler`'s IN_APP/SAME_TAB/NEW_TAB dispatch calls; iframe dialog open/close.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| custom-HTML branch (`dangerouslySetInnerHTML={{ __html: html }}`) never sanitized | branch | UNCOVERED — **security-relevant** | `DOMPurify` is imported but `.sanitize()` is never called anywhere in `ALMFooter.tsx`; the spec's `jest.mock('dompurify', ...)` mocks a call that doesn't exist, so removing the import entirely — or injecting unescaped `html` from `useFooter` — would not fail any test |
| `extensionClickHandler`'s `NEW_TAB` branch — second statement `setActiveExtension(undefined)` | branch | EXEC-ONLY | "extension_newTab_click_callsOpenExtensionInNewTab" only asserts `openExtensionInNewTab` was called; dropping `setActiveExtension(undefined)` would leave the extension button visibly stuck after opening a new tab, and no test would catch it |
| `iframeCloseHandler`'s `setActiveExtension(undefined)` | branch | EXEC-ONLY | the dialog's visibility already flips off `extensionAppIframeUrl('')` alone (gate is `activeExtension && extensionAppIframeUrl?.length`), so "iframeDialog_close_hidesDialog" would still pass even if this line were deleted — the extension button would wrongly stay rendered after close |
| `extensionClickHandler` with an unrecognized/typo'd `launchType` (no `if`/`else if` matches) | branch | UNCOVERED | no test uses a `launchType` other than `IN_APP`/`SAME_TAB`/`NEW_TAB`; swapping a comparison operator in any of the three conditions would silently misroute or no-op with nothing failing |
| `getSeparator()` ternary (`props.learnerHelpLinks ? styles.marginOnly : styles.footerSeparator`) | branch | UNCOVERED | no test queries `.marginOnly` or `.footerSeparator`; swapping the two branches passes every existing test |
| extension button's `disabled={props.disableLinks}` | branch | UNCOVERED | `disableLinks` is only combined with `learnerHelpLinks` in the two disableLinks tests, never with `nativeExtensions`; removing the attribute from the extension button specifically would not be caught |
| `useFooter` hook internals (`isFooterStylingEnabled`, `html` derivation) | note | CANNOT-DETERMINE — deferred | fully mocked in this spec (`jest.mock('@hooks/footer', ...)`); its own branches belong to the `almLib/hooks/footer` group (`useFooter.spec.tsx`, still pending) and will be judged there |

---

## almLib/components/GamificationModal

**1/1 spec files audited (AREA COMPLETE) · ~50% protected-branch (estimate) · Verdict: ADEQUATE.** `GamificationModal.spec.tsx` (6 tests) is small but assertion-solid: awarded-points display, congrats/improvement copy, image alt text, the Awesome-button close handler, and the leaderboard-link show/hide toggle (incl. its click → `navigateToLeaderboardPage`) are all meaningfully asserted with real text/attribute checks, not just mock-call counts. Zero flakiness — `userEvent` here is the synchronous v7 API (matches the ledger-wide runner note), no timers, no shared state. Zero removable tests. The low percentage is a small-file artifact rather than a real gap: only 3 of 6 identified branches are protected, and the 3 misses are all peripheral defensive/wiring paths, not core business logic — `DialogContainer`'s native `onDismiss` (ESC key / backdrop click) is never triggered (only the explicit close-button's own `onClick` is, which calls the same callback but bypasses that wiring), and the `themeData?.name` / `widgetConfig?.disableLeaderBoardWidgetLink` optional-chaining fallbacks (both config objects are always populated in the mock) are unexercised.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [GamificationModal](#gamificationmodal) | ADEQUATE | 6 | 0 | 0 | core render/click/toggle paths solid; `onDismiss` wiring and optional-chaining fallbacks unexercised |

### Per-file detail

#### GamificationModal — ADEQUATE
6 tests · flaky 0 · removable 0

_Covered:_ awardedPoints display + congrats message interpolation; improvement message; image alt/src; Awesome-button click → `closeGamificationModal`; leaderboard link shown + aria-label + click → `navigateToLeaderboardPage`; leaderboard link (and its "View" label) hidden when `disableLeaderBoardWidgetLink` is true.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `DialogContainer`'s `onDismiss={closeGamificationModal}` (ESC key / backdrop-click dismissal) | branch | UNCOVERED | no test presses Escape or clicks outside the dialog; the only tested close path is the Awesome button's own `onClick`, which calls `closeGamificationModal` directly and never exercises the `onDismiss` prop wiring — removing or misspelling that prop would not be caught |
| `themeData?.name` passed to `getModalTheme` | branch | UNCOVERED | `getModalTheme` is mocked to ignore its argument entirely (`() => lightTheme`), and `themeData` is always populated in the config mock, so neither "wrong name forwarded" nor "themeData undefined" is exercised |
| `widgetConfig?.disableLeaderBoardWidgetLink` when `widgetConfig` itself is undefined | branch | UNCOVERED (low severity) | both tests set an explicit `widgetConfig` object (`false`/`true`); the optional-chaining fallback when `widgetConfig` is missing entirely is never hit |
| `getModalTheme` / `GetTranslation` / `GetTranslationReplaced` internals | note | CANNOT-DETERMINE — deferred | all mocked here (`@utils/global`, `@utils/translationService`); their own branches belong to the `almLib/utils` group (still pending) |

---

## almLib/components/Header

**1/1 spec files audited (AREA COMPLETE) · ~75% protected-branch (estimate) · Verdict: STRONG.** `ALMHeader.spec.tsx` (22 tests) is a meticulously written suite: every logo/name styling combination (`LOGO_NAME`/`LOGO`/`NAME`/absent), the alt-text fallback, both search-guard present/absent cases, the clear-button's appear/disappear toggle, the children/nav-section toggle, and the `JSON.parse` throw-on-invalid-input path are all reached and correctly asserted on real DOM/mock outcomes rather than internals. Zero flakiness (`userEvent` v7 sync, no timers, console.error spy correctly restored). Zero genuinely removable tests. Three real gaps: the `useEffect` that's supposed to clear search text only when navigating *away* from the search page never exercises its "stay on search page" branch (`getSearchOrCatalog` is hardcoded to always return `'catalog'`, and no test changes `location.pathname` mid-test, so inverting that `!==` would pass every test here); a `logoStyling` value matching neither `'LOGO'` nor `'NAME'` is untested; and one test's assertion checks the wrong mock entirely (see below) — a test-authoring bug, not a coverage bug, since it happens to still catch a plausible copy-paste mistake by accident.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMHeader](#almheader) | STRONG | 22 | 0 | 0 | thorough logo/search/clear/signup/children coverage; SEARCH-preserving effect branch, styling-neither-LOGO-nor-NAME edge case, and one mislabeled assertion are the gaps |

### Per-file detail

#### ALMHeader — STRONG
22 tests · flaky 0 · removable 0

_Covered:_ `JSON.parse` throw on invalid `accountJson`; useMemo recompute on `accountJson` prop change; logo/name render combos for `LOGO_NAME`/`LOGO`/`NAME`/absent styling, incl. empty-`logoUrl`/empty-`name` suppression; logo alt-text (name vs. translated fallback); logo-click → `navigateToCustomPage` guard (present case); search submit → `navigateToCatalogPage` guard (present + absent); clear-button visibility toggle + clear guard (present + absent); sign-up button always rendered + `handleLogIn` click; children/nav-section toggle.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `useEffect`'s `getSearchOrCatalog() !== SEARCH` branch (clear search text on navigating away vs. preserve it while still on the search page) | branch | UNCOVERED | `getSearchOrCatalog` is hardcoded to `'catalog'` in every test and `location.pathname` never changes mid-test, so the effect only ever fires once on mount against an already-empty `searchText`; the feature this exists for — preserving typed search text while still on the search results page, clearing it once the user navigates elsewhere — is completely unexercised; flipping `!==` to `===` would pass every test in this file |
| `logoStyling` value matching neither `'LOGO'` nor `'NAME'` | branch | UNCOVERED | only `LOGO_NAME`/`LOGO`/`NAME`/absent are exercised; an unrecognized styling string silently renders neither logo nor name, and a regression that always showed both regardless of styling would not be caught |
| `parsedData.data?.attributes || {}` fallback to `{}` | branch | UNCOVERED (low severity) | every test's `accountJson` helper always includes both `data` and `attributes` keys; a payload missing either (e.g. `"{}"`) is never parsed, so a dropped fallback would throw uncaught instead of rendering an empty-state header |
| "does not call navigateToCustomPage or any other navigation when it is absent" | test | wrong assertion target → fix | the test name and setup target `handleLogoClick`'s `navigateToCustomPage` guard when absent, but the assertion checks `mockNavigateToCatalogPage` — an unrelated mock — instead of `mockNavigateToCustomPage`; it still incidentally catches a copy-paste bug that fires the wrong navigation call, but never directly verifies that `navigateToCustomPage` itself stays un-called when the guard should block it |
| `GetTranslation` / `getALMObject` / `getSearchOrCatalog` internals | note | CANNOT-DETERMINE — deferred | all mocked in this spec; their own branches belong to `almLib/utils` and related hook groups (still pending) |

Suggested fix (Jest + RTL) for the mislabeled test:
```tsx
it('does not call navigateToCustomPage when it is absent', () => {
  mockGetALMObject.mockReturnValue({ navigateToCatalogPage: mockNavigateToCatalogPage, handleLogIn: mockHandleLogIn } as any);
  const { container } = renderHeader();
  userEvent.click(getLogoButton(container));
  expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
});
```

---

## almLib/components/Instance

**4/4 spec files audited (AREA COMPLETE) · ~70% protected-branch (estimate) · Verdict: STRONG leaf components, WEAK orchestrator.** The three presentational instance renderers (`PrimeInstanceItem`, `PrimeInstanceCardMobile`, `PrimeInstanceCard`) share a near-identical branch shape (seat availability, language, instructors, progress bar, dates, location, price, extension) and are all thoroughly tested — 52 tests between them, real gaps limited to a repeated `showStartDateAndInstructor=false`-with-populated-data edge case and a couple of low-severity mock-hardcoded fallbacks. `PrimeInstanceCard` also has one test that queries a CSS class (`seatsAvailableContainer`) which doesn't exist anywhere in the component, making that assertion vacuously true regardless of whether the real gate works. The real risk is `PrimeInstancePage.tsx` (929 lines): its 24 tests are exclusively about "what renders given this combination of mocked hook return values" — real coverage of the component's OWN logic (list sorting by column click, the native-extension iframe dispatch, the view-toggle buttons, the language-filter dropdown, and price-column gating) is absent because the driving mocks (`isEnrolled`, `containsElement`, `containsSubstr`, `getALMAccount`, `getLoInstanceLocales`, `canShowPrice`) are all hardcoded to values that make those branches structurally unreachable in every test. Zero flakiness across all 4 files (synchronous `fireEvent`, `await wait(...)` used correctly for the async instance-population effect in `PrimeInstancePage`). One removable-leaning test (the vacuous-selector one, flagged not deleted — it should be fixed, not dropped, since the intent is worth keeping).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeInstanceItem](#primeinstanceitem) | STRONG | 18 | 0 | 0 | seat/language/instructor/progress/date/location/price/extension branches all solid; `showStartDateAndInstructor=false`-with-data and timezone-absent are the only real gaps |
| [PrimeInstanceCardMobile](#primeinstancecardmobile) | STRONG | 16 | 0 | 0 | same render-prop delegation pattern as Item, equally thorough; same `showStartDateAndInstructor`-off-with-data gap, plus `languageText`'s affirmative call-args unasserted |
| [PrimeInstanceCard](#primeinstancecard) | ADEQUATE | 18 | 0 | 0 | hover/skills/price/date/seat branches well covered, but the enrolled select-button's own click+Enter path is never exercised, and one test asserts a CSS class that doesn't exist in the component (vacuous pass) |
| [PrimeInstancePage](#primeinstancepage) | WEAK | 24 | 0 | 0 | classic large-orchestrator pattern: render-dispatch-by-mocked-hook-state is thorough, but the component's OWN logic — sorting, extension iframe dispatch, view-toggle buttons, language-dropdown effect, price gating, no-instance-alert click handler — is almost entirely unexercised |

### Per-file detail

#### PrimeInstanceItem — STRONG
18 tests · flaky 0 · removable 0

_Covered:_ selectHandler via name/select-button click; `seatsAvailableText`'s informative branches (positive count, zero+unenrolled, zero+waitlist, hasCrVcModule fallback) and the outer enrolled-non-waiting gate; language present/absent; instructors single/multiple(+N more)/empty; progress bar enrolled/completed/hidden (2-way); enroll-by-date shown/hidden; start-date shown/hidden with timezone; completion-date shown/hidden; location single/multiple/empty; price shown/hidden; extension shown/hidden + click dispatch.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `showStartDateAndInstructor=false` with non-empty `instructorsName` | branch | UNCOVERED | every test with populated `instructorsName` also sets `showStartDateAndInstructor:true`; no test proves the flag actually suppresses instructor rendering when there IS data — dropping the `showStartDateAndInstructor &&` guard entirely would not be caught |
| `timezoneDisplay` falsy (no timezone span) | branch | UNCOVERED (low severity) | `formatSingleTimeWithTimezone` is mocked to always return `timezoneDisplay: 'PST'`; the `null`-fallback render path is never exercised |
| seatLimit-falsy AND hasCrVcModule-falsy (`seatsAvailableText` → `''`) | branch | EXEC-ONLY (low severity) | this is the default in most other tests but no test specifically asserts the seats row is empty for this combination |

#### PrimeInstanceCardMobile — STRONG
16 tests · flaky 0 · removable 0

_Covered:_ selectHandler click; enroll-by-date shown/hidden; instructors single/multiple/empty; progress enrolled/completed/hidden (2-way); start-date+timezone shown/hidden; completion-date shown/hidden; location shown/multi/empty; price shown/hidden; extension shown/hidden+click; `seatsAvailableText`/`languageText` render-prop gating (called-with-args when shown, not-called when hidden).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `showStartDateAndInstructor=false` with non-empty `instructorsName` | branch | UNCOVERED | same gap as `PrimeInstanceItem` — no test proves the flag suppresses instructor rendering when data exists |
| `timezoneDisplay` falsy | branch | UNCOVERED (low severity) | same as Item — the mock always returns a truthy value |
| `languageText()` called with correct args when `instanceLanguage` IS present | branch | EXEC-ONLY | only the negative case (`instanceLanguage: null` → not called) has a dedicated test; the affirmative call happens incidentally in every other test but its arguments are never asserted |

#### PrimeInstanceCard — ADEQUATE
18 tests · flaky 0 · removable 0

_Covered:_ selectHandler via cardTileView click, unenrolled select-span click, unenrolled select-span Enter-key; completion-date shown/no-deadline text; price shown/hidden; `seatsAvailableText`'s 4 informative branches; progress enrolled (dual-render, asserted via `getAllByText(...).toHaveLength(2)`)/completed/hidden (2-way); skills shown/empty; hover add/remove class; extension shown/hidden+click.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| enrolled-state select button (`.enrolledSelectButton` span, shown when `enrollment` is truthy) — its click and `onKeyDownCapture` Enter handler | branch | UNCOVERED | every interaction test uses the default `enrollment: null`, so only the `.unenrolledSelectButton` span is ever clicked/keyed; the enrolled branch's near-duplicate click/Enter logic could silently diverge |
| "seatsAvailableText_enrolledNonWaiting_seatsInfoNotRendered" asserts `container.querySelector('.seatsAvailableContainer')` | test | WEAK-ASSERTION — vacuous selector → fix | `PrimeInstanceCard.tsx` never uses a class named `seatsAvailableContainer` anywhere (the real wrapper class is `instanceLoFormat`); the query always returns `null` regardless of whether the `!enrollment \|\| WAITING` gate works, so this test cannot fail even if the gate were deleted |
| hoverBlock's `enrollmentHtml`/progress-percent (rendered whenever `enrollment` is truthy, independent of `showProgressBar`) | branch | EXEC-ONLY | the one test combining `enrollment` truthy with `showProgressBar:false` only asserts `.progressContainer` absence (the *extraBlock*'s progress display), never checking the separate always-on hoverBlock progress bar |
| `extraWrapper`/`extraIconHtml` (shown in place of the progress display when `showProgressBar` is false or there's no enrollment) | branch | UNCOVERED | `THREE_DOTS_MENU_SVG` is mocked to render `null`, so this branch produces no observable DOM difference for any query in this spec — a structural testability gap as much as a coverage one |

Suggested fix (Jest + RTL) for the vacuous-selector test:
```tsx
it('seatsAvailableText_enrolledNonWaiting_seatsInfoNotRendered', () => {
  const { container } = renderCard(makeProps({
    seatLimit: 10,
    seatsAvailable: 5,
    enrollment: { state: 'ENROLLED' },
  }));
  expect(container.querySelector('.instanceLoFormat')).not.toBeInTheDocument();
});
```

#### PrimeInstancePage — WEAK
24 tests · flaky 0 · removable 0

_Covered:_ trainingId resolution (prop vs. URL+`getPathParams`); `isLoading` toggle; `hideBackButton` toggle; overview/richText presence toggle; skills presence toggle; `headerLabelId()`'s all 4 label variants; LP-no-active-instance alert vs. normal header; mobile/tablet/desktop divider; breadcrumbs empty/non-empty; desktop-list-view, desktop-grid-view, and mobile-list-view instance rendering (3 of the 4 device×viewType combinations); one classroom sub-case of the structured-geography location derivation.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `extensionClickHandler`/`iframeCloseHandler`/`ALMExtensionIframeDialog` (IN_APP vs. NEW_TAB dispatch, iframe open/close) | branch | UNCOVERED | `getALMAccount` is never given an implementation, so the `useEffect` that populates `loInstanceExtension` never runs its `if (account)` body in any test; the entire native-extension row-launch feature has zero coverage in this spec |
| `sortList`/`sort`/`comparatorByProgressPercent`/`applySort` (column-sort by name/date/location, ascending↔descending toggle) | branch | UNCOVERED | every test uses at most one `activeInstances` item and no test clicks a column's sort-icon span; a broken comparator or an inverted `isAscendingOrder` toggle would not be caught |
| View-toggle buttons (`onClick={() => setTrainingsLayout(LIST_VIEW/TILE_VIEW, setviewType)}`) | branch | UNCOVERED | list-vs-grid rendering is exercised only by pre-setting `account.viewType` in the mock, never by clicking the actual toggle buttons; `setTrainingsLayout` is never asserted as called |
| `showLanguageDropdown` "show" branch + the `Picker`'s `onSelectionChange` (language filter) | branch | UNCOVERED | `getLoInstanceLocales` is hardcoded to `new Set([undefined])`, forcing `showLanguageDropdown` false in every test; the Picker and selecting a language are never rendered/exercised |
| `canShowPrice(training, account)` / `getPrice()` true-branch (price actually shown) | branch | UNCOVERED | mocked to always return `false`; the price column/value is never rendered in any test |
| `handleNoInstanceAlertClick`'s `mailLink`/`catalogLink`/neither branches | branch | UNCOVERED | no test clicks inside the no-active-instance alert body to trigger either navigation path |
| `isEnrolled(training, LEARNING_PROGRAM) && almObject.handleInstanceNavigationAfterEnroll` early-navigate effect | branch | UNCOVERED | `isEnrolled` is hardcoded to `() => false`; the auto-redirect-after-enroll behavior is never exercised |
| mobile + grid-view (`TILE_VIEW`) instance rendering | branch | UNCOVERED | the 4th device×viewType combination — desktop-list, desktop-grid, and mobile-list are each tested; mobile-grid is not |
| `getInstanceLocationAndInstructorsName`'s `roomName`/`roomLocation`/plain-`location`/`VIRTUAL_CLASSROOM`-exclusion sub-branches | branch | UNCOVERED | the one geography test only exercises the `formatStructuredGeography`(room-object) path and its no-match fallthrough; the three alternate location sources, and the rule that excludes a `VIRTUAL_CLASSROOM` resource's own `location`, are never triggered |
| `getSkills()`'s `containsElement` de-duplication guard | branch | UNCOVERED | `containsElement` is hardcoded to `() => false`, so the guard is always a no-op; a duplicate-skill-name scenario is never exercised |
| `hasCrVcModule` / `showStartDateAndInstructor` / `isCrVcCourse` derived booleans | branch | EXEC-ONLY | computed and passed down every render, but `PrimeInstanceItem`/`Card`/`CardMobile` are mocked down to `<div data-name>`, so an inverted condition here would not change any assertion in this spec |
| `showColumn(columnName)` (data-driven column-header visibility) | branch | UNCOVERED | never asserted; the one populated-list test doesn't check header presence/absence for the completion-date/location/price columns |
| `useInstancePage`/`useTrainingPage`/`useTrainingCard` internals | note | CANNOT-DETERMINE — deferred | fully mocked in this spec; belong to the `almLib/hooks/instance` and `almLib/hooks/catalog` groups (still pending) |

---

## almLib/components/Masthead

**1/1 spec files audited (AREA COMPLETE) · ~15% protected-branch (estimate) · Verdict: WEAK.** `ALMMasthead.spec.tsx` (5 tests) is render-only smoke testing of a genuinely large, stateful carousel component (758 lines: rotate/swipe navigation, per-slide video playback, dot/keyboard navigation, Brightcove script loading, announcement-to-masthead mapping). Every single test supplies exactly one `IMAGE` masthead via `props.mastHeads`, so the component's own defining behaviors — anything that only matters once there's more than one slide, or a video slide, or a real announcement feed — never execute. Two things ARE meaningfully protected: the `altText` fallback (explicit text vs. translated default) and the continue-button visibility toggle (actionUrl present/absent). Zero flakiness (async assertions correctly use `await wait(...)`; `setInterval`/`clearInterval` are stubbed per-test in `beforeEach`). Zero removable tests — each of the 5 asserts something real, just narrowly. The gaps dwarf what's covered: multi-slide heading/description text, dot rendering and click-to-navigate, both arrow buttons' click-to-rotate, keyboard arrow navigation, swipe-gesture wiring, the entire video-masthead branch (player ready/error/timeupdate, `isValidHttpsUrl`), Brightcove script loading, and the real announcement→masthead mapping path (`getMastHeadArray`, only ever exercised via its "0 announcements → push a default masthead" fallback) are all unexercised.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMMasthead](#almmasthead) | WEAK | 5 | 0 | 0 | render-only smoke tests; the entire carousel — multi-slide rendering, arrow/dot navigation, swipe, video playback, keyboard nav, announcement mapping — is unexercised since every test uses exactly one IMAGE masthead |

### Per-file detail

#### ALMMasthead — WEAK
5 tests · flaky 0 · removable 0

_Covered:_ carousel's static accessibility attributes (role/aria-labelledby/aria-describedby); `altText` fallback (explicit text vs. translated default) for a props-supplied image masthead; continue-button visibility toggle (`actionUrl` present → visible, absent → hidden).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `mastHeadsArray.length > 1` (multi-slide heading/description text, dots rendered, both arrows enabled, keyboard nav wired up) | branch | UNCOVERED | every test's `mastHeads` array resolves to exactly one item; the entire multi-slide code path — arguably the core point of a carousel — has never been exercised by any test in this file |
| `renderArrowButton`'s `onClick={() => swipe(...)}` for both `ChevronLeft`/`ChevronRight` | branch | UNCOVERED | no test clicks either arrow button; `rotate()`'s translate-math and wraparound-at-the-edges logic is never invoked |
| `primeDotsClickHandler`/`displaySelectedDot` (click a dot → parse index → `rotate(index)`) | branch | UNCOVERED | no test clicks a dot; the `isNaN(index)` guard is also never exercised |
| Keyboard navigation (`keyup` listener on `slidesRef`, arrow-key direction dispatch) | branch | UNCOVERED | no test dispatches a keyboard event on the slides container |
| `getMastHeadVideo` / `videoPlayer` / `pausePlayer` (entire VIDEO masthead branch: player ready/error/timeupdate, `readyState >= 3` vs. `canplay` event) | branch | UNCOVERED | `contentType` is `'IMAGE'` in every fixture; the VIDEO branch, and `GetPrimeWindow().videojs(id)` usage, are never reached |
| `isValidHttpsUrl` (try/catch URL-protocol validation for video `<source>` elements) | branch | UNCOVERED | only reachable from the video branch above, which is never exercised |
| `getMastHeadArray`'s per-announcement mapping (`actionUrl` http-prefixing, localized `contentMetaData`, video/image classification, Brightcove `LoadScript` call) | branch | UNCOVERED | `mockGetAnnouncements` always resolves `{ adminAnnouncementList: [] }`, so the per-announcement loop body never runs in any test; only the "zero announcements → push `defaultMastHead`" fallback executes |
| `mastHeadsArray.length === 1` branch in `animateMastHead` (disables right arrow, hides dots, skips event-listener setup) | branch | EXEC-ONLY | this is the path every existing test takes (since all use 1 masthead), but no test asserts the right arrow's `disabled` attribute or that dots are hidden |
| `document.documentElement.style.setProperty('--prime-mh-height', ...)` effect | branch | UNCOVERED | no test reads the CSS custom property back off `document.documentElement` |
| `widget.attributes!.heading = GetTranslation(...)` (mutates the widget prop for the AEM "skip to masthead" link) | branch | UNCOVERED | no test asserts `widget.attributes.heading` was set |
| `getMastHeadDimensions(size)` switch (`small`/`medium`/`moderate`/default) | branch | UNCOVERED | `defaultWidget.attributes.size` is `'medium'` in every test, and no test asserts the resulting height value at all (for any size) |
| `setTablistHighlightBox`'s offset/height math inside `animateMastHead` | note | CANNOT-DETERMINE (testability-limited) | jsdom reports `offsetTop`/`offsetWidth`/`offsetHeight` as `0` for every element, so this layout math is structurally unobservable in a jsdom unit test regardless of what's asserted — a real gap, but one that needs visual/e2e coverage rather than a better RTL test |
| `swipeEvents` wiring (real swipe-gesture detection) | note | CANNOT-DETERMINE — deferred | mocked to `jest.fn()` in this spec; its own branches belong to `almLib/utils` (`swipeDetector.spec.ts`, still pending) |

---

## almLib/components/NavMenu

**1/1 spec files audited (AREA COMPLETE) · ~55% protected-branch (estimate) · Verdict: ADEQUATE.** `ALMNavMenu.spec.tsx` (26 tests) is genuinely excellent on the parts it reaches: `isItemActive`'s full active-state matrix (exact route, pageId-derived path, catalog sub-path, and both submenu-parent-inherits-from-subItem variants) and `navigateToItem`'s 4 dispatch branches are all explicitly, correctly asserted — including a null-`almObject` guard and a non-catalog route-only item that should navigate nowhere. But the component's other headline feature — responsive overflow, where items that don't fit collapse into a "More" dropdown — is **entirely unreachable in this spec**: `visibleCount` only changes inside a `useEffect` that defers via a real (non-fake) `setTimeout(100)` + `requestAnimationFrame`, which no test advances or awaits, so `visibleCount` never leaves its initial `menuItems.length` value and `overflowItems` is always `[]`. That silently makes `renderMoreButton()` — the hover-triggered dropdown, its 3 mouse handlers, and the nested-submenu positioning inside it — 100% dead code for every one of the 26 tests, despite looking, at a glance, like a thoroughly tested file. Separately, the test file's own author left a comment (lines 265–268) documenting a real production bug — a pageId sub-item can never receive its own `dropdownItemSelected`/`isSelected`-icon highlight because the inner `isItemActive(subItem)` call strips `'page'` instead of `'page:'` from the id — but never converted that observation into an assertion that would pin the bug down (or prove it fixed). Zero flakiness (synchronous `fireEvent`/`userEvent`, `ResizeObserver` and the `mousedown` listener are properly cleaned up on unmount per the dedicated cleanup tests). Zero removable tests — every one of the 26 asserts something specific and real, just within the reachable half of the component.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMNavMenu](#almnavmenu) | ADEQUATE | 26 | 0 | 0 | `isItemActive`/`navigateToItem` exemplary; the entire "More" overflow dropdown is dead code because the real-timer visible-count effect never fires in any test |

### Per-file detail

#### ALMNavMenu — ADEQUATE
26 tests · flaky 0 · removable 0

_Covered:_ `navigateToItem`'s 4 branches (null almObject, pageId→custom page, catalog route, route-only no-op); `isItemActive`'s exact-route/no-match/pageId-match/pageId-wrong-format/catalog-sub-path/submenu-parent-via-subItem-route/submenu-parent-via-subItem-pageId branches; hover-triggered submenu show/hide (aria-expanded + sub items appear/disappear); sub-item navigation + submenu auto-close after click; empty-`subItems` guard (no chevron/aria-haspopup); `renderIcon`'s `showIcons`/`iconName` gating; `layout`/`className` CSS composition; `automationId` presence; ResizeObserver disconnect + mousedown-listener registration on cleanup/mount.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| Entire "More" overflow system: `renderMoreButton()`, its 3 hover handlers (`handleButtonMouseEnter`/`Leave`, `handleDropdownMouseLeave`), `moreDropdownOpen` toggle, and nested-submenu positioning (`handleSubmenuEnter`, `nestedSubmenuPosition`) | branch | UNCOVERED | `calculateVisibleItems` only runs after a real `setTimeout(100)` + `requestAnimationFrame` that no test advances (no `jest.useFakeTimers()`, no `waitFor`); `visibleCount` therefore never shrinks below `menuItems.length`, `overflowItems` is always `[]`, and `renderMoreButton()` returns `null` in every single test — this entire subsystem could be deleted or completely broken and none of the 26 tests would notice |
| `calculateVisibleItems`'s own width-fitting logic (`estimateItemWidth`, the `layout`-based container-width calculation, the `containerWidth < 50`/`< 100` fallbacks, and the item-by-item fit loop) | branch | UNCOVERED | same root cause as above — the effect never runs within any test's synchronous assertion window |
| pageId sub-item's own `dropdownItemSelected` class / `isSelected` icon argument (`isItemActive(subItem)` called directly, using the top-level `pageId.replace(PAGE, '')` branch instead of the parent's `${PAGE}:`-stripping branch) | branch | UNCOVERED — **documented bug, never asserted** | the spec has a code comment (lines 265–268) explicitly describing that this can never match and thus never highlights — but no test sets `pathname: '/page/456'` and then asserts on the *Sub Page button's own* class or `getIconByName`'s `isSelected` argument, so the bug has no regression test pinning it down (or catching a fix) |
| `handleItemClick`'s own `item.isSubmenu && item.subItems?.length` branch (preventDefault + toggle `submenuOpen`) | branch | UNCOVERED — **unreachable/dead code** | both call sites of `handleItemClick` (line 305 top-level, line 447 in the More dropdown) already guard with `!hasSubmenu &&`, so `handleItemClick` is never invoked at all when `hasSubmenu` is true — the branch inside it can never execute regardless of any test |
| `handleClickOutside`'s actual close-on-outside-click behavior (`isOutside` check, closing `moreDropdownOpen`/`submenuOpen`) | branch | EXEC-ONLY | the one cleanup test only proves the `mousedown` listener is *registered*; no test dispatches a real outside click and asserts the dropdown/submenu actually closes |
| `renderIcon`'s `!svgString` fallback (`getIconByName` returns falsy) | branch | UNCOVERED (low severity) | the mock always returns a truthy `'<svg></svg>'` string |
| `submenuOpenLeft` (dropdown flips left when it would overflow the viewport) | note | CANNOT-DETERMINE (testability-limited) | jsdom's `getBoundingClientRect()` always returns zeros, so `rect.left + 200 > window.innerWidth` is always false in this environment — the true branch is structurally unreachable without a real layout engine or an explicit rect mock |

Suggested test to pin the documented sub-item highlight bug (Jest + RTL):
```tsx
it('KNOWN BUG: does not highlight a pageId sub item even when its path matches', () => {
  mockUseLocation.mockReturnValue({ ...mockLocation, pathname: '/page/456' } as any);
  renderNav();
  fireEvent.mouseEnter(screen.getByText('Menu').closest('li')!);
  // Documents current (broken) behavior — flip this assertion once the replace() pattern is fixed
  expect(screen.getByText('Sub Page').closest('button')!.className).not.toContain('dropdownItemSelected');
});
```

---

## almLib/components/NavigationBar

**1/1 spec files audited (AREA COMPLETE) · ~68% protected-branch (estimate) · Verdict: ADEQUATE.** `ALMNavigationBar.spec.tsx` (19 tests) thoroughly covers `showLogo()`/`showOrgName()`'s 3-way logo-styling logic (both substrings present, one absent, styling missing entirely → default-true), all 4 link/button hrefs (home, catalog, sign-up, sign-in) including a custom-URL variant, `getRegistrationsURLs` call-argument correctness, and the full mobile-menu lifecycle (opens on icon click, closes via its own close button, closes via any menu-option click). The real blind spot is `setActiveButtonCss` — the function that actually applies the active-tab border-highlight, invoked from the Home/Catalog links' `onClick` and from the mount/route-change `useEffect` (`setActiveTab`) — which is structurally unobservable in this spec: the `beforeEach` mock replaces `document.getElementById` with a factory that returns a **brand-new, disposable `<div>`** on every call, so even if `setActiveButtonCss` runs and sets `style.borderBottom` correctly, it's mutating an element no test (or the real DOM) ever holds a reference to. Zero flakiness (synchronous `fireEvent`, no timers). Zero removable tests — all 19 assert something concrete.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMNavigationBar](#almnavigationbar) | ADEQUATE | 19 | 0 | 0 | logo/name styling, hrefs, registration URLs, and mobile-menu toggle all solid; the active-tab border-highlight feature is unverifiable by construction (mocked `getElementById` returns throwaway nodes) |

### Per-file detail

#### ALMNavigationBar — ADEQUATE
19 tests · flaky 0 · removable 0

_Covered:_ `showLogo()`/`showOrgName()`'s LOGO_NAME/single-keyword/missing-styling 3-way branches; `companyLogo`/`companyName` empty-string fallbacks; home/catalog/sign-up/sign-in href correctness (incl. custom registration URLs); `getRegistrationsURLs` called with the right `accountConfig`/`almDomain`; mobile-menu open (icon click), close (its own close button), and close (clicking any menu option); component still renders with an empty `attributes` object.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `setActiveButtonCss` (sets `homeButton`/`catalogButton` `style.borderBottom` to highlight the active tab) — invoked from `goToHomePage`/`goToCatalogPage`/`setActiveTab` | branch | UNCOVERED — **unobservable by construction** | `document.getElementById` is mocked to return a fresh `<div>` on every call instead of the real rendered node; even a correctly-working (or completely broken/inverted) highlight would look identical to every test, since nothing ever reads back the style that was actually set |
| `setActiveTab()`'s `window.location.pathname` HOME/CATALOG/neither branches (runs on mount and on every route change via the `useEffect([location])`) | branch | UNCOVERED | no test navigates to a path containing `home`/`catalog` and then inspects the resulting highlight (which, per the finding above, couldn't be observed anyway) |
| Duplicate `id="home"` / `id="catalog"` elements when the mobile menu is open (`getHomeButton()`/`getCatalogButton()` are reused verbatim inside `.mobileMenu`) | branch | UNCOVERED | the href tests query `#home`/`#catalog` only while the mobile menu is closed (a single match); no test opens the mobile menu and then queries by id, so the duplicate-id HTML violation — and which element `querySelector` actually returns — is never exposed |
| `JSON.parse(accountJson.accountData)` on malformed input | branch | UNCOVERED | every fixture passes valid JSON; an invalid-JSON crash path (comparable to `ALMHeader`'s dedicated throw test) is untested here |
| `accountData` falsy fallback to `{}` (`accountData ? ... : {}`) | branch | UNCOVERED (low severity) | `JSON.parse` of every test fixture always yields a truthy object; the fallback is only reachable via something like `JSON.parse('null')`, which no test exercises |

---

## almLib/components/Notifications

**5/5 spec files audited (AREA COMPLETE) · ~65% protected-branch (estimate) · Verdict: mixed — 2 STRONG, 3 ADEQUATE.** `PrimeNotificationList` and `PrimeNotificationContainer` are excellently tested: loading/empty/populated states (incl. the loading-takes-priority-over-empty edge case and a live loading→loaded rerender), the 60-second poll-vs-open-list mutual exclusion (verified with real `jest.advanceTimersByTime` across two ticks), and click-outside-to-close (real document-level clicks, not just handler registration) are all meaningfully asserted. The other three files are ADEQUATE: `PrimeAnnouncementContainer`'s own dialog-dismiss behavior is never exercised (nothing in the suite ever sets `isOpen` to `false`); `PrimeNotificationItem`'s 5-way icon-selection `switch` only has its `'announcement'` case verified — `Alert`/`Star`/`AlertCircleFilled`/`EditCircle` are never individually asserted; and `PrimeNotificationText` — the most intricate file in the group, doing manual placeholder-index arithmetic on two `{{{name0}}}`/`{{{name1}}}` tokens — never exercises the "name1 appears before name0" reversed-order branch (a distinct half of its core algorithm) or the double-brace `{{name0}}`/`{{name1}}` fallback forms. Along the way, two handlers turned out to be genuinely dead code: `PrimeAnnouncementContainer.handleKeyPress` and `PrimeNotificationList.handleKeyPress`/`handleAnyKeyPress` are defined but never wired to any `onKeyDown` in either component's JSX, so they can never fire regardless of what a test does. Zero flakiness across all 5 files (`PrimeNotificationContainer`'s spec is the one file using timers, and does so correctly with `jest.useFakeTimers()`/`advanceTimersByTime` inside `act()`). Zero removable tests.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrimeAnnouncementContainer](#primeannouncementcontainer) | ADEQUATE | 11 | 0 | 0 | content/video-vs-non-video rendering solid; the dialog's own dismiss path is never exercised, and `handleKeyPress` is dead code |
| [PrimeNotificationContainer](#primenotificationcontainer) | STRONG | 14 | 0 | 0 | toggle/badge/click-outside/polling all thoroughly and correctly tested with real fake-timer assertions; `openAnnouncement=true` and the cross-component `redirectToLoPage` flow are the gaps |
| [PrimeNotificationItem](#primenotificationitem) | ADEQUATE | 11 | 0 | 0 | thumbnail-gating and date formatting solid; 4 of the 5 icon-`switch` branches are never distinguished, and the `addPointer` className branch is unasserted |
| [PrimeNotificationList](#primenotificationslist) | STRONG | 12 | 0 | 0 | loading/empty/populated states and `useLoadMore` wiring exemplary; `handleKeyPress`/`handleAnyKeyPress` are dead code (never attached to any element) |
| [PrimeNotificationText](#primenotificationtext) | ADEQUATE | 12 | 0 | 0 | the common single-placeholder and feedback-channel cases are well covered; the "name1-before-name0" reversed-order branch and the double-brace placeholder fallback are entirely untested |

### Per-file detail

#### PrimeAnnouncementContainer — ADEQUATE
11 tests · flaky 0 · removable 0

_Covered:_ description text + "Sent On" date rendering (incl. locale passthrough to `modifyTimeDDMMYY`); VIDEO content type renders an iframe with the correct composed `src` (videoId/assetId/assetType/authKey/almBaseURL) and `allow`/`loading` attributes; IMAGE/TEXT content types render no iframe.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `clickHandler` / `isOpen` false-transition (dialog dismiss, via the Awesome-style close path and via `DialogContainer`'s real `onDismiss`) | branch | UNCOVERED | no test ever triggers a dismissal (no Escape key, no overlay click, no close-button click exists in the markup at all); `setOpen(false)`/`props.setAnnouncementOpen(false)` are never observed to fire |
| `handleKeyPress` (would call `clickHandler` on `Enter`) | branch | UNCOVERED — **dead code** | the function is defined but never attached via `onKeyDown` (or any handler) to any element in the component's JSX; it can never execute no matter what a test does |
| `videoHtml`'s `: <ALMLoader />` else-branch | branch | UNCOVERED — **dead code** | the only render site is `{contentType === VIDEO && videoHtml}`, so when `contentType !== VIDEO` the whole expression short-circuits to `false` before `videoHtml` (which would have been `<ALMLoader/>`) is ever inserted into the DOM — the else-branch is computed but structurally unreachable in render |

#### PrimeNotificationContainer — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ bell button render + title; unread-count badge shown/hidden; notification list shown/hidden on toggle + `fetchNotifications`/`markReadNotification` dispatch on the correct transition; list item count passthrough; real click-outside-closes vs click-inside-stays-open (via genuine `document` click events, not just listener registration); 60-second poll firing twice under `advanceTimersByTime`, and poll suppression while the list is open; announcement container absent on initial render.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `openAnnouncement && <PrimeAnnouncementContainer>` true branch | branch | UNCOVERED | `PrimeNotificationList` is mocked to a plain div, so no test can click through to a real thumbnail/link that calls `setAnnouncementOpen(true)`; only the "closed" default state is ever observed |
| `redirectToLoPage` (`await markReadNotification(); redirectOverviewPage(notif);`) | branch | CANNOT-DETERMINE — cross-component | passed to the mocked `PrimeNotificationList` as a prop but never invoked by it; exercising this requires an integration path through the real `PrimeNotificationList` → `PrimeNotificationItem` → `PrimeNotificationText` click chain, which no spec in this group wires up end-to-end |

#### PrimeNotificationItem — ADEQUATE
11 tests · flaky 0 · removable 0

_Covered:_ renders as `<li>` wrapping `PrimeNotificationText`; announcement-channel icon shown/hidden; thumbnail shown for non-TEXT announcement content, hidden for TEXT content and for non-announcement notifications; thumbnail click calls all 3 setters with correct args; `modifyTime` called with `dateCreated` + current locale.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `IconHtml`'s `CERTIFICATION`+`completionReminder` (`Alert`), `COURSE`+`completed` (`Star`), `COURSE`+`sessionReminder` (`AlertCircleFilled`), `COURSE`+`l1FeedbackPrompt` (`EditCircle`), and the true-default (`AlertCircleFilled`) cases | branch | UNCOVERED | only the `'announcement'` case is asserted (via the Ansvg `<img>`); no test distinguishes which of the other 4 icon components actually renders for a given channel — swapping `Star` and `EditCircle` between two channel cases would not be caught |
| `addPointer` (`notification.announcement ? styles.pointer : styles.cursorDefault`) | branch | UNCOVERED | no test asserts the content view's className reflects whether the notification has an announcement |

#### PrimeNotificationList — STRONG
12 tests · flaky 0 · removable 0

_Covered:_ `notifications?.length > 0` for populated/empty/`null`/`undefined`; `isLoading` true/false incl. loading-hides-empty-state-text and a real loading→loaded rerender transition; one `PrimeNotificationItem` per notification; `useLoadMore` called with the right `items`/`callback`/`containerId`/`elementRef`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `handleKeyPress` (Tab/Shift+Tab/ArrowDown/ArrowUp with `currId` boundary clamping) and `handleAnyKeyPress` | branch | UNCOVERED — **dead code** | neither function is attached to any element via `onKeyDown` (or otherwise) anywhere in the returned JSX; all 4 keyboard-navigation branches, including the `currId` clamping at both ends, are unreachable regardless of any test |

#### PrimeNotificationText — ADEQUATE
12 tests · flaky 0 · removable 0

_Covered:_ `ReplaceLoTypeWithAccountTerminology` called for course/program/certification on every render; single-placeholder (`{{{name0}}}`) learningObject-link rendering + click → `redirectOverviewPage`; date-type placeholder → `modifyTimeDDMMYY`; session-reminder-channel placeholder → `modifyTimeForSessionReminderNotif` with `modelIds[1]`; feedback-channel name1-stripping (both `course::l1FeedbackPrompt` and `learningProgram::l1Feedback`); announcement notifications overriding the click handler to open the announcement instead of redirecting.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `name1 > name0` reversed-order branch (else of `name1 > name0 \|\| name1 === -1`, lines 104–112 — swapped `loStr1`/`loStr2` and `str1Type`/`str2Type` assignment) | branch | UNCOVERED | every fixture with both placeholders present has `name0` appear before `name1` in the message text (or is a feedback-channel message where `name1` is stripped before the comparison, leaving it at `-1`); no fixture has `name1` positioned at or before `name0`, so this entire alternate half of the substring-splitting algorithm has never executed in any test |
| Double-brace placeholder forms `{{name0}}`/`{{name1}}` (the fallback when the triple-brace `indexOf` returns `-1`) | branch | UNCOVERED | every fixture uses only the triple-brace form (`{{{name0}}}`/`{{{name1}}}`); if the double-brace fallback's `indexOf` or length arithmetic were wrong, no test would notice |
| `getLearningObjClass`'s `''` (non-`learningObject`) branch | branch | UNCOVERED (low severity) | every anchor-rendering test happens to have `strType === 'learningObject'`; the only other `strType`s exercised (`'date'`) never reach the anchor-rendering path at all, so the css-class-omitted case is never hit |

---

## almLib/components/PrlPreferenceSection

**4/4 spec files audited (AREA COMPLETE) · ~85% protected-branch (estimate) · Verdict: STRONG-to-EXEMPLARY.** This is the best-tested area so far in the audit — 80 tests across 4 files, with a house style of asserting *exact* computed values (which specific radio is `checked`, the exact object passed to `onSelectionChange`, the exact `saveUserRecommedations` payload) rather than mere presence checks. `PrlPreference.tsx` and `PrlPreferenceSection.tsx` in particular exercise nearly every meaningful conditional: the mobile/desktop × edit/view × levels-enabled interaction matrix (chips-screen vs. levels-screen, Next/Back transitions, levels-screen reset on exiting edit mode), `isSaveEnabled()`'s products/roles combinations, and the full `handleSave` success/error/loading/missing-id lifecycle (incl. the dialog-close-on-mobile-success path and the console-logged error path). Zero flakiness (synchronous `fireEvent`, async work correctly awaited via `act(async () => {})`). Zero removable tests. The real gaps are narrow: `PrlLevelSelector`'s `getLevelString` switch runs on every render but its actual label text (Beginner/Intermediate/Advanced) is never asserted, so swapping two cases would slip through; `PrlChips`'s `isEmptyJson(props.options)` gate is only ever exercised with `null`/`[]` inputs that already produce "no chips" via `.map`, never with a literal `{}` that would make the gate itself the reason nothing renders; and `PrlPreferenceSection`'s window-`resize` listener is only ever validated by pre-setting `window.innerWidth` before render, never by firing an actual `resize` event after mount.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrlChips](#prlchips) | STRONG | 12 | 0 | 0 | Map/Array selection state and toggle dispatch both exemplary; the `isEmptyJson` true-branch is never actually the reason nothing renders |
| [PrlLevelSelector](#prllevelselector) | STRONG | 14 | 0 | 0 | pre-selection, level-source variants, and the non-function `onChangeHandler` guard all covered; `getLevelString`'s label text itself is never asserted |
| [PrlPreference](#prlpreference) | EXEMPLARY | 24 | 0 | 0 | view/edit modes, both `useEffect`s, mobile chips↔levels screen transitions, and add/remove/update-level all precisely asserted — no material gaps found |
| [PrlPreferenceSection](#prlpreferencesection) | EXEMPLARY | 30 | 0 | 0 | rendering gates, `getData`'s 3 conditional API calls, save enable/disable, and the full save lifecycle (success/error/loading/mobile-dialog-close) all precisely asserted; only the `resize` listener itself is unexercised |

### Per-file detail

#### PrlChips — STRONG
12 tests · flaky 0 · removable 0

_Covered:_ one chip per option; radiogroup role + aria-label from prop; selection state for both `Array` and `Map`-shaped `selectedOptions` (selected/unselected/empty-map); toggle click dispatches `onAdd` XOR `onRemove` with the correct item.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `!isEmptyJson(props.options)` gate, specifically its `true`-input case (`options` literally `{}`) | branch | UNCOVERED | the "empty"/"null" tests pass `[]`/`null`, which already render zero chips via `.map` regardless of what the gate evaluates to; no test passes a plain `{}` object — the one input `isEmptyJson`'s real implementation is designed to catch — so the gate's own blocking behavior is never what actually causes "no chips" in any test |
| `props.radioGroupAriaLabel \|\| ''` fallback | branch | UNCOVERED (low severity) | every test supplies a `radioGroupAriaLabel`; the omitted-prop default is never exercised |

#### PrlLevelSelector — STRONG
14 tests · flaky 0 · removable 0

_Covered:_ one radiogroup + h3 per criterion, correct radio count for both `levels.names`-shaped and plain-array `levels`; header shown/hidden; pre-selected radio matches `item.levels[0]`, defaulting to `ADVANCED` for empty/undefined `levels`; `onChangeHandler` called with the correct updated item + level, and the `typeof props.onChangeHandler === 'function'` guard verified not to throw when the prop is omitted; `aria-labelledby`/`name` grouping.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `getLevelString`'s beginner/`INTERMEDIATE`/`ADVANCED` `switch` — the actual rendered label text | branch | EXEC-ONLY | all 3 levels render in every test (`checked` state and radio count are asserted), but no test reads the visible label text itself; swapping which `case` produces which translation id/defaultMessage would not be caught |

#### PrlPreference — EXEMPLARY
24 tests · flaky 0 · removable 0

_Covered:_ view-mode heading + comma-joined criteria names (incl. `null`/`empty` criteria); both `useEffect`s (`selectedCriteria` prop sync via rerender, `isLevelsScreen` reset on exiting edit mode); edit-mode chips-only vs. chips+levels vs. levels-disabled; `addSelected`/`removeSelected`/`updateLevel` incl. the `!item?.id` → `console.error` guard; levels-enabled → new item gets `[ADVANCED]`, levels-disabled → `undefined`; full mobile chips↔levels-screen Next/Back transition matrix incl. the Next button's `disabled` state and the desktop no-navigation case.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

#### PrlPreferenceSection — EXEMPLARY
30 tests · flaky 0 · removable 0

_Covered:_ `isRecommendationEnabled` gating (disabled/null-account/wrong-item-type); `getData`'s 3 conditional API calls across all enabled/disabled combinations; `handleEdit`/`handleCancel` incl. mobile dialog open/close and selection reset on cancel; `isSaveEnabled`'s products/roles combinations; full `handleSave` lifecycle — missing-id no-op, in-progress loader+disabled button, success (view-mode return + mobile dialog close), and rejection (stays in edit mode + exact console.log error message).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `window.addEventListener('resize', handleResize)` effect | branch | UNCOVERED | every test sets `window.innerWidth` via `Object.defineProperty` *before* rendering to simulate an initial viewport; no test fires an actual `resize` event after mount, so the live-resize-updates-`isMobile` behavior (and the listener's cleanup on unmount) is never verified |
| `isSaveEnabled()`/`getHeading()`'s final fallback (`productsEnabled` and `rolesEnabled` both false) | branch | UNCOVERED (low severity) | every test that reaches these functions has at least one of products/roles enabled (required for `isRecommendationEnabled()` to show the section meaningfully); the "neither enabled" `return false`/`''` fallback is never hit |

---

## almLib/components/PrlWizard

**1/1 spec files audited (AREA COMPLETE) · ~45% protected-branch (estimate) · Verdict: WEAK.** `PrlWizard.spec.tsx` (13 tests) is a 545-line multi-step wizard covered by exactly one interaction path: start → Products step → Next → Roles step (= last step, since the mocked `getProductsData`/`getRolesData` each contribute one step and `getLevelsData` contributes none) → Finish. That path's surrounding lifecycle is genuinely well tested — `init()`'s enabled/disabled branches, `getData()`'s show/cannot-show/network-error 3-way, the `ALM_RELOAD_PRL_FRAME` re-init event and its cleanup on unmount, and the happy-path save payload are all correctly asserted. But because `account.prlCriteria` always has both `products` and `roles` enabled (and `getIsProductsEnabled`/`getIsRolesEnabled` are hardcoded `true`), and the wizard never actually reaches a LEVELS step, a large fraction of the component's own branching is dark: the entire LEVELS step (and the header-text swap in `getLevelSelectorHtml` depending on which step precedes it), the back button (both its render-gate and its click behavior), all 4 chip add/remove handlers (the mock even exposes `chip-add`/`chip-remove` test buttons that no test ever clicks), `updateLevel` end-to-end, the products-only/roles-only step-indicator and arrow-hidden variants, and the submit-in-progress loader are all unexercised. Zero flakiness (`waitFor`/`act` used correctly around the async init chain and the reload event). Zero removable tests.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [PrlWizard](#prlwizard) | WEAK | 13 | 0 | 0 | init/getData lifecycle solid; the LEVELS step, back button, chip add/remove, and `updateLevel` are entirely unreached by any test |

### Per-file detail

#### PrlWizard — WEAK
13 tests · flaky 0 · removable 0

_Covered:_ `init()`'s `prlCriteria.enabled` true/false; `getData()`'s `checkIfWeCanShowPRLWizard` true/false and `getUserRecommendationPreferences` rejection, each correctly transitioning view + `SendMessageToParent` event; `ALM_RELOAD_PRL_FRAME` re-triggering `init` and the listener being removed on unmount; `startWizard` transitioning to the wizard view; the Products→Roles→Finish forward navigation with `isNextButtonEnable` disabling the Next button; the happy-path `submitRecommendations` payload and its rejection → error view.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| Entire LEVELS wizard step (`getLevelSelectorHtml`'s header-text swap based on the preceding step, `getLeftContainerStepHtml`'s LEVELS branch, `isChooseProductEnabled`/`isChooseRoleEnabled`'s LEVELS-aware conditions) | branch | UNCOVERED | `getLevelsData` never contributes a step to `wizardSteps` in the mock, so the wizard only ever has 2 steps (Products, Roles) and never reaches a step where `getLevelSelectorHtml`'s `index > 0` branch would render anything real |
| `proceedBack` and the back button's render gate (`currentStepIndex > 0 && numberOfSteps > 1`) | branch | UNCOVERED | no test ever clicks "back" or even asserts the button is present once past the first step |
| `addSelectedProducts`/`removeSelectedProducts`/`addSelectedRoles`/`removeSelectedRoles` | branch | UNCOVERED | the mocked `PrlChips` exposes `chip-add`/`chip-remove` test buttons specifically for this, but no test in the file clicks either one — the save-payload test only ever submits the original, unmodified `items.products`/`items.roles` |
| `updateLevel` (the `!item?.id` guard, and the products-vs-roles-levels-enabled dispatch) | branch | UNCOVERED | `PrlLevelSelector` is mocked to a static div with no `onChangeHandler`-triggering control, so this function is never invoked |
| Products-only / roles-only step-indicator and `arrowHtml` variants | branch | UNCOVERED | `getIsProductsEnabled`/`getIsRolesEnabled` are hardcoded to `true` in every test; the single-criterion wizard layout (no arrow, only one step label) is never rendered |
| `isSubmitInProgress` loader span during `submitRecommendations` | branch | UNCOVERED | `saveUserRecommedations` always resolves immediately; unlike the sibling `PrlPreferenceSection.spec.tsx` (which uses `mockReturnValue(new Promise(() => {}))` to freeze the in-flight state for exactly this assertion), no test here holds the promise open to observe the loader |
| `startWizard`'s `focusOnWizardStep(`#${currentStep}`)` call | branch | UNCOVERED — **plausible bug, unverified either way** | `currentStep` is still the state from *before* `setCurrentStep(prlState.wizardSteps[0])` takes effect (same function, same synchronous tick), so this likely focuses the wrong (stale/empty) element id; `focusOnWizardStep` is mocked as a no-op and no test asserts what argument it was called with, so this is neither confirmed nor caught |
| `selectAtLeatOneHTML` warning message content | branch | EXEC-ONLY | the "Next disabled" test only checks the button's `disabled` attribute, not that the "select at least one" text actually renders |

---

## almLib/components/SessionConflict

**1/1 spec files audited (AREA COMPLETE) · ~95% protected-branch (estimate) · Verdict: CLEAN.** `SessionConflictDialog` is not really a rendered component — it's an `async` function called directly (`await SessionConflictDialog(props)`) that builds JSX and hands it to an injected `confirmationDialog` callback. Its only real logic is the `.map` over `conflictingSessionsList` (tested with 1 and 2 sessions) and a `setTimeout(handleEnrollment, delay)` (tested at the exact boundary — 499ms not yet fired, 500ms fired, plus a separate 100ms case). The click-to-navigate span and both translation messages are also directly asserted. Zero flakiness (`jest.useFakeTimers()`/`advanceTimersByTime` used correctly). Zero removable tests.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [SessionConflictDialog](#sessionconflictdialog) | CLEAN | 6 | 0 | 0 | list rendering, click-navigate, and delay timing (incl. exact boundary) all precisely asserted; no real gaps |

### Per-file detail

#### SessionConflictDialog — CLEAN
6 tests · flaky 0 · removable 0

_Covered:_ `confirmationDialog` called with title/message-JSX/button-labels/callback; session list content (course name, resource name) for 1 and 2 conflicting sessions; click on a session navigates with the correct `trainingId`/`instanceId`; the enrollment callback's `setTimeout` delay, verified at the exact boundary (499ms not yet, 500ms/100ms fired).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

## almLib/components/Sidebar

**1/1 spec files audited (AREA COMPLETE) · ~78% protected-branch (estimate) · Verdict: STRONG.** `ALMSidebar.spec.tsx` (20 tests) thoroughly covers `navigateToItem`'s guard chain (null `almObject`, missing `navigateToCustomPage`, custom-page vs. catalog vs. neither) for both top-level and submenu items, active-state detection (exact route match, partial-path non-match, empty/root pathname), and the full hover-driven submenu lifecycle (show on parent enter, stay open when hovering the submenu itself, hide on leaving either, hide after clicking an item, `aria-expanded` toggling). Zero flakiness (`waitFor` used appropriately around state-driven DOM changes). Zero removable tests. The real gaps: `isItemActive`'s `item.subItems.some(...)` branch — which should make a submenu *parent's own* `menuLinkSelected` CSS class reflect an active child route — is never asserted via the parent's `className` (only the *child's* own, separately-computed `aria-current` is checked, via a different code path in `renderSubmenu`); `handleSubmenuMouseEnter`'s positioning (`submenuTop`, the `style.top`/`maxHeight` it drives) and its `scrollTop = 0` reset are never asserted; and `showIcons={false}` is never tested at the component level (only implied by fixtures that happen to omit `iconName`).

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [ALMSidebar](#almsidebar) | STRONG | 20 | 0 | 0 | navigation guards, active-state, and submenu hover lifecycle all thoroughly tested; parent-active-via-child-route CSS class, submenu positioning, and `showIcons=false` are the gaps |

### Per-file detail

#### ALMSidebar — STRONG
20 tests · flaky 0 · removable 0

_Covered:_ `navigateToItem` guard chain (null almObject, missing method, pageId→custom page, catalog route, neither) for top-level and submenu items; `isItemActive`'s exact-route match/non-match/partial-path/empty/root-pathname cases; submenu show-on-hover, stay-open-on-submenu-hover, hide-on-leave (parent and submenu), hide-after-item-click, `aria-expanded` toggling; empty-`subItems` suppresses the submenu entirely.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `isItemActive`'s `item.subItems.some(...)` branch, specifically its effect on the *parent's own* `menuLinkSelected` class | branch | UNCOVERED | the one test with a matching child route ("should mark submenu item as active...") only asserts the *child* button's `aria-current` (computed separately in `renderSubmenu` via its own `isSubActive`); no test checks `learningButton.className` for `menuLinkSelected` in that scenario, so a broken `subItems.some(...)` would not be caught |
| `handleSubmenuMouseEnter`'s `setSubmenuTop(...)` (positioning) and `document.getElementById(...).scrollTop = 0` (scroll reset) | branch | UNCOVERED | no test inspects the submenu's inline `style.top`/`maxHeight`, nor its `scrollTop` after a hover |
| `renderIcon`'s `!showIcons` branch and `!svgString` fallback | branch | UNCOVERED | no test renders `<ALMSidebar showIcons={false} ...>`; `getIconByName` is mocked to always return a non-empty string |

## almLib/components/Social

**3/3 spec files audited (AREA COMPLETE) · ~65% protected-branch (estimate) · Verdict: mixed, and the whole area is dead code.** Every one of the 6 production files under `Social/` — the 3 with specs (`LeftSideBar`, `RightSideBar`, `SectionLine`) and 3 without (`Social.tsx`, `ShareToSocial.tsx`, `SideSections.tsx`) — opens with `/** Please Do not use this Component. */`, and none of them is imported anywhere in `almLib` outside their own directory (confirmed by search) — an orphaned legacy sub-tree, similar to `Badgr.tsx` found earlier in the `Badges` area. Within that scope, `SectionLine` (12 tests) is EXEMPLARY: its thumbnail-selection `switch`, the `type !== SKILLS && src` override rule, and the count/`0`-vs-absent metadata branches are all precisely covered, including the subtle "SKILLS type ignores `src`" and "`count={0}` renders nothing" edge cases. `RightSideBar` (10 tests) covers its 3 section-visibility gates well, but a real bug slipped through: the `followData`/`leaderBoard` `<Section>` calls never pass a `data` prop at all (only the `skillsData` one does), so those two sections' item lists are silently always empty no matter what `followData`/`leaderBoard` contain — the tests only check header-text visibility for those two, unlike the skills section where item *count* is explicitly asserted. `LeftSideBar` (7 tests) covers the board-toggle callback and favorites list well, but has a dead `keyPressHandle` (defined, never wired to `onKeyDown`) and never asserts the `gridElement1`/`gridElement2` hover-class DOM toggle that `loadMyBoardsPage` performs. Zero flakiness. Zero removable tests.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [LeftSideBar](#leftsidebar) | ADEQUATE | 7 | 0 | 0 | board-toggle callback + favorites list solid; dead `keyPressHandle`, unasserted hover-class DOM toggle |
| [RightSideBar](#rightsidebar) | ADEQUATE | 10 | 0 | 0 | section-visibility gating solid; real bug — follow/leaderboard sections never receive a `data` prop, so their item lists are always empty, and no test's assertions would notice |
| [SectionLine](#sectionline) | EXEMPLARY | 12 | 0 | 0 | thumbnail-selection switch, src-override rule, and count/zero/absent metadata branches all precisely covered; no material gaps |

### Per-file detail

#### LeftSideBar — ADEQUATE
7 tests · flaky 0 · removable 0

_Covered:_ `loadMyBoardsPage(true)` called on mount; clicking "My Boards"/"all Boards" calls `loadMyBoards` with the correct boolean; favorites list renders one navigable item per `favBoards` entry (incl. correct id per click, and zero items for an empty array).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `keyPressHandle` (Enter key → `loadMyBoardsPage`) | branch | UNCOVERED — **dead code** | never attached via `onKeyDown` (or otherwise) to any element in the JSX; unreachable regardless of any test |
| `loadMyBoardsPage`'s `gridElement1`/`gridElement2` hover-class toggle (`classList.add`/`remove(styles.hovered)`) | branch | UNCOVERED | no test inspects either grid element's class list after a toggle click; only the `loadMyBoards` callback invocation is checked |

#### RightSideBar — ADEQUATE
10 tests · flaky 0 · removable 0

_Covered:_ skills/follow/leaderboard section header shown exactly when the corresponding prop is provided (incl. all-three and none-provided combinations); skills section renders one `SectionLine` per `skillsData` entry (incl. zero for an empty array).

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `followData`/`leaderBoard` `<Section>` calls never pass a `data` prop | branch | UNCOVERED — **real bug, undetected** | unlike the `skillsData` `<Section data={props.skillsData}>` call, the follow and leaderboard `<Section>` elements omit `data` entirely, so `props.data?.map(...)` is always `undefined` inside them — the follow/leaderboard sections show a header but can never render any list items; every test for these two sections only checks header-text visibility, never item count, so this is completely undetected |

#### SectionLine — EXEMPLARY
12 tests · flaky 0 · removable 0

_Covered:_ thumbnail `switch` on `type` (FAVOURITES→Archive, SKILLS→Send, unrecognized→none); the `type !== SKILLS && src` override (image wins for FAVOURITES+src and unrecognized+src, but SKILLS explicitly ignores `src` and keeps the Send icon); `count` truthy/`0`/absent metadata rendering with the LEADERBOARD-vs-other "Points"/"Posts" label swap; title rendering with `tabIndex`.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| — | — | CLEAN | all meaningful branches protected; no removable tests |

## almLib/components/StarRatingSubmitDialog

**1/1 spec files audited (AREA COMPLETE) · ~90% protected-branch (estimate) · Verdict: EXEMPLARY.** 13 tests precisely cover the submit button's enabled/disabled gating on `rating === ratingGiven`, the full success flow (`updateRating` resolves → success message + live-region announcement → exact 5-second auto-hide via `advanceTimersByTime` → rating form rerenders with the *newly submitted* rating, not the original), the error flow (rejection → success message never shown), and the `ratingGiven` prop-sync effect via `rerender`. Zero flakiness (fake timers used correctly, `act(async () => { await Promise.resolve(); })` to flush the submit promise). Zero removable tests. Two minor gaps: `rating` being falsy (`0`) never reaches the `if (rating)` guard in any test, and `errorOnSubmit` is set to `true` on a failed submit but is never read anywhere in the render output — dead state, so the only way the error path is verified is negatively (success message absent), not by any positive error UI.

### Group summary

| Spec | Verdict | Tests | Flaky | Rm | Headline |
|------|---------|------:|:-----:|:--:|----------|
| [StarRatingSubmitDialog](#starratingsubmitdialog) | EXEMPLARY | 13 | 0 | 0 | disabled-gating, full success lifecycle (incl. exact 5s auto-hide), and error path all precisely tested; `rating=0` edge case and dead `errorOnSubmit` state are the only gaps |

### Per-file detail

#### StarRatingSubmitDialog — EXEMPLARY
13 tests · flaky 0 · removable 0

_Covered:_ submit button disabled when `rating === ratingGiven`, enabled after a star change; star click updates displayed rating; `ratingGiven` prop change resyncs internal `rating` via rerender; submit calls `updateRating` with the new rating + `trainingInstance.id` only when rating changed; submit success shows the success message (incl. via the `aria-live` region) and hides the rating form; success message auto-hides after exactly 5000ms and the form then shows the *submitted* rating; submit rejection never shows the success message; the live region's `aria-live`/`aria-atomic`/`aria-relevant` attributes.

| Item | Kind | Finding | Why / change a bug could slip through |
|------|------|---------|----------------------------------------|
| `if (rating)` guard when `rating` is falsy (e.g. `0`) | branch | UNCOVERED (low severity) | every test's rating changes go to `4`/`5`; a `0` rating (explicitly "no stars") never reaches this guard |
| `errorOnSubmit` state | note | dead state | set to `true` in the `catch` block but never read anywhere in the component's render output — there is no positive error-UI branch for any test to protect, only the indirect "success message didn't appear" inference |

---

## Resume checklist (all areas)

_Compact status only. Resume = first unchecked box. Findings for completed areas are in the Findings section above._

### almLib/common  ·  done (7 specs)
- [x] ALMCustomHooks.spec.tsx
- [x] AkamaiCustomHooks.spec.tsx
- [x] AlertDialog.spec.tsx
- [x] useAlert.spec.tsx
- [x] useConfirmationAlert.spec.tsx
- [x] CommerceCustomHooks.spec.tsx
- [x] ESCustomHooks.spec.tsx

### almLib/components/ALMDialog  ·  done (1 spec)
- [x] ALMDialog.spec.tsx

### almLib/components/ALMFeedback  ·  done (3 specs)
- [x] FeedbackUtil.spec.ts
- [x] PrimeFeedbackDialog.spec.tsx
- [x] PrimeFeedbackForm.spec.tsx

### almLib/components/ALMFeedbackV2  ·  done (6 specs)
- [x] FormRenderer.spec.tsx
- [x] ALMCourseEffectivenessQuestion.spec.tsx
- [x] ALMLikertQuestion.spec.tsx
- [x] ALMNPSQuestion.spec.tsx
- [x] ALMQuestionRenderer.spec.tsx
- [x] ALMTextQuestion.spec.tsx

### almLib/components/ALMGoToTop  ·  done
- [x] ALMGoToTop.spec.tsx

### almLib/components/ALMLpLeaderBoard  ·  done (2 specs)
- [x] ALMLpLeaderBoard.spec.tsx
- [x] ALMLpLeaderBoardItem.spec.tsx

### almLib/components/ALMPopup  ·  done
- [x] ALMPopup.spec.tsx

### almLib/components/ALMRatings  ·  done
- [x] ALMStarRating.spec.tsx

### almLib/components/ALMSkills  ·  done (3 specs)
- [x] ALMSkillComponent.spec.tsx
- [x] ALMSkillComponent.utils.spec.ts
- [x] ExternalSkillGraphComponent.spec.tsx

### almLib/components/ActiveFields  ·  done
- [x] ActiveFieldsContainter.spec.tsx

### almLib/components/Author  ·  done
- [x] PrimeAuthorPage.spec.tsx

### almLib/components/Badges  ·  done (3 specs)
- [x] BadgeElement.spec.tsx
- [x] BadgeList.spec.tsx
- [x] Badges.spec.tsx

### almLib/components/CalendarWidget  ·  done
- [x] CalendarWidget.spec.tsx

### almLib/components/Catalog  ·  done (13 specs)
- [x] PrimeCheckBox.spec.tsx
- [x] PrimeSelectedFiltersList.spec.tsx
- [x] PrimeTrainingCardV2.spec.tsx
- [x] PrimeCatalogContainer.spec.tsx
- [x] PrimeCatalogFilterListItem.spec.tsx
- [x] PrimeCatalogFilters.spec.tsx
- [x] PrimeCatalogFiltersMobile.spec.tsx
- [x] PrimeCheckBox.spec.tsx
- [x] PrimeSelectedFiltersList.spec.tsx
- [x] PrimeCatalogSearch.spec.tsx
- [x] PrimeTrainingCard.spec.tsx
- [x] PrimeTrainingList.spec.tsx
- [x] PrimeTrainingsContainer.spec.tsx

### almLib/components/CategoryBrowser  ·  done
- [x] ALMCategoryBrowser.spec.tsx

### almLib/components/Channels  ·  done
- [x] RecordingDetailView.spec.tsx

### almLib/components/Common  ·  done (8 specs)
- [x] ALMBackButton.spec.tsx
- [x] ALMEffectivenessDialog.spec.tsx
- [x] ALMErrorBoundary.spec.tsx
- [x] ALMImage.spec.tsx
- [x] ALMLoader.spec.tsx
- [x] ALMTooltip.spec.tsx
- [x] ALMCustomPicker.spec.tsx
- [x] AlmModalDialog.spec.tsx

### almLib/components/Community  ·  done (29 specs)
- [x] PrimeAlertDialog.spec.tsx
- [x] PrimeCommunityAddPost.spec.tsx
- [x] PrimeCommunityAddPostButton.spec.tsx
- [x] PrimeCommunityAddPostDialogTrigger.spec.tsx
- [x] PrimeCommunityBoard.spec.tsx
- [x] PrimeCommunityBoardFilters.spec.tsx
- [x] PrimeCommunityBoardList.spec.tsx
- [x] PrimeCommunityBoardOptions.spec.tsx
- [x] PrimeCommunityBoardPage.spec.tsx
- [x] PrimeCommunityBoardsContainer.spec.tsx
- [x] PrimeCommunityComment.spec.tsx
- [x] PrimeCommunityComments.spec.tsx
- [x] PrimeCommunityLinkPreview.spec.tsx
- [x] PrimeCommunityMobileBackBanner.spec.tsx
- [x] PrimeCommunityMobileScrollToTop.spec.tsx
- [x] PrimeCommunityObjectActions.spec.tsx
- [x] PrimeCommunityObjectBody.spec.tsx
- [x] PrimeCommunityObjectHeader.spec.tsx
- [x] PrimeCommunityObjectInput.spec.tsx
- [x] PrimeCommunityObjectOptions.spec.tsx
- [x] PrimeCommunityPoll.spec.tsx
- [x] PrimeCommunityPost.spec.tsx
- [x] PrimeCommunityPostFilters.spec.tsx
- [x] PrimeCommunityPosts.spec.tsx
- [x] PrimeCommunityPostsContainer.spec.tsx
- [x] PrimeCommunityReplies.spec.tsx
- [x] PrimeCommunityReply.spec.tsx
- [x] PrimeCommunitySearch.spec.tsx
- [x] PrimeDropdown.spec.tsx

### almLib/components/CustomPages  ·  done (8 specs)
- [x] ALMCategoryCard.spec.tsx
- [x] ALMCategoryWidget.spec.tsx
- [x] ALMCoursePathWidget.spec.tsx
- [x] ALMCustomPage.spec.tsx
- [x] ALMIframeWidget.spec.tsx
- [x] ALMStripWidgetHeader.spec.tsx
- [x] ALMWidgetEmptyState.spec.tsx
- [x] widgetRegistry.spec.ts

### almLib/components/ExternalLearning  ·  done (6 specs)
- [x] ExternalLearningBreadcrumb.spec.tsx
- [x] ExternalLearningFormFields.spec.tsx
- [x] PrimeExternalLearningAddForm.spec.tsx
- [x] PrimeExternalLearningDetailContainer.spec.tsx
- [x] externalLearningConstants.spec.ts
- [x] externalLearningDetailUtils.spec.tsx

### almLib/components/Footer  ·  done (1 spec)
- [x] ALMFooter.spec.tsx

### almLib/components/GamificationModal  ·  done (1 spec)
- [x] GamificationModal.spec.tsx

### almLib/components/Header  ·  done (1 spec)
- [x] ALMHeader.spec.tsx

### almLib/components/Instance  ·  done (4 specs)
- [x] PrimeInstancePage.spec.tsx
- [x] PrimeInstanceCard.spec.tsx
- [x] PrimeInstanceCardMobile.spec.tsx
- [x] PrimeInstanceItem.spec.tsx

### almLib/components/Masthead  ·  done (1 spec)
- [x] ALMMasthead.spec.tsx

### almLib/components/NavMenu  ·  done (1 spec)
- [x] ALMNavMenu.spec.tsx

### almLib/components/NavigationBar  ·  done (1 spec)
- [x] ALMNavigationBar.spec.tsx

### almLib/components/Notifications  ·  done (5 specs)
- [x] PrimeAnnouncementContainer.spec.tsx
- [x] PrimeNotificationContainer.spec.tsx
- [x] PrimeNotificationItem.spec.tsx
- [x] PrimeNotificationList.spec.tsx
- [x] PrimeNotificationText.spec.tsx

### almLib/components/PrlPreferenceSection  ·  done (4 specs)
- [x] PrlChips.spec.tsx
- [x] PrlLevelSelector.spec.tsx
- [x] PrlPreference.spec.tsx
- [x] PrlPreferenceSection.spec.tsx

### almLib/components/PrlWizard  ·  done (1 spec)
- [x] PrlWizard.spec.tsx

### almLib/components/SessionConflict  ·  done (1 spec)
- [x] SessionConflictDialog.spec.tsx

### almLib/components/Sidebar  ·  done (1 spec)
- [x] ALMSidebar.spec.tsx

### almLib/components/Social  ·  done (3 specs)
- [x] LeftSideBar.spec.tsx
- [x] RightSideBar.spec.tsx
- [x] SectionLine.spec.tsx

### almLib/components/StarRatingSubmitDialog  ·  done (1 spec)
- [x] StarRatingSubmitDialog.spec.tsx

### almLib/components/TrainingOverview  ·  done (21 specs)
- [x] PrimeCourseItemContainer.spec.tsx
- [x] PrimeCourseOverview.spec.tsx
- [x] PrimeDiscussionItem.spec.tsx
- [x] PrimeDiscussionList.spec.tsx
- [x] PrimeGradebook.spec.tsx
- [x] PrimeGradebookModuleTable.spec.tsx
- [x] PrimeLPItemContainer.spec.tsx
- [x] PrimeModuleItem.spec.tsx
- [x] PrimeModuleList.spec.tsx
- [x] PrimeNoteItem.spec.tsx
- [x] PrimeNoteList.spec.tsx
- [x] PrimeTrainingGradebookBanner.spec.tsx
- [x] PrimeTrainingGradebookSummary.spec.tsx
- [x] PrimeTrainingItemContainerHeader.spec.tsx
- [x] PrimeTrainingOverview.spec.tsx
- [x] PrimeTrainingOverviewHeader.spec.tsx
- [x] PrimeTrainingPage.spec.tsx
- [x] PrimeTrainingPageExtraDetailsJobAids.spec.tsx
- [x] PrimeTrainingPageMetadata.spec.tsx
- [x] PrimeTrainingRelatedLO.spec.tsx
- [x] PrimeTrainingRelatedLoList.spec.tsx

### almLib/components/UserProfile  ·  pending
- [ ] ALMUserProfile.spec.tsx

### almLib/components/Widgets  ·  pending (10 specs)
- [ ] ALMBrowseCatalog.spec.tsx
- [ ] ALMCompliance.spec.tsx
- [ ] ALMCustomContentBox.spec.tsx
- [ ] ALMLeaderboard.spec.tsx
- [ ] ALMPrimeRecommendations.spec.tsx
- [ ] ALMPrimeStrip.helper.spec.ts
- [ ] ALMPrimeStrip.spec.tsx
- [ ] ALMPrimeWidgets.spec.tsx
- [ ] ALMSimpleRowLayoutEngine.spec.tsx
- [ ] ALMSocialLearning.spec.tsx

### almLib/contextProviders/CommerceApolloProvider  ·  pending
- [ ] CommerceApolloProvider.spec.tsx

### almLib/contextProviders/CommerceContextProviders  ·  pending
- [ ] CommerceContextProviders.spec.tsx

### almLib/hooks/account  ·  pending
- [ ] useAccount.spec.tsx

### almLib/hooks/author  ·  pending
- [ ] useAuthor.spec.tsx

### almLib/hooks/badges  ·  pending
- [ ] useBadges.spec.tsx

### almLib/hooks/catalog  ·  pending (6 specs)
- [ ] useCatalog.spec.tsx
- [ ] useFilter.spec.tsx
- [ ] useSearch.spec.tsx
- [ ] useTrainingCard.spec.tsx
- [ ] useTrainingPage.spec.tsx
- [ ] useTrainingPageHelper.spec.ts

### almLib/hooks/channels  ·  pending (4 specs)
- [ ] useChannels.spec.tsx
- [ ] useChannelsApi.spec.ts
- [ ] useRecordingComments.spec.tsx
- [ ] useRecordingSocial.spec.tsx

### almLib/hooks/community  ·  pending (11 specs)
- [ ] hooks-community.spec.tsx
- [ ] useBoard.spec.tsx
- [ ] useBoardOptions.spec.tsx
- [ ] useBoards.spec.tsx
- [ ] useComment.spec.tsx
- [ ] useComments.spec.tsx
- [ ] useCommunityObjectOptions.spec.tsx
- [ ] usePost.spec.tsx
- [ ] usePosts.spec.tsx
- [ ] useReplies.spec.tsx
- [ ] useReply.spec.tsx

### almLib/hooks/compliance  ·  pending
- [ ] useCompliance.spec.tsx

### almLib/hooks/customPages  ·  pending (5 specs)
- [ ] useALMCategoryWidget.spec.ts
- [ ] useALMCoursePathWidget.spec.ts
- [ ] useALMInspectMode.spec.ts
- [ ] useCategoryCard.spec.tsx
- [ ] useStripScroll.spec.ts

### almLib/hooks/externalLearning  ·  pending (5 specs)
- [ ] useExternalLearning.spec.tsx
- [ ] useExternalLearningAddForm.spec.tsx
- [ ] useExternalLearningDetail.spec.tsx
- [ ] useExternalLearningForm.spec.tsx
- [ ] useExternalLearningSettings.spec.tsx

### almLib/hooks/feedback  ·  pending
- [ ] useFeedback.spec.tsx

### almLib/hooks/footer  ·  pending
- [ ] useFooter.spec.tsx

### almLib/hooks/instance  ·  pending
- [ ] useInstancePage.spec.tsx

### almLib/hooks/loadMore  ·  pending
- [ ] useLoadMore.spec.tsx

### almLib/hooks/lpLeaderBoard  ·  pending
- [ ] useLeaderBoard.spec.tsx

### almLib/hooks/notifications  ·  pending
- [ ] useNotifications.spec.tsx

### almLib/hooks/profile  ·  pending
- [ ] hooks-profile.spec.tsx

### almLib/hooks/social  ·  pending
- [ ] useSocial.spec.tsx

### almLib/hooks/training  ·  pending (2 specs)
- [ ] useCourseGradebook.spec.ts
- [ ] usePrimeGradebookDerivedMetrics.spec.ts

### almLib/hooks/useFocusTrap  ·  pending
- [ ] useFocusTrap.spec.tsx

### almLib/hooks/useJobAids  ·  pending
- [ ] useJobAids.spec.tsx

### almLib/hooks/widgets  ·  pending (9 specs)
- [ ] useCalendar.spec.tsx
- [ ] useLeaderboard.spec.tsx
- [ ] useMasthead.spec.tsx
- [ ] useSocialLearning.spec.tsx
- [ ] useALMPrimeWidgets.spec.tsx
- [ ] usePrimeStrip.spec.tsx
- [ ] useScriptExecution.spec.ts
- [ ] useStyleInjection.spec.ts
- [ ] useWidgetLayout.spec.ts

### almLib/store/reducers  ·  pending (6 specs)
- [ ] catalog.spec.ts
- [ ] channels.spec.ts
- [ ] notification.spec.ts
- [ ] post.spec.ts
- [ ] small-reducers.spec.ts
- [ ] social.spec.ts

### almLib/utils  ·  pending (32 specs)
- [ ] almvc-recording-utils.spec.ts
- [ ] breadcrumbUtils.spec.ts
- [ ] catalog.spec.ts
- [ ] dateTime.spec.ts
- [ ] externalLearning.spec.ts
- [ ] filters.spec.ts
- [ ] fontLoading.spec.ts
- [ ] global.spec.ts
- [ ] gradebookUtils.spec.ts
- [ ] hooks.spec.tsx
- [ ] instance.spec.ts
- [ ] jsonAPIAdapter.spec.ts
- [ ] lo-utils.spec.ts
- [ ] locationCompound.spec.ts
- [ ] downloadUtils.spec.ts
- [ ] native-extensibility.spec.ts
- [ ] overview.spec.ts
- [ ] playback-utils.spec.ts
- [ ] price.spec.ts
- [ ] prlWizardUtils.spec.ts
- [ ] restAdapter.spec.ts
- [ ] social-utils.spec.ts
- [ ] sort.spec.ts
- [ ] swipeDetector.spec.ts
- [ ] timezoneUtils.spec.ts
- [ ] translationService.spec.ts
- [ ] uploadUtils.spec.ts
- [ ] urlConv.spec.tsx
- [ ] widgetHelperALM.spec.ts
- [ ] EventHandlingBase.spec.ts
- [ ] dates.spec.ts
- [ ] utils.spec.ts

