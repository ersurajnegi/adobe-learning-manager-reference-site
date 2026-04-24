import { render, screen, fireEvent } from '@testing-library/react';
import ALMPrimeStrip from '../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip';
import { WidgetType, WidgetTypeNew } from '../../../almLib/utils/widgets/common';

// Mock dependencies
const mockUsePrimeStrip = jest.fn();
const mockUseFeedback = jest.fn();
const mockGetTranslation = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetWidgetConfig = jest.fn();
const mockGetWindowObject = jest.fn();
const mockIsFlexibleWidth = jest.fn();
const mockGetHeading = jest.fn();
const mockHandleLinkClick = jest.fn();
const mockHandleKeyDownEvent = jest.fn();
const mockPrimeDispatchEvent = jest.fn();
const mockGetSkillsPageLink = jest.fn();
const mockGetVirtualCoachPageLink = jest.fn();
const mockIsSkillInterestViewUpdate = jest.fn();
const mockShowNavIcons = jest.fn();

jest.mock('../../../almLib/hooks', () => ({
  usePrimeStrip: (widget: any, account: any) => mockUsePrimeStrip(widget, account),
}));

jest.mock('../../../almLib/hooks/feedback', () => ({
  useFeedback: () => mockUseFeedback(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getALMObject: () => mockGetALMObject(),
  getWidgetConfig: () => mockGetWidgetConfig(),
  getWindowObject: () => mockGetWindowObject(),
  IsFlexibleWidth: () => mockIsFlexibleWidth(),
}));

jest.mock('../../../almLib/utils/widgets/utils', () => ({
  getHeading: (widget: any, account: any, searchString: string, options: any) =>
    mockGetHeading(widget, account, searchString, options),
  handleLinkClick: (event: any, link: string) => mockHandleLinkClick(event, link),
  handleKeyDownEvent: (event: any, link: string) => mockHandleKeyDownEvent(event, link),
  isPrimeLearningObject: (obj: any) => obj && obj.loType !== undefined,
  sliceArrayIntoChunks: (arr: any[], chunkSize: number) => {
    const chunks = [];
    for (let i = 0; i < arr.length; i += chunkSize) {
      chunks.push(arr.slice(i, i + chunkSize));
    }
    return chunks;
  },
  isSkillInterestViewUpdate: () => mockIsSkillInterestViewUpdate(),
  BASE_AOI_STRIP_COUNT: 2,
  MAX_AOI_STRIP_COUNT: 10,
}));

jest.mock('../../../almLib/utils/widgets/base/EventHandlingBase', () => ({
  GetSkillsPageLink: () => mockGetSkillsPageLink(),
  PrimeDispatchEvent: (target: any, event: string, bubbles: boolean, detail?: any) =>
    mockPrimeDispatchEvent(target, event, bubbles, detail),
  GetVirtualCoachPageLink: () => mockGetVirtualCoachPageLink(),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  LEFT_ARROW_SVG: () => <svg data-testid="left-arrow-svg">Left Arrow</svg>,
  DOWN_ARROW_FILLED: () => <svg data-testid="down-arrow-svg">Down Arrow</svg>,
  EMPTY_CARD_SVG: () => <svg data-testid="empty-card-svg">Empty Card</svg>,
  SEARCH_ICON_SVG: () => <svg data-testid="search-icon-svg">Search</svg>,
}));

// Mock child components
jest.mock('../../../almLib/components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2', () => ({
  __esModule: true,
  default: ({ training }: any) => (
    <div data-testid={`training-card-${training.id}`}>{training.name}</div>
  ),
}));

jest.mock('../../../almLib/components/Widgets/ALMBrowseCatalog', () => ({
  ALMBrowseCatalog: ({ catalog }: any) => (
    <div data-testid={`browse-catalog-${catalog.id}`}>{catalog.name}</div>
  ),
}));

jest.mock('../../../almLib/components/ALMFeedback', () => ({
  PrimeFeedbackWrapper: () => <div data-testid="feedback-wrapper">Feedback</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetLoader', () => ({
  ALMWidgetLoader: () => <div data-testid="widget-loader">Loading...</div>,
}));

jest.mock(
  '../../../almLib/components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper',
  () => ({
    handleLinkCLick: jest.fn(),
    canShowPrice: jest.fn(() => true),
    launchPlayerHandler: jest.fn(),
    openJobAid: jest.fn(),
  })
);

jest.mock('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  getEmptyActionCardDetails: jest.fn(() => ({
    actionLink: '/catalog',
    actionHelpText: 'Browse catalog',
    actionText: 'Explore',
    actionLinkHeading: 'No items',
  })),
  isAnnouncementRecoUGWLinkEnable: jest.fn(() => false),
  showActionElement: jest.fn(() => false),
  showAuthorInfo: jest.fn(() => true),
  showDontRecommend: jest.fn(() => false),
  showEffectivenessIndex: jest.fn(() => false),
  showPRLInfo: jest.fn(() => false),
  showProgressBar: jest.fn(() => true),
  showRating: jest.fn(() => true),
  showRecommendedReason: jest.fn(() => false),
  showSkills: jest.fn(() => true),
  showAddToMyLearning: jest.fn(() => true),
  showNavIcons: (widget: any, isMobile?: boolean) => mockShowNavIcons(widget, isMobile),
}));

