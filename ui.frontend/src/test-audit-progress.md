# Test Audit Progress

**Scope** `ui.frontend/src`  ·  **Tests** `ui.frontend/src/tests`  ·  **Runner** jest + RTL 9.5 + @testing-library/user-event v7.2.1 (synchronous)
**Progress** 43 / 251 spec files  ·  **Mapping** import-based (name-matched SUT); full map in `ui.frontend/.test-audit/spec-area-mapping.md`
**Last updated** 2026-09-04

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

### almLib/components/ALMSkills  ·  pending (3 specs)
- [ ] ALMSkillComponent.spec.tsx
- [ ] ALMSkillComponent.utils.spec.ts
- [ ] ExternalSkillGraphComponent.spec.tsx

### almLib/components/ActiveFields  ·  pending
- [ ] ActiveFieldsContainter.spec.tsx

### almLib/components/Author  ·  pending
- [ ] PrimeAuthorPage.spec.tsx

### almLib/components/Badges  ·  pending (3 specs)
- [ ] BadgeElement.spec.tsx
- [ ] BadgeList.spec.tsx
- [ ] Badges.spec.tsx

### almLib/components/CalendarWidget  ·  pending
- [ ] CalendarWidget.spec.tsx

### almLib/components/Catalog  ·  pending (13 specs)
- [ ] PrimeCheckBox.spec.tsx
- [ ] PrimeSelectedFiltersList.spec.tsx
- [ ] PrimeTrainingCardV2.spec.tsx
- [ ] PrimeCatalogContainer.spec.tsx
- [ ] PrimeCatalogFilterListItem.spec.tsx
- [ ] PrimeCatalogFilters.spec.tsx
- [ ] PrimeCatalogFiltersMobile.spec.tsx
- [ ] PrimeCheckBox.spec.tsx
- [ ] PrimeSelectedFiltersList.spec.tsx
- [ ] PrimeCatalogSearch.spec.tsx
- [ ] PrimeTrainingCard.spec.tsx
- [ ] PrimeTrainingList.spec.tsx
- [ ] PrimeTrainingsContainer.spec.tsx

### almLib/components/CategoryBrowser  ·  pending
- [ ] ALMCategoryBrowser.spec.tsx

### almLib/components/Channels  ·  pending
- [ ] RecordingDetailView.spec.tsx

### almLib/components/Common  ·  pending (8 specs)
- [ ] ALMBackButton.spec.tsx
- [ ] ALMEffectivenessDialog.spec.tsx
- [ ] ALMErrorBoundary.spec.tsx
- [ ] ALMImage.spec.tsx
- [ ] ALMLoader.spec.tsx
- [ ] ALMTooltip.spec.tsx
- [ ] ALMCustomPicker.spec.tsx
- [ ] AlmModalDialog.spec.tsx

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

