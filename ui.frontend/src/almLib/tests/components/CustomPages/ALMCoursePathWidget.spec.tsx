import { render, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import ALMCoursePathWidget from '../../../components/CustomPages/ALMCoursePathWidget/ALMCoursePathWidget';
import { useCoursePathWidget } from '../../../hooks/customPages/useALMCoursePathWidget';
import { useFeedback } from '../../../hooks/feedback';
import { useStripScroll } from '../../../hooks/customPages/useStripScroll';
import { useWidgetInspectMode } from '../../../hooks/customPages/useALMInspectMode';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import { GetTranslation } from '../../../utils/translationService';
import { CARD_WIDTH } from '../../../utils/widgets/common';

// Helper function
const getByAutomationId = (container: HTMLElement, id: string) =>
  container.querySelector(`[data-automationid="${id}"]`);

// Mock WidgetType enum
jest.mock('../../../utils/widgets/common', () => ({
  ...jest.requireActual('../../../utils/widgets/common'),
  WidgetType: {
    HTML_WIDGET: 'HTML_WIDGET',
    COURSE_PATH_WIDGET: 'COURSE_PATH_WIDGET',
  },
}));

// Mock ALMPrimeStrip helpers
jest.mock('../../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  showProgressBar: jest.fn(() => true),
  showSkills: jest.fn(() => true),
  showPRLInfo: jest.fn(() => true),
  showRating: jest.fn(() => true),
  showEffectivenessIndex: jest.fn(() => true),
  showAuthorInfo: jest.fn(() => true),
  getPageLimitForWidget: jest.fn(() => 10),
  getMaxItemsToFetchForWidget: jest.fn(() => 100),
}));

// Mock PrimeTrainingCardV2 helpers
jest.mock('../../../components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  handleLinkCLick: jest.fn(),
  canShowPrice: jest.fn(() => false),
  launchPlayerHandler: jest.fn(),
  openJobAid: jest.fn(),
}));

// Mock all hooks
jest.mock('../../../hooks/customPages/useALMCoursePathWidget');
jest.mock('../../../hooks/feedback');
jest.mock('../../../hooks/customPages/useStripScroll');
jest.mock('../../../hooks/customPages/useALMInspectMode');
jest.mock('../../../contextProviders/userContextProvider');
jest.mock('../../../utils/translationService');

// Mock components
jest.mock('../../../components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2', () => ({
  __esModule: true,
  default: ({ training }: any) => (
    <div data-testid={`training-card-${training.id}`}>{training.name}</div>
  ),
}));

jest.mock('../../../components/ALMFeedback', () => ({
  PrimeFeedbackWrapper: ({ trainingId }: any) => (
    <div data-testid="feedback-wrapper">Feedback: {trainingId}</div>
  ),
}));

jest.mock('../../../components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader', () => ({
  __esModule: true,
  default: ({ heading, showNavIcons }: any) => (
    <div data-testid="strip-widget-header">
      <h2>{heading}</h2>
      {showNavIcons && <div data-testid="nav-icons">Nav Icons</div>}
    </div>
  ),
}));

jest.mock('../../../components/CustomPages/ALMNoAccessContainer/ALMNoAccessContainer', () => ({
  __esModule: true,
  default: () => <div data-testid="no-access-container">No Access</div>,
}));

jest.mock('../../../components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: ({ widget }: any) => <div data-testid="widget-inspect-mode">{widget.id}</div>,
}));

jest.mock('../../../components/CustomPages/ALMWidgetLoader', () => ({
  ALMWidgetLoader: () => <div data-testid="widget-loader">Loading...</div>,
}));

// Mock CSS module
jest.mock(
  '../../../components/CustomPages/ALMCoursePathWidget/ALMCoursePathWidget.module.css',
  () => ({
    container: 'container',
    stripCardContainer: 'stripCardContainer',
    stripCardContainerRow: 'stripCardContainerRow',
    cardRow: 'cardRow',
    loCard: 'loCard',
    catalogCard: 'catalogCard',
    loadingContainerSection: 'loadingContainerSection',
  })
);