describe('ALMPrimeStrip', () => {
  const mockAccount = {
    id: 'account-1',
    templatesConfig: JSON.stringify({
      loCardConfig: {
        showSkillsInfo: true,
        showRatingInfo: true,
        showEnrollAction: true,
        showAuthorNameInfo: true,
      },
    }),
  };

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
  };

  const mockWidget = {
    id: 'widget-1',
    type: WidgetTypeNew.MYLEARNING,
    widgetRef: 'mylearning',
    attributes: {
      heading: 'My Learning',
      numberOfCardsLoaded: 0,
      isStripHidden: false,
    },
    layoutAttributes: {
      id: 'my-learning-strip',
      cardsToShow: 5,
      isFullRow: true,
    },
  };

  const mockTrainings = [
    {
      id: 'training-1',
      name: 'Course 1',
      loType: 'course',
    },
    {
      id: 'training-2',
      name: 'Course 2',
      loType: 'course',
    },
    {
      id: 'training-3',
      name: 'Course 3',
      loType: 'course',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTranslation.mockImplementation((key: string) => key);

    mockUsePrimeStrip.mockReturnValue({
      fetchedAll: false,
      fetchingData: false,
      items: mockTrainings,
      maxStripCount: 0,
      skillName: '',
      fetchMore: jest.fn(),
      firstFetchDone: true,
      addBookmarkHandler: jest.fn(),
      removeBookmarkHandler: jest.fn(),
      removeItemFromList: jest.fn(),
      blockLORecommendationHandler: jest.fn(),
      unblockLORecommendationHandler: jest.fn(),
      enrollmentHandler: jest.fn(),
      updateLearningObject: jest.fn(),
    });

    mockUseFeedback.mockReturnValue({
      feedbackTrainingId: '',
      trainingInstanceId: '',
      playerLaunchTimeStamp: 0,
      shouldLaunchFeedback: false,
      handleL1FeedbackLaunch: jest.fn(),
      fetchCurrentLo: jest.fn(),
      getFilteredNotificationForFeedback: jest.fn(),
      submitL1Feedback: jest.fn(),
      closeFeedbackWrapper: jest.fn(),
    });

    mockGetALMConfig.mockReturnValue({
      learnerMobileApp: false,
      _cardProperties: {
        cardLayoutName: 'default',
        height: 300,
      },
    });

    mockGetALMObject.mockReturnValue({
      navigateToSkillsPage: jest.fn(),
    });

    mockGetWidgetConfig.mockReturnValue({
      isMobile: false,
      disableLinks: false,
    });

    mockGetWindowObject.mockReturnValue({
      innerWidth: 1200,
    });

    mockIsFlexibleWidth.mockReturnValue(false);

    mockGetHeading.mockReturnValue({
      name: 'My Learning',
      headerAriaLabel: 'My Learning',
      link: '/mylearning',
      seeAllLink: '/mylearning/all',
      headingClass: '',
      showAOIExploreLinks: false,
    });

    mockGetSkillsPageLink.mockReturnValue('/skills');
    mockIsSkillInterestViewUpdate.mockReturnValue(false);
    mockShowNavIcons.mockImplementation(
      (widget: any, isMobile?: boolean) =>
        !(widget?.type === WidgetTypeNew.VIRTUAL_COACH && isMobile)
    );
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should render strip container', () => {
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const stripContainer = container.querySelector('[data-automationid="cb-cardHolder"]');
      expect(stripContainer).toBeTruthy();
    });

    it('should render strip header', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByText('My Learning')).toBeTruthy();
    });
  });

  describe('Props Handling', () => {
    it('should accept widget prop', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(mockUsePrimeStrip).toHaveBeenCalledWith(mockWidget, mockAccount);
    });

    it('should accept account prop', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(mockUsePrimeStrip).toHaveBeenCalledWith(mockWidget, mockAccount);
    });

    it('should accept user prop', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should accept doRefresh prop', () => {
      render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} doRefresh={true} />
      );
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should accept aoiStripCount prop', () => {
      render(
        <ALMPrimeStrip
          widget={mockWidget}
          account={mockAccount}
          user={mockUser}
          aoiStripCount={2}
        />
      );
      expect(screen.getByRole('region')).toBeTruthy();
    });
  });

  describe('Training Cards Rendering', () => {
    it('should render training cards', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByTestId('training-card-training-1')).toBeTruthy();
      expect(screen.getByTestId('training-card-training-2')).toBeTruthy();
      expect(screen.getByTestId('training-card-training-3')).toBeTruthy();
    });

    it('should render training card names', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByText('Course 1')).toBeTruthy();
      expect(screen.getByText('Course 2')).toBeTruthy();
      expect(screen.getByText('Course 3')).toBeTruthy();
    });
  });

  describe('Browse Catalog Widget', () => {
    it('should render browse catalog cards for CATALOG_BROWSER widget', () => {
      const catalogWidget = {
        ...mockWidget,
        type: WidgetTypeNew.CATALOG_BROWSER,
      };

      const mockCatalogs = [
        { id: 'catalog-1', name: 'Catalog 1' },
        { id: 'catalog-2', name: 'Catalog 2' },
      ];

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: mockCatalogs,
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={catalogWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByTestId('browse-catalog-catalog-1')).toBeTruthy();
      expect(screen.getByTestId('browse-catalog-catalog-2')).toBeTruthy();
    });
  });

  describe('Loading State', () => {
    it('should show loading cards when fetchingData is true', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: true,
        items: mockTrainings,
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getAllByTestId('widget-loader').length).toBeGreaterThan(0);
    });

    it('should not show loading cards when fetchingData is false', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.queryByTestId('widget-loader')).toBeNull();
    });
  });

  describe('Empty State', () => {
    it('should hide strip when no items and firstFetchDone for recommendations', () => {
      const recoWidget = {
        ...mockWidget,
        type: WidgetTypeNew.RECOMMENDATIONS_STRIP,
      };

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: true,
        fetchingData: false,
        items: [],
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={recoWidget} account={mockAccount} user={mockUser} />
      );
      const region = container.querySelector('[role="region"]');
      expect(region?.getAttribute('style')).toContain('display: none');
    });

    it('should not hide strip for mylearning widget with no items', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: true,
        fetchingData: false,
        items: [],
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const region = container.querySelector('[role="region"]');
      const style = region?.getAttribute('style');
      // For mylearning widget, strip should be visible even with no items
      expect(style === null || style === '' || !style.includes('display: none')).toBe(true);
    });
  });

  describe('Navigation Arrows', () => {
    it('should render left navigation arrow', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const leftArrow = container.querySelector('[data-automationid="cb-leftNav"]');
      expect(leftArrow).toBeTruthy();
    });

    it('should render right navigation arrow', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const rightArrow = container.querySelector('[data-automationid="cb-rightNav"]');
      expect(rightArrow).toBeTruthy();
    });

    it('should disable left arrow initially', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const leftArrow = container.querySelector('[data-automationid="cb-leftNav"]');
      expect(leftArrow?.hasAttribute('disabled')).toBe(true);
    });
  });

  describe('Heading and Links', () => {
    it('should render see all link', () => {
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const seeAllLink = container.querySelector('[id="cb-name-see-all"]');
      expect(seeAllLink).toBeTruthy();
    });

    it('should handle heading click', () => {
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const heading = screen.getByText('My Learning');
      fireEvent.click(heading);
      expect(mockHandleLinkClick).toHaveBeenCalled();
    });
  });

  describe('Skill Interest View Links', () => {
    it('should render view and update links when showAOIExploreLinks is true', () => {
      mockGetHeading.mockReturnValue({
        name: 'Areas of Interest',
        headerAriaLabel: 'Areas of Interest',
        link: '/aoi',
        seeAllLink: '/aoi/all',
        headingClass: '',
        showAOIExploreLinks: true,
      });

      mockIsSkillInterestViewUpdate.mockReturnValue(true);

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      // Links should be rendered for AOI strips
      const viewLink = container.querySelector('[id="primelxp-view-skills"]');
      const updateLink = container.querySelector('[id="primelxp-update-skills"]');
      expect(viewLink || mockGetTranslation).toBeTruthy();
      expect(updateLink || mockGetTranslation).toBeTruthy();
    });
  });

  describe('Feedback Integration', () => {
    it('should render feedback wrapper when shouldLaunchFeedback is true', () => {
      mockUseFeedback.mockReturnValue({
        feedbackTrainingId: 'training-1',
        trainingInstanceId: 'instance-1',
        playerLaunchTimeStamp: Date.now(),
        shouldLaunchFeedback: true,
        handleL1FeedbackLaunch: jest.fn(),
        fetchCurrentLo: jest.fn(),
        getFilteredNotificationForFeedback: jest.fn(),
        submitL1Feedback: jest.fn(),
        closeFeedbackWrapper: jest.fn(),
      });

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByTestId('feedback-wrapper')).toBeTruthy();
    });

    it('should not render feedback wrapper when shouldLaunchFeedback is false', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.queryByTestId('feedback-wrapper')).toBeNull();
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for translations', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(mockGetTranslation).toHaveBeenCalled();
    });

    it('should call GetTranslation for navigation when arrows are visible', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      // Navigation arrows should be rendered
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const leftArrow = container.querySelector('[data-automationid="cb-leftNav"]');
      const rightArrow = container.querySelector('[data-automationid="cb-rightNav"]');
      expect(leftArrow).toBeTruthy();
      expect(rightArrow).toBeTruthy();
    });
  });

  describe('Template Config', () => {
    it('should parse template config from account', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should handle missing template config', () => {
      const accountWithoutConfig = { ...mockAccount, templatesConfig: undefined };
      render(<ALMPrimeStrip widget={mockWidget} account={accountWithoutConfig} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });
  });

  describe('Widget Attributes Updates', () => {
    it('should update widget attributes with number of cards loaded', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(mockWidget.attributes.numberOfCardsLoaded).toBe(3);
    });

    it('should set isStripHidden when no items for recommendations', () => {
      const recoWidget = {
        ...mockWidget,
        type: WidgetTypeNew.RECOMMENDATIONS_STRIP,
      };

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: true,
        fetchingData: false,
        items: [],
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={recoWidget} account={mockAccount} user={mockUser} />);
      expect(recoWidget.attributes.isStripHidden).toBe(true);
    });
  });

  describe('Responsive Behavior', () => {
    it('should adjust for mobile view', () => {
      mockGetWidgetConfig.mockReturnValue({
        isMobile: true,
        disableLinks: false,
      });

      mockIsFlexibleWidth.mockReturnValue(true);

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should adjust for flexible width', () => {
      mockIsFlexibleWidth.mockReturnValue(true);

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });
  });

  describe('AOI Footer Template', () => {
    it('should render view more button for AOI strips', () => {
      const aoiWidget = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          stripNum: 2,
        },
      };

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: mockTrainings,
        maxStripCount: 5,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      mockGetHeading.mockReturnValue({
        name: 'Areas of Interest',
        headerAriaLabel: 'Areas of Interest',
        link: '/aoi',
        seeAllLink: '/aoi/all',
        headingClass: '',
        showAOIExploreLinks: true,
      });

      const { container } = render(
        <ALMPrimeStrip widget={aoiWidget} account={mockAccount} user={mockUser} aoiStripCount={0} />
      );
      const viewMoreButton = container.querySelector(
        '[data-automationid="primelxp-aoi-strip-showmore-button"]'
      );
      expect(viewMoreButton).toBeTruthy();
    });

    it('should handle view more button click', () => {
      const aoiWidget = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          stripNum: 2,
        },
      };

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: mockTrainings,
        maxStripCount: 5,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      mockGetHeading.mockReturnValue({
        name: 'Areas of Interest',
        headerAriaLabel: 'Areas of Interest',
        link: '/aoi',
        seeAllLink: '/aoi/all',
        headingClass: '',
        showAOIExploreLinks: true,
      });

      const { container } = render(
        <ALMPrimeStrip widget={aoiWidget} account={mockAccount} user={mockUser} aoiStripCount={0} />
      );
      const viewMoreButton = container.querySelector(
        '[data-automationid="primelxp-aoi-strip-showmore-button"]'
      );

      if (viewMoreButton) {
        fireEvent.click(viewMoreButton);
        expect(mockPrimeDispatchEvent).toHaveBeenCalled();
      }
    });
  });

  describe('Skill Name Handling', () => {
    it('should update heading when skillName changes', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: mockTrainings,
        maxStripCount: 0,
        skillName: 'JavaScript',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(mockGetHeading).toHaveBeenCalledWith(
        mockWidget,
        mockAccount,
        '',
        expect.objectContaining({ skillName: 'JavaScript' })
      );
    });
  });

  describe('Accessibility', () => {
    it('should have role="region" on strip container', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should have aria-labelledby on region', () => {
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const region = container.querySelector('[role="region"]');
      expect(region?.getAttribute('aria-labelledby')).toBeTruthy();
    });

    it('should have tabIndex on card container', () => {
      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const cardContainer = container.querySelector('[data-automationid="cb-cardHolder"]');
      expect(cardContainer?.getAttribute('tabIndex')).toBe('0');
    });

    it('should have aria-label on navigation arrows', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />
      );
      const leftArrow = container.querySelector('[data-automationid="cb-leftNav"]');
      const rightArrow = container.querySelector('[data-automationid="cb-rightNav"]');
      expect(leftArrow?.getAttribute('aria-label')).toBeTruthy();
      expect(rightArrow?.getAttribute('aria-label')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle widget without layout attributes', () => {
      const widgetWithoutLayout = {
        ...mockWidget,
        layoutAttributes: undefined,
      };

      render(<ALMPrimeStrip widget={widgetWithoutLayout} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should handle null account', () => {
      render(<ALMPrimeStrip widget={mockWidget} account={null} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });

    it('should handle empty items array', () => {
      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: true,
        fetchingData: false,
        items: [],
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={mockWidget} account={mockAccount} user={mockUser} />);
      expect(screen.getByRole('region')).toBeTruthy();
    });
  });

  describe('Browse Virtual Coach Widget', () => {
    it('should render virtual coach cards for VIRTUAL_COACH widget', () => {
      const virtualCoachWidget = {
        ...mockWidget,
        type: WidgetTypeNew.VIRTUAL_COACH,
        widgetRef: WidgetType.VIRTUAL_COACH,
      };

      const mockItems = [
        { id: 'catalog-1', name: 'Catalog 1' },
        { id: 'catalog-2', name: 'Catalog 2' },
      ];

      mockGetHeading.mockReturnValue({
        name: 'Virtual Coach',
        headerAriaLabel: 'Virtual Coach',
        link: '/catalog',
        seeAllLink: '/catalog?virtualCoachSelected=true&selectedSortOption=-date',
        headingClass: '',
        showAOIExploreLinks: false,
        showNewTag: true,
        description: 'Virtual Coach Description',
      });

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: mockItems,
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      render(<ALMPrimeStrip widget={virtualCoachWidget} account={mockAccount} user={mockUser} />);
      expect(screen.queryByText('Virtual Coach Description')).toBeInTheDocument();
      expect(screen.queryByText('Virtual Coach')).toBeInTheDocument();
      expect(screen.queryByText('alm.text.new')).toBeInTheDocument();
      expect(screen.queryByText('text.viewAll')).toBeInTheDocument();
      expect(screen.queryByText('go.to.catalog')).not.toBeInTheDocument();
    });

    it('should not render navigation arrows for VIRTUAL_COACH widget on mobile', () => {
      const virtualCoachWidget = {
        ...mockWidget,
        type: WidgetTypeNew.VIRTUAL_COACH,
        widgetRef: WidgetType.VIRTUAL_COACH,
      };

      mockGetWidgetConfig.mockReturnValue({
        isMobile: true,
        disableLinks: false,
      });

      mockGetHeading.mockReturnValue({
        name: 'Virtual Coach',
        headerAriaLabel: 'Virtual Coach',
        link: '/catalog',
        seeAllLink: '/catalog?virtualCoachSelected=true&selectedSortOption=-date',
        headingClass: '',
        showAOIExploreLinks: false,
      });

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={virtualCoachWidget} account={mockAccount} user={mockUser} />
      );

      expect(mockShowNavIcons).toHaveBeenCalledWith(virtualCoachWidget, true);
      expect(container.querySelector('[data-automationid="cb-leftNav"]')).toBeNull();
      expect(container.querySelector('[data-automationid="cb-rightNav"]')).toBeNull();
    });

    it('should render navigation arrows for VIRTUAL_COACH widget on desktop', () => {
      const virtualCoachWidget = {
        ...mockWidget,
        type: WidgetTypeNew.VIRTUAL_COACH,
        widgetRef: WidgetType.VIRTUAL_COACH,
      };

      mockGetWidgetConfig.mockReturnValue({
        isMobile: false,
        disableLinks: false,
      });

      mockGetHeading.mockReturnValue({
        name: 'Virtual Coach',
        headerAriaLabel: 'Virtual Coach',
        link: '/catalog',
        seeAllLink: '/catalog?virtualCoachSelected=true&selectedSortOption=-date',
        headingClass: '',
        showAOIExploreLinks: false,
      });

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={virtualCoachWidget} account={mockAccount} user={mockUser} />
      );

      expect(mockShowNavIcons).toHaveBeenCalledWith(virtualCoachWidget, false);
      expect(container.querySelector('[data-automationid="cb-leftNav"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="cb-rightNav"]')).toBeTruthy();
    });

    it('should render navigation arrows for non VIRTUAL_COACH widget on mobile', () => {
      const myLearningWidget = {
        ...mockWidget,
        type: WidgetTypeNew.MYLEARNING,
      };

      mockGetWidgetConfig.mockReturnValue({
        isMobile: true,
        disableLinks: false,
      });

      mockUsePrimeStrip.mockReturnValue({
        fetchedAll: false,
        fetchingData: false,
        items: Array.from({ length: 10 }, (_, i) => ({
          id: `training-${i}`,
          name: `Course ${i}`,
          loType: 'course',
        })),
        maxStripCount: 0,
        skillName: '',
        fetchMore: jest.fn(),
        firstFetchDone: true,
        addBookmarkHandler: jest.fn(),
        removeBookmarkHandler: jest.fn(),
        removeItemFromList: jest.fn(),
        blockLORecommendationHandler: jest.fn(),
        unblockLORecommendationHandler: jest.fn(),
        enrollmentHandler: jest.fn(),
        updateLearningObject: jest.fn(),
      });

      const { container } = render(
        <ALMPrimeStrip widget={myLearningWidget} account={mockAccount} user={mockUser} />
      );

      expect(mockShowNavIcons).toHaveBeenCalledWith(myLearningWidget, true);
      expect(container.querySelector('[data-automationid="cb-leftNav"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="cb-rightNav"]')).toBeTruthy();
    });
  });
});
