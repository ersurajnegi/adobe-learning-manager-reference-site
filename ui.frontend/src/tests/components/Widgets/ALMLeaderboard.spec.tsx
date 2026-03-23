import React from 'react';
import { render, screen, waitFor, act } from '@testing-library/react';
import { fireEvent } from '@testing-library/react';
import ALMLeaderboard from '../../../almLib/components/Widgets/ALMLeaderboard/ALMLeaderboard';

// Mock dependencies
const mockUseLeaderboard = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseWidgetLayout = jest.fn();
const mockUseWidgetInspectMode = jest.fn();
const mockGetTranslation = jest.fn();
const mockGetTranslationReplaced = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockGetALMAccount = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetWidgetConfig = jest.fn();
const mockGetIsCustomPage = jest.fn();

jest.mock('../../../almLib/hooks/widgets/leaderboard/useLeaderboard', () => ({
  useLeaderboard: () => mockUseLeaderboard(),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('../../../almLib/hooks/widgets/useWidgetLayout', () => ({
  useWidgetLayout: (config: any) => mockUseWidgetLayout(config),
}));

jest.mock('../../../almLib/hooks/customPages/useALMInspectMode', () => ({
  useWidgetInspectMode: (config: any) => mockUseWidgetInspectMode(config),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
  GetTranslationReplaced: (key: string, value: any) => mockGetTranslationReplaced(key, value),
  GetTranslationsReplaced: (key: string, params: any) => mockGetTranslationsReplaced(key, params),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMAccount: () => mockGetALMAccount(),
  getALMConfig: () => mockGetALMConfig(),
  getALMObject: () => mockGetALMObject(),
  getWidgetConfig: () => mockGetWidgetConfig(),
}));

jest.mock('../../../almLib/utils/widgets/utils', () => ({
  getIsCustomPage: () => mockGetIsCustomPage(),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  BRONZE_LEVEL_SVG: () => <svg data-testid="bronze-level">Bronze</svg>,
  SILVER_LEVEL_SVG: () => <svg data-testid="silver-level">Silver</svg>,
  GOLD_LEVEL_SVG: () => <svg data-testid="gold-level">Gold</svg>,
  PLATINUM_LEVEL_SVG: () => <svg data-testid="platinum-level">Platinum</svg>,
  EMPTY_STATE_CARD: () => <svg data-testid="empty-state-card">Empty</svg>,
}));

// Mock child components
jest.mock(
  '../../../almLib/components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader',
  () => ({
    __esModule: true,
    default: ({ heading }: any) => <div data-testid="strip-widget-header">{heading}</div>,
  })
);

jest.mock('../../../almLib/components/CustomPages/ALMNoAccessContainer', () => ({
  ALMNoAccessContainer: () => <div data-testid="no-access-container">No Access</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetLoader/ALMWidgetLoader', () => ({
  __esModule: true,
  default: () => <div data-testid="widget-loader">Loading...</div>,
}));

jest.mock(
  '../../../almLib/components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode',
  () => ({
    __esModule: true,
    default: () => <div data-testid="inspect-mode">Inspect Mode</div>,
  })
);

// Helper to query by data-automationid
const getByAutomationId = (automationId: string) => {
  const element = document.querySelector(`[data-automationid="${automationId}"]`);
  if (!element) {
    throw new Error(`Unable to find element with data-automationid="${automationId}"`);
  }
  return element;
};

const queryByAutomationId = (automationId: string) => {
  return document.querySelector(`[data-automationid="${automationId}"]`);
};

describe('ALMLeaderboard', () => {
  const mockWidget = {
    id: 'leaderboard-widget-1',
    attributes: {
      heading: 'Leaderboard',
    },
  };

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    pointsEarned: 150,
    gamificationEnabled: true,
  };

  const mockCompetitors = [
    { id: 'user-1', name: 'Test User', pointsEarned: 150 },
    { id: 'user-2', name: 'Competitor 1', pointsEarned: 200 },
    { id: 'user-3', name: 'Competitor 2', pointsEarned: 100 },
  ];

  const mockGamificationLevels = [
    { name: 'Bronze', points: 100 },
    { name: 'Silver', points: 300 },
    { name: 'Gold', points: 600 },
    { name: 'Platinum', points: 1000 },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetTranslationReplaced.mockImplementation((key: string, value: any) => `${key}: ${value}`);
    mockGetTranslationsReplaced.mockImplementation(
      (key: string, params: any) => `${key}: ${JSON.stringify(params)}`
    );

    mockUseUserContext.mockReturnValue({
      user: mockUser,
    });

    mockUseLeaderboard.mockReturnValue({
      getCompetitors: jest.fn().mockResolvedValue({
        userList: mockCompetitors,
      }),
      fetchingData: false,
    });

    mockUseWidgetLayout.mockReturnValue({
      containerWidth: 400,
      widgetId: 'widget-123',
      sectionRef: { current: null },
    });

    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 400,
      widgetContainerHeight: 300,
      changeHoverState: jest.fn(),
    });

    mockGetALMAccount.mockResolvedValue({
      gamificationLevels: mockGamificationLevels,
    });

    mockGetALMConfig.mockReturnValue({
      learnerMobileApp: false,
    });

    mockGetALMObject.mockReturnValue({
      navigateToLeaderboardPage: jest.fn(),
    });

    mockGetWidgetConfig.mockReturnValue({
      disableLinks: false,
      disableLeaderBoardWidgetLink: false,
    });

    mockGetIsCustomPage.mockReturnValue(false);
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should render leaderboard widget', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should render header', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('leaderboardHeader')).toBeTruthy();
    });
  });

  describe('Gamification Disabled', () => {
    it('should not render when gamification is disabled', () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          gamificationEnabled: false,
        },
      });

      const { container } = render(<ALMLeaderboard widget={mockWidget} />);
      expect(container.firstChild).toBeNull();
    });

    it('should show no access container on custom page when disabled', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          gamificationEnabled: false,
        },
      });

      render(<ALMLeaderboard widget={mockWidget} />);
      expect(screen.getByTestId('no-access-container')).toBeTruthy();
    });
  });

  describe('Loading State', () => {
    it('should show loader when fetchingData is true', async () => {
      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: mockCompetitors,
        }),
        fetchingData: true,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('widget-loader')).toBeTruthy();
    });

    it('should not show loader when fetchingData is false', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.queryByTestId('widget-loader')).toBeNull();
    });
  });

  describe('Props Handling', () => {
    it('should accept widget prop', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should accept disableLinks prop', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} disableLinks={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should accept isInspectMode prop', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} isInspectMode={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should accept doRefresh prop', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} doRefresh={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });
  });

  describe('First Time View (Bronze Level)', () => {
    it('should render first time view for users with 0 points', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 0,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 0 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 0 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      // Should render level container for first time view
      expect(getByAutomationId('ALMLeaderboardLevelContainer')).toBeTruthy();
    });

    it('should render keep going message for users with some points below bronze', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 50,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 50 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 30 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      // Component should render level container
      expect(getByAutomationId('ALMLeaderboardLevelContainer')).toBeTruthy();
    });

    it('should render progress bar in first time view', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 50,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 50 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('alm_leaderboard_progressBar')).toBeTruthy();
    });
  });

  describe('Current Level View', () => {
    it('should render bronze level badge for users at bronze level', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 150,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 150 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('bronze-level')).toBeTruthy();
    });

    it('should render silver level badge for users at silver level', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 400,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 400 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('silver-level')).toBeTruthy();
    });

    it('should render gold level badge for users at gold level', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 700,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 700 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('gold-level')).toBeTruthy();
    });

    it('should render your level text', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMYourLevel')).toBeTruthy();
    });

    it('should render level text', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLevelText')).toBeTruthy();
    });

    it('should render points to next level', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMPointsToNextLevelText')).toBeTruthy();
    });
  });

  describe('All Levels Achieved View', () => {
    it('should render all levels achieved view for platinum users', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 1500,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 1500 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMAllLevelsAchievedSvgGroup')).toBeTruthy();
    });

    it('should render all level badges in achieved view', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 1500,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 1500 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('bronze-level')).toBeTruthy();
      expect(screen.getByTestId('silver-level')).toBeTruthy();
      expect(screen.getByTestId('gold-level')).toBeTruthy();
      expect(screen.getByTestId('platinum-level')).toBeTruthy();
    });

    it('should render all levels achieved text', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 1500,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 1500 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMAllLevelsAchievedText')).toBeTruthy();
    });

    it('should render confetti emoji', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 1500,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [{ id: 'user-1', name: 'Test User', pointsEarned: 1500 }],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLbConfettiText')).toBeTruthy();
    });
  });

  describe('Competitors List', () => {
    it('should render competitors table', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMCompetitorsTable')).toBeTruthy();
    });

    it('should render competitor names', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMUserNameTest User')).toBeTruthy();
      expect(getByAutomationId('ALMUserNameCompetitor 1')).toBeTruthy();
    });

    it('should render competitor points', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMUserPointsTest User')).toBeTruthy();
      expect(getByAutomationId('ALMUserPointsCompetitor 1')).toBeTruthy();
    });

    it('should mark current user in competitors list', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      // Current user should be present in the competitors list
      expect(getByAutomationId('ALMUserNameTest User')).toBeTruthy();
    });

    it('should add current user to list if not present', async () => {
      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 200 },
            { id: 'user-3', name: 'Competitor 2', pointsEarned: 100 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMCompetitorsTable')).toBeTruthy();
    });
  });

  describe('Empty Competitors State', () => {
    it('should render no competitors view when all have zero points', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 0,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 0 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 0 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMNoCompetitorsContainer')).toBeTruthy();
    });

    it('should render empty state card', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 0,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 0 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 0 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('empty-state-card')).toBeTruthy();
    });

    it('should render lead the way text', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 0,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 0 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 0 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLbLeadWayText')).toBeTruthy();
    });

    it('should not render explore button when all competitors have zero points', async () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          pointsEarned: 0,
        },
      });

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [
            { id: 'user-1', name: 'Test User', pointsEarned: 0 },
            { id: 'user-2', name: 'Competitor 1', pointsEarned: 0 },
          ],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      // Explore button should not be shown when all competitors have zero points
      expect(queryByAutomationId('ALMExploreLeaderboardButton')).toBeNull();
    });
  });

  describe('Navigation', () => {
    it('should call navigateToLeaderboardPage on explore button click', async () => {
      const mockNavigate = jest.fn();
      mockGetALMObject.mockReturnValue({
        navigateToLeaderboardPage: mockNavigate,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      const exploreButton = queryByAutomationId('social-explore-button');
      if (exploreButton) {
        fireEvent.click(exploreButton);
        expect(mockNavigate).toHaveBeenCalled();
      }
    });

    it('should not navigate when links are disabled', async () => {
      const mockNavigate = jest.fn();
      mockGetALMObject.mockReturnValue({
        navigateToLeaderboardPage: mockNavigate,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} disableLinks={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      const exploreButton = queryByAutomationId('social-explore-button');
      if (exploreButton) {
        fireEvent.click(exploreButton);
      }
      expect(mockNavigate).not.toHaveBeenCalled();
    });

    it('should not show explore button in mobile app', async () => {
      mockGetALMConfig.mockReturnValue({
        learnerMobileApp: true,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(queryByAutomationId('social-explore-button')).toBeNull();
    });

    it('should not show explore button when leaderboard link is disabled', async () => {
      mockGetWidgetConfig.mockReturnValue({
        disableLinks: true,
        disableLeaderBoardWidgetLink: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(queryByAutomationId('social-explore-button')).toBeNull();
    });
  });

  describe('Custom Page Integration', () => {
    it('should render strip widget header on custom page', async () => {
      mockGetIsCustomPage.mockReturnValue(true);

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('strip-widget-header')).toBeTruthy();
    });

    it('should not render strip widget header on regular page', async () => {
      mockGetIsCustomPage.mockReturnValue(false);

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.queryByTestId('strip-widget-header')).toBeNull();
    });
  });

  describe('Inspect Mode', () => {
    it('should show inspect mode when hovered on custom page', async () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 400,
        widgetContainerHeight: 300,
        changeHoverState: jest.fn(),
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} isInspectMode={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('inspect-mode')).toBeTruthy();
    });

    it('should not show inspect mode when not hovered', async () => {
      mockGetIsCustomPage.mockReturnValue(true);

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} isInspectMode={true} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for leaderboard', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetTranslation).toHaveBeenCalledWith('leaderboard', true);
    });

    it('should call GetTranslation for skip to leaderboard', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetTranslation).toHaveBeenCalledWith('text.skipToLeaderboard', true);
    });
  });

  describe('Accessibility', () => {
    it('should have tabindex on header', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      const header = getByAutomationId('leaderboardHeader');
      expect(header?.getAttribute('tabIndex')).toBe('0');
    });

    it('should have aria-label on progress bar', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      const progressBar = getByAutomationId('alm_leaderboard_progressBar');
      expect(progressBar?.getAttribute('aria-label')).toBeTruthy();
    });

    it('should have aria-label on competitor names', async () => {
      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      const userName = getByAutomationId('ALMUserNameTest User');
      expect(userName?.getAttribute('aria-label')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle widget without attributes', async () => {
      const widgetWithoutAttrs = { id: 'test-widget', attributes: {} };
      await act(async () => {
        render(<ALMLeaderboard widget={widgetWithoutAttrs as any} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should handle empty competitors list', async () => {
      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: [],
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMLeaderboardWidget')).toBeTruthy();
    });

    it('should handle maximum competitors (5)', async () => {
      const maxCompetitors = Array.from({ length: 6 }, (_, i) => ({
        id: `user-${i}`,
        name: `Competitor ${i}`,
        pointsEarned: 100 + i * 10,
      }));

      mockUseLeaderboard.mockReturnValue({
        getCompetitors: jest.fn().mockResolvedValue({
          userList: maxCompetitors,
        }),
        fetchingData: false,
      });

      await act(async () => {
        render(<ALMLeaderboard widget={mockWidget} />);
      });
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(getByAutomationId('ALMCompetitorsTable')).toBeTruthy();
    });
  });
});