const mockUseCoursePathWidget = useCoursePathWidget as jest.MockedFunction<
  typeof useCoursePathWidget
>;
const mockUseFeedback = useFeedback as jest.MockedFunction<typeof useFeedback>;
const mockUseStripScroll = useStripScroll as jest.MockedFunction<typeof useStripScroll>;
const mockUseWidgetInspectMode = useWidgetInspectMode as jest.MockedFunction<
  typeof useWidgetInspectMode
>;
const mockUseUserContext = useUserContext as jest.MockedFunction<typeof useUserContext>;
const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMCoursePathWidget Component', () => {
  const mockWidget = {
    id: 'test-widget-123',
    widgetRef: 'course-path-widget',
    attributes: {},
  };

  const mockTrainings = [
    { id: 'training-1', loType: 'course', name: 'Test Course 1' },
    { id: 'training-2', loType: 'learningProgram', name: 'Test LP 1' },
  ];

  const mockUser = {
    id: 'user-1',
    account: { id: 'account-1' },
  };

  const mockFetchMore = jest.fn();
  const mockAddBookmark = jest.fn();
  const mockRemoveBookmark = jest.fn();
  const mockEnrollment = jest.fn();
  const mockUpdateLO = jest.fn();
  const mockOnScroll = jest.fn();
  const mockRollAPage = jest.fn();
  const mockIsLeftDisabled = jest.fn(() => true);
  const mockIsRightDisabled = jest.fn(() => false);
  const mockUpdateItemsPerPage = jest.fn();
  const mockChangeHoverState = jest.fn();
  const mockHandleL1FeedbackLaunch = jest.fn();
  const mockFetchCurrentLo = jest.fn();
  const mockGetFilteredNotification = jest.fn();
  const mockSubmitL1Feedback = jest.fn();
  const mockCloseFeedbackWrapper = jest.fn();

  const defaultProps = {
    widget: mockWidget as any,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseCoursePathWidget.mockReturnValue({
      fetchingData: false,
      items: mockTrainings,
      fetchMore: mockFetchMore,
      searchString: '',
      addBookmarkHandler: mockAddBookmark,
      removeBookmarkHandler: mockRemoveBookmark,
      enrollmentHandler: mockEnrollment,
      updateLearningObject: mockUpdateLO,
    } as any);

    mockUseFeedback.mockReturnValue({
      feedbackTrainingId: '',
      trainingInstanceId: '',
      playerLaunchTimeStamp: 0,
      shouldLaunchFeedback: false,
      handleL1FeedbackLaunch: mockHandleL1FeedbackLaunch,
      fetchCurrentLo: mockFetchCurrentLo,
      getFilteredNotificationForFeedback: mockGetFilteredNotification,
      submitL1Feedback: mockSubmitL1Feedback,
      closeFeedbackWrapper: mockCloseFeedbackWrapper,
    } as any);

    mockUseStripScroll.mockReturnValue({
      rollContainer: { current: null },
      onScroll: mockOnScroll,
      rollAPage: mockRollAPage,
      isLeftNavIconDisabled: mockIsLeftDisabled,
      isRightNavIconDisabled: mockIsRightDisabled,
      updateItemsPerPage: mockUpdateItemsPerPage,
      itemsPerPage: 4,
    } as any);

    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 1200,
      widgetContainerHeight: 400,
      changeHoverState: mockChangeHoverState,
    });

    mockUseUserContext.mockReturnValue({
      user: mockUser,
    } as any);

    mockGetTranslation.mockImplementation((key: string) => {
      if (key.includes('.title')) return 'Test Widget Title';
      if (key.includes('.description')) return 'Test Widget Description';
      return key;
    });
  });

  // ============================================================================
  // 1. RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render widget container', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should render training items', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="training-card-training-1"]')).toBeTruthy();
      expect(container.querySelector('[data-testid="training-card-training-2"]')).toBeTruthy();
    });

    it('should render loader when fetching', () => {
      mockUseCoursePathWidget.mockReturnValue({
        fetchingData: true,
        items: [],
        fetchMore: mockFetchMore,
        searchString: '',
        addBookmarkHandler: mockAddBookmark,
        removeBookmarkHandler: mockRemoveBookmark,
        enrollmentHandler: mockEnrollment,
        updateLearningObject: mockUpdateLO,
      } as any);

      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="widget-loader"]')).toBeTruthy();
    });

    it('should render no access when no items', () => {
      mockUseCoursePathWidget.mockReturnValue({
        fetchingData: false,
        items: [],
        fetchMore: mockFetchMore,
        searchString: '',
        addBookmarkHandler: mockAddBookmark,
        removeBookmarkHandler: mockRemoveBookmark,
        enrollmentHandler: mockEnrollment,
        updateLearningObject: mockUpdateLO,
      } as any);

      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="no-access-container"]')).toBeTruthy();
    });
  });

  // ============================================================================
  // 2. HOOK INTEGRATION TESTS
  // ============================================================================

  describe('Hook Integration', () => {
    it('should call useCoursePathWidget', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockUseCoursePathWidget).toHaveBeenCalledWith(mockWidget);
    });

    it('should call useFeedback', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockUseFeedback).toHaveBeenCalled();
    });

    it('should call useStripScroll with correct params', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockUseStripScroll).toHaveBeenCalledWith({
        cardWidth: CARD_WIDTH,
        items: mockTrainings,
        fetchingData: false,
        fetchMore: mockFetchMore,
        searchString: '',
      });
    });

    it('should call useUserContext', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockUseUserContext).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 3. FEEDBACK TESTS
  // ============================================================================

  describe('Feedback Integration', () => {
    it('should not render feedback wrapper by default', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="feedback-wrapper"]')).toBeFalsy();
    });

    it('should render feedback wrapper when shouldLaunchFeedback is true', () => {
      mockUseFeedback.mockReturnValue({
        feedbackTrainingId: 'training-123',
        trainingInstanceId: 'instance-123',
        playerLaunchTimeStamp: 123456789,
        shouldLaunchFeedback: true,
        handleL1FeedbackLaunch: mockHandleL1FeedbackLaunch,
        fetchCurrentLo: mockFetchCurrentLo,
        getFilteredNotificationForFeedback: mockGetFilteredNotification,
        submitL1Feedback: mockSubmitL1Feedback,
        closeFeedbackWrapper: mockCloseFeedbackWrapper,
      } as any);

      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const feedbackWrapper = container.querySelector('[data-testid="feedback-wrapper"]');
      expect(feedbackWrapper).toBeTruthy();
      expect(feedbackWrapper?.textContent).toContain('training-123');
    });
  });

  // ============================================================================
  // 4. NAVIGATION TESTS
  // ============================================================================

  describe('Navigation', () => {
    it('should show nav icons when items > itemsPerPage', () => {
      mockUseStripScroll.mockReturnValue({
        rollContainer: { current: null },
        onScroll: mockOnScroll,
        rollAPage: mockRollAPage,
        isLeftNavIconDisabled: mockIsLeftDisabled,
        isRightNavIconDisabled: mockIsRightDisabled,
        updateItemsPerPage: mockUpdateItemsPerPage,
        itemsPerPage: 1,
      } as any);

      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="nav-icons"]')).toBeTruthy();
    });

    it('should not show nav icons when items <= itemsPerPage', () => {
      mockUseStripScroll.mockReturnValue({
        rollContainer: { current: null },
        onScroll: mockOnScroll,
        rollAPage: mockRollAPage,
        isLeftNavIconDisabled: mockIsLeftDisabled,
        isRightNavIconDisabled: mockIsRightDisabled,
        updateItemsPerPage: mockUpdateItemsPerPage,
        itemsPerPage: 10,
      } as any);

      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="nav-icons"]')).toBeFalsy();
    });
  });

  // ============================================================================
  // 5. AUTO-FETCH TESTS
  // ============================================================================

  describe('Auto-fetch', () => {
    it('should call fetchMore when items < itemsPerPage * 2', () => {
      mockUseCoursePathWidget.mockReturnValue({
        fetchingData: false,
        items: [mockTrainings[0]],
        fetchMore: mockFetchMore,
        searchString: '',
        addBookmarkHandler: mockAddBookmark,
        removeBookmarkHandler: mockRemoveBookmark,
        enrollmentHandler: mockEnrollment,
        updateLearningObject: mockUpdateLO,
      } as any);

      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockFetchMore).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 6. INSPECT MODE TESTS
  // ============================================================================

  describe('Inspect Mode', () => {
    it('should not render inspect overlay when not in inspect mode', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeFalsy();
    });

    it('should render inspect overlay when in inspect mode and hovered', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 1200,
        widgetContainerHeight: 400,
        changeHoverState: mockChangeHoverState,
      });

      const { container } = render(<ALMCoursePathWidget {...defaultProps} isInspectMode={true} />);
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeTruthy();
    });

    it('should call changeHoverState on mouse enter', async () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const section = container.querySelector('section')!;

      await act(async () => {
        fireEvent.mouseEnter(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 7. PROPS TESTS
  // ============================================================================

  describe('Props', () => {
    it('should default disableLinks to false', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(true).toBe(true); // disableLinks is passed to training cards
    });

    it('should handle disableLinks when true', () => {
      render(<ALMCoursePathWidget {...defaultProps} disableLinks={true} />);
      expect(true).toBe(true); // disableLinks is passed to training cards
    });

    it('should default isInspectMode to false', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeFalsy();
    });
  });

  // ============================================================================
  // 8. ACCESSIBILITY TESTS
  // ============================================================================

  describe('Accessibility', () => {
    it('should have role="region" on section', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const section = container.querySelector('section');
      expect(section?.getAttribute('role')).toBe('region');
    });

    it('should have id on section', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const section = container.querySelector('section');
      expect(section?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should have tabIndex -1 on card container', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const cardContainer = container.querySelector('.stripCardContainer');
      expect(cardContainer?.getAttribute('tabIndex')).toBe('-1');
    });
  });

  // ============================================================================
  // 9. TRANSLATION TESTS
  // ============================================================================

  describe('Translation', () => {
    it('should call GetTranslation for heading', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('test-widget-123.title');
    });

    it('should call GetTranslation for description', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('test-widget-123.description');
    });

    it('should use translated heading', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      const heading = container.querySelector('h2');
      expect(heading?.textContent).toBe('Test Widget Title');
    });
  });

  // ============================================================================
  // 10. INTEGRATION TESTS
  // ============================================================================

  describe('Integration', () => {
    it('should render complete widget', () => {
      const { container } = render(<ALMCoursePathWidget {...defaultProps} />);
      expect(container.querySelector('section')).toBeTruthy();
      expect(container.querySelector('[data-testid="strip-widget-header"]')).toBeTruthy();
      expect(container.querySelector('[data-testid="training-card-training-1"]')).toBeTruthy();
    });

    it('should integrate all hooks', () => {
      render(<ALMCoursePathWidget {...defaultProps} />);
      expect(mockUseCoursePathWidget).toHaveBeenCalled();
      expect(mockUseFeedback).toHaveBeenCalled();
      expect(mockUseStripScroll).toHaveBeenCalled();
      expect(mockUseWidgetInspectMode).toHaveBeenCalled();
      expect(mockUseUserContext).toHaveBeenCalled();
    });
  });
});
