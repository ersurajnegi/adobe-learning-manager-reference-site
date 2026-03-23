import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { IntlProvider } from 'react-intl';
import ALMSocialLearning from '../../../almLib/components/Widgets/ALMSocialLearningWidget/ALMSocialLearning';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetTranslationReplaced = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockUseSocialLearning = jest.fn();
const mockUseWidgetLayout = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseWidgetInspectMode = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetWidgetConfig = jest.fn();
const mockGetIsCustomPage = jest.fn();
const mockGetFormattedDate = jest.fn();
const mockGetUserProfilePageLink = jest.fn();
const mockSendLinkEvent = jest.fn();

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
  GetTranslationReplaced: (key: string, value: any) => mockGetTranslationReplaced(key, value),
  GetTranslationsReplaced: (key: string, params: any) => mockGetTranslationsReplaced(key, params),
}));

jest.mock('../../../almLib/hooks/widgets/socialLearning/useSocialLearning', () => ({
  useSocialLearning: () => mockUseSocialLearning(),
}));

jest.mock('../../../almLib/hooks/widgets/useWidgetLayout', () => ({
  useWidgetLayout: (config: any) => mockUseWidgetLayout(config),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('../../../almLib/hooks/customPages/useALMInspectMode', () => ({
  useWidgetInspectMode: (config: any) => mockUseWidgetInspectMode(config),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getALMObject: () => mockGetALMObject(),
  getWidgetConfig: () => mockGetWidgetConfig(),
}));

jest.mock('../../../almLib/utils/widgets/utils', () => ({
  getIsCustomPage: () => mockGetIsCustomPage(),
  GetFormattedDate: (date: string, locale: string) => mockGetFormattedDate(date, locale),
  extractTextFromReactNode: (node: any) => (typeof node === 'string' ? node : ''),
}));

jest.mock('../../../almLib/utils/widgets/base/EventHandlingBase', () => ({
  GetUserProfilePageLink: () => mockGetUserProfilePageLink(),
  SendLinkEvent: (link: string) => mockSendLinkEvent(link),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  DEFAULT_USER_AVATAR_SVG: (altText: string) => <svg data-testid="default-avatar">{altText}</svg>,
}));

// Mock child components
jest.mock('../../../almLib/components/Common/ALMImage', () => ({
  ALMImage: ({ src, altText }: any) => (
    <img data-testid="alm-image" src={src} alt={altText} />
  ),
}));

jest.mock('../../../almLib/components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader', () => ({
  __esModule: true,
  default: ({ heading }: any) => <div data-testid="strip-widget-header">{heading}</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMNoAccessContainer/ALMNoAccessContainer', () => ({
  __esModule: true,
  default: () => <div data-testid="no-access-container">No Access</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetLoader/ALMWidgetLoader', () => ({
  __esModule: true,
  default: () => <div data-testid="widget-loader">Loading...</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: () => <div data-testid="inspect-mode">Inspect Mode</div>,
}));

// Helper to wrap component with IntlProvider
const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" messages={{}}>
      {component}
    </IntlProvider>
  );
};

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

describe('ALMSocialLearning', () => {
  const mockWidget = {
    id: 'social-widget-1',
    attributes: {
      heading: 'Social Learning',
    },
  };

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    avatarUrl: 'https://example.com/avatar.jpg',
    account: {
      enableSocialLearning: true,
    },
  };

  const mockPosts = [
    {
      id: 'post-1',
      text: 'This is a test post',
      dateUpdated: new Date().toISOString(),
      createdBy: {
        id: 'user-1',
        name: 'John Doe',
        avatarUrl: 'https://example.com/john.jpg',
        state: 'ACTIVE',
      },
      parent: {
        id: 'board-1',
      },
      userMentions: [],
    },
    {
      id: 'post-2',
      text: 'Another test post @[user:123]',
      dateUpdated: new Date(Date.now() - 1000000).toISOString(),
      createdBy: {
        id: 'user-2',
        name: 'Jane Smith',
        avatarUrl: 'https://example.com/jane.jpg',
        state: 'ACTIVE',
      },
      parent: {
        id: 'board-1',
      },
      userMentions: [
        {
          id: '123',
          name: 'Mentioned User',
          state: 'ACTIVE',
        },
      ],
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetTranslationReplaced.mockImplementation((key: string, value: any) => `${key}: ${value}`);
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) =>
      `${key}: ${JSON.stringify(params)}`
    );

    mockUseWidgetLayout.mockReturnValue({
      containerWidth: 400,
      widgetId: 'widget-123',
      sectionRef: { current: null },
    });

    mockUseUserContext.mockReturnValue({
      user: mockUser,
    });

    mockUseSocialLearning.mockReturnValue({
      posts: mockPosts,
      showExploreBox: false,
      emptyView: false,
      fetchingData: false,
    });

    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 400,
      widgetContainerHeight: 300,
      changeHoverState: jest.fn(),
    });

    mockGetALMConfig.mockReturnValue({
      learnerMobileApp: false,
    });

    mockGetALMObject.mockReturnValue({
      navigateToSocial: jest.fn(),
    });

    mockGetWidgetConfig.mockReturnValue({
      disableLinks: false,
      disableSocialWidgetLink: false,
    });

    mockGetIsCustomPage.mockReturnValue(false);
    mockGetFormattedDate.mockReturnValue('2 hours ago');
    mockGetUserProfilePageLink.mockReturnValue('/profile');
  });

  describe('Basic Rendering', () => {
    it('should render social widget container with automationid', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const container = getByAutomationId('social-container');
      expect(container.getAttribute('data-automationid')).toBe('social-container');
    });

    it('should render header with tabIndex', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const header = getByAutomationId('social-header');
      expect(header.getAttribute('tabIndex')).toBe('0');
    });

    it('should render social card with complementary role', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const card = getByAutomationId('social-card');
      expect(card.getAttribute('role')).toBe('complementary');
    });
  });

  describe('Social Learning Disabled', () => {
    it('should not render when social learning is disabled', () => {
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          account: { enableSocialLearning: false },
        },
      });

      const { container } = renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(container.firstChild).toBeNull();
    });

    it('should show no access container on custom page when disabled', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseUserContext.mockReturnValue({
        user: {
          ...mockUser,
          account: { enableSocialLearning: false },
        },
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.getByTestId('no-access-container')).toHaveTextContent('No Access');
    });
  });

  describe('Loading State', () => {
    it('should show loader when fetchingData is true', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: [],
        showExploreBox: false,
        emptyView: false,
        fetchingData: true,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.getByTestId('widget-loader')).toHaveTextContent('Loading...');
    });

    it('should not show loader when fetchingData is false', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.queryByTestId('widget-loader')).toBeNull();
    });
  });

  describe('Props Handling', () => {
    it('should render container when widget prop is provided', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const container = getByAutomationId('social-container');
      expect(container.getAttribute('data-automationid')).toBe('social-container');
    });

    it('should render container when disableLinks is true', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} disableLinks={true} />);
      const container = getByAutomationId('social-container');
      expect(container.getAttribute('data-automationid')).toBe('social-container');
    });

    it('should render container when isInspectMode is true', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} isInspectMode={true} />);
      const container = getByAutomationId('social-container');
      expect(container.getAttribute('data-automationid')).toBe('social-container');
    });
  });

  describe('Posts Rendering', () => {
    it('should render posts section with automationid', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const section = getByAutomationId('posts-section');
      expect(section.getAttribute('data-automationid')).toBe('posts-section');
    });

    it('should render posts list with automationid', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const list = getByAutomationId('social-posts-list');
      expect(list.getAttribute('data-automationid')).toBe('social-posts-list');
    });

    it('should render individual post elements with correct automationids', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-post-0').getAttribute('data-automationid')).toBe('social-post-0');
      expect(getByAutomationId('social-post-1').getAttribute('data-automationid')).toBe('social-post-1');
    });

    it('should render user name elements with correct automationids', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('userName-0').getAttribute('data-automationid')).toBe('userName-0');
      expect(getByAutomationId('userName-1').getAttribute('data-automationid')).toBe('userName-1');
    });

    it('should render post text with user names from mock data', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('userName-0').textContent).toBe('John Doe');
      expect(getByAutomationId('userName-1').textContent).toBe('Jane Smith');
    });

    it('should render date elements with automationids', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('updatedOn-0').getAttribute('data-automationid')).toBe('updatedOn-0');
      expect(getByAutomationId('updatedOn-1').getAttribute('data-automationid')).toBe('updatedOn-1');
    });
  });

  describe('User Avatars', () => {
    it('should render user profile image containers', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('user-profile-0').getAttribute('data-automationid')).toBe('user-profile-0');
      expect(getByAutomationId('user-profile-1').getAttribute('data-automationid')).toBe('user-profile-1');
    });

    it('should render default avatar SVG for users without avatar URL', () => {
      const postsWithoutAvatar = [
        {
          ...mockPosts[0],
          createdBy: {
            ...mockPosts[0].createdBy,
            avatarUrl: '',
          },
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: postsWithoutAvatar,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.getByTestId('default-avatar').tagName).toBe('svg');
    });

    it('should render default avatar SVG for deleted users', () => {
      const postsWithDeletedUser = [
        {
          ...mockPosts[0],
          createdBy: {
            ...mockPosts[0].createdBy,
            state: 'DELETED',
          },
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: postsWithDeletedUser,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.getByTestId('default-avatar').tagName).toBe('svg');
    });
  });

  describe('User Mentions', () => {
    it('should render post-text element for post with mentions', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const postText = getByAutomationId('post-text-1');
      expect(postText.getAttribute('data-automationid')).toBe('post-text-1');
    });

    it('should render post element even with inactive user mention', () => {
      const postsWithInactiveUser = [
        {
          ...mockPosts[1],
          userMentions: [
            {
              id: '123',
              name: 'Inactive User',
              state: 'INACTIVE',
            },
          ],
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: postsWithInactiveUser,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-post-0').getAttribute('data-automationid')).toBe('social-post-0');
    });
  });

  describe('Empty State', () => {
    it('should render empty state image element', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: [],
        showExploreBox: false,
        emptyView: true,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const img = getByAutomationId('social-empty-state-image');
      expect(img.tagName).toBe('IMG');
    });

    it('should render explore button in empty state', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: [],
        showExploreBox: false,
        emptyView: true,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const exploreButtons = document.querySelectorAll('[data-automationid="social-explore-button"]');
      expect(exploreButtons.length).toBeGreaterThan(0);
    });

    it('should not render explore button when links are disabled', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: [],
        showExploreBox: false,
        emptyView: true,
        fetchingData: false,
      });

      mockGetWidgetConfig.mockReturnValue({
        disableLinks: true,
        disableSocialWidgetLink: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const exploreButtons = document.querySelectorAll('[data-automationid="social-explore-button"]');
      expect(exploreButtons.length).toBe(0);
    });
  });

  describe('Explore Box', () => {
    it('should render explore box element when showExploreBox is true', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: mockPosts,
        showExploreBox: true,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-explore').getAttribute('data-automationid')).toBe('social-explore');
    });

    it('should render explore message element when showExploreBox is true', () => {
      mockUseSocialLearning.mockReturnValue({
        posts: mockPosts,
        showExploreBox: true,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-explore-message').getAttribute('data-automationid')).toBe('social-explore-message');
    });
  });

  describe('Custom Page Integration', () => {
    it('should render strip widget header on custom page', () => {
      mockGetIsCustomPage.mockReturnValue(true);

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.getByTestId('strip-widget-header').getAttribute('data-testid')).toBe('strip-widget-header');
    });

    it('should not render strip widget header on regular page', () => {
      mockGetIsCustomPage.mockReturnValue(false);

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(screen.queryByTestId('strip-widget-header')).toBeNull();
    });
  });

  describe('Inspect Mode', () => {
    it('should show inspect mode component when hovered on custom page', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 400,
        widgetContainerHeight: 300,
        changeHoverState: jest.fn(),
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} isInspectMode={true} />);
      expect(screen.getByTestId('inspect-mode')).toHaveTextContent('Inspect Mode');
    });

    it('should not show inspect mode when not hovered', () => {
      mockGetIsCustomPage.mockReturnValue(true);

      renderWithIntl(<ALMSocialLearning widget={mockWidget} isInspectMode={true} />);
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });
  });

  describe('Navigation', () => {
    it('should call navigateToSocial on explore button click', () => {
      const mockNavigateToSocial = jest.fn();
      mockGetALMObject.mockReturnValue({
        navigateToSocial: mockNavigateToSocial,
      });

      mockUseSocialLearning.mockReturnValue({
        posts: mockPosts,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const exploreButton = getByAutomationId('social-explore-button');
      userEvent.click(exploreButton as HTMLElement);
      expect(mockNavigateToSocial).toHaveBeenCalled();
    });

    it('should not navigate when links are disabled', () => {
      const mockNavigateToSocial = jest.fn();
      mockGetALMObject.mockReturnValue({
        navigateToSocial: mockNavigateToSocial,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} disableLinks={true} />);
      const exploreButton = queryByAutomationId('social-explore-button');
      if (exploreButton) {
        userEvent.click(exploreButton as HTMLElement);
      }
      expect(mockNavigateToSocial).not.toHaveBeenCalled();
    });

    it('should not show explore button in mobile app', () => {
      mockGetALMConfig.mockReturnValue({
        learnerMobileApp: true,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(queryByAutomationId('social-explore-button')).toBeNull();
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for skip to social', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('text.skipToSocial', true);
    });

    it('should call GetTranslation for social feed', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('socialFeed', true);
    });
  });

  describe('Widget Layout Integration', () => {
    it('should call useWidgetLayout with correct params', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(mockUseWidgetLayout).toHaveBeenCalledWith({ widget: mockWidget });
    });

    it('should apply containerWidth from useWidgetLayout as inline style', () => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 500,
        widgetId: 'widget-123',
        sectionRef: { current: null },
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const container = getByAutomationId('social-container');
      expect(container?.getAttribute('style')).toContain('width: 500px');
    });
  });

  describe('User Context Integration', () => {
    it('should call useUserContext on render', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(mockUseUserContext).toHaveBeenCalled();
    });

    it('should render nothing when user context returns null', () => {
      mockUseUserContext.mockReturnValue(null);

      const { container } = renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Time Formatting', () => {
    it('should render date element for posts older than 7 days', () => {
      const oldDate = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
      const oldPosts = [
        {
          ...mockPosts[0],
          dateUpdated: oldDate,
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: oldPosts,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('updatedOn-0').getAttribute('data-automationid')).toBe('updatedOn-0');
    });

    it('should call GetFormattedDate for recent posts', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(mockGetFormattedDate).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have role="complementary" on social card', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const card = getByAutomationId('social-card');
      expect(card?.getAttribute('role')).toBe('complementary');
    });

    it('should have tabindex="0" on header', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const header = getByAutomationId('social-header');
      expect(header?.getAttribute('tabIndex')).toBe('0');
    });

    it('should have aria-label on posts', () => {
      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      const post = getByAutomationId('social-post-0');
      const ariaLabel = post?.getAttribute('aria-label');
      expect(ariaLabel).not.toBeNull();
      expect(typeof ariaLabel).toBe('string');
    });
  });

  describe('Edge Cases', () => {
    it('should render container with automationid for widget without attributes', () => {
      const widgetWithoutAttrs = { id: 'test-widget', attributes: {} };
      renderWithIntl(<ALMSocialLearning widget={widgetWithoutAttrs as any} />);
      const container = getByAutomationId('social-container');
      expect(container.getAttribute('data-automationid')).toBe('social-container');
    });

    it('should render post element even when post has no text', () => {
      const postsWithoutText = [
        {
          ...mockPosts[0],
          text: null,
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: postsWithoutText,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-post-0').getAttribute('data-automationid')).toBe('social-post-0');
    });

    it('should render post element when userMentions is undefined', () => {
      const postsWithoutMentions = [
        {
          ...mockPosts[0],
          userMentions: undefined,
        },
      ];

      mockUseSocialLearning.mockReturnValue({
        posts: postsWithoutMentions,
        showExploreBox: false,
        emptyView: false,
        fetchingData: false,
      });

      renderWithIntl(<ALMSocialLearning widget={mockWidget} />);
      expect(getByAutomationId('social-post-0').getAttribute('data-automationid')).toBe('social-post-0');
    });
  });
});
