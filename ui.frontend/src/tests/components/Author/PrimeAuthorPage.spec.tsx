/**
 * Unit Tests for PrimeAuthorPage Component
 * 
 * NOTE: Component is marked "Please Do not use this Component" - appears to be deprecated/legacy
 * 
 * Component handles:
 * - Author profile display (avatar, name, bio)
 * - Training list with grid/list view toggle
 * - Sorting and filtering
 * - Enrollment and bookmarking
 * - Feedback wrapper integration
 * - Mobile/desktop responsive layouts
 * 
 * Testing Strategy:
 * - Focused tests for critical paths
 * - Mock all complex dependencies
 * - Test key user interactions
 * - Document testing challenges
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrimeAuthorPage from '../../../almLib/components/Author/PrimeAuthorPage';

// Mock all dependencies
const mockUseAuthor = jest.fn();
const mockUseFeedback = jest.fn();
const mockUseLoadMore = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseIntl = jest.fn();
const mockUseDeviceTypeContext = jest.fn();
const mockUseDialog = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetPathParams = jest.fn();
const mockGetQueryParamsFromUrl = jest.fn();
const mockGetTranslation = jest.fn();
const mockSetTrainingsLayout = jest.fn();
const mockNavigateToLo = jest.fn();
const mockGetInitialView = jest.fn();
const mockContainsSubstr = jest.fn();

jest.mock('../../../almLib/hooks/author', () => ({
  useAuthor: (...args: any[]) => mockUseAuthor(...args),
}));

jest.mock('../../../almLib/hooks/feedback', () => ({
  useFeedback: () => mockUseFeedback(),
}));

jest.mock('../../../almLib/hooks', () => ({
  useLoadMore: (...args: any[]) => mockUseLoadMore(...args),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('react-intl', () => ({
  useIntl: () => mockUseIntl(),
}));

jest.mock('../../../almLib/contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => mockUseDeviceTypeContext(),
}));

jest.mock('../../../almLib/contextProviders/ALMDialogContextProvider', () => ({
  useDialog: () => mockUseDialog(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getPathParams: (...args: any[]) => mockGetPathParams(...args),
  getQueryParamsFromUrl: () => mockGetQueryParamsFromUrl(),
  containsSubstr: (...args: any[]) => mockContainsSubstr(...args),
  navigateToLo: (...args: any[]) => mockNavigateToLo(...args),
  setTrainingsLayout: (...args: any[]) => mockSetTrainingsLayout(...args),
  customEncode: (str: string) => str,
  getALMObject: () => ({}),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (...args: any[]) => mockGetTranslation(...args),
}));

jest.mock('../../../almLib/utils/catalog', () => ({
  getInitialView: (...args: any[]) => mockGetInitialView(...args),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  DEFAULT_USER_SVG: () => require('react').createElement('svg', { 'data-testid': 'default-user-svg' }),
  BACK_BUTTON_ICON: () => require('react').createElement('svg', { 'data-testid': 'back-button-icon' }),
}));

jest.mock('../../../almLib/components/Catalog/PrimeTrainingList', () => ({
  PrimeTrainingList: ({ training }: any) =>
    require('react').createElement('div', { 'data-testid': `training-list-${training.id}` }, training.name),
}));

jest.mock('../../../almLib/components/Catalog/PrimeTrainingCardV2', () => ({
  PrimeTrainingCardV2: ({ training }: any) =>
    require('react').createElement('div', { 'data-testid': `training-card-${training.id}` }, training.name),
}));

jest.mock('../../../almLib/components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  canShowPrice: () => true,
  launchPlayerHandler: jest.fn(),
}));

jest.mock('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  showEffectivenessIndex: () => true,
  showRating: () => true,
}));

jest.mock('../../../almLib/components/Common/ALMCustomPicker', () => ({
  ALMCustomPicker: ({ options, onOptionSelected, defaultSelectedOptionId }: any) =>
    require('react').createElement('select', {
      'data-testid': 'sort-picker',
      value: defaultSelectedOptionId,
      onChange: (e: any) => onOptionSelected(e.target.value),
    }, options.map((opt: any) =>
      require('react').createElement('option', { key: opt.id, value: opt.id }, opt.name)
    )),
}));

jest.mock('../../../almLib/components/Common/ALMLoader', () => ({
  ALMLoader: () => require('react').createElement('div', { 'data-testid': 'loader' }, 'Loading...'),
}));

jest.mock('../../../almLib/components/ALMFeedback', () => ({
  PrimeFeedbackWrapper: () => require('react').createElement('div', { 'data-testid': 'feedback-wrapper' }),
}));

jest.mock('../../../almLib/components/ALMGoToTop', () => ({
  ALMGoToTop: () => require('react').createElement('div', { 'data-testid': 'go-to-top' }),
}));

jest.mock('../../../almLib/components/ALMDialog', () => ({
  ALMDialog: ({ children }: any) => require('react').createElement('div', { 'data-testid': 'alm-dialog' }, children),
  ALMDialogHeader: ({ children }: any) => require('react').createElement('div', { 'data-testid': 'dialog-header' }, children),
}));

jest.mock('@adobe/react-spectrum', () => ({
  Provider: ({ children }: any) => children,
  lightTheme: {},
  Divider: () => require('react').createElement('hr', { 'data-testid': 'divider' }),
  Heading: ({ children }: any) => require('react').createElement('h3', null, children),
  ListBox: ({ children, items }: any) =>
    require('react').createElement('div', { 'data-testid': 'listbox' },
      items.map((item: any) => children(item))
    ),
  Item: ({ children }: any) => require('react').createElement('div', null, children),
}));

jest.mock('@spectrum-icons/workflow/ViewList', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'view-list-icon' }),
}));

jest.mock('@spectrum-icons/workflow/ClassicGridView', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'grid-view-icon' }),
}));

jest.mock('@spectrum-icons/workflow/SortOrderDown', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'sort-icon' }),
}));

describe('PrimeAuthorPage', () => {
  const mockTrainings = [
    { id: 'training-1', name: 'Training 1', enrollment: null },
    { id: 'training-2', name: 'Training 2', enrollment: { id: 'enroll-1' } },
  ];

  const mockAuthorDetails = {
    name: 'John Doe',
    avatarUrl: 'https://example.com/avatar.jpg',
    bio: 'Experienced instructor',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Setup default mocks
    mockGetALMConfig.mockReturnValue({
      authorPath: '/author/:authorId',
    });

    mockGetPathParams.mockReturnValue({
      'author': 'author-123',
    });

    mockGetQueryParamsFromUrl.mockReturnValue({
      authorName: 'John Doe',
      isLegacyAuthor: false,
    });

    mockContainsSubstr.mockReturnValue(false);

    mockUseAuthor.mockReturnValue({
      trainings: mockTrainings,
      totalTrainings: 2,
      hasMoreItems: false,
      loadMoreTraining: jest.fn(),
      enrollmentHandler: jest.fn(),
      updateLearningObject: jest.fn(),
      fetchTrainings: jest.fn(),
      authorDetails: mockAuthorDetails,
      isLoading: false,
      addBookmarkHandler: jest.fn(),
      removeBookmarkHandler: jest.fn(),
    });

    mockUseFeedback.mockReturnValue({
      feedbackTrainingId: null,
      trainingInstanceId: null,
      playerLaunchTimeStamp: null,
      shouldLaunchFeedback: false,
      handleL1FeedbackLaunch: jest.fn(),
      fetchCurrentLo: jest.fn(),
      getFilteredNotificationForFeedback: jest.fn(),
      submitL1Feedback: jest.fn(),
      closeFeedbackWrapper: jest.fn(),
    });

    mockUseUserContext.mockReturnValue({
      user: {
        account: {
          viewType: 'LIST_VIEW',
        },
      },
    });

    mockUseIntl.mockReturnValue({
      formatMessage: ({ id, defaultMessage }: any, values?: any) => {
        if (id === 'alm.author.trainings') return `${values?.x || 0} trainings`;
        if (id === 'alm.catalog.no.result') return 'No results found';
        if (id === 'alm.author.back.label') return 'Back';
        if (id === 'alm.picker.sortBy') return 'Sort by';
        if (id === 'alm.label.authorName') return 'Author name';
        return defaultMessage || id;
      },
    });

    mockUseDeviceTypeContext.mockReturnValue({
      isDesktop: true,
      isMobile: false,
      isTablet: false,
    });

    mockUseDialog.mockReturnValue({
      isOpen: jest.fn(() => false),
      openDialog: jest.fn(),
      closeDialog: jest.fn(),
    });

    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.picker.sort.recentlyPublished': 'Recently Published',
        'alm.picker.sort.nameAZ': 'Name A-Z',
        'alm.picker.sort.nameZA': 'Name Z-A',
        'alm.grid.view.aria': 'Grid view',
        'alm.list.view.aria': 'List view',
        'alm.author.trainings.note': 'All trainings by',
        'author.avatar.text': 'Author avatar',
        'cpw.back.button.aria.label': 'Back button',
        'alm.community.board.sortBy': 'Sort by',
      };
      return translations[key] || key;
    });

    mockGetInitialView.mockReturnValue('LIST_VIEW');
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<PrimeAuthorPage />);
      expect(container).toBeDefined();
    });

    it('should render author section with details', () => {
      const { container } = render(<PrimeAuthorPage />);

      // For internal author (isLegacyAuthor=false), shows img, not SVG
      const avatar = container.querySelector('img.avatar');
      expect(avatar?.getAttribute('src')).toBe('https://example.com/avatar.jpg');

      expect(screen.getByText('All trainings by').textContent).toBe('All trainings by');
      expect(screen.getByText('John Doe').textContent).toBe('John Doe');
      expect(screen.getByText('Experienced instructor').textContent).toBe('Experienced instructor');
    });

    it('should render back button', () => {
      render(<PrimeAuthorPage />);

      const backButton = screen.getByTestId('back-button-icon');
      expect(backButton.getAttribute('data-testid')).toBe('back-button-icon');
    });

    it('should render training list', () => {
      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('training-list-training-1').textContent).toBe('Training 1');
      expect(screen.getByTestId('training-list-training-2').textContent).toBe('Training 2');
    });

    it('should display total trainings count', () => {
      render(<PrimeAuthorPage />);

      expect(screen.getByText('2 trainings').textContent).toBe('2 trainings');
    });

    it('should render view toggle buttons', () => {
      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('grid-view-icon').getAttribute('data-testid')).toBe('grid-view-icon');
      expect(screen.getByTestId('view-list-icon').getAttribute('data-testid')).toBe('view-list-icon');
    });

    it('should render sort picker in desktop view', () => {
      render(<PrimeAuthorPage />);

      expect((screen.getByTestId('sort-picker') as HTMLSelectElement).tagName).toBe('SELECT');
      expect(screen.getByText('Sort by').textContent).toBe('Sort by');
    });

    it('should render go to top button', () => {
      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('go-to-top').getAttribute('data-testid')).toBe('go-to-top');
    });
  });

  describe('Props Handling', () => {
    it('should use props when provided', () => {
      const props = {
        authorId: 'prop-author-456',
        authorName: 'Jane Smith',
        isLegacyAuthor: true,
      };

      render(<PrimeAuthorPage {...props} />);

      expect(mockUseAuthor).toHaveBeenCalledWith('prop-author-456', 'External');
    });

    it('should fallback to URL params when props not provided', () => {
      mockGetPathParams.mockReturnValue({
        'author': 'author-123',
      });

      mockGetQueryParamsFromUrl.mockReturnValue({
        authorName: 'John Doe',
        isLegacyAuthor: false, // Boolean false, not string 'false'
      });

      render(<PrimeAuthorPage />);

      expect(mockUseAuthor).toHaveBeenCalledWith('author-123', 'Internal');
    });

    it('should handle external author type', () => {
      const props = {
        authorId: 'author-789',
        authorName: 'External Author',
        isLegacyAuthor: true,
      };

      render(<PrimeAuthorPage {...props} />);

      expect(mockUseAuthor).toHaveBeenCalledWith('author-789', 'External');
    });
  });

  describe('View Toggle', () => {
    it('should toggle to tile view when grid button clicked', () => {
      const { container } = render(<PrimeAuthorPage />);

      const gridButton = container.querySelector('[data-automationid="trainingsTileView"]');
      fireEvent.click(gridButton!);

      expect(mockSetTrainingsLayout).toHaveBeenCalledWith('TILE_VIEW', expect.any(Function));
    });

    it('should toggle to list view when list button clicked', () => {
      const { container } = render(<PrimeAuthorPage />);

      const listButton = container.querySelector('[data-automationid="trainingsListView"]');
      fireEvent.click(listButton!);

      expect(mockSetTrainingsLayout).toHaveBeenCalledWith('LIST_VIEW', expect.any(Function));
    });
  });

  describe('Sorting', () => {
    it('should handle sort selection', () => {
      const mockFetchTrainings = jest.fn();
      mockUseAuthor.mockReturnValue({
        ...mockUseAuthor(),
        fetchTrainings: mockFetchTrainings,
      });

      render(<PrimeAuthorPage />);

      const sortPicker = screen.getByTestId('sort-picker');
      fireEvent.change(sortPicker, { target: { value: 'name' } });

      expect(mockFetchTrainings).toHaveBeenCalledWith('name');
    });
  });

  describe('Empty State', () => {
    it('should show no results message when no trainings', () => {
      mockUseAuthor.mockReturnValue({
        ...mockUseAuthor(),
        trainings: [],
        totalTrainings: 0,
        isLoading: false,
      });

      render(<PrimeAuthorPage />);

      expect(screen.getByText('No results found').textContent).toBe('No results found');
    });

    it('should not show no results when loading', () => {
      mockUseAuthor.mockReturnValue({
        ...mockUseAuthor(),
        trainings: [],
        totalTrainings: 0,
        isLoading: true,
      });

      const { container } = render(<PrimeAuthorPage />);

      expect(container.textContent).not.toContain('No results found');
    });
  });

  describe('Loading State', () => {
    it('should show loader when loading', () => {
      mockUseAuthor.mockReturnValue({
        ...mockUseAuthor(),
        isLoading: true,
      });

      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('loader').textContent).toBe('Loading...');
    });

    it('should show loader when has more items', () => {
      mockUseAuthor.mockReturnValue({
        ...mockUseAuthor(),
        hasMoreItems: true,
        isLoading: false,
      });

      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('loader').textContent).toBe('Loading...');
    });
  });

  describe('Feedback Integration', () => {
    it('should render feedback wrapper when shouldLaunchFeedback is true', () => {
      mockUseFeedback.mockReturnValue({
        ...mockUseFeedback(),
        shouldLaunchFeedback: true,
        feedbackTrainingId: 'training-1',
        trainingInstanceId: 'instance-1',
      });

      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('feedback-wrapper').getAttribute('data-testid')).toBe('feedback-wrapper');
    });

    it('should not render feedback wrapper when shouldLaunchFeedback is false', () => {
      render(<PrimeAuthorPage />);

      expect(screen.queryByTestId('feedback-wrapper')).toBeNull();
    });
  });

  describe('Mobile/Responsive Behavior', () => {
    it('should render sort button in mobile view', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isMobile: true,
        isTablet: false,
      });

      render(<PrimeAuthorPage />);

      expect(screen.getByTestId('sort-icon').getAttribute('data-testid')).toBe('sort-icon');
    });

    it('should not render sort picker in mobile view', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isMobile: true,
        isTablet: false,
      });

      render(<PrimeAuthorPage />);

      expect(screen.queryByTestId('sort-picker')).toBeNull();
    });

    it('should show mobile count in non-desktop view', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isMobile: true,
        isTablet: false,
      });

      render(<PrimeAuthorPage />);

      const mobileCounts = screen.getAllByText('2 trainings');
      expect(mobileCounts[0].textContent).toBe('2 trainings');
    });
  });

  describe('Author Type Handling', () => {
    it('should show default avatar for external author', () => {
      const props = {
        authorId: 'author-123',
        authorName: 'External Author',
        isLegacyAuthor: true,
      };

      render(<PrimeAuthorPage {...props} />);

      expect(screen.getByTestId('default-user-svg').getAttribute('data-testid')).toBe('default-user-svg');
    });

    it('should use author name from props for external author', () => {
      const props = {
        authorId: 'author-123',
        authorName: 'External Author Name',
        isLegacyAuthor: true,
      };

      render(<PrimeAuthorPage {...props} />);

      expect(screen.getByText('External Author Name').textContent).toBe('External Author Name');
    });
  });

  describe('Back Button', () => {
    it('should call window.history.back when clicked', () => {
      const mockBack = jest.fn();
      Object.defineProperty(window, 'history', {
        writable: true,
        value: { back: mockBack },
      });

      const { container } = render(<PrimeAuthorPage />);

      const backButton = container.querySelector('[data-automationid="Back-Button"]');
      fireEvent.click(backButton!);

      expect(mockBack).toHaveBeenCalled();
    });
  });
});

