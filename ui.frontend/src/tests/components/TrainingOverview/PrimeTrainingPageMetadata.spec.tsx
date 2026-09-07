/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import React from 'react';
import { render, screen, fireEvent, act, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import { Provider } from 'react-redux';
import { createStore } from 'redux';
import PrimeTrainingPageMetaData from '@components/TrainingOverview/PrimeTrainingPageMetadata/PrimeTrainingPageMetaData';
import { AlertType } from '@common/Alert/AlertDialog';
import { AppMode, DownloadStatus } from '@utils/mobileAppUtils/appConstants';
import { CONTENT, ADOBE_COMMERCE, ERROR_ALREADY_ADDED, ALM_FETCH_CART } from '@utils/constants';

// ─── Redux store ─────────────────────────────────────────────────────────────

const mockStore = createStore((state: any = {}) => state, {
  appState: { downloadProgress: [], appMode: 'ONLINE' },
});

// A store whose appState can be updated mid-test via SET_APP_STATE, used by the
// download-alert-gating tests where downloadProgress changes after mount.
const createDownloadTestStore = (appState: any) =>
  createStore(
    (state: any = { appState }, action: any) =>
      action.type === 'SET_APP_STATE'
        ? { ...state, appState: { ...state.appState, ...action.payload } }
        : state,
    { appState }
  );

// ─── window.ALM (must be set before component import resolution) ──────────────

const mockALMConfig = {
  guest: false,
  trainingOverviewPath: '/training',
  instancePath: '/instance',
  usageType: 'SELF',
  learnerDesktopApp: false,
  learnerMobileApp: false,
  handleLinkedInContentExternally: false,
  handleShareExternally: false,
  accountId: 'test-account-id',
  baseUrl: 'https://test.example.com',
  locale: 'en-US',
  accessToken: 'test-token',
  csrfToken: 'test-csrf',
  almBaseURL: 'https://test.example.com',
  primeApiURL: 'https://test.example.com/primeapi/v2',
};

// Referenced by the delete-personalized-path success flow (setTimeout(() =>
// getALMObject().navigateToHomePage(), 300)); declared here so the "delete path" test
// below can flush and assert on it deterministically instead of leaking a real timer.
const mockNavigateToHomePage = jest.fn();

// Referenced by addToCart's success path (getALMObject().updateCart(totalQuantity)).
// Without this, the call throws inside addToCart's try/catch and is silently
// swallowed, making the success path look untestable.
const mockUpdateCart = jest.fn();

// Referenced by the real utils/global.ts#isExtensionAllowed (`typeof
// getALMObject().isExtensionAllowed === 'function' && getALMObject().isExtensionAllowed(...)`
// — @utils/global is only partially mocked, spreading in the real isExtensionAllowed).
// Without this, isExtensionAllowed is permanently false and showNativeExtensions can never render.
const mockIsExtensionAllowed = jest.fn(() => false);

Object.defineProperty(window, 'ALM', {
  value: {
    getALMConfig: () => mockALMConfig,
    getAccessToken: () => 'test-token',
    getCsrfToken: () => 'test-csrf',
    isPrimeUserLoggedIn: () => true,
    handleLogOut: () => {},
    storage: { getItem: () => null, setItem: () => {}, removeItem: () => {} },
    ALMConfig: mockALMConfig,
    navigateToHomePage: mockNavigateToHomePage,
    updateCart: mockUpdateCart,
    isExtensionAllowed: mockIsExtensionAllowed,
  },
  writable: true,
  configurable: true,
});

// jsdom has no real clipboard API; mock it per test-rules.md's "mock browser APIs" guidance
// (same established pattern as PrimeTrainingOverviewHeader.spec.tsx's Share describe).
Object.assign(navigator, {
  clipboard: { writeText: jest.fn(() => Promise.resolve()) },
});

// ─── Child component stubs ────────────────────────────────────────────────────

jest.mock('@components/StarRatingSubmitDialog', () => ({
  StarRatingSubmitDialog: () => <div data-testid="star-rating-dialog" />,
}));

jest.mock('@components/Common/ALMTooltip', () => ({
  ALMTooltip: ({ message }: any) => <span data-testid="tooltip">{message}</span>,
}));

jest.mock('@components/ALMPopup', () => ({
  ALMPopup: ({ children, isOpen }: any) =>
    isOpen ? <div data-testid="popup">{children}</div> : null,
  ALMPopupContent: ({ children }: any) => <div>{children}</div>,
}));

jest.mock('@components/TrainingOverview/PrimeTrainingPageExtraDetailsJobAids', () => ({
  PrimeTrainingPageExtraJobAid: () => <div data-testid="job-aid" />,
}));

jest.mock('@components/TrainingOverview/PrimeTrainingRelatedLoList', () => ({
  PrimeTrainingRelatedLoList: () => <div data-testid="related-lo-list" />,
}));

jest.mock('@components/ALMLpLeaderBoard', () => ({
  PrimeLoLeaderBoard: () => <div data-testid="leaderboard" />,
}));

jest.mock('@components/SessionConflict/SessionConflictDialog', () => ({
  __esModule: true,
  default: jest.fn(),
}));

// ─── Context mocks ────────────────────────────────────────────────────────────

const defaultUserContext = {
  user: {
    id: 'user123',
    contentLocale: 'en-US',
    enrollOnClick: false,
    account: {
      id: 'account123',
      shouldPreReqConsiderPassStatus: false,
      enableECommerce: false,
      multiItemCartEnabled: false,
      enableOffline: false,
    },
  },
};
// jest.fn()-backed (rather than a static factory return) so account fields like
// alternateCompletionEnabled can be overridden per test — matching the same
// static-mock-to-jest.fn() conversion already applied to @utils/hooks/@utils/lo-utils
// exports elsewhere in this file (see the "Start button disable logic" ledger note).
const mockUseUserContext = jest.fn(() => defaultUserContext);
jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

const mockUseDeviceTypeContext = jest.fn();
jest.mock('@contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => mockUseDeviceTypeContext(),
}));

// ─── Hook / utility mocks ─────────────────────────────────────────────────────

jest.mock('@hooks', () => ({
  ...jest.requireActual('@hooks'),
  useProfile: () => ({ updateProfileSettings: jest.fn() }),
}));

const mockAlmAlert = jest.fn();
jest.mock('@common/Alert/useAlert', () => ({
  useAlert: () => [mockAlmAlert],
}));

const mockConfirmationAlert = jest.fn();
jest.mock('@common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: () => [mockConfirmationAlert],
  VariantType: { WARNING: 'warning', ERROR: 'error' },
}));

jest.mock('@utils/hooks', () => ({
  useCanShowRating: () => false,
  filterLoReourcesBasedOnResourceType: jest.fn(() => []),
  hasSingleActiveInstance: jest.fn(() => true),
  getEnrolledInstancesCount: () => 0,
  getEnrollment: jest.fn(() => null),
  isEnrolledInAutoInstance: () => false,
  getCoursesInsideFlexLP: () => [],
  getCourseInstanceMapping: () => ({}),
  checkIfEntityIsValid: () => false,
  getConflictingSessions: jest.fn(() => Promise.resolve([])),
  isValidSubLoForFlexLpToLaunch: () => false,
  isEnrolledInstanceAutoInstance: () => false,
  getTrainingUrl: (url: string) => url,
}));

const mockGetALMAccount = jest.fn();
jest.mock('@utils/global', () => {
  const actual = jest.requireActual('@utils/global');
  return {
    ...actual,
    getALMAccount: () => mockGetALMAccount(),
    sendEvent: jest.fn(),
  };
});

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
  getPreferredLocalizedMetadata: (items: any[]) => items?.[0] || {},
}));

jest.mock('@utils/overview', () => ({
  arePrerequisitesEnforcedAndCompleted: () => true,
  checkIsEnrolled: jest.fn(() => false),
  storeActionInNonLoggedMode: jest.fn(),
  notifyParentToCleanModuleParams: jest.fn(),
}));

jest.mock('@utils/lo-utils', () => ({
  getTrainingTypeLabel: () => 'Course',
  shouldResetAttempt: () => false,
  shouldShowContinueButton: () => false,
  shouldShowOnlyExternalAuthor: () => false,
  subLoHasResources: () => false,
  getTrainingLink: () => 'https://test.com',
  doesFirstTrainingHavePrerequisites: () => ({ hasPrerequisites: false, trainingType: 'course' }),
  getAllCoreContentModulesOfTraining: () => [],
  getAllCoursesOfTraining: () => [],
  getAllJobAidsInTraining: () => [],
  getAllPreviewableModules: () => [],
  getSectionLOsOrder: () => [],
  courseIsNotCrVcOrTimingEnabled: jest.fn(() => true),
  disableStart: jest.fn(() => false),
  findSubLoToLaunchForFlexLp: () => ({}),
  getFirstSubLoOfParentLo: (lo: any) => lo,
  // jest.fn()-backed so shouldDisableRevisit's !isReattemptAllowed && !isRevisitAllowed
  // branch can be driven false per test (see the "Revisit button disable logic" describe).
  isReattemptAllowed: jest.fn(() => true),
  isRevisitAllowed: jest.fn(() => true),
  getCourseIdAndInstanceIdFromResourceId: () => ({ courseId: '', instanceId: '' }),
  getInstanceIdToLaunch: () => '',
  getModuleIdToLaunch: jest.fn().mockReturnValue(''),
}));

