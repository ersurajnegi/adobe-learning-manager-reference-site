'use strict';
const fs = require('fs');
const path = require('path');
const d = require('./mapping2.json');
const OUT = '/Users/sunegi/Desktop/Adobe/adobe-learning-manager-components/ui.frontend/src/test-audit-progress.md';

const DONE = new Set([
  'PrimeNoteItem', 'PrimeNoteList', 'PrimeDiscussionItem', 'PrimeDiscussionList',
  'PrimeModuleItem', 'PrimeModuleList', 'PrimeGradebook', 'PrimeGradebookModuleTable',
  'PrimeTrainingGradebookBanner', 'PrimeTrainingGradebookSummary',
  'PrimeTrainingRelatedLoList', 'PrimeTrainingRelatedLO', 'PrimeTrainingPageExtraDetailsJobAids',
  'PrimeTrainingOverview',
  'PrimeLPItemContainer', 'PrimeTrainingItemContainerHeader', 'PrimeCourseItemContainer',
  'PrimeCourseOverview', 'PrimeTrainingOverviewHeader',
  'PrimeTrainingPage', 'PrimeTrainingPageMetadata',
]);
const TO_AREA = 'almLib/components/TrainingOverview';

// ── Per-audited-group data ─────────────────────────────────────────
// Each file: verdict/tests/flaky/rm/headline (summary table) + covered caption
// + items[] (one row per flagged test / branch / cannot-determine).
// item = [item, kind, finding, why]   kind ∈ test | branch | note
const auditedGroups = {
  'components/TrainingOverview': {
    rollup:
      '**21/21 spec files audited (AREA COMPLETE) · ~72% protected-branch (estimate) · Verdict: STRONG on small/medium components, WEAK-to-ADEQUATE on the large containers.** ' +
      'Zero flakiness across the whole area (user-event v7 is synchronous; every timer/async UI — gradebook popover, share menu, cert-proof, download-gating — uses jest.useFakeTimers / act() correctly; the debounced header handler is mocked to sync). Removable tests: ~5, all low-severity. ' +
      'Clear pattern: **leaf & mid components are well-to-exemplary tested; the big orchestrators are under-tested.** ' +
      'Ranked gaps — (1) **PrimeCourseOverview** WEAK: 661L tabbed component, 2 tests, notes/discussion/testout tabs untested; ' +
      '(2) **PrimeTrainingPageMetadata** ADEQUATE: 3657L, action-button state machine (12+ actions) + flex-LP enrollment engine + cart/share/unenroll untested; ' +
      '(3) **PrimeTrainingPage** ADEQUATE: 1484L, cert-upload/extension/instance-redirect/flex-LP untested; ' +
      '(4) **PrimeCourseItemContainer** ADEQUATE: flex-LP instance-switch validation untested; ' +
      '(5) **PrimeModuleItem** EXEMPLARY but file-upload + VC-sessions-template still uncovered.',
    files: [
      {
        spec: 'PrimeModuleItem', verdict: 'EXEMPLARY', tests: 88, flaky: 0, rm: 0,
        headline: 'file-upload flow + VC sessions-template are the untested clusters',
        covered: 'icons & fallback; inert aria-disabled (5 boundary cases); resourceClickHandler (guest/preview/retired/canLaunch/linkedIn); itemClickHandler (prereq/preview/updatePlayerLoState); 11 deep-link autoplay cases; file-submission switch (4 states); checklist status; LTI banner; weightage/scoring/geography/credit-duration.',
        items: [
          ['fileSelected upload flow (getUploadInfo→uploadFile→setSubmissionState)', 'branch', 'UNCOVERED', 'no test triggers a file-input change; dropping setSubmissionState(PENDING_APPROVAL) after upload → no test fails'],
          ['getSubmissionFileName >15-char truncation', 'branch', 'UNCOVERED', 'break the substring math → no test fails; fixtures leave submissionUrl empty so the branch never runs'],
          ['getSessionsTemplate: recordings / transcript / showVcLink / canStartVcModule / handleVcUrlClick', 'branch', 'UNCOVERED', 'drop the VC link or flip the session-passed guard → no test fails'],
          ['seat-limit "no limit" fallback (showSeatLimit = seatLimit >= 0)', 'branch', 'UNCOVERED', 'flip >=0 → >0 → no test fails'],
          ['getTimeInfo same-day vs multi-day date', 'branch', 'UNCOVERED', 'swap the same-day/multi-day format → no test fails'],
          ['calculateAttemptsLeft PLAYER_CLOSE→1 / no-attempt-times reset', 'branch', 'UNCOVERED', 'change return 1 → 0 → no test fails'],
          ['attemptDescription attemptsLeft<=0 (noAttemptLeft) / reattempt-with-count', 'branch', 'EXEC-ONLY', 'runs but outcome not asserted; swap the noAttemptLeft label → no test fails'],
        ],
      },
      {
        spec: 'PrimeGradebookModuleTable', verdict: 'EXEMPLARY', tests: 57, flaky: 0, rm: 0,
        headline: 'also the only test of PrimeGradebookModuleRow; essentially fully protected',
        covered: 'meta-separator combinatorics (0/1/2 dots); status pill (passed/failed/inProgress/notStarted); score dash/percent/fraction/highest; weight none/zero/positive/fractional-no-round; mobile scroll-fade show/hide/re-show; content-locale fallback; full a11y (scope, aria-label, title, focus order); contribution tooltip toggle.',
        items: [
          ['asserts absence of a nonexistent gradebook-optional pill', 'test', 'LOW (vacuous)', 'feature never rendered; `hasOptionalLoResources` prop is destructured but unused in the component — keep or drop, no protection either way'],
          ['gradebookUtils helpers (getModuleStatusPill / getModuleScorePercent / …)', 'note', 'CANNOT-DETERMINE', 'exercised real here but their own branch maps belong to the utils area — judged there'],
        ],
      },
      {
        spec: 'PrimeNoteItem', verdict: 'STRONG', tests: 30, flaky: 0, rm: 0,
        headline: 'marker formatting + module-lock timing fully asserted',
        covered: 'marker fmt (video/audio/CP-slide/pdf/non-elearning/unknown); module-lock timing (current/last attempt end, lock passed); whitespace→delete boundary; LP/cert updatePlayerLoState; launch-player args.',
        items: [
          ['marker-absent junk-format path', 'branch', 'EXEC-ONLY (cosmetic)', 'marker="" produces NaN:NaN text in a hidden span; the visibility branch itself is asserted, so effectively harmless'],
        ],
      },
      {
        spec: 'PrimeTrainingGradebookSummary', verdict: 'STRONG', tests: 29, flaky: 0, rm: 2,
        headline: 'popover deterministic via fake timers; 2 weak/redundant touch tests',
        covered: 'variant icon/text incl unknown-state null fallback; passing-score no-round boundaries (70.125, 74.9, 0/null/undefined); popover open/hide-after-grace/escape/blur/focus-within — all with jest.useFakeTimers so deterministic.',
        items: [
          ['"opens the popover when the info button is clicked"', 'test', 'WEAK-ASSERTION → delete', 'asserts only `btn` is in the document; the component opens on hover/focus, NOT click, so nothing about the popover is verified'],
          ['"popover contains both tooltip paragraphs (smoke test)"', 'test', 'REDUNDANT → delete/merge', 'the paragraph-content assertion is already made in the main tooltip describe block'],
          ['onFocus={show} (focus opens popover)', 'branch', 'EXEC-ONLY', 'the focus test only checks tabindex / no-throw; remove onFocus → no test fails'],
        ],
      },
      {
        spec: 'PrimeModuleList', verdict: 'STRONG', tests: 17, flaky: 0, rm: 0,
        headline: 'lock matrix well covered; checklist sub-branches uncovered',
        covered: 'isModuleLocked matrix via data-can-play: isLocked, order-enforced, first-child-training (parent enforced / not-first / trainingEnforced), prework-testout unlocked, no-enrollment first-unlocked/rest-locked, prereq-enforced lock.',
        items: [
          ['checklist previous-PENDING → lock', 'branch', 'UNCOVERED', 'flip ===PENDING return true→false → no test fails'],
          ['empty previous-grade → lock', 'branch', 'UNCOVERED', 'no test sets enforced order + empty previous grade'],
          ['non-blocking checklist → unlock', 'branch', 'UNCOVERED', 'isNonBlockingChecklistModule mocked always-false, so its unlock path never runs'],
          ['checkLoResourceForModuleLocking true-return', 'branch', 'UNCOVERED', 'mocked to false; the true (locked) path is never exercised'],
        ],
      },
      {
        spec: 'PrimeNoteList', verdict: 'STRONG', tests: 15, flaky: 0, rm: 0,
        headline: 'clean list component; separators + passthrough asserted',
        covered: 'separator count (0/1/2 notes), render order, prop passthrough (update/delete/updatePlayerLoState/isPartOfLP/cert) via mocked child.',
        items: [],
      },
      {
        spec: 'PrimeDiscussionItem', verdict: 'STRONG', tests: 14, flaky: 0, rm: 0,
        headline: 'delete visibility + catch/finally retry asserted',
        covered: 'owner/admin/non-owner delete-button visibility; undefined-roles no-throw; isDeleting double-click guard; catch+finally retry (error re-enables button, retry succeeds); avatar/name fallbacks; timestamp uiLocale fallback.',
        items: [
          ['user = useUserContext() || {} null-context fallback', 'branch', 'UNCOVERED', 'context is always mocked to return {user}; remove `|| {}` → destructuring throws, but no test renders a null context'],
        ],
      },
      {
        spec: 'PrimeGradebook', verdict: 'STRONG', tests: 14, flaky: 0, rm: 0,
        headline: 'wrapper + derived-metrics integration asserted',
        covered: 'wrapper + usePrimeGradebookDerivedMetrics integration; summaryState (NOT_STARTED/PASSED), aggregate scoreDash, progressMetrics; gradebookPassingScore boundaries (set / 0 / disabled / undefined).',
        items: [
          ['usePrimeGradebookDerivedMetrics internal branches', 'note', 'CANNOT-DETERMINE', 'judged only via observable output here; full branch map deferred to the hooks/training area'],
        ],
      },
      {
        spec: 'PrimeDiscussionList', verdict: 'STRONG', tests: 7, flaky: 0, rm: 0,
        headline: 'clean; empty/sort/delete asserted',
        covered: 'empty vs non-empty (no-discussion text + picker hidden), sort new/old → getAllDiscussion(true/false), delete passthrough with (trainingId, discussionId).',
        items: [],
      },
      {
        spec: 'PrimeTrainingGradebookBanner', verdict: 'ADEQUATE', tests: 6, flaky: 0, rm: 1,
        headline: 'presentational; 1 mergeable redundant test',
        covered: 'onViewGradebook wiring, role=region / aria-label, info icon, body + link text.',
        items: [
          ['"calls onViewGradebook once"', 'test', 'REDUNDANT → merge', 'subsumed by "calls each time (2×)", which already proves per-click invocation'],
        ],
      },
      {
        spec: 'PrimeTrainingRelatedLoList', verdict: 'STRONG', tests: 43, flaky: 0, rm: 2,
        headline: 'thorough modal/see-all behavior; a few always-true / tautological assertions',
        covered: 'displayed-3 slice + separators; See-All gating (count>3 / ≤3 / undefined / remaining 0); modal open/title/subheader/portal/ALMPopup; loadAllItems (called when unloaded / skipped when loaded / skipped when undefined); body noScroll add on open + remove on close; edge cases (empty/single/exactly-3/negative remaining).',
        items: [
          ['isLoading → <ALMLoader/> shown during load', 'branch', 'UNCOVERED', 'loader-visible-mid-load never asserted (loadAllItems resolves before the check)'],
          ['"should pass updateBookMark function to related LO components"', 'test', 'REDUNDANT/WEAK → delete', 'child is mocked and ignores updateBookMark; the test only re-checks the child renders — protects nothing about passthrough'],
          ['"should clean up noScroll class on unmount"', 'test', 'WEAK-ASSERTION → rewrite', 'assertion `includes("noScroll") || ===""` is always true — unmount cleanup is never actually verified'],
          ['several `getByTestId(x).getAttribute("data-testid")===x` checks', 'test', 'LOW (tautological)', 'existence already proven by getByTestId; the attribute re-assert is noise — not removable, just style'],
        ],
      },
      {
        spec: 'PrimeTrainingRelatedLO', verdict: 'STRONG', tests: 14, flaky: 0, rm: 0,
        headline: 'bookmark toggle + navigation + keyboard all asserted',
        covered: 'bookmark toggle (updateBookMark true/false + icon switch); bookmarked vs not icon; navigate logged-in vs non-logged; null training-response → no redirect; skill present/absent/missing-level; Enter-key keyboard nav (WCAG 2.1.1); add/remove aria-label.',
        items: [
          ['navigateToLoOverview catch(e) → throw', 'branch', 'UNCOVERED', 'getTraining-rejection path never exercised; only rethrows, so low impact'],
        ],
      },
      {
        spec: 'PrimeTrainingPageExtraDetailsJobAids', verdict: 'STRONG', tests: 13, flaky: 0, rm: 0,
        headline: 'enroll/unenroll + alert effect + hook wiring asserted',
        covered: 'enroll/unenroll icon + title by isEnrolled; add/remove click → enroll/unenrollJobAid; name click preventDefault + handler; AI_COACH virtual-coach icon vs not; showAlert effect false/true and false→true rerender; useJobAids called with (training, enroll, fn, unenroll).',
        items: [
          ['useJobAids hook internals', 'note', 'CANNOT-DETERMINE', 'hook fully mocked; its own branch map belongs to the hooks/useJobAids area'],
        ],
      },
      {
        spec: 'PrimeTrainingOverview', verdict: 'STRONG', tests: 14, flaky: 0, rm: 0,
        headline: 'loType dispatcher well covered; external-LO branch untested',
        covered: 'loType dispatch COURSE / LEARNING_PROGRAM / unknown→nothing; course skip when showUnselectedLOs && !parentFlexLP; LP skip when non-flex or flex+allSelected; areAllCoursesSelected (empty/all/partial/none); mixed types; empty list; course with no instances.',
        items: [
          ['EXTERNAL_LEARNING_OBJECT branch (contentUrl present/absent, imageUrl)', 'branch', 'UNCOVERED', 'no test uses loType external; break the external-LO link/thumbnail → no test fails'],
          ['isTrainingLocked / isPartOfFirstChildTraining passthrough', 'branch', 'EXEC-ONLY', 'computed and passed to mocked children; the dispatch decision is asserted but these prop values are not (inherent to a dispatcher unit test)'],
        ],
      },
      {
        spec: 'PrimeLPItemContainer', verdict: 'STRONG', tests: 19, flaky: 0, rm: 0,
        headline: 'collapse + section labels + child-prop passthrough + flex visibility asserted',
        covered: 'collapse/expand (mount-collapsed → chevron-down + subLOs hidden; expand → subLOs + chevron-up; second click collapse; aria-expanded/label); section labels (optional / partial x-out-of-y / fully-mandatory none); showMandatoryLabel / isTrainingLocked / isParentLOEnrolled(training.enrollment) / parentHasSubLoOrderEnforced passthrough to children; subLO loIds ordering; flex-LP visibility (all-selected section hidden, partial → unselected course shown).',
        items: [
          ['areAllInstancesOfSectionSelected nested-LP else-branch', 'branch', 'UNCOVERED', 'all fixture subLOs are courses; the nested-LP flexible/subLO check never runs'],
          ['isLocked = isTrainingLocked || checkIsTrainingLocked(...) true path', 'branch', 'UNCOVERED', 'checkIsTrainingLocked mocked false; the OR true-path from the util is not exercised'],
        ],
      },
      {
        spec: 'PrimeTrainingItemContainerHeader', verdict: 'EXEMPLARY', tests: 37, flaky: 0, rm: 0,
        headline: 'complex header fully asserted; debounce mocked to sync so no flakiness',
        covered: 'duration (present / prereqLO-hidden / zero-hidden); mandatory label; lock (locked class, lock icon, flex-LP not-disabled); rating (nonzero/zero); status (completed+checkmark / in-progress / hidden when not parent-enrolled); alt-completion (enabled/disabled); preview (shown/hidden/click→launch); header-click player launch (5 branch conditions); locked click → displayPendingRequirements (course vs non-course); title-click navigation (breadcrumb / overview-page / instance-page / multienroll); prerequisite message (shown / completed-hidden / order-locked-hidden / order-unlocked-shown); decorative thumbnail navigates (not launch).',
        items: [
          ['debounce(onClickHandler) wrapping', 'branch', 'UNCOVERED', 'debounce mocked to (fn)=>fn; rapid-click coalescing behavior itself never verified'],
          ['parentLoId URL parsing: trainingId/ , CERTIFICATION/ , COURSE/ prefixes', 'branch', 'UNCOVERED', 'only the learningProgram/ URL is exercised, and the parsed parentLoId value is not asserted'],
          ['displayedAuthorName external-author branch (shouldShowOnlyExternalAuthor)', 'branch', 'UNCOVERED', 'mocked always-false; the external-author label path never renders'],
        ],
      },
      {
        spec: 'PrimeCourseItemContainer', verdict: 'ADEQUATE', tests: 18, flaky: 0, rm: 0,
        headline: 'collapse/visibility covered; entire flex-LP instance-switch validation untested',
        covered: 'collapse/expand (module count singular/plural, aria, courseInstanceMapping-match & lastPlayingCourseId expansion); flex-LP dropdown label presence + hr separator + collapse-button gating; list-row visibility (showUnselectedLOs + mapping gate); flex-LP enrolled label (parent enrolled on matching instance).',
        items: [
          ['handleFlexLPValidations (unenrollment-deadline / enrollment-deadline / seat-limit errors)', 'branch', 'UNCOVERED', 'no test fires the Picker onSelectionChange with isFlexLPValidationEnabled — the whole instance-switch validation flow is unprotected'],
          ['updateInstanceIdHandler / isNewInstanceSelected / getSelectedInstance', 'branch', 'UNCOVERED', 'instance switching never exercised; break new-instance detection → no test fails'],
          ['getInstanceInfo error / unenrollment-deadline / seats / enrollment-deadline branches', 'branch', 'UNCOVERED', 'only reachable after an instance switch or error; the deadline + seat displays are untested'],
          ['createInstanceList retired-instance filtering', 'branch', 'UNCOVERED', 'fixtures use ACTIVE instances; retired-with-enrollment inclusion never runs'],
          ['showNotes={isEnrolled} passed to PrimeCourseOverview', 'branch', 'EXEC-ONLY', 'the mock records data-show-notes but no test asserts its value'],
        ],
      },
      {
        spec: 'PrimeCourseOverview', verdict: 'WEAK', tests: 2, flaky: 0, rm: 0,
        headline: 'BIGGEST GAP — 661L tabbed component; only gradebook-tab visibility tested',
        covered: 'gradebook tab + banner shown when the course is standalone (showGradebook && !isPartOfParentLO), hidden inside an LP. That is the entire coverage — 2 tests.',
        items: [
          ['Discussion tab (comment box, remainingChar, min-length post-disable, postDiscussionHandler async, getDiscussionList / moreDiscussionHandler)', 'branch', 'UNCOVERED', 'the whole discussion flow is untested; break the post-button disable or the async post → no test fails'],
          ['Notes tab (notesByModuleName grouping reduce, marker sort, download/email handlers, noNotes fallback)', 'branch', 'UNCOVERED', 'notes grouping/sorting and the download/email actions are never exercised'],
          ['tabSelectionChangeHandler side effects (DISCUSSION→getDiscussionList, NOTES→getNotes)', 'branch', 'UNCOVERED', 'the mock fires onSelectionChange but no test asserts the fetch is triggered'],
          ['Modules tab: prework section, coreContent duration header, empty-modules InlineAlert', 'branch', 'UNCOVERED', 'only module-list presence is implied; the no-modules alert and prework header are untested'],
          ['showTestout / showNotesTab / showDiscussionTab gating (external user, enableSocial)', 'branch', 'UNCOVERED', 'the social / testout / notes tab visibility conditions are not exercised'],
          ['useCourseGradebook hook internals', 'note', 'CANNOT-DETERMINE', 'mocked; its branch map belongs to the hooks/training area'],
        ],
      },
      {
        spec: 'PrimeTrainingOverviewHeader', verdict: 'EXEMPLARY', tests: 36, flaky: 0, rm: 0,
        headline: 'complex header incl. cert-expiry + share fully asserted; fake timers correct',
        covered: 'format label (LP / internal-cert / external-cert / course-no-resources / mixed→blended); bookmark toggle + isCourseNotEnrollable hide; share (desktop/mobile, menu open, copyURL→clipboard + menu close, email→mailto, handleShareExternally→postMessage) under jest.useFakeTimers; rating zero/nonzero; enrollment count (not-enrolled/enrolled/undefined); progress bar (enrolled / not-enrolled / external-cert-hidden); certification status (external: proof-pending/pending-approval/rejected/completed; internal: expired/expiring via relative dates); breadcrumbs (empty / parent-path / all-instances); a11y aria-labels.',
        items: [
          ['handleClickOutside (document click closes share menu)', 'branch', 'UNCOVERED', 'the listener is attached but no test clicks outside to verify the menu closes'],
          ['showCopiedUrlMsg effect → almAlert success', 'branch', 'EXEC-ONLY', 'copyURL sets the flag but the success alert is mocked and not asserted'],
          ['external-cert expired/expiring status + getBannerUrlGradient (mobile/desktop)', 'branch', 'UNCOVERED', 'external-cert expiry path and the bannerUrl gradient never run (bannerUrl empty in fixtures)'],
        ],
      },
      {
        spec: 'PrimeTrainingPage', verdict: 'ADEQUATE', tests: 21, flaky: 0, rm: 0,
        headline: '1484L orchestrator: render-conditionals covered; interactive flows untested',
        covered: 'loading gate; back button (hide/show); description (show/hide/fallback); duration (LP shown / course hidden / moduleId query-param strip); gamification modal (0 / >0); feedback wrapper (false/true); alternate-completion banner (off / on / more-info toggle); cert-proof section presence (ENROLLED file-submission / PENDING_APPROVAL awaiting); prerequisite label (null / course / expired-filtered).',
        items: [
          ['startFileUpload cert-proof flow (upload/progress/updateCertificationProofUrl/error) + convertDate/cancel/getSubmissionFileName', 'branch', 'UNCOVERED', 'no test selects a file or clicks upload; the whole proof-upload interaction is unprotected'],
          ['getCertUploadSection COMPLETED (getFileApprovedSection) + getFileUploadNote', 'branch', 'UNCOVERED', 'only ENROLLED and PENDING_APPROVAL states are exercised'],
          ['native extension flow (handleExtensionApp / extToken effect / processEnrollment / iframe proceed+close)', 'branch', 'UNCOVERED', 'activeExtension never set and no extToken query param; the extension-enroll path is entirely untested'],
          ['navigate-to-instance redirect effect (multi-instance / auto-instance / LP-no-active-instance)', 'branch', 'UNCOVERED', 'the redirect to the instance page is never asserted; only the fall-through content path runs'],
          ['handlePlayerClose → L1 feedback launch effect', 'branch', 'UNCOVERED', 'PLAYER_CLOSE event never dispatched; the post-completion feedback trigger is untested'],
          ['flex-LP view (getFlexLpBox / coursesViewHandler / areAllInstancesSelected / recursive getSubLOsDuration)', 'branch', 'UNCOVERED', 'isFlexLPOrContainsFlexLP false in fixtures; the flex-LP course-view radio and duration recursion never run'],
          ['loType routing to child overviews (COURSE / CERTIFICATION / LP sections)', 'branch', 'EXEC-ONLY', 'branches execute but the rendered child overview is not asserted (children mocked, presence unchecked)'],
          ['useTrainingPage / useFeedback hook internals', 'note', 'CANNOT-DETERMINE', 'both fully mocked; their branch maps belong to hooks/catalog and hooks/feedback'],
        ],
      },
      {
        spec: 'PrimeTrainingPageMetadata', verdict: 'ADEQUATE', tests: 36, flaky: 0, rm: 0,
        headline: '3657L: metadata sections + deep-link enroll + download-gating tested; action state machine + flex-LP engine untested',
        covered: 'metadata section presence (skills / badge / cert type+validity / authors / completion+unenroll deadlines / who-should-attend / supplementary resources external+local); primary action button (enroll shown / courseNotEnrollable no-button); preview (shown/hidden/enrolled-hidden); bookmark (shown/hidden/toggle→updateBookMark); unenroll button (shown/notEnrolled/completed-hidden); deep-link autoplay enroll (enrollOnClick / courseNotEnrollable / no-id / error-clears / retired / success→player+notifyParent / no-moduleId); download-alert gating (user-initiated completed/failed alert vs not-user-initiated silence) via a live redux store.',
        items: [
          ['action memo other states (CONTINUE/REVISIT/START/WAITING/PENDING_APPROVAL/PENDING_ACCEPTANCE/UPDATE_ENROLLMENT/ADD_TO_CART*/BUY_NOW/REGISTER_INTEREST)', 'branch', 'UNCOVERED', 'only ENROLL and "" actions tested; each other action renders a different button/state no test exercises'],
          ['flex-LP enrollment engine (getFlexLpPayload / updateOrEnrollFlexibleSubLOs / updateOrEnrollFlexLP / showFlexLpEnrollmentAlert / flexLPInstanceConfirmationMessage)', 'branch', 'UNCOVERED', 'isFlexLPOrContainsFlexLP false in fixtures; the entire flex-LP enroll/update/validation machinery is unprotected'],
          ['cart actions (addToCart / addToCartNative / buyNowNative) + error handling', 'branch', 'UNCOVERED', 'pricing disabled in fixtures; add-to-cart / buy-now flows and their error branches never run'],
          ['share menu (shareHandler / copyURL clipboard+timeout / sendEmail / almTrainingShareInTeams / copied-url alert)', 'branch', 'UNCOVERED', 'the share button/menu is never opened; the whole share flow is untested'],
          ['unenroll + instance-switch/multi-enroll confirmation handlers', 'branch', 'UNCOVERED', 'the unenroll button is shown but its click→confirmation and the switch/multi-enroll dialogs are untested'],
          ['completion status (showCompletionStatus / coreContentCompleted / mandatoryModulesCount / alternateCompletedCount)', 'branch', 'UNCOVERED', 'the completion-requirement section and its per-loType counts are never exercised'],
          ['recommendations / job-aids / alternate-languages / instance-configuration / native-extensions sections', 'branch', 'UNCOVERED', 'fixtures leave products/roles/jobAids/langs/extensions empty, so these sections never render'],
          ['delete-personalized-path flow (handleDeletePath + navigateToHomePage)', 'test', 'MISSING (dead setup)', 'mockNavigateToHomePage is wired into window.ALM with a comment for a delete-path test, but no such test exists'],
          ['isButtonDisabled / disableStartForCourse|LP|Lo / shouldDisableRevisit gating', 'branch', 'UNCOVERED', 'start/revisit disable logic (CR/VC first module, order-enforced) never exercised'],
        ],
      },
    ],
  },
};

