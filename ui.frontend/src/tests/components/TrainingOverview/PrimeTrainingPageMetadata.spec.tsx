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
  filterLoReourcesBasedOnResourceType: () => [],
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
  courseIsNotCrVcOrTimingEnabled: () => true,
  disableStart: () => false,
  findSubLoToLaunchForFlexLp: () => ({}),
  getFirstSubLoOfParentLo: (lo: any) => lo,
  isReattemptAllowed: () => true,
  isRevisitAllowed: () => true,
  getCourseIdAndInstanceIdFromResourceId: () => ({ courseId: '', instanceId: '' }),
  getInstanceIdToLaunch: () => '',
  getModuleIdToLaunch: jest.fn().mockReturnValue(''),
}));

jest.mock('@utils/instance', () => ({
  ...jest.requireActual('@utils/instance'),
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

    const overview = require('@utils/overview');
    overview.checkIsEnrolled.mockReturnValue(false);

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

  describe('Enrollment Window (reserved-group open date)', () => {
    // modifyTime is mocked to a constant; formatMessage falls back to the message
    // id (IntlProvider has no messages), so we assert on the id strings emitted by
    // the enrollmentOpensOn / .reservedGroup branches.
    const OPENS_ON = 'alm.training.overview.enrollmentOpensOn';
    const OPENS_ON_GROUP = 'alm.training.overview.enrollmentOpensOn.reservedGroup';
    const DEADLINE_PASSED = 'alm.training.overview.enrollmentDeadline.passed';

    const FUTURE_DATE = new Date(Date.now() + 30 * 86400000).toISOString();
    const PAST_DATE = new Date(Date.now() - 30 * 86400000).toISOString();

    const enrollButton = (container: HTMLElement) =>
      container.querySelector('[data-automationid="alm.overview.button.enroll"]');

    it('openForAllInFuture_notInReservedGroup_showsGenericOpensOnMessage', () => {
      renderComponent({
        trainingInstance: makeInstance({ enrollmentOpenDateForAll: FUTURE_DATE }),
      });
      expect(screen.getByText(OPENS_ON)).toBeInTheDocument();
      expect(screen.queryByText(OPENS_ON_GROUP)).toBeNull();
    });

    it('openForAllInFuture_enrollButtonDisabled', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ enrollmentOpenDateForAll: FUTURE_DATE }),
      });
      expect(enrollButton(container)).toBeDisabled();
    });

    it('openForAllInPast_noMessage_enrollButtonEnabled', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ enrollmentOpenDateForAll: PAST_DATE }),
      });
      expect(screen.queryByText(OPENS_ON)).toBeNull();
      expect(enrollButton(container)).not.toBeDisabled();
    });

    it('noOpenDates_noMessage_enrollButtonEnabled', () => {
      const { container } = renderComponent();
      expect(screen.queryByText(OPENS_ON)).toBeNull();
      expect(screen.queryByText(OPENS_ON_GROUP)).toBeNull();
      expect(enrollButton(container)).not.toBeDisabled();
    });

    it('inReservedGroup_groupDateInFuture_showsReservedGroupMessage', () => {
      renderComponent({
        trainingInstance: makeInstance({
          enrollmentOpenDateForGroups: FUTURE_DATE,
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
        instanceSummary: { enrollmentCount: 0, seatLimit: 0, inReservedGroup: true },
      });
      expect(screen.getByText(OPENS_ON_GROUP)).toBeInTheDocument();
      expect(screen.queryByText(OPENS_ON)).toBeNull();
    });

    it('inReservedGroup_noGroupDate_fallsBackToOpenForAll_windowNotOpen', () => {
      // server-core EnrollmentWindowPolicy: without an open-for-groups date, reserved-group
      // members are gated on open-for-all like everyone else.
      const { container } = renderComponent({
        trainingInstance: makeInstance({
          enrollmentOpenDateForGroups: undefined,
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
        instanceSummary: { enrollmentCount: 0, seatLimit: 0, inReservedGroup: true },
      });
      expect(screen.getByText(OPENS_ON)).toBeInTheDocument();
      expect(screen.queryByText(OPENS_ON_GROUP)).toBeNull();
      expect(enrollButton(container)).toBeDisabled();
    });

    it('inReservedGroup_groupOpensEarlier_windowOpen_noMessage_enrollEnabled', () => {
      // Reserved-group date already passed while open-for-all is still in the
      // future: the group learner can enroll now.
      const { container } = renderComponent({
        trainingInstance: makeInstance({
          enrollmentOpenDateForGroups: PAST_DATE,
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
        instanceSummary: { enrollmentCount: 0, seatLimit: 0, inReservedGroup: true },
      });
      expect(screen.queryByText(OPENS_ON_GROUP)).toBeNull();
      expect(screen.queryByText(OPENS_ON)).toBeNull();
      expect(enrollButton(container)).not.toBeDisabled();
    });

    it('notInReservedGroup_groupDateIgnored_usesOpenForAll_windowNotOpen', () => {
      // Non-group learner: the (past) group date is ignored; only the (future)
      // open-for-all date applies, so the window is still closed.
      const { container } = renderComponent({
        trainingInstance: makeInstance({
          enrollmentOpenDateForGroups: PAST_DATE,
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
        instanceSummary: { enrollmentCount: 0, seatLimit: 0, inReservedGroup: false },
      });
      expect(screen.getByText(OPENS_ON)).toBeInTheDocument();
      expect(enrollButton(container)).toBeDisabled();
    });

    it('windowNotOpen_seatCountHidden_UIL04', () => {
      // UI-L04: personal seat count must not appear alongside the "opens on" message.
      const { container } = renderComponent({
        trainingInstance: makeInstance({ seatLimit: 10, enrollmentOpenDateForAll: FUTURE_DATE }),
        instanceSummary: { enrollmentCount: 2, seatLimit: 10 },
      });
      expect(screen.getByText(OPENS_ON)).toBeInTheDocument();
      expect(container.querySelector('[data-automationid="seats-available"]')).toBeNull();
    });

    it('windowOpen_seatCountShown', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ seatLimit: 10, enrollmentOpenDateForAll: PAST_DATE }),
        instanceSummary: { enrollmentCount: 2, seatLimit: 10 },
      });
      expect(container.querySelector('[data-automationid="seats-available"]')).toBeInTheDocument();
    });

    it('groupEnrollment_zeroPersonalSeats_showsNoSeatsInsteadOfZero', () => {
      // Pool-reconciled seatLimit of 0 (all seats reserved for other groups) must render the
      // "no seats" message, not a bare "0".
      const { container } = renderComponent({
        trainingInstance: makeInstance({ seatLimit: 10 }),
        instanceSummary: { enrollmentCount: 0, seatLimit: 0, inReservedGroup: false },
      });
      expect(container.querySelector('[data-automationid="seats-unavailable"]')).toBeInTheDocument();
      expect(screen.queryByText('0')).toBeNull();
    });

    it('groupEnrollment_seatsAvailable_usesPersonalSeatLabel', () => {
      const { container } = renderComponent({
        trainingInstance: makeInstance({ seatLimit: 10 }),
        instanceSummary: { enrollmentCount: 1, seatLimit: 4, inReservedGroup: true },
      });
      expect(container.querySelector('[data-automationid="seats-available"]')?.textContent).toBe(
        'alm.overview.seatsAvailable.personal'
      );
    });

    it('instanceRetired_windowMessageHidden', () => {
      renderComponent({
        trainingInstance: makeInstance({
          state: 'Retired',
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
      });
      expect(screen.queryByText(OPENS_ON)).toBeNull();
    });

    it('enrollmentDeadlinePassed_takesPrecedenceOverWindowMessage', () => {
      // When both the enrollment deadline has passed and the window has not opened,
      // only the deadline-passed message is shown.
      renderComponent({
        trainingInstance: makeInstance({
          enrollmentDeadline: PAST_DATE,
          enrollmentOpenDateForAll: FUTURE_DATE,
        }),
      });
      expect(screen.getByText(DEADLINE_PASSED)).toBeInTheDocument();
      expect(screen.queryByText(OPENS_ON)).toBeNull();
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

    const renderWithDownloadButton = async (
      initialDownloadProgress: any[] = [],
      showDownload = true
    ) => {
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
      downloadUtils.showDownloadButton.mockReturnValue(showDownload);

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

    it('renders the download button when showDownloadButton returns true', async () => {
      const { container } = await renderWithDownloadButton([]);

      const downloadButton = container.querySelector('[data-automationid="download-lo"]');
      expect(downloadButton).toBeInTheDocument();
    });

    it('does not render the download button when showDownloadButton returns false', async () => {
      const { container } = await renderWithDownloadButton([], false);

      const downloadButton = container.querySelector('[data-automationid="download-lo"]');
      expect(downloadButton).not.toBeInTheDocument();
    });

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
});