jest.mock('@utils/instance', () => ({
  checkIfEnrollmentDeadlineNotPassed: () => true,
  checkIfUnenrollmentDeadlinePassed: () => false,
}));

jest.mock('@utils/native-extensibility', () => ({
  InvocationType: { LEARNER_OVERVIEW: 'LEARNER_OVERVIEW', LEARNER_ENROLL: 'LEARNER_ENROLL' },
  // jest.fn()-backed (rather than a static return) so the native-extensions section
  // (showNativeExtensions) can be driven to its truthy branch per test — see the
  // "Recommendations / job-aids / ..." describe block.
  getExtension: jest.fn(() => null),
  isExtensionAllowedForLO: () => false,
}));

jest.mock('@utils/price', () => ({
  getFormattedPrice: (price: any) => `$${price}`,
}));

jest.mock('@utils/dateTime', () => ({
  modifyTime: () => '01/01/2024',
  modifyTimeDDMMYY: () => '01/01/2024',
}));

jest.mock('@utils/catalog', () => ({ debounce: (fn: any) => fn }));

jest.mock('@utils/mobileAppUtils/downloadUtils', () => ({
  getDownloadLinks: () => Promise.resolve([]),
  sendDownloadContentEvent: jest.fn(),
  showDownloadButton: jest.fn(() => false),
  // Referenced by removeOfflineContentAfterUnenroll (PrimeTrainingPageMetaData.tsx:799-802),
  // which chains a bare .catch(() => {}) onto the call — without this, the call throws
  // synchronously (undefined is not a function) *inside* unEnrollmentClickHandler's own
  // try block, silently flipping every unenroll-success test into the error branch.
  deleteDownloadedContentForTraining: jest.fn(() => Promise.resolve()),
}));

jest.mock('@utils/widgets/utils', () => ({ downloadFile: jest.fn() }));

// ─── Fixtures ─────────────────────────────────────────────────────────────────

const makeInstance = (overrides: any = {}): any => ({
  id: 'instance1',
  state: 'ACTIVE',
  localizedMetadata: [{ name: 'Default Instance', locale: 'en-US' }],
  loResources: [],
  isFlexible: false,
  seatLimit: 0,
  enrollmentDeadline: null,
  unenrollmentDeadline: null,
  completionDeadline: null,
  ...overrides,
});

const makeTraining = (overrides: any = {}): any => ({
  id: 'course1',
  loType: 'course',
  localizedMetadata: [{ name: 'Test Course', description: 'Test Desc', locale: 'en-US' }],
  enrollment: null,
  instances: [{ id: 'instance1', state: 'ACTIVE', localizedMetadata: [{ name: 'Instance 1' }] }],
  subLOs: [],
  sections: [],
  isBookmarked: false,
  hasPreview: false,
  price: 0,
  unenrollmentAllowed: true,
  instanceSwitchEnabled: false,
  multienrollmentEnabled: false,
  enrollmentType: 'SELF',
  isExternal: false,
  authorNames: [],
  supplementaryLOs: [],
  supplementaryResources: [],
  products: [],
  roles: [],
  hasOptionalLoResources: false,
  loResourceCompletionCount: 0,
  isSubLoOrderEnforced: false,
  extensionOverrides: [],
  dateCreated: '2024-01-01',
  showAggregatedResources: false,
  ...overrides,
});

const defaultProps = {
  trainingInstance: makeInstance(),
  skills: [],
  training: makeTraining(),
  badge: { badgeUrl: '' } as any,
  instanceSummary: { enrollmentCount: 0, seatLimit: 0 } as any,
  showAuthorInfo: 'true',
  showEnrollDeadline: 'true',
  enrollmentHandler: jest.fn(() => Promise.resolve({ id: 'enrollment1' })),
  flexLpEnrollHandler: jest.fn(),
  updateRating: jest.fn(() => Promise.resolve()),
  updateLearningObject: jest.fn(() => Promise.resolve({} as any)),
  updateBookMark: jest.fn(() => Promise.resolve()),
  alternateLanguages: Promise.resolve([]),
  launchPlayerHandler: jest.fn(),
  addToCartHandler: jest.fn(() => Promise.resolve({ items: [], totalQuantity: 0, error: null })),
  addToCartNativeHandler: jest.fn(() => Promise.resolve({ redirectionUrl: '', error: null })),
  buyNowNativeHandler: jest.fn(() => Promise.resolve({ redirectionUrl: '', error: null })),
  updateEnrollmentHandler: jest.fn(),
  unEnrollmentHandler: jest.fn(() => Promise.resolve()),
  jobAidClickHandler: jest.fn(),
  isPreviewEnabled: false,
  waitlistPosition: '',
  setActiveExtension: jest.fn(),
  timeBetweenAttemptEnabled: false,
  courseInstanceMapping: {},
  isFlexLPOrContainsFlexLP: false,
  areAllInstancesSelected: jest.fn(() => true),
  lastPlayingLoResourceId: '',
  lastPlayingCourseId: '',
  lastPlayingCourseInstanceId: '',
  relatedCoursesList: [],
  relatedLpList: [],
  sourceAlternateLOs: [],
  sourceAlternateLoCount: 0,
  loadAllSourceAlternateLOs: jest.fn(),
  setCourseInstanceMapping: jest.fn(),
  enrollViaModuleClick: {},
  setEnrollViaModuleClick: jest.fn(),
  isRegisterInterestEnabled: false,
  registerInterestHandler: jest.fn(),
  isCourseEnrollable: true,
  isCourseEnrolled: false,
};

const renderComponent = (props: any = {}, store: any = mockStore) =>
  render(
    <Provider store={store}>
      <IntlProvider locale="en-US">
        <PrimeTrainingPageMetaData {...defaultProps} {...props} />
      </IntlProvider>
    </Provider>
  );

// ─── Tests ────────────────────────────────────────────────────────────────────

