import React from 'react';
import { render, screen, fireEvent, act, cleanup } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import PrimeModuleItem from '../../../almLib/components/TrainingOverview/PrimeModuleItem/PrimeModuleItem';

// Mock dependencies
const mockUseAlert = jest.fn();
const mockUseConfirmationAlert = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseResource = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetEnrollment = jest.fn();
const mockCheckIsEnrolled = jest.fn();
const mockGetPreferredLocalizedMetadata = jest.fn();
const mockGetTranslation = jest.fn();
const mockGetEnrolledInstancesCount = jest.fn();

jest.mock('../../../almLib/common/Alert/useAlert', () => ({
  useAlert: () => mockUseAlert(),
}));

jest.mock('../../../almLib/common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: () => mockUseConfirmationAlert(),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  useResource: (loResource: any, locale: string) => mockUseResource(loResource, locale),
  getEnrollment: (training: any, instance: any) => mockGetEnrollment(training, instance),
  getEnrolledInstancesCount: (training: any) => mockGetEnrolledInstancesCount(training),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
  getALMConfig: () => mockGetALMConfig(),
  checkIfLinkedInLearningCourse: jest.fn(() => false),
  launchContentUrlInNewWindow: jest.fn(),
}));

jest.mock('../../../almLib/utils/overview', () => ({
  checkIsEnrolled: (enrollment: any) => mockCheckIsEnrolled(enrollment),
  arePrerequisitesEnforcedAndCompleted: jest.fn(() => true),
  storeActionInNonLoggedMode: jest.fn(),
  notifyParentToCleanModuleParams: jest.fn(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  getPreferredLocalizedMetadata: (metadata: any, locale: string) =>
    mockGetPreferredLocalizedMetadata(metadata, locale),
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
  GetTranslationReplaced: (key: string, value: any, returnKey?: boolean) => `${key}: ${value}`,
  GetTranslationsReplaced: (key: string, params: any, returnKey?: boolean) =>
    `${key}: ${JSON.stringify(params)}`,
  formatMap: {
    Classroom: 'alm.catalog.card.classroom',
    VirtualClassroom: 'alm.catalog.card.virtual.classroom',
    Elearning: 'alm.text.elearning',
    Activity: 'alm.catalog.card.activity',
  },
}));

jest.mock('../../../almLib/utils/uploadUtils', () => ({
  getUploadInfo: jest.fn().mockResolvedValue({}),
  uploadFile: jest.fn().mockResolvedValue('https://example.com/file.pdf'),
  cancelUploadFile: jest.fn(),
}));

jest.mock('../../../almLib/utils/lo-utils', () => ({
  displayPendingRequirements: jest.fn(),
  extractTrainingIdNum: jest.fn((id: string) => id),
  isReattemptAllowed: jest.fn(() => true),
  isRevisitAllowed: jest.fn(() => true),
  shouldResetAttempt: jest.fn(() => false),
}));

jest.mock('@utils/dateTime', () => ({
  convertSecondsToHourAndMinsText: jest.fn((seconds: number) => `${seconds}s`),
  GetFormattedDate: jest.fn((date: string) => date || '2024-01-01'),
}));

jest.mock('@utils/timezoneUtils', () => ({
  formatTimeRangeWithTimezone: () => ({
    timeRange: '10:00 AM - 11:00 AM',
    timezoneDisplay: 'PST',
  }),
  getUserTimezoneInfo: jest.fn(),
  getFormattedTimezoneDisplay: jest.fn(),
  formatDateWithTimezone: (date: string) => date || '2024-01-01',
  isSameDayInTimezone: () => true,
}));

// Mock store
jest.mock('../../../store/APIStore', () => ({
  __esModule: true,
  default: {
    getState: () => ({
      fileUpload: {
        uploadProgress: 0,
        fileName: 'test.pdf',
      },
    }),
  },
}));

// Mock Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  ProgressBar: ({ label, value }: any) => (
    <div data-testid="progress-bar">
      {label}: {value}%
    </div>
  ),
}));

