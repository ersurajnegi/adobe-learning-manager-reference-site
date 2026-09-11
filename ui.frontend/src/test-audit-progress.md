# Test Audit Progress

**Scope** `ui.frontend/src`  ·  **Tests** `ui.frontend/src/tests`  ·  **Runner** jest + RTL 9.5 + @testing-library/user-event v7.2.1 (synchronous)
**Progress** 75 / 251 spec files  ·  **Mapping** import-based (name-matched SUT); full map in `ui.frontend/.test-audit/spec-area-mapping.md`
**Last updated** 2026-09-11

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
| almLib/components/Channels | **1 / 1 ✓** | ~75% | `RecordingDetailView.spec.tsx` (27 tests) thoroughly covers breadcrumb nav, hero banner (pattern precedence/accent/watched badge), watch/like/stats, and the full comment thread (post/Enter/paginate/loading/empty/unavailable/error) — gaps are the `canLike:false` term in isolation, the `resolvedPostId` 3-way fallback's middle case (`recording.postId` used when `stats.postId` is absent), and `isPosting`-disables-the-comment-UI |
| almLib/components/CalendarWidget | **1 / 1 ✓** | ~10% | **Weakest suite audited this session.** 1484-line component (month grid generation, keyboard nav, filtering, per-session detail view, multi-day session date-splitting) has only 20 tests, and roughly half of them are near-duplicate stubs whose names promise behavior they never exercise — all 6 "Filter Functionality" tests, both "Links Disabled" tests, and the "Custom Page Mode" tests never click/toggle anything they claim to and instead re-assert that the (always-rendered) filter button / `nextMonth` button / `role="complementary"` element exists; `isCustomPage` defaults to `false` module-wide and is never forced `true`, so the entire custom-page header branch is untested despite a describe block naming it; the 4 "Month Navigation" tests only assert `getCPrimeCalendarData` `toHaveBeenCalled()` — which is already true from the initial-mount fetch before any click — so they would pass even if the next/prev buttons were completely disconnected. Real protection exists only in "Component Rendering" (5 tests, incl. one genuinely strong `it.each` ARIA-grid-parity check) |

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

### almLib/components/Community  ·  pending (29 specs)
- [ ] PrimeAlertDialog.spec.tsx
- [ ] PrimeCommunityAddPost.spec.tsx
- [ ] PrimeCommunityAddPostButton.spec.tsx
- [ ] PrimeCommunityAddPostDialogTrigger.spec.tsx
- [ ] PrimeCommunityBoard.spec.tsx
- [ ] PrimeCommunityBoardFilters.spec.tsx
- [ ] PrimeCommunityBoardList.spec.tsx
- [ ] PrimeCommunityBoardOptions.spec.tsx
- [ ] PrimeCommunityBoardPage.spec.tsx
- [ ] PrimeCommunityBoardsContainer.spec.tsx
- [ ] PrimeCommunityComment.spec.tsx
- [ ] PrimeCommunityComments.spec.tsx
- [ ] PrimeCommunityLinkPreview.spec.tsx
- [ ] PrimeCommunityMobileBackBanner.spec.tsx
- [ ] PrimeCommunityMobileScrollToTop.spec.tsx
- [ ] PrimeCommunityObjectActions.spec.tsx
- [ ] PrimeCommunityObjectBody.spec.tsx
- [ ] PrimeCommunityObjectHeader.spec.tsx
- [ ] PrimeCommunityObjectInput.spec.tsx
- [ ] PrimeCommunityObjectOptions.spec.tsx
- [ ] PrimeCommunityPoll.spec.tsx
- [ ] PrimeCommunityPost.spec.tsx
- [ ] PrimeCommunityPostFilters.spec.tsx
- [ ] PrimeCommunityPosts.spec.tsx
- [ ] PrimeCommunityPostsContainer.spec.tsx
- [ ] PrimeCommunityReplies.spec.tsx
- [ ] PrimeCommunityReply.spec.tsx
- [ ] PrimeCommunitySearch.spec.tsx
- [ ] PrimeDropdown.spec.tsx

### almLib/components/CustomPages  ·  pending (8 specs)
- [ ] ALMCategoryCard.spec.tsx
- [ ] ALMCategoryWidget.spec.tsx
- [ ] ALMCoursePathWidget.spec.tsx
- [ ] ALMCustomPage.spec.tsx
- [ ] ALMIframeWidget.spec.tsx
- [ ] ALMStripWidgetHeader.spec.tsx
- [ ] ALMWidgetEmptyState.spec.tsx
- [ ] widgetRegistry.spec.ts

### almLib/components/ExternalLearning  ·  pending (6 specs)
- [ ] ExternalLearningBreadcrumb.spec.tsx
- [ ] ExternalLearningFormFields.spec.tsx
- [ ] PrimeExternalLearningAddForm.spec.tsx
- [ ] PrimeExternalLearningDetailContainer.spec.tsx
- [ ] externalLearningConstants.spec.ts
- [ ] externalLearningDetailUtils.spec.tsx

### almLib/components/Footer  ·  pending
- [ ] ALMFooter.spec.tsx

### almLib/components/GamificationModal  ·  pending
- [ ] GamificationModal.spec.tsx

### almLib/components/Header  ·  pending
- [ ] ALMHeader.spec.tsx

### almLib/components/Instance  ·  pending (4 specs)
- [ ] PrimeInstancePage.spec.tsx
- [ ] PrimeInstanceCard.spec.tsx
- [ ] PrimeInstanceCardMobile.spec.tsx
- [ ] PrimeInstanceItem.spec.tsx

### almLib/components/Masthead  ·  pending
- [ ] ALMMasthead.spec.tsx

### almLib/components/NavMenu  ·  pending
- [ ] ALMNavMenu.spec.tsx

### almLib/components/NavigationBar  ·  pending
- [ ] ALMNavigationBar.spec.tsx

### almLib/components/Notifications  ·  pending (5 specs)
- [ ] PrimeAnnouncementContainer.spec.tsx
- [ ] PrimeNotificationContainer.spec.tsx
- [ ] PrimeNotificationItem.spec.tsx
- [ ] PrimeNotificationList.spec.tsx
- [ ] PrimeNotificationText.spec.tsx

### almLib/components/PrlPreferenceSection  ·  pending (4 specs)
- [ ] PrlChips.spec.tsx
- [ ] PrlLevelSelector.spec.tsx
- [ ] PrlPreference.spec.tsx
- [ ] PrlPreferenceSection.spec.tsx

### almLib/components/PrlWizard  ·  pending
- [ ] PrlWizard.spec.tsx

### almLib/components/SessionConflict  ·  pending
- [ ] SessionConflictDialog.spec.tsx

### almLib/components/Sidebar  ·  pending
- [ ] ALMSidebar.spec.tsx

### almLib/components/Social  ·  pending (3 specs)
- [ ] LeftSideBar.spec.tsx
- [ ] RightSideBar.spec.tsx
- [ ] SectionLine.spec.tsx

### almLib/components/StarRatingSubmitDialog  ·  pending
- [ ] StarRatingSubmitDialog.spec.tsx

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