describe('PrimeTrainingPageMetaData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Restore jest.fn() implementations cleared by resetMocks:true
    const hooks = require('@utils/hooks');
    hooks.getEnrollment.mockReturnValue(null);
    hooks.hasSingleActiveInstance.mockReturnValue(true);
    hooks.filterLoReourcesBasedOnResourceType.mockReturnValue([]);

    const overview = require('@utils/overview');
    overview.checkIsEnrolled.mockReturnValue(false);

    mockUseUserContext.mockReturnValue(defaultUserContext);

    const loUtils = require('@utils/lo-utils');
    loUtils.courseIsNotCrVcOrTimingEnabled.mockReturnValue(true);
    loUtils.disableStart.mockReturnValue(false);
    loUtils.isReattemptAllowed.mockReturnValue(true);
    loUtils.isRevisitAllowed.mockReturnValue(true);

    require('@utils/native-extensibility').getExtension.mockReturnValue(null);
    mockIsExtensionAllowed.mockReturnValue(false);

    const almHooks = require('../../../almLib/hooks');

    mockGetALMAccount.mockResolvedValue({
      id: 'account123',
      multiItemCartEnabled: false,
      enableECommerce: false,
      enableOffline: false,
      contentLocales: [],
      extensions: [],
    });

    const downloadUtils = require('@utils/mobileAppUtils/downloadUtils');
    downloadUtils.showDownloadButton.mockReturnValue(false);

    mockUseDeviceTypeContext.mockReturnValue({ isDesktop: true, isTablet: false, isMobile: false });
  });

  describe('Skills Section', () => {
    it('skills_nonEmpty_skillsSectionShown', () => {
      const skills = [
        { name: 'React', levelName: 'Intermediate', level: 'INTERMEDIATE', credits: 10 },
      ];
      const { container } = renderComponent({ skills });
      expect(container.querySelector('[data-automationid="skills-achieved"]')).toBeInTheDocument();
      expect(container.querySelector('[data-automationid="React"]')).toBeInTheDocument();
    });

    it('skills_empty_skillsSectionHidden', () => {
      const { container } = renderComponent({ skills: [] });
      expect(container.querySelector('[data-automationid="skills-achieved"]')).toBeNull();
    });
  });

  describe('Badge Section', () => {
    it('badge_withBadgeUrl_badgeSectionShown', () => {
      const { container } = renderComponent({
        badge: { badgeUrl: 'https://example.com/badge.png' },
      });
      expect(container.querySelector('[data-automationid="badgeUrl"]')).toBeInTheDocument();
    });

    it('badge_noBadgeUrl_badgeSectionHidden', () => {
      const { container } = renderComponent({ badge: { badgeUrl: '' } });
      expect(container.querySelector('[data-automationid="badgeUrl"]')).toBeNull();
    });
  });

  describe('Certification Sections', () => {
    it('certification_showsCertificationTypeSections', () => {
      renderComponent({ training: makeTraining({ loType: 'certification' }) });
      expect(screen.getByText('alm.overview.certification.type')).toBeInTheDocument();
      expect(screen.getByText('alm.overview.certification.validity')).toBeInTheDocument();
    });

    it('notCertification_certificationSectionsHidden', () => {
      renderComponent({ training: makeTraining({ loType: 'course' }) });
      expect(screen.queryByText('alm.overview.certification.type')).toBeNull();
      expect(screen.queryByText('alm.overview.certification.validity')).toBeNull();
    });
  });

  describe('Author Section', () => {
    it('showAuthorInfo_true_withAuthors_authorsShown', () => {
      renderComponent({
        training: makeTraining({ authorNames: ['John Doe'] }),
        showAuthorInfo: 'true',
      });
      expect(screen.getByText('John Doe')).toBeInTheDocument();
    });

    it('showAuthorInfo_false_authorsSectionHidden', () => {
      renderComponent({
        training: makeTraining({ authorNames: ['John Doe'] }),
        showAuthorInfo: 'false',
      });
      expect(screen.queryByText('John Doe')).toBeNull();
    });

    it('showAuthorInfo_true_noAuthorNames_authorsSectionHidden', () => {
      renderComponent({
        training: makeTraining({ authorNames: [] }),
        showAuthorInfo: 'true',
      });
      expect(screen.queryByText('alm.text.author(s)')).toBeNull();
    });
  });

  describe('Action Button', () => {
    it('notEnrolled_enrollable_enrollButtonShown', () => {
      renderComponent();
      // action=ENROLL_ACTION → button with actionText = formatMessage id
      expect(screen.getByText('alm.overview.button.enroll')).toBeInTheDocument();
    });

    it('courseNotEnrollable_notEnrolled_noEnrollButton', () => {
      // isCourse && !isCourseEnrollable && !isCourseEnrolled → action='' → no button
      renderComponent({ isCourseEnrollable: false, isCourseEnrolled: false });
      expect(screen.queryByText('alm.overview.button.enroll')).toBeNull();
    });
  });

  describe('Action memo — other enrollment/interest states', () => {
    // The `action` useMemo dispatches to a different button per enrollment.state /
    // progress combination. Only ENROLL_ACTION and '' were previously exercised; each
    // branch below is a distinct, previously-untested outcome of that same memo.
    //
    // getEnrollment(training, trainingInstance) is a pure derivation over those two
    // props: for a course (the default loType here) it's just `trainingInstance.enrollment`.
    // So instead of mocking a canned return value (a lower seam than necessary), restore
    // the real implementation and drive every state below through the `trainingInstance`
    // prop — the same seam the real app uses to reach this state.
    beforeEach(() => {
      require('@utils/hooks').getEnrollment.mockImplementation(
        jest.requireActual('@utils/hooks').getEnrollment
      );
    });

    it('enrollment.state=PENDING_APPROVAL → shows the disabled pending-approval button', () => {
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'PENDING_APPROVAL', progressPercent: 0 },
        }),
      });
      expect(screen.getByText('alm.overview.button.pendingApproval')).toBeInTheDocument();
    });

    it('enrollment.state=PENDING_ACCEPTANCE → shows the disabled pending-acceptance button', () => {
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'PENDING_ACCEPTANCE', progressPercent: 0 },
        }),
      });
      expect(screen.getByText('alm.overview.button.pendingAcceptance')).toBeInTheDocument();
    });

    it('enrollment.state=WAITING → shows the disabled waiting button', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'WAITING', progressPercent: 0 },
        }),
      });
      expect(screen.getByText('alm.overview.button.waiting')).toBeInTheDocument();
      expect(
        container.querySelector('[data-automationid="alm.overview.button.waiting"]')
      ).toBeDisabled();
    });

    it('enrollment.state=STARTED, progress<100 → shows the continue button', () => {
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'STARTED', progressPercent: 40 },
        }),
      });
      expect(screen.getByText('alm.overview.button.continue')).toBeInTheDocument();
    });

    it('enrollment.state=ENROLLED (not started), progress=0 → shows the start button', () => {
      // Must NOT be STARTED (that takes the CONTINUE branch first) to reach the
      // progressPercent===0 branch.
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'ENROLLED', progressPercent: 0 },
        }),
      });
      expect(screen.getByText('alm.overview.button.start')).toBeInTheDocument();
    });

    it('enrollment.state=COMPLETED (even with progress<100) → shows the revisit button', () => {
      // progressPercent deliberately != 100 so this isolates the `state === COMPLETED`
      // disjunct from the `trainingProgressPercent === 100` one — both independently
      // lead to REVISIT, and a test using progress=100 here wouldn't notice if the
      // state check broke.
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'COMPLETED', progressPercent: 50 },
        }),
      });
      expect(screen.getByText('alm.overview.button.revisit')).toBeInTheDocument();
    });

    it('flex-LP instance update pending → shows the update-enrollment button', () => {
      renderComponent({
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'ENROLLED', progressPercent: 50 },
        }),
        isFlexLPOrContainsFlexLP: true,
        courseInstanceMapping: { c1: { isInstanceUpdated: true } },
      });
      expect(screen.getByText('alm.overview.button.updateEnrollment')).toBeInTheDocument();
    });

    it('retired instance, register-interest disabled → shows the register-interest button', () => {
      // makeInstance() has no `enrollment` field, so getEnrollment's real derivation
      // returns undefined here — the same "no enrollment" state the app itself starts in.
      renderComponent({
        trainingInstance: makeInstance({ state: 'Retired' }),
        isRegisterInterestEnabled: false,
      });
      expect(document.querySelector('[data-automationid="registerInterest"]')).toBeInTheDocument();
    });

    it('retired instance, register-interest already enabled → shows the unregister-interest button', () => {
      renderComponent({
        trainingInstance: makeInstance({ state: 'Retired' }),
        isRegisterInterestEnabled: true,
      });
      expect(document.querySelector('[data-automationid="unregisterInterest"]')).toBeInTheDocument();
    });
  });

  describe('Start button disable logic (disableStartForCourse)', () => {
    // isButtonDisabled(), for action===START, reduces to disableStartForLo(training) once
    // prerequisites are satisfied (arePrerequisitesEnforcedAndCompleted defaults true,
    // hasPrerequisites defaults false — see top-of-file mocks). That in turn depends on
    // the CR/VC-first-module + order-enforced logic inside disableStartForCourse.
    //
    // filterLoReourcesBasedOnResourceType/disableStart/courseIsNotCrVcOrTimingEnabled are
    // all pure derivations over trainingInstance.loResources (disableStart also reads the
    // real clock, so fixtures use far-past/future dates rather than mocking time). Mocking
    // their return values directly can assert combinations the real functions could never
    // produce together (e.g. disableStart(firstModule)=false while
    // courseIsNotCrVcOrTimingEnabled — which itself calls the real disableStart per module
    // — is independently forced to a contradictory result). Restore the real
    // implementations and drive every case through trainingInstance.loResources instead.
    beforeEach(() => {
      const hooksReal = jest.requireActual('@utils/hooks');
      const loUtilsReal = jest.requireActual('@utils/lo-utils');
      require('@utils/hooks').getEnrollment.mockImplementation(hooksReal.getEnrollment);
      require('@utils/hooks').filterLoReourcesBasedOnResourceType.mockImplementation(
        hooksReal.filterLoReourcesBasedOnResourceType
      );
      require('@utils/lo-utils').disableStart.mockImplementation(loUtilsReal.disableStart);
      require('@utils/lo-utils').courseIsNotCrVcOrTimingEnabled.mockImplementation(
        loUtilsReal.courseIsNotCrVcOrTimingEnabled
      );
    });

    const renderStartAction = (loResources: any[], trainingOverrides: any = {}) =>
      renderComponent({
        training: makeTraining(trainingOverrides),
        trainingInstance: makeInstance({
          enrollment: { id: 'e1', state: 'ENROLLED', progressPercent: 0 },
          loResources,
        }),
      });

    it('order-enforced course, CR/VC first module not startable within 15 minutes → Start button disabled', () => {
      const { container } = renderStartAction(
        [
          {
            loResourceType: CONTENT,
            resourceType: 'Virtual Classroom',
            // >15 min in the future -> disableStart(firstModule) = true
            resources: [{ dateStart: '2099-01-01T00:00:00Z' }],
          },
          { loResourceType: CONTENT, resourceType: 'Elearning' },
        ],
        { isSubLoOrderEnforced: true }
      );

      expect(
        container.querySelector('[data-automationid="alm.overview.button.start"]')
      ).toBeDisabled();
    });

    it('order not enforced, every core-content module is a not-yet-open CR/VC session → Start button still disabled', () => {
      // Distinct from the previous test: isSubLoOrderEnforced=false skips the
      // first-module special case entirely and falls straight to the shared
      // `!courseIsNotCrVcOrTimingEnabled(...)` fallback, which is disabled only when
      // *every* core-content module is a CR/VC session that isn't launchable yet.
      const { container } = renderStartAction(
        [
          {
            loResourceType: CONTENT,
            resourceType: 'Virtual Classroom',
            resources: [{ dateStart: '2099-01-01T00:00:00Z' }],
          },
          {
            loResourceType: CONTENT,
            resourceType: 'Classroom',
            resources: [{ dateStart: '2099-01-01T00:00:00Z' }],
          },
        ],
        { isSubLoOrderEnforced: false }
      );

      expect(
        container.querySelector('[data-automationid="alm.overview.button.start"]')
      ).toBeDisabled();
    });

    it('a launchable course (single Elearning core-content module) → Start button enabled', () => {
      const { container } = renderStartAction(
        [{ loResourceType: CONTENT, resourceType: 'Elearning' }],
        { isSubLoOrderEnforced: false }
      );

      expect(
        container.querySelector('[data-automationid="alm.overview.button.start"]')
      ).not.toBeDisabled();
    });
  });

  describe('Start button disable logic — LP/cert dispatch (disableStartForLPOrCert)', () => {
    // disableStartForLo dispatches to disableStartForLPOrCert for a non-course loType.
    // disableStartForCourse's own internals (filterLoReourcesBasedOnResourceType,
    // courseIsNotCrVcOrTimingEnabled) are already exercised via real fixtures in the
    // describe above; here the goal is only the LP-level recursive dispatch itself, so
    // courseIsNotCrVcOrTimingEnabled is driven directly (seam 3 — mocking is justified
    // since building a full nested subLO.enrollment.loInstance.loResources fixture chain
    // would test disableStartForCourse a second time, not this dispatch).
    const renderLpStartAction = () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'ENROLLED', progressPercent: 0 });
      return renderComponent({
        training: makeTraining({
          loType: 'learningProgram',
          subLOs: [{ id: 'course-a', loType: 'course' }],
        }),
      });
    };

    it('single sub-course, launchable → Start button enabled', () => {
      require('@utils/lo-utils').courseIsNotCrVcOrTimingEnabled.mockReturnValue(true);
      const { container } = renderLpStartAction();

      expect(
        container.querySelector('[data-automationid="alm.overview.button.start"]')
      ).not.toBeDisabled();
    });

    it('single sub-course, not launchable → Start button disabled', () => {
      require('@utils/lo-utils').courseIsNotCrVcOrTimingEnabled.mockReturnValue(false);
      const { container } = renderLpStartAction();

      expect(
        container.querySelector('[data-automationid="alm.overview.button.start"]')
      ).toBeDisabled();
    });
  });

  describe('Revisit button disable logic (shouldDisableRevisit)', () => {
    // Reachable only via action===REVISIT (enrollment.state===COMPLETED or progress===100)
    // and a lastPlayedloResource resolved from trainingInstance.loResources.
    const renderRevisitAction = (reattemptAllowed: boolean, revisitAllowed: boolean) => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({
        id: 'e1',
        state: 'COMPLETED',
        progressPercent: 100,
        loResourceGrades: [{ id: 'resource-1_grade', dateStarted: '2024-01-01' }],
      });
      const loUtils = require('@utils/lo-utils');
      loUtils.isReattemptAllowed.mockReturnValue(reattemptAllowed);
      loUtils.isRevisitAllowed.mockReturnValue(revisitAllowed);

      return renderComponent({
        trainingInstance: makeInstance({
          loResources: [
            { id: 'resource-1', multipleAttemptEnabled: true, multipleAttempt: { maxAttemptCount: 3 } },
          ],
        }),
        lastPlayingLoResourceId: 'resource-1',
      });
    };

    it('last-played module has multiple attempts, reattempt and revisit both disallowed → Revisit button disabled', () => {
      const { container } = renderRevisitAction(false, false);

      expect(
        container.querySelector('[data-automationid="alm.overview.button.revisit"]')
      ).toBeDisabled();
    });

    it('last-played module has multiple attempts, revisit still allowed → Revisit button enabled', () => {
      const { container } = renderRevisitAction(false, true);

      expect(
        container.querySelector('[data-automationid="alm.overview.button.revisit"]')
      ).not.toBeDisabled();
    });
  });

  describe('Cart actions (addToCart / addToCartNative / buyNowNative)', () => {
    // isPricingEnabled = training.price && (getALMConfig().usageType === ADOBE_COMMERCE ||
    // learnerDesktopApp || learnerMobileApp). getALMConfig() itself is never mocked in this
    // file — it reads window.ALM.getALMConfig(), which returns this shared mockALMConfig
    // object — so it's mutated directly per test and restored after, the same seam the
    // real app uses to read config, not a mocked hook return value. account comes from the
    // real getALMAccount() effect (mockGetALMAccount), same pattern the "Download alert
    // gating" describe below already uses.
    const originalALMConfig = { ...mockALMConfig };
    afterEach(() => {
      Object.assign(mockALMConfig, originalALMConfig);
    });

    const renderCartAction = async (
      almConfigOverrides: any,
      propsOverrides: any = {},
      accountOverrides: any = {}
    ) => {
      Object.assign(mockALMConfig, almConfigOverrides);
      mockGetALMAccount.mockResolvedValue({
        id: 'account123',
        multiItemCartEnabled: false,
        enableECommerce: false,
        enableOffline: false,
        contentLocales: [],
        extensions: [],
        // computeIsSynced's separate getALMAccount()-driven effect (PrimeTrainingPageMetaData.tsx:1808-1822)
        // disables the cart button unless training.dateCreated <= this date.
        lastSyncedDateCreatedForMagento: '2099-01-01',
        ...accountOverrides,
      });
      const result = renderComponent({ training: makeTraining({ price: 10 }), ...propsOverrides });
      await act(async () => {}); // flush the getALMAccount effects that populate `account`/`isTrainingSynced`
      return result;
    };

    describe('addToCart (web checkout, ADOBE_COMMERCE)', () => {
      it('success → updates the cart badge and shows the success alert', async () => {
        const addToCartHandler = jest.fn(() => Promise.resolve({ error: null, totalQuantity: 3 }));
        await renderCartAction({ usageType: ADOBE_COMMERCE }, { addToCartHandler });

        fireEvent.click(screen.getByText('alm.addToCart'));
        await act(async () => {});

        expect(mockUpdateCart).toHaveBeenCalledWith(3);
        expect(mockAlmAlert).toHaveBeenCalledWith(true, 'alm.addedToCart', AlertType.success);
      });

      it('error mentioning "exceeds the maximum qty allowed" → shows the qty-specific error alert', async () => {
        const addToCartHandler = jest.fn(() =>
          Promise.resolve({ error: [{ message: 'exceeds the maximum qty allowed' }], totalQuantity: 0 })
        );
        await renderCartAction({ usageType: ADOBE_COMMERCE }, { addToCartHandler });

        fireEvent.click(screen.getByText('alm.addToCart'));
        await act(async () => {});

        expect(mockAlmAlert).toHaveBeenCalledWith(
          true,
          'alm.overview.added.to.cart.error',
          AlertType.error
        );
        expect(mockUpdateCart).not.toHaveBeenCalled();
      });

      it('error with an unrelated message → falls back to the generic error alert', async () => {
        const addToCartHandler = jest.fn(() =>
          Promise.resolve({ error: [{ message: 'some other failure' }], totalQuantity: 0 })
        );
        await renderCartAction({ usageType: ADOBE_COMMERCE }, { addToCartHandler });

        fireEvent.click(screen.getByText('alm.addToCart'));
        await act(async () => {});

        expect(mockAlmAlert).toHaveBeenCalledWith(
          true,
          'alm.addToCart.general.error',
          AlertType.error
        );
      });
    });

    describe('addToCartNative (learnerMobileApp, multi-item cart)', () => {
      it('success → fetches the cart and shows the success alert', async () => {
        const addToCartNativeHandler = jest.fn(() =>
          Promise.resolve({ redirectionUrl: '', error: null })
        );
        await renderCartAction(
          { learnerMobileApp: true },
          { addToCartNativeHandler },
          { multiItemCartEnabled: true }
        );

        fireEvent.click(screen.getByText('alm.addToCartNative'));
        await act(async () => {});

        expect(require('@utils/global').sendEvent).toHaveBeenCalledWith(ALM_FETCH_CART);
        expect(mockAlmAlert).toHaveBeenCalledWith(true, 'alm.addedToCart', AlertType.success);
      });

      it('error matching the already-added sentinel → shows the qty-specific error alert', async () => {
        const addToCartNativeHandler = jest.fn(() =>
          Promise.resolve({ redirectionUrl: '', error: [ERROR_ALREADY_ADDED] })
        );
        await renderCartAction(
          { learnerMobileApp: true },
          { addToCartNativeHandler },
          { multiItemCartEnabled: true }
        );

        fireEvent.click(screen.getByText('alm.addToCartNative'));
        await act(async () => {});

        expect(mockAlmAlert).toHaveBeenCalledWith(
          true,
          'alm.overview.added.to.cart.error',
          AlertType.error
        );
      });
    });

    describe('buyNowNative (learnerMobileApp, single-item cart)', () => {
      // window.parent === window by default in jsdom; swap in a plain mutable object per
      // test.rules.md's "mock browser APIs" guidance rather than letting the real
      // navigation assignment hit jsdom's unimplemented navigation handling.
      const withFakeWindowParent = (run: (fakeParent: { location: string }) => Promise<void>) => {
        const fakeParent = { location: '' };
        const originalParent = window.parent;
        Object.defineProperty(window, 'parent', { value: fakeParent, writable: true, configurable: true });
        return run(fakeParent).finally(() => {
          Object.defineProperty(window, 'parent', { value: originalParent, writable: true, configurable: true });
        });
      };

      it('success with a redirection URL → navigates window.parent to it', async () => {
        await withFakeWindowParent(async fakeParent => {
          const buyNowNativeHandler = jest.fn(() =>
            Promise.resolve({ redirectionUrl: 'https://checkout.example.com/pay', error: null })
          );
          await renderCartAction(
            { learnerMobileApp: true },
            { buyNowNativeHandler },
            { multiItemCartEnabled: false }
          );

          fireEvent.click(screen.getByText('alm.buyNowNative'));
          await act(async () => {});

          expect(fakeParent.location).toBe('https://checkout.example.com/pay');
        });
      });

      it('error → shows the generic error alert and does not navigate', async () => {
        await withFakeWindowParent(async fakeParent => {
          const buyNowNativeHandler = jest.fn(() =>
            Promise.resolve({ redirectionUrl: '', error: ['failed'] })
          );
          await renderCartAction(
            { learnerMobileApp: true },
            { buyNowNativeHandler },
            { multiItemCartEnabled: false }
          );

          fireEvent.click(screen.getByText('alm.buyNowNative'));
          await act(async () => {});

          expect(mockAlmAlert).toHaveBeenCalledWith(
            true,
            'alm.addToCart.general.error',
            AlertType.error
          );
          expect(fakeParent.location).toBe('');
        });
      });
    });
  });

  describe('Share menu (shareButtonHTML — mobile sticky popup)', () => {
    // shareButtonHTML() only renders inside the mobile sticky popup (isMobile &&
    // <ALMPopup isOpen={true}>...), the same seam the "Download alert gating" describe
    // below already uses for the same popup, including its console.error suppression for
    // the same unrelated formatMessage() noise from rendering that popup's other sections.
    let consoleErrorSpy: jest.SpyInstance;
    const originalHandleShareExternally = mockALMConfig.handleShareExternally;
    const originalParentPostMessage = window.parent.postMessage;

    beforeEach(() => {
      consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      mockUseDeviceTypeContext.mockReturnValue({ isDesktop: false, isTablet: false, isMobile: true });
      window.parent.postMessage = jest.fn();
    });
    afterEach(() => {
      consoleErrorSpy.mockRestore();
      mockALMConfig.handleShareExternally = originalHandleShareExternally;
      window.parent.postMessage = originalParentPostMessage;
    });

    const clickShareButton = () =>
      fireEvent.click(document.querySelector('[data-automationid="share"]')!.closest('button')!);

    it('handleShareExternally=false, click share → opens the popup with email/link actions', () => {
      renderComponent();
      clickShareButton();

      expect(screen.getByText('alm.text.shareViaEmail')).toBeInTheDocument();
      expect(screen.getByText('alm.text.shareLink')).toBeInTheDocument();
    });

    it('handleShareExternally=true, click share → posts a shareLoInTeams message instead of opening the menu', () => {
      mockALMConfig.handleShareExternally = true;
      renderComponent();
      clickShareButton();

      expect(window.parent.postMessage).toHaveBeenCalledWith(
        {
          eventType: 'shareLoInTeams',
          data: { url: window.location.href, name: 'Test Course', description: 'Test Desc' },
        },
        '*'
      );
      expect(screen.queryByText('alm.text.shareViaEmail')).not.toBeInTheDocument();
    });

    it('copyURL → writes the link to the clipboard, closes the menu, and shows a success alert', () => {
      jest.useFakeTimers();
      try {
        renderComponent();
        clickShareButton();
        fireEvent.click(screen.getByText('alm.text.shareLink').closest('button')!);

        expect(navigator.clipboard.writeText).toHaveBeenCalledWith('https://test.com');
        expect(screen.queryByText('alm.text.shareViaEmail')).not.toBeInTheDocument(); // menu closed
        expect(mockAlmAlert).toHaveBeenCalledWith(true, 'URL copied successfully', AlertType.success);
      } finally {
        jest.runOnlyPendingTimers();
        jest.useRealTimers();
      }
    });

    it('sendEmail → sets a mailto: link and closes the menu', () => {
      // Replace window.location wholesale (same technique as
      // PrimeTrainingOverviewHeader.spec.tsx's equivalent test) so the mailto: assignment
      // doesn't hit jsdom's real, unimplemented navigation handling — restored in
      // `finally` so later describes' window.location.hash-based tests are unaffected.
      const originalLocation = window.location;
      delete (window as any).location;
      (window as any).location = { href: '' };
      try {
        renderComponent();
        clickShareButton();
        fireEvent.click(screen.getByText('alm.text.shareViaEmail').closest('button')!);

        expect(window.location.href).toContain('mailto:');
        expect(screen.queryByText('alm.text.shareViaEmail')).not.toBeInTheDocument();
      } finally {
        (window as any).location = originalLocation;
      }
    });
  });

  describe('Preview Button', () => {
    it('previewEnabled_hasPreview_notEnrolled_previewButtonShown', () => {
      const { container } = renderComponent({
        isPreviewEnabled: true,
        training: makeTraining({ hasPreview: true }),
      });
      expect(container.querySelector('[data-automationid="preview"]')).toBeInTheDocument();
    });

    it('previewDisabled_previewButtonHidden', () => {
      const { container } = renderComponent({ isPreviewEnabled: false });
      expect(container.querySelector('[data-automationid="preview"]')).toBeNull();
    });

    it('previewEnabled_courseEnrolled_previewButtonHidden', () => {
      const overview = require('@utils/overview');
      overview.checkIsEnrolled.mockReturnValue(true);
      const { container } = renderComponent({
        isPreviewEnabled: true,
        training: makeTraining({ hasPreview: true, enrollment: { id: 'e1', state: 'STARTED' } }),
      });
      expect(container.querySelector('[data-automationid="preview"]')).toBeNull();
    });
  });

  describe('Bookmark Button', () => {
    it('enrollable_bookmarkButtonShown', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[data-automationid="bookmark-status"]')).toBeInTheDocument();
    });

    it('courseNotEnrollable_bookmarkButtonHidden', () => {
      const { container } = renderComponent({
        isCourseEnrollable: false,
        isCourseEnrolled: false,
      });
      expect(container.querySelector('[data-automationid="bookmark-status"]')).toBeNull();
    });

    it('bookmarkClick_callsUpdateBookMarkWithToggledValue', () => {
      const updateBookMark = jest.fn(() => Promise.resolve());
      const { container } = renderComponent({ updateBookMark });
      const bookmarkButton = container
        .querySelector('[data-automationid="bookmark-status"]')
        ?.closest('button') as HTMLElement;
      fireEvent.click(bookmarkButton);
      // training.isBookmarked = false → toggles to true
      expect(updateBookMark).toHaveBeenCalledWith(true, 'course1');
    });
  });

  describe('Unenroll Button', () => {
    it('enrolled_unenrollAllowed_notCompleted_unenrollButtonShown', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED', progressPercent: 50 });
      renderComponent({ training: makeTraining({ unenrollmentAllowed: true }) });
      expect(screen.getByText('alm.text.unenroll.course')).toBeInTheDocument();
    });

    it('notEnrolled_unenrollButtonHidden', () => {
      // getEnrollment returns null by default → canUnenroll=false
      renderComponent();
      expect(screen.queryByText('alm.text.unenroll.course')).toBeNull();
    });

    it('enrolled_completed_unenrollButtonHidden', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'COMPLETED', progressPercent: 100 });
      renderComponent({ training: makeTraining({ unenrollmentAllowed: true }) });
      expect(screen.queryByText('alm.text.unenroll.course')).toBeNull();
    });
  });

  describe('Unenroll click → confirmation dialog (unEnrollConfirmationClickHandler)', () => {
    const confirmAction = async () => {
      const primaryAction = mockConfirmationAlert.mock.calls[0][4];
      await act(async () => {
        await primaryAction();
      });
    };

    it('default course (no multi-instance, no pricing) → opens the standard confirmation copy', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED', progressPercent: 50 });
      renderComponent({ training: makeTraining({ unenrollmentAllowed: true }) });

      fireEvent.click(screen.getByText('alm.text.unenroll.course'));

      expect(mockConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        expect.anything(),
        'Yes',
        'No',
        expect.any(Function)
      );
      const confirmationMessage = mockConfirmationAlert.mock.calls[0][1];
      expect(confirmationMessage.props.dangerouslySetInnerHTML.__html).toContain(
        'Are you sure you want to continue?'
      );
    });

    it('unenrolling a priced course (isPricingEnabled) → uses the refund-info confirmation copy', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED', progressPercent: 50 });
      mockALMConfig.usageType = ADOBE_COMMERCE;
      try {
        renderComponent({ training: makeTraining({ unenrollmentAllowed: true, price: 10 }) });
        fireEvent.click(screen.getByText('alm.text.unenroll.course'));

        const confirmationMessage = mockConfirmationAlert.mock.calls[0][1];
        expect(confirmationMessage.props.dangerouslySetInnerHTML.__html).toContain(
          'receive a refund'
        );
      } finally {
        mockALMConfig.usageType = 'SELF';
      }
    });

    it('confirming → calls unEnrollmentHandler, shows the success alert, and cleans up offline content', async () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED', progressPercent: 50 });
      const unEnrollmentHandler = jest.fn(() => Promise.resolve());
      renderComponent({ training: makeTraining({ unenrollmentAllowed: true }), unEnrollmentHandler });

      fireEvent.click(screen.getByText('alm.text.unenroll.course'));
      await confirmAction();

      expect(unEnrollmentHandler).toHaveBeenCalledWith({ enrollmentId: 'e1', isFlexLp: false });
      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'succMsg.learner.course.unenroll',
        AlertType.success
      );
      expect(
        require('@utils/mobileAppUtils/downloadUtils').deleteDownloadedContentForTraining
      ).toHaveBeenCalled();
    });

    it('confirming when unEnrollmentHandler rejects → shows the error alert', async () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED', progressPercent: 50 });
      const unEnrollmentHandler = jest.fn(() => Promise.reject(new Error('unenroll failed')));
      renderComponent({ training: makeTraining({ unenrollmentAllowed: true }), unEnrollmentHandler });

      fireEvent.click(screen.getByText('alm.text.unenroll.course'));
      await confirmAction();

      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'errMsg.learner.course.unenroll',
        AlertType.error
      );
    });
  });

  describe('Enroll click → instance-switch / multi-enrollment confirmation (handleEnrollment dispatch)', () => {
    // handleEnrollment's `hasMultipleInstances && primaryEnrollment` branch is reached when
    // the learner (enrolled via training.enrollment, on a *different* instance than the one
    // being viewed) clicks the enroll button on a training with multiple active instances.
    // trainingInstance.enrollment stays unset so the `action` memo's getEnrollment() derivation
    // still resolves to ENROLL_ACTION (see the getEnrollment seam note on "Action memo" above) —
    // training.enrollment (primaryEnrollment) is the separate, real seam this branch reads.
    it('instance-switch enabled, enrolled on another instance, click enroll → opens the instance-switch confirmation', async () => {
      const hooks = require('@utils/hooks');
      hooks.hasSingleActiveInstance.mockReturnValue(false); // hasMultipleInstances = true

      renderComponent({
        training: makeTraining({
          instanceSwitchEnabled: true,
          enrollment: {
            id: 'e1',
            state: 'ENROLLED',
            progressPercent: 20,
            loInstance: { id: 'other-instance', localizedMetadata: [{ name: 'Other Instance' }] },
          },
        }),
      });

      fireEvent.click(screen.getByText('alm.overview.button.enroll'));
      await act(async () => {});

      expect(mockConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        'alm.instance.switch.confirmation',
        'alm.overview.confirm',
        'alm.overview.cancel',
        expect.any(Function)
      );
    });

    it('multi-enrollment enabled (instance-switch off), enrolled on another instance, click enroll → opens the multi-enrollment confirmation', async () => {
      const hooks = require('@utils/hooks');
      hooks.hasSingleActiveInstance.mockReturnValue(false);

      renderComponent({
        training: makeTraining({
          instanceSwitchEnabled: false,
          multienrollmentEnabled: true,
          enrollment: {
            id: 'e1',
            state: 'ENROLLED',
            progressPercent: 20,
            loInstance: { id: 'other-instance', localizedMetadata: [{ name: 'Other Instance' }] },
          },
        }),
      });

      fireEvent.click(screen.getByText('alm.overview.button.enroll'));
      await act(async () => {});

      expect(mockConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        'alm.multi.enrollment.confirmation',
        'alm.overview.confirm',
        'alm.overview.cancel',
        expect.any(Function)
      );
    });
  });

  describe('Flex-LP enrollment engine (handleEnrollment isFlexLPOrContainsFlexLP branch)', () => {
    const confirmEnrollment = async () => {
      const primaryAction = mockConfirmationAlert.mock.calls[0][4];
      await act(async () => {
        await primaryAction();
      });
    };

    it('click enroll on a flex-LP → opens the flex-LP confirmation with flexLpEnrollmentHandler as the primary action', async () => {
      renderComponent({ isFlexLPOrContainsFlexLP: true });

      fireEvent.click(screen.getByText('alm.overview.button.enroll'));
      await act(async () => {});

      expect(mockConfirmationAlert).toHaveBeenCalledWith(
        'Proceed with enrollment',
        expect.anything(),
        'alm.overview.button.enroll',
        'alm.overview.cancel',
        expect.any(Function)
      );
    });

    it('confirming with an empty courseInstanceMapping → enrolls directly via enrollmentHandler (empty flex-LP request)', async () => {
      const enrollmentHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));
      renderComponent({ isFlexLPOrContainsFlexLP: true, enrollmentHandler });

      fireEvent.click(screen.getByText('alm.overview.button.enroll'));
      await act(async () => {});
      await confirmEnrollment();

      expect(enrollmentHandler).toHaveBeenCalledWith({
        id: 'course1',
        instanceId: 'instance1',
        allowMultiEnrollment: false,
      });
      // No course was left unenrolled, so the failure alert must not fire a second time.
      expect(mockConfirmationAlert).toHaveBeenCalledTimes(1);
    });

    it('confirming when a mapped course disallows an instance switch → shows the flex-LP enrollment-failed alert', async () => {
      renderComponent({
        isFlexLPOrContainsFlexLP: true,
        training: makeTraining({
          subLOs: [{ id: 'course-a', loType: 'course' }],
        }),
        courseInstanceMapping: {
          'course-a': { name: 'Course A', instanceId: 'inst-a', isInstanceSwitchAllowed: false },
        },
      });

      fireEvent.click(screen.getByText('alm.overview.button.enroll'));
      await act(async () => {});
      await confirmEnrollment();

      expect(mockConfirmationAlert).toHaveBeenCalledTimes(2);
      const [title, , okLabel, , , , variant] = mockConfirmationAlert.mock.calls[1];
      expect(title).toBe('alm.flexlp.text.unsuccess.enrollment');
      expect(okLabel).toBe('alm.community.ok.label');
      expect(variant).toBe('error');
    });
  });

  describe('Completion Deadline', () => {
    it('completionDeadline_present_deadlineSectionShown', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ completionDeadline: '2025-12-31T23:59:59Z' }),
      });
      expect(
        container.querySelector('[data-automationid^="completion-deadline-info"]')
      ).toBeInTheDocument();
    });

    it('completionDeadline_absent_deadlineSectionHidden', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ completionDeadline: null }),
      });
      expect(container.querySelector('[data-automationid^="completion-deadline-info"]')).toBeNull();
    });
  });

  describe('Completion status (showCompletionStatus)', () => {
    // isEnrolled = checkIsEnrolled(enrollment) is a pure function of `enrollment` alone
    // (utils/overview.ts) — restore its real implementation here and drive isEnrolled
    // through the enrollment object (via getEnrollment), rather than a canned boolean.
    beforeEach(() => {
      require('@utils/overview').checkIsEnrolled.mockImplementation(
        jest.requireActual('@utils/overview').checkIsEnrolled
      );
    });

    it('mandatoryModulesCount > 0 (loResourceCompletionCount) → shows the mandatory-module-required block', () => {
      renderComponent({ training: makeTraining({ loResourceCompletionCount: 2 }) });
      expect(screen.getByText('alm.minimum.module.required')).toBeInTheDocument();
    });

    it('mandatoryModulesCount === 0 → hides the mandatory-module-required block', () => {
      renderComponent({ training: makeTraining({ loResourceCompletionCount: 0 }) });
      expect(screen.queryByText('alm.minimum.module.required')).not.toBeInTheDocument();
    });

    it('enrolled course with a completed core-content grade → shows the completion-status count (loResourceGrades branch)', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({
        state: 'STARTED', // any non-pending/waiting state — checkIsEnrolled's real logic
        loResourceGrades: [
          { completed: true, loResource: { loResourceType: CONTENT } },
          { completed: false, loResource: { loResourceType: CONTENT } },
        ],
      });
      renderComponent();
      expect(screen.getByText('alm.catalog.card.completion.status')).toBeInTheDocument();
    });

    it('not enrolled → hides the completion-status count even with mandatoryModulesCount set', () => {
      renderComponent({ training: makeTraining({ loResourceCompletionCount: 2 }) });
      expect(screen.queryByText('alm.catalog.card.completion.status')).not.toBeInTheDocument();
      expect(screen.getByText('alm.minimum.module.required')).toBeInTheDocument(); // unaffected by isEnrolled
    });

    it('learning program with completed sub-LOs → shows the completion-status count (subLOs branch, distinct from the course loResourceGrades branch)', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ state: 'STARTED' });
      renderComponent({
        training: makeTraining({
          loType: 'learningProgram',
          subLOs: [
            { enrollment: { state: 'COMPLETED' } },
            { enrollment: { state: 'STARTED', progressPercent: 40 } },
          ],
        }),
      });
      expect(screen.getByText('alm.catalog.card.completion.status')).toBeInTheDocument();
    });

    it('learning program with an alternate-completed sub-LO (account alternateCompletionEnabled) → shows the alternate-completed count', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ state: 'STARTED' });
      mockUseUserContext.mockReturnValue({
        user: {
          ...defaultUserContext.user,
          account: { ...defaultUserContext.user.account, alternateCompletionEnabled: true } as any,
        },
      });
      renderComponent({
        training: makeTraining({
          loType: 'learningProgram',
          subLOs: [
            { isAlternateComplete: true, enrollment: { state: 'STARTED' } },
            { isAlternateComplete: false, enrollment: { state: 'COMPLETED' } },
          ],
        }),
      });
      expect(screen.getByText('alm.catalog.filter.completedViaAlternate')).toBeInTheDocument();
    });
  });

  describe('Who Should Attend', () => {
    it('whoShouldTake_nonEmpty_sectionShown', () => {
      renderComponent({
        training: makeTraining({ whoShouldTake: ['Developers', 'Designers'] }),
      });
      expect(screen.getByText('Developers, Designers')).toBeInTheDocument();
    });

    it('whoShouldTake_absent_sectionHidden', () => {
      renderComponent({ training: makeTraining({ whoShouldTake: undefined }) });
      expect(screen.queryByText('alm.overview.who.should.attend')).toBeNull();
    });
  });

  describe('Deep Link Auto-Play (enrollViaModuleClick with isAutoPlay)', () => {
    it('isAutoPlay_enrollOnClickFalse_enrollmentCalledWithoutDialog', async () => {
      const mockSetEnrollViaModuleClick = jest.fn();
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));

      renderComponent({
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        setEnrollViaModuleClick: mockSetEnrollViaModuleClick,
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: true,
      });

      await act(async () => {});
      expect(mockEnrollHandler).toHaveBeenCalled();
    });

    it('isAutoPlay_courseNotEnrollable_enrollmentNotCalled', () => {
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));

      renderComponent({
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: false,
      });

      expect(mockEnrollHandler).not.toHaveBeenCalled();
    });

    it('enrollViaModuleClickNoId_enrollmentNotCalled', () => {
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));

      renderComponent({
        enrollViaModuleClick: {},
        enrollmentHandler: mockEnrollHandler,
      });

      expect(mockEnrollHandler).not.toHaveBeenCalled();
    });

    it('isAutoPlay_enrollmentError_enrollViaModuleClickCleared', async () => {
      const mockSetEnrollViaModuleClick = jest.fn();
      const mockEnrollHandler = jest.fn(() => Promise.reject(new Error('enrollment_failed')));

      renderComponent({
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        setEnrollViaModuleClick: mockSetEnrollViaModuleClick,
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: true,
      });

      await act(async () => {});
      expect(mockSetEnrollViaModuleClick).toHaveBeenCalledWith([]);
    });

    it('retiredInstance_isAutoPlay_enrollmentNotCalled', () => {
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));

      renderComponent({
        trainingInstance: {
          ...defaultProps.trainingInstance,
          state: 'Retired',
        },
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: false,
      });

      expect(mockEnrollHandler).not.toHaveBeenCalled();
    });
  });

  describe('Deep Link URL cleanup after enrollment (enrollViaModuleClick)', () => {
    afterEach(() => {
      window.location.hash = '';
    });

    it('isAutoPlay_enrollmentSuccess_playerLaunchedAndUrlCleaned', async () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=resource1';
      const mockLaunchPlayerHandler = jest.fn();
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));
      const overview = require('@utils/overview');
      overview.checkIsEnrolled.mockReturnValue(true);

      renderComponent({
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        launchPlayerHandler: mockLaunchPlayerHandler,
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: true,
      });

      await act(async () => {});

      expect(mockLaunchPlayerHandler).toHaveBeenCalledWith({
        id: 'course1',
        moduleId: 'resource1',
        trainingInstanceId: 'instance1',
        isMultienrolled: false,
        isAutoPlay: true,
      });
      expect(overview.notifyParentToCleanModuleParams).toHaveBeenCalled();
    });

    it('isAutoPlay_noModuleIdInHash_notifyParentCalled', async () => {
      // notifyParentToCleanModuleParams always fires when isAutoPlay=true, even if iframe hash has no moduleId.
      // The outer Ember URL may still have moduleId and needs to be cleaned.
      window.location.hash = '#/course/12345/instance/67890';
      const mockEnrollHandler = jest.fn(() => Promise.resolve({ id: 'enrollment1' }));
      const overview = require('@utils/overview');
      overview.checkIsEnrolled.mockReturnValue(true);

      renderComponent({
        enrollViaModuleClick: {
          id: 'course1',
          moduleId: 'resource1',
          instanceId: 'instance1',
          isMultienrolled: false,
          isAutoPlay: true,
        },
        enrollmentHandler: mockEnrollHandler,
        isCourseEnrollable: true,
      });

      await act(async () => {});

      expect(overview.notifyParentToCleanModuleParams).toHaveBeenCalled();
    });
  });

  describe('Download alert gating (downloadInitiatedRef)', () => {
    const trainingId = 'course1';

    // Rendering the mobile sticky popup exercises real formatMessage() calls
    // (share/sync copy) for which IntlProvider has no messages loaded; that's
    // expected noise here and unrelated to what these tests assert.
    let consoleErrorSpy: jest.SpyInstance;
    beforeEach(() => {
      consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    });
    afterEach(() => {
      consoleErrorSpy.mockRestore();
    });

    const renderWithDownloadButton = async (initialDownloadProgress: any[] = []) => {
      // downloadButtonDisplay() is only rendered inside the mobile sticky popup.
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isTablet: false,
        isMobile: true,
      });

      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'enrollment1', state: 'ENROLLED' });

      mockGetALMAccount.mockResolvedValue({
        id: 'account123',
        multiItemCartEnabled: false,
        enableECommerce: false,
        enableOffline: true,
        contentLocales: [],
        extensions: [],
      });

      const downloadUtils = require('@utils/mobileAppUtils/downloadUtils');
      downloadUtils.showDownloadButton.mockReturnValue(true);

      const store = createDownloadTestStore({
        appMode: AppMode.INSIDEAPP,
        downloadProgress: initialDownloadProgress,
      });

      const result = renderComponent({ training: makeTraining({ id: trainingId }) }, store);
      // Flush the getALMAccount effect so `account.enableOffline` takes effect.
      await act(async () => {});

      return { ...result, store };
    };

    const setDownloadProgress = (store: any, downloadProgress: any[]) => {
      act(() => {
        store.dispatch({ type: 'SET_APP_STATE', payload: { downloadProgress } });
      });
    };

    it('downloadCompleted_userInitiated_successAlertShown', async () => {
      const { container, store } = await renderWithDownloadButton([]);

      const downloadButton = container.querySelector(
        '[data-automationid="download-lo"]'
      ) as HTMLElement;
      expect(downloadButton).toBeInTheDocument();

      fireEvent.click(downloadButton);
      await act(async () => {});

      setDownloadProgress(store, [
        { loId: trainingId, downloadStatus: DownloadStatus.COMPLETED, downloadProgressValue: 100 },
      ]);

      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'alm.download.completed',
        AlertType.success
      );
    });

    it('downloadFailed_userInitiated_errorAlertShown', async () => {
      const { container, store } = await renderWithDownloadButton([]);

      const downloadButton = container.querySelector(
        '[data-automationid="download-lo"]'
      ) as HTMLElement;
      fireEvent.click(downloadButton);
      await act(async () => {});

      setDownloadProgress(store, [
        { loId: trainingId, downloadStatus: DownloadStatus.FAILED, downloadProgressValue: 0 },
      ]);

      expect(mockAlmAlert).toHaveBeenCalledWith(true, 'alm.download.failed', AlertType.error);
    });

    it('downloadAlreadyCompleted_notUserInitiated_alertNotShown', async () => {
      // Revisiting a training whose download already completed in a previous
      // session: downloadProgress is COMPLETED from the very first render.
      await renderWithDownloadButton([
        { loId: trainingId, downloadStatus: DownloadStatus.COMPLETED, downloadProgressValue: 100 },
      ]);

      expect(mockAlmAlert).not.toHaveBeenCalled();
    });

    it('downloadProgressChangesExternally_notUserInitiated_alertNotShown', async () => {
      // Someone/something else drives downloadProgress from STARTED to COMPLETED
      // without this component instance ever calling startDownload.
      const { store } = await renderWithDownloadButton([
        { loId: trainingId, downloadStatus: DownloadStatus.STARTED, downloadProgressValue: 40 },
      ]);

      setDownloadProgress(store, [
        { loId: trainingId, downloadStatus: DownloadStatus.COMPLETED, downloadProgressValue: 100 },
      ]);

      expect(mockAlmAlert).not.toHaveBeenCalled();
    });
  });

  describe('Supplementary resources', () => {
    it('rendersLinkIconForExternalAndDownloadIconForLocalResources', () => {
      const hooks = require('@utils/hooks');
      hooks.getEnrollment.mockReturnValue({ id: 'e1', state: 'STARTED' });

      const training = makeTraining({
        supplementaryResources: [
          { name: 'External Doc', isExternalUrl: true, location: 'http://ext.com', id: 'r1' },
          { name: 'Local Doc', isExternalUrl: false, location: 'local.pdf', id: 'r2' },
        ],
      });

      renderComponent({ training });

      expect(document.querySelector('[data-automationid="External Doc"]')).not.toBeNull();
      expect(document.querySelector('[data-automationid="Local Doc"]')).not.toBeNull();
    });
  });

  describe('Recommendations / job-aids / alternate-languages / native-extensions / instance-configuration sections', () => {
    describe('Job aids (showJobAidsForLO)', () => {
      it('course with supplementary LOs → shows the job-aids section', () => {
        renderComponent({ training: makeTraining({ supplementaryLOs: [{ id: 'jobaid-1' }] }) });
        expect(screen.getByText('alm.training.jobAid')).toBeInTheDocument();
      });

      it('learning program with a sub-LO that has its own supplementaryLOs → shows the job-aids section', () => {
        renderComponent({
          training: makeTraining({ loType: 'learningProgram', subLOs: [{ supplementaryLOs: [] }] }),
        });
        expect(screen.getByText('alm.training.jobAid')).toBeInTheDocument();
      });

      it('course with no supplementary LOs → hides the job-aids section', () => {
        renderComponent({ training: makeTraining({ supplementaryLOs: [] }) });
        expect(screen.queryByText('alm.training.jobAid')).not.toBeInTheDocument();
      });
    });

    describe('Supplementary resources render-gate (showLOResources)', () => {
      it('no supplementary resources → hides the resources section entirely', () => {
        renderComponent({ training: makeTraining({ supplementaryResources: [] }) });
        expect(screen.queryByText('Resources')).not.toBeInTheDocument();
      });
    });

    describe('Alternate languages (showAlternateLanguages)', () => {
      it('alternateLanguages resolves to a non-empty list → shows each language', async () => {
        renderComponent({ alternateLanguages: Promise.resolve(['English', 'Spanish']) });
        await act(async () => {});

        expect(
          document.querySelector('[data-automationid="alternate-languages-available"]')
        ).toBeInTheDocument();
        expect(screen.getByText('English')).toBeInTheDocument();
        expect(screen.getByText('Spanish')).toBeInTheDocument();
      });

      it('alternateLanguages resolves empty (default) → hides the section', async () => {
        renderComponent();
        await act(async () => {});

        expect(
          document.querySelector('[data-automationid="alternate-languages-available"]')
        ).toBeNull();
      });
    });

    describe('Native extensions (showNativeExtensions)', () => {
      it('an allowed overview extension is available → shows its label', async () => {
        const nativeExt = require('@utils/native-extensibility');
        nativeExt.getExtension.mockReturnValue({ localizedMetadata: [{ label: 'My Extension' }] });
        mockIsExtensionAllowed.mockReturnValue(true);

        renderComponent();
        await act(async () => {});

        expect(screen.getByText('My Extension')).toBeInTheDocument();
      });

      it('no allowed overview extension (default) → hides the native-extensions section', async () => {
        renderComponent();
        await act(async () => {});

        expect(
          screen.queryByText('alm.extension.overview.other.details')
        ).not.toBeInTheDocument();
      });
    });

    describe('Instance configuration (showInstanceConfiguration)', () => {
      it('multiple active instances (course) → shows the instance-configuration block with the instance name', () => {
        const hooks = require('@utils/hooks');
        hooks.hasSingleActiveInstance.mockReturnValue(false);
        renderComponent({
          trainingInstance: makeInstance({ localizedMetadata: [{ name: 'Spring Cohort' }] }),
        });

        expect(document.querySelector('[data-automationid="instance-name"]')).toBeInTheDocument();
        expect(screen.getByText('Spring Cohort')).toBeInTheDocument();
      });

      it('a single active instance → hides the instance-configuration block', () => {
        renderComponent();
        expect(document.querySelector('[data-automationid="instance-name"]')).toBeNull();
      });
    });
  });

  describe('Delete personalized path', () => {
    // isCreatedByCurrentUser = isPersonalizedPath && training.createdByUserId === user?.id
    // (mocked user.id is 'user123' — see userContextProvider mock above).
    const ownedPathTraining = () =>
      makeTraining({ loType: 'personalizedPath', createdByUserId: 'user123' });

    // almConfirmationAlert (mockConfirmationAlert) is a bare jest.fn(): calling it only
    // records the call, it does not invoke the primary-action callback itself. Grab that
    // callback (5th arg) from the mock's captured call and invoke it directly to simulate
    // the user confirming the dialog.
    const confirmDelete = async () => {
      const primaryAction = mockConfirmationAlert.mock.calls[0][4];
      await act(async () => {
        await primaryAction();
      });
    };

    it('does not render the delete-path button for a personalized path the current user did not create', () => {
      const training = makeTraining({ loType: 'personalizedPath', createdByUserId: 'someone-else' });
      renderComponent({ training, deletePersonalizedPathHandler: jest.fn() });

      expect(document.querySelector('[data-automationid="delete-path"]')).toBeNull();
    });

    it('opens a confirmation dialog with the delete copy when the delete-path button is clicked', () => {
      renderComponent({ training: ownedPathTraining(), deletePersonalizedPathHandler: jest.fn() });

      fireEvent.click(document.querySelector('[data-automationid="delete-path"]')!);

      expect(mockConfirmationAlert).toHaveBeenCalledWith(
        'alm.personalizedPath.delete.confirmation.title',
        'alm.personalizedPath.delete.confirmation.message',
        'alm.personalizedPath.delete.button',
        'alm.overview.cancel',
        expect.any(Function)
      );
    });

    it('deletes the path, shows a success alert, and navigates home after confirming', async () => {
      jest.useFakeTimers();
      const deletePersonalizedPathHandler = jest.fn().mockResolvedValue(undefined);
      renderComponent({ training: ownedPathTraining(), deletePersonalizedPathHandler });

      fireEvent.click(document.querySelector('[data-automationid="delete-path"]')!);
      await confirmDelete();

      expect(deletePersonalizedPathHandler).toHaveBeenCalledWith('course1');
      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'alm.personalizedPath.delete.success',
        AlertType.success
      );
      expect(mockNavigateToHomePage).not.toHaveBeenCalled();

      act(() => {
        jest.advanceTimersByTime(300);
      });
      expect(mockNavigateToHomePage).toHaveBeenCalledTimes(1);

      jest.useRealTimers();
    });

    it('shows an error alert and does not navigate when the delete request fails', async () => {
      jest.useFakeTimers();
      const deletePersonalizedPathHandler = jest.fn().mockRejectedValue(new Error('network error'));
      renderComponent({ training: ownedPathTraining(), deletePersonalizedPathHandler });

      fireEvent.click(document.querySelector('[data-automationid="delete-path"]')!);
      await confirmDelete();

      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'alm.personalizedPath.delete.error',
        AlertType.error
      );

      act(() => {
        jest.advanceTimersByTime(300);
      });
      expect(mockNavigateToHomePage).not.toHaveBeenCalled();

      jest.useRealTimers();
    });
  });
});