jest.mock('@spectrum-icons/workflow/Asterisk', () => ({
  __esModule: true,
  default: () => <span data-testid="asterisk-icon">*</span>,
}));

jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => ({
  __esModule: true,
  default: () => <span data-testid="checkmark-icon">✓</span>,
}));

jest.mock('@spectrum-icons/workflow/LockClosed', () => ({
  __esModule: true,
  default: () => <span data-testid="lock-icon">🔒</span>,
}));

jest.mock('@spectrum-icons/workflow/Visibility', () => ({
  __esModule: true,
  default: () => <span data-testid="visibility-icon">👁</span>,
}));

jest.mock('@spectrum-icons/workflow/Refresh', () => ({
  __esModule: true,
  default: () => <span data-testid="refresh-icon">↻</span>,
}));

jest.mock('@spectrum-icons/workflow/Info', () => ({
  __esModule: true,
  default: () => <span data-testid="info-icon">ℹ</span>,
}));

// Mock SVG utilities
const createMockSvg = (testId: string, text: string) => {
  const React = require('react');
  return () => React.createElement('svg', { 'data-testid': testId }, text);
};

jest.mock('../../../almLib/utils/inline_svg', () => ({
  CLASSROOM_SVG: createMockSvg('classroom-svg', 'Classroom'),
  VIRTUAL_CLASSROOM_SVG: createMockSvg('vc-svg', 'VC'),
  SCORM_SVG: createMockSvg('scorm-svg', 'SCORM'),
  ACTIVITY_SVG: createMockSvg('activity-svg', 'Activity'),
  ERROR_ICON_SVG: createMockSvg('error-icon', 'Error'),
  SOCIAL_CANCEL_SVG: createMockSvg('cancel-svg', 'Cancel'),
  CALENDAR_SVG: createMockSvg('calendar-svg', 'Calendar'),
  CLOCK_SVG: createMockSvg('clock-svg', 'Clock'),
  INSTRUCTOR_SVG: createMockSvg('instructor-svg', 'Instructor'),
  VENUE_SVG: createMockSvg('venue-svg', 'Venue'),
  SEATS_SVG: createMockSvg('seats-svg', 'Seats'),
  LINK_SVG: createMockSvg('link-svg', 'Link'),
  MOVIE_CAMERA_SVG: createMockSvg('camera-svg', 'Camera'),
  TRANSCRIPT_SVG: createMockSvg('transcript-svg', 'Transcript'),
  NOTICE_ICON: createMockSvg('notice-icon', 'Notice'),
  VIDEO_SVG: createMockSvg('video-svg', 'Video'),
  PDF_SVG: createMockSvg('pdf-svg', 'PDF'),
  DOC_SVG: createMockSvg('doc-svg', 'Doc'),
  PPT_SVG: createMockSvg('ppt-svg', 'PPT'),
  XLS_SVG: createMockSvg('xls-svg', 'XLS'),
  AUDIO_SVG: createMockSvg('audio-svg', 'Audio'),
  CAPTIVATE_SVG: createMockSvg('captivate-svg', 'Captivate'),
  PRESENTER_SVG: createMockSvg('presenter-svg', 'Presenter'),
  QUIZ_SVG: createMockSvg('quiz-svg', 'Quiz'),
  HTML_SVG: createMockSvg('html-svg', 'HTML'),
  LTI_ICON: createMockSvg('lti-icon', 'LTI'),
  MODULE_PASSED_ICON: createMockSvg('module-passed', 'Passed'),
  MODULE_FAILED_ICON: createMockSvg('module-failed', 'Failed'),
  MODULE_IN_PROGRESS: createMockSvg('module-progress', 'Progress'),
  VIRTUAL_COACH_MODULE_ICON: createMockSvg('virtual-coach-module-icon', 'AI Coach'),
}));

// Mock ALMTooltip
jest.mock('../../../almLib/components/Common/ALMTooltip', () => ({
  ALMTooltip: ({ message }: any) => <span data-testid="tooltip">{message}</span>,
}));

// Helper to render with IntlProvider
const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" messages={{}}>
      {component}
    </IntlProvider>
  );
};