function specName(row) {
  return path.basename(row.file).replace(/\.(spec|test)\.(tsx?|jsx?)$/, '');
}

const areas = Object.keys(d.groups).sort();
let out = '';

// ── Header ─────────────────────────────────────────────────────────
out += '# Test Audit Progress\n\n';
out += '**Scope** `ui.frontend/src`  ·  **Tests** `ui.frontend/src/tests`  ·  **Runner** jest + RTL 9.5 + @testing-library/user-event v7.2.1 (synchronous)\n';
out += '**Progress** 21 / 251 spec files  ·  **Mapping** import-based (name-matched SUT); full map in `ui.frontend/.test-audit/spec-area-mapping.md`\n';
out += '**Last updated** 2026-09-04\n\n';
out += '> Read discipline: only files opened this session are judged. Flakiness assessed statically (no suspects found in the audited subset → no suite run performed).\n\n';

// ── How to resume (survives context/session resets) ────────────────
out += '## ▶ How to resume this audit (after a context reset or in a new session)\n\n';
out += 'This ledger is the source of truth and lives in the repo, so it survives session resets. To continue:\n\n';
out += '1. In a new session, invoke the **`react-test-effectiveness`** skill (or say _"resume the test audit"_).\n';
out += '2. The skill reads this file, treats every `[x]` in the **Resume checklist** below as done (does not re-audit), and continues at the **first `[ ]`**.\n';
out += '3. Audit that area **production-code-first**, then its specs (see the skill\'s read-discipline). Record verdicts + per-file findings the same way (group summary table → one detail table per spec).\n\n';
out += '**Durable tooling** (git-ignored, survives resets) lives in `ui.frontend/.test-audit/`:\n';
out += '- `gen-ledger.js` — regenerates THIS file from the `auditedGroups` data + the resume checklist. Run: `node ui.frontend/.test-audit/gen-ledger.js`. Add each newly-audited area as an entry in its `auditedGroups`/`DONE` set, then re-run.\n';
out += '- `mapping2.json` — the import-based spec→area map (data behind the checklist).\n';
out += '- `spec-area-mapping.md` — human-readable version of that map.\n';
out += '- `build-mapping.js` — rebuilds `mapping2.json` from source imports if lost: `node ui.frontend/.test-audit/build-mapping.js`.\n\n';
out += '_If the tooling is ever missing, you can also just edit this markdown directly: tick the `[ ]` boxes and append a findings block. The generator is a convenience, not a dependency._\n\n';
out += '---\n\n';

