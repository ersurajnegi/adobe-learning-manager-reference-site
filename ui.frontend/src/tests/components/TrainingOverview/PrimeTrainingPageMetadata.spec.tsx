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
import { CONTENT } from '@utils/constants';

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
  },
  writable: true,
  configurable: true,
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

jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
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
  }),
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
  isReattemptAllowed: () => true,
  isRevisitAllowed: () => true,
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
  getExtension: () => null,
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

    const loUtils = require('@utils/lo-utils');
    loUtils.courseIsNotCrVcOrTimingEnabled.mockReturnValue(true);
    loUtils.disableStart.mockReturnValue(false);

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