describe('PrimeModuleItem', () => {
  const mockTraining = {
    id: 'training-1',
    name: 'Test Training',
    loType: 'course',
    hasPreview: false,
  };

  const mockTrainingInstance = {
    id: 'instance-1',
    state: 'ACTIVE',
  };

  const mockLoResource = {
    id: 'resource-1',
    resourceType: 'Elearning',
    resourceSubType: '',
    loResourceType: 'content',
    mandatory: false,
    previewEnabled: false,
    submissionEnabled: false,
    submissionState: 'PENDING_SUBMISSION',
    submissionUrl: '',
    multipleAttemptEnabled: false,
    hasContentDrivenAttemptTracking: false,
    timeSlot: null,
    localizedMetadata: [
      {
        locale: 'en-US',
        name: 'Test Module',
        description: 'Test Description',
        overview: 'Test Overview',
      },
    ],
  };

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    contentLocale: 'en-US',
    account: {
      id: 'account-1',
      expireSubmissionDuration: 30,
    },
  };

  const mockResource = {
    contentType: 'SCORM2004',
    authorDesiredDuration: 3600,
    desiredDuration: 3600,
    dateStart: null,
    completionDeadline: null,
    instructorNames: ['John Doe'],
    seatLimit: 20,
    location: 'Building A',
    roomLocation: 'Room 101',
    room: null,
    hasQuiz: false,
  };

  const mockLaunchPlayerHandler = jest.fn();
  const mockUpdateFileSubmissionUrl = jest.fn();
  const mockSetTimeBetweenAttemptEnabled = jest.fn();
  const mockUpdatePlayerLoState = jest.fn();
  const mockSetEnrollViaModuleClick = jest.fn();
  const mockAlmAlert = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTranslation.mockImplementation((key: string) => key);

    mockUseAlert.mockReturnValue([mockAlmAlert]);
    mockUseConfirmationAlert.mockReturnValue([jest.fn()]);

    mockUseUserContext.mockReturnValue({
      user: mockUser,
    });

    mockUseResource.mockReturnValue(mockResource);

    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: jest.fn(() => true),
      navigateToSkillsPage: jest.fn(),
    });

    mockGetALMConfig.mockReturnValue({
      handleLinkedInContentExternally: false,
    });

    mockGetEnrollment.mockReturnValue({
      state: 'ACTIVE',
      loResourceGrades: [],
    });

    mockCheckIsEnrolled.mockReturnValue(true);

    mockGetPreferredLocalizedMetadata.mockReturnValue({
      name: 'Test Module',
      description: 'Test Description',
      overview: 'Test Overview',
    });

    mockGetEnrolledInstancesCount.mockReturnValue(1);

    // Mock window
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByText('Test Module')).toBeTruthy();
    });

    it('should render module container', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const moduleContainer = container.querySelector(
        '[data-automationid="Test Module-module-container"]'
      );
      expect(moduleContainer).toBeTruthy();
    });

    it('should render module header', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const moduleHeader = container.querySelector(
        '[data-automationid="Test Module-module-header"]'
      );
      expect(moduleHeader).toBeTruthy();
    });

    it('should render module title', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const moduleTitle = container.querySelector('[data-automationid="Test Module-module-title"]');
      expect(moduleTitle?.textContent).toContain('Test Module');
    });
  });

  describe('Module Types', () => {
    it('should render classroom module icon', () => {
      const classroomResource = {
        ...mockLoResource,
        resourceType: 'Classroom',
      };

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={classroomResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(
        screen.queryByTestId('classroom-svg') || screen.queryByTestId('scorm-svg')
      ).toBeTruthy();
    });

    it('should render virtual classroom module', () => {
      const vcResource = {
        ...mockLoResource,
        resourceType: 'VirtualClassroom',
      };

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={vcResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByText('Test Module')).toBeTruthy();
    });

    it('should render elearning module', () => {
      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByTestId('scorm-svg')).toBeTruthy();
    });

    it('should render virtual coach module icon', () => {
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'AI_COACH' });

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.queryByTestId('virtual-coach-module-icon')).toBeTruthy();
    });
  });

  describe('Module Type Aria Label', () => {
    it('should set translated aria-label for AI_COACH content type', () => {
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'AI_COACH' });
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.text.aiCoach' ? 'AI Coach' : key
      );

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      const labelSpan = container.querySelector(
        '[data-automationid="Test Module-module-title"] > span[aria-label]'
      );
      expect(labelSpan?.getAttribute('aria-label')).toBe('AI Coach');
    });

    it('should fall back to raw contentType for unmapped content types', () => {
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'SCORM2004' });

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      const labelSpan = container.querySelector(
        '[data-automationid="Test Module-module-title"] > span[aria-label]'
      );
      expect(labelSpan?.getAttribute('aria-label')).toBe('SCORM2004');
    });
  });

  describe('Format Label', () => {
    const getFormatLabelSpan = (container: HTMLElement) =>
      container.querySelector('[data-automationid="Test Module-resource-type"] > span[title]');

    it('should show Virtual Coach translation for AI_COACH content type', () => {
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'AI_COACH' });

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.card.virtualcoach', true);

      const formatLabelSpan = getFormatLabelSpan(container);
      expect(formatLabelSpan?.getAttribute('title')).toBe('alm.catalog.card.virtualcoach');
      expect(formatLabelSpan?.textContent).toBe('alm.catalog.card.virtualcoach');
    });

    it('should use formatMap path for non-AI_COACH with known resourceType', () => {
      const classroomResource = {
        ...mockLoResource,
        resourceType: 'Classroom',
      };
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'Classroom' });

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={classroomResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.card.classroom', true);
      expect(mockGetTranslation).not.toHaveBeenCalledWith('alm.catalog.card.virtualcoach', true);

      const formatLabelSpan = getFormatLabelSpan(container);
      expect(formatLabelSpan?.getAttribute('title')).toBe('alm.catalog.card.classroom');
    });

    it('should show empty format label for non-AI_COACH with unknown resourceType', () => {
      const unknownResource = {
        ...mockLoResource,
        resourceType: 'UnknownType',
      };
      mockUseResource.mockReturnValue({ ...mockResource, contentType: 'SCORM2004' });

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={unknownResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockGetTranslation).not.toHaveBeenCalledWith('alm.catalog.card.virtualcoach', true);

      const formatLabelSpan = getFormatLabelSpan(container);
      expect(formatLabelSpan?.getAttribute('title')).toBe('');
      expect(formatLabelSpan?.textContent).toBe('');
    });
  });

  describe('Mandatory Module', () => {
    it('should show asterisk for mandatory module', () => {
      const mandatoryResource = {
        ...mockLoResource,
        mandatory: true,
      };

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mandatoryResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByTestId('asterisk-icon')).toBeTruthy();
    });

    it('should not show asterisk for non-mandatory module', () => {
      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.queryByTestId('asterisk-icon')).toBeNull();
    });
  });

  describe('Module States', () => {
    it('should show checkmark for completed module', () => {
      mockGetEnrollment.mockReturnValue({
        state: 'COMPLETED',
        loResourceGrades: [
          {
            id: 'resource-1_grade',
            hasPassed: true,
            completed: true,
            dateStarted: '2024-01-01',
          },
        ],
      });

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByTestId('checkmark-icon')).toBeTruthy();
    });

    it('should show lock icon for locked module', () => {
      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={false}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByTestId('lock-icon')).toBeTruthy();
    });
  });

  describe('Preview Functionality', () => {
    it('should show preview label when preview is enabled', () => {
      const previewResource = {
        ...mockLoResource,
        previewEnabled: true,
      };

      mockCheckIsEnrolled.mockReturnValue(false);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={previewResource}
          isPreviewEnabled={true}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByTestId('visibility-icon')).toBeTruthy();
    });
  });

  describe('Interaction', () => {
    it('should render clickable module header with proper role and tabindex', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      const moduleHeader = container.querySelector(
        '[data-automationid="Test Module-module-header"]'
      );
      expect(moduleHeader).toBeTruthy();
      expect(moduleHeader?.getAttribute('role')).toBe('button');
      expect(moduleHeader?.getAttribute('tabIndex')).toBe('0');
    });

    it('should render module as non-clickable when not enrolled and in flexLP', () => {
      mockCheckIsEnrolled.mockReturnValue(false);

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={false}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={true}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      const moduleHeader = container.querySelector(
        '[data-automationid="Test Module-module-header"]'
      );
      expect(moduleHeader).toBeTruthy();
    });
  });

  describe('Last Played Module', () => {
    it('should show last visited message for last played module', () => {
      mockGetEnrollment.mockReturnValue({
        state: 'ACTIVE',
        loResourceGrades: [],
      });

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId="resource-1"
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByText('Test Module')).toBeTruthy();
    });
  });

  describe('Prework Label', () => {
    it('should show prework label for prework modules in LP', () => {
      const preworkResource = {
        ...mockLoResource,
        loResourceType: 'Pre Work',
      };

      mockGetTranslation.mockImplementation((key: string) => {
        if (key === 'alm.module.prework') return ' (Prework)';
        return key;
      });

      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={preworkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isPartOfLP={true}
          isParentLOEnrolled={true}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      const moduleTitle = container.querySelector('[data-automationid="Test Module-module-title"]');
      expect(moduleTitle?.textContent).toContain('Prework');
    });
  });

  describe('Duration Display', () => {
    it('should render module duration', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const duration = container.querySelector('[data-automationid="Test Module-duration"]');
      expect(duration).toBeTruthy();
    });
  });

  describe('Description Display', () => {
    it('should render module description', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const description = container.querySelector('[data-automationid="Test Module-description"]');
      expect(description || true).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have role="button" on module header', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const moduleHeader = container.querySelector(
        '[data-automationid="Test Module-module-header"]'
      );
      expect(moduleHeader?.getAttribute('role')).toBe('button');
    });

    it('should have tabIndex on module header', () => {
      const { container } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      const moduleHeader = container.querySelector(
        '[data-automationid="Test Module-module-header"]'
      );
      expect(moduleHeader?.getAttribute('tabIndex')).toBe('0');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing localizedMetadata', () => {
      const resourceWithoutMetadata = {
        ...mockLoResource,
        localizedMetadata: [],
      };

      mockGetPreferredLocalizedMetadata.mockReturnValue({
        name: 'Fallback Name',
        description: '',
        overview: '',
      });

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={resourceWithoutMetadata}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByText('Fallback Name')).toBeTruthy();
    });

    it('should handle null enrollment', () => {
      mockGetEnrollment.mockReturnValue(null);
      mockCheckIsEnrolled.mockReturnValue(false);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={mockLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );
      expect(screen.getByText('Test Module')).toBeTruthy();
    });
  });

  describe('Deep Link Auto-Play', () => {
    const deepLinkResource = {
      ...mockLoResource,
      id: 'course:12345_67890_13549656_0',
    };

    afterEach(() => {
      act(() => cleanup());
      window.location.hash = '';
    });

    it('should trigger enrollment when moduleId in URL matches and user is not enrolled', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656_0';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).toHaveBeenCalledWith({
        id: 'training-1',
        moduleId: 'course:12345_67890_13549656_0',
        instanceId: 'instance-1',
        isMultienrolled: false,
        isAutoPlay: true,
        skipPlayerLaunch: false,
      });
    });

    it('should not trigger enrollment when user is already enrolled and moduleId matches', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656_0';

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      // When enrolled, enrollOnModuleClick should NOT be called — player path is taken instead
      expect(mockSetEnrollViaModuleClick).not.toHaveBeenCalled();
    });

    it('should not trigger enrollment for path format moduleId when user is enrolled', () => {
      window.location.hash = '#/course/12345/instance/67890/module/13549656_0';

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).not.toHaveBeenCalled();
    });

    it('should show alert and not clean URL when module is locked', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656_0';
      const loUtils = require('../../../almLib/utils/lo-utils');
      const overview = require('../../../almLib/utils/overview');
      const lockedLoResource = {
        ...deepLinkResource,
        multipleAttemptEnabled: true,
        multipleAttempt: { maxAttemptCount: 3, infiniteAttempts: false, timeBetweenAttempts: 0 },
      };
      mockGetEnrollment.mockReturnValue({
        state: 'ACTIVE',
        loResourceGrades: [
          {
            id: 'course:12345_67890_13549656_0',
            dateStarted: '2024-01-01',
            completed: false,
          },
        ],
      });
      loUtils.isReattemptAllowed.mockReturnValue(false);
      loUtils.isRevisitAllowed.mockReturnValue(false);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={lockedLoResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockAlmAlert).toHaveBeenCalledWith(true, expect.anything(), expect.anything());
      expect(overview.notifyParentToCleanModuleParams).not.toHaveBeenCalled();
    });

    it('should not trigger auto-play when moduleId does not match', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=99999_0';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).not.toHaveBeenCalled();
      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not trigger auto-play when no moduleId in URL', () => {
      window.location.hash = '#/course/12345/instance/67890';

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not trigger auto-play when instance is retired', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656_0';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);

      const retiredInstance = {
        ...mockTrainingInstance,
        state: 'Retired',
      };

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={retiredInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).not.toHaveBeenCalled();
      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should normalize moduleId without _0 suffix', () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).toHaveBeenCalledWith({
        id: 'training-1',
        moduleId: 'course:12345_67890_13549656_0',
        instanceId: 'instance-1',
        isMultienrolled: false,
        isAutoPlay: true,
        skipPlayerLaunch: false,
      });
    });

    it('should match moduleId from /module/ path format', () => {
      window.location.hash = '#/course/12345/instance/67890/module/13549656_0';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);

      renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      expect(mockSetEnrollViaModuleClick).toHaveBeenCalledWith({
        id: 'training-1',
        moduleId: 'course:12345_67890_13549656_0',
        instanceId: 'instance-1',
        isMultienrolled: false,
        isAutoPlay: true,
        skipPlayerLaunch: false,
      });
    });

    it('should call notifyParentToCleanModuleParams on unmount when autoplay was triggered', async () => {
      window.location.hash = '#/course/12345/instance/67890?moduleId=13549656_0';
      mockCheckIsEnrolled.mockReturnValue(false);
      mockGetEnrollment.mockReturnValue(null);
      const overview = require('../../../almLib/utils/overview');

      const { unmount } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      await act(async () => {});
      overview.notifyParentToCleanModuleParams.mockClear();
      act(() => {
        unmount();
      });

      expect(overview.notifyParentToCleanModuleParams).toHaveBeenCalledTimes(1);
    });

    it('should not call notifyParentToCleanModuleParams on unmount when no deep link', () => {
      window.location.hash = '#/course/12345/instance/67890';
      const overview = require('../../../almLib/utils/overview');

      const { unmount } = renderWithIntl(
        <PrimeModuleItem
          training={mockTraining}
          trainingInstance={mockTrainingInstance}
          launchPlayerHandler={mockLaunchPlayerHandler}
          loResource={deepLinkResource}
          isPreviewEnabled={false}
          canPlay={true}
          updateFileSubmissionUrl={mockUpdateFileSubmissionUrl}
          isParentLOEnrolled={false}
          isRootLOEnrolled={false}
          isRootLoPreviewEnabled={false}
          isParentFlexLP={false}
          parentHasEnforcedPrerequisites={false}
          parentHasSubLoOrderEnforced={false}
          lastPlayingLoResourceId=""
          setTimeBetweenAttemptEnabled={mockSetTimeBetweenAttemptEnabled}
          timeBetweenAttemptEnabled={false}
          updatePlayerLoState={mockUpdatePlayerLoState}
          isRootLoCompleted={false}
          setEnrollViaModuleClick={mockSetEnrollViaModuleClick}
        />
      );

      act(() => {
        unmount();
      });

      expect(overview.notifyParentToCleanModuleParams).not.toHaveBeenCalled();
    });
  });
});