// ── Effectiveness (all-area rollup) ────────────────────────────────
out += '## Effectiveness by area\n\n';
out += '| Area | Spec files | Est. protected-branch | Verdict |\n';
out += '|------|-----------:|----------------------:|---------|\n';
out += '| components/TrainingOverview | **21 / 21 ✓** | ~72% | Small/mid components strong→exemplary; the 3 large orchestrators under-tested (CourseOverview WEAK) |\n';
out += '\n_Estimate = MEANINGFULLY-PROTECTED ÷ (all meaningful branches − cannot-determine), by reading not instrumentation._\n\n';

// ── Findings: per group → summary table, then a table per file ─────
out += '## Findings\n\n';
out += '_Verdict scale: EXEMPLARY > STRONG > ADEQUATE > WEAK. `Rm` = removable/no-value tests._\n\n';

for (const [area, g] of Object.entries(auditedGroups)) {
  out += `## ${area}\n\n`;
  out += `${g.rollup}\n\n`;

  // Group summary table — one row per spec file
  out += '### Group summary\n\n';
  out += '| Spec | Verdict | Tests | Flaky | Rm | Headline |\n';
  out += '|------|---------|------:|:-----:|:--:|----------|\n';
  for (const f of g.files) {
    out += `| [${f.spec}](#${f.spec.toLowerCase()}) | ${f.verdict} | ${f.tests} | ${f.flaky} | ${f.rm} | ${f.headline} |\n`;
  }
  out += '\n';

  // Per-file detail tables
  out += '### Per-file detail\n\n';
  for (const f of g.files) {
    out += `#### ${f.spec} — ${f.verdict}\n`;
    out += `${f.tests} tests · flaky ${f.flaky} · removable ${f.rm}\n\n`;
    out += `_Covered:_ ${f.covered}\n\n`;
    if (!f.items.length) {
      out += '| Item | Kind | Finding | Why / change a bug could slip through |\n';
      out += '|------|------|---------|----------------------------------------|\n';
      out += '| — | — | CLEAN | all meaningful branches protected; no removable tests |\n\n';
    } else {
      out += '| Item | Kind | Finding | Why / change a bug could slip through |\n';
      out += '|------|------|---------|----------------------------------------|\n';
      for (const [item, kind, finding, why] of f.items) {
        out += `| ${item} | ${kind} | ${finding} | ${why} |\n`;
      }
      out += '\n';
    }
  }
  out += '---\n\n';
}

// ── Resume checklist (all areas, compact) ──────────────────────────
out += '## Resume checklist (all areas)\n\n';
out += '_Compact status only. Resume = first unchecked box. Findings for completed areas are in the Findings section above._\n\n';
for (const area of areas) {
  const rows = d.groups[area];
  const total = rows.length;
  let doneN = 0;
  const lines = [];
  for (const row of rows) {
    const nm = specName(row);
    const isDone = area === TO_AREA && DONE.has(nm);
    if (isDone) doneN++;
    lines.push(`- ${isDone ? '[x]' : '[ ]'} ${path.basename(row.file)}`);
  }
  const status = doneN === 0 ? 'pending' : (doneN === total ? 'done' : `in-progress ${doneN}/${total}`);
  out += `### ${area}  ·  ${status}${total > 1 ? ` (${total} specs)` : ''}\n`;
  out += lines.join('\n') + '\n\n';
}

fs.writeFileSync(OUT, out);
console.log('ledger regenerated:', out.length, 'bytes,', areas.length, 'areas');
