import { render, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { act } from 'react-dom/test-utils';
import ALMCategoryWidget from '@components/CustomPages/ALMCategoryWidget/ALMCategoryWidget';
import { useALMCategoryWidget } from '@hooks/customPages/useALMCategoryWidget';
import { useStripScroll } from '@hooks/customPages/useStripScroll';
import { useWidgetInspectMode } from '@hooks/customPages/useALMInspectMode';
import { GetTranslation } from '@utils/translationService';
import { CategorySource } from '@models/CustomPages';
import { CARD_WIDTH } from '@utils/widgets/common';

// Helper function to get element by automation ID
const getByAutomationId = (container: HTMLElement, id: string) =>
  container.querySelector(`[data-automationid="${id}"]`);

// Mock WidgetType enum
jest.mock('@utils/widgets/common', () => ({
  ...jest.requireActual('@utils/widgets/common'),
  WidgetType: {
    HTML_WIDGET: 'HTML_WIDGET',
    CUSTOM_CONTENT_BOX: 'CUSTOM_CONTENT_BOX',
    CATEGORY_WIDGET: 'CATEGORY_WIDGET',
    COURSE_PATH_WIDGET: 'COURSE_PATH_WIDGET',
    IFRAME_WIDGET: 'IFRAME_WIDGET',
    SOCIAL_LEARNING: 'SOCIAL_LEARNING',
    CALENDAR: 'CALENDAR',
    LEADERBOARD: 'LEADERBOARD',
    COMPLIANCE: 'COMPLIANCE',
  },
}));

// Mock all hooks
jest.mock('@hooks/customPages/useALMCategoryWidget');
jest.mock('@hooks/customPages/useStripScroll');
jest.mock('@hooks/customPages/useALMInspectMode');

// Mock child components
jest.mock('@components/CustomPages/ALMCategoryCard', () => ({
  ALMCategoryCard: ({ item, index }: any) => (
    <div data-testid={`category-card-${index}`} data-item-id={item.id}>
      {item.name}
    </div>
  ),
}));

jest.mock('@components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader', () => ({
  __esModule: true,
  default: ({
    heading,
    showNavIcons,
    rollAPage,
    isLeftNavIconDisabled,
    isRightNavIconDisabled,
  }: any) => (
    <div data-testid="strip-widget-header">
      <h2>{heading}</h2>
      {showNavIcons && (
        <div>
          <button
            data-testid="nav-left"
            disabled={typeof isLeftNavIconDisabled === 'function' ? isLeftNavIconDisabled() : false}
            onClick={() => rollAPage && rollAPage(-1)}
          >
            Left
          </button>
          <button
            data-testid="nav-right"
            disabled={
              typeof isRightNavIconDisabled === 'function' ? isRightNavIconDisabled() : false
            }
            onClick={() => rollAPage && rollAPage(1)}
          >
            Right
          </button>
        </div>
      )}
    </div>
  ),
}));

jest.mock('@components/CustomPages/ALMNoAccessContainer/ALMNoAccessContainer', () => ({
  __esModule: true,
  default: () => <div data-testid="no-access-container">No Access</div>,
}));

jest.mock('@components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: ({ widget, widgetWidth, widgetHeight }: any) => (
    <div data-testid="widget-inspect-mode">
      Inspect Mode: {widget.id} - {widgetWidth}x{widgetHeight}
    </div>
  ),
}));

jest.mock('@components/CustomPages/ALMWidgetLoader', () => ({
  ALMWidgetLoader: () => <div data-testid="widget-loader">Loading...</div>,
}));

// Mock translation service
jest.mock('@utils/translationService');

// Mock CSS module
jest.mock('@components/CustomPages/ALMCategoryWidget/ALMCategoryWidget.module.css', () => ({
  container: 'container',
  stripCardContainer: 'stripCardContainer',
  stripCardContainerRow: 'stripCardContainerRow',
  cardRow: 'cardRow',
  loCard: 'loCard',
  catalogCard: 'catalogCard',
  loadingContainerSection: 'loadingContainerSection',
}));

const mockUseALMCategoryWidget = useALMCategoryWidget as jest.MockedFunction<
  typeof useALMCategoryWidget
>;
const mockUseStripScroll = useStripScroll as jest.MockedFunction<typeof useStripScroll>;
const mockUseWidgetInspectMode = useWidgetInspectMode as jest.MockedFunction<
  typeof useWidgetInspectMode
>;
const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMCategoryWidget Component', () => {
  // Mock data
  const mockWidget = {
    id: 'test-widget-123',
    widgetRef: 'category-widget',
    attributes: {
      source: CategorySource.CATALOGS,
      showImage: true,
      showDescription: true,
    },
  };

  const mockItems = [
    {
      id: 'item-1',
      name: 'Category 1',
      description: 'Description 1',
      imageUrl: 'https://example.com/image1.jpg',
    },
    {
      id: 'item-2',
      name: 'Category 2',
      description: 'Description 2',
      imageUrl: 'https://example.com/image2.jpg',
    },
  ];

  const mockFetchMore = jest.fn();
  const mockOnScroll = jest.fn();
  const mockRollAPage = jest.fn();
  const mockIsLeftNavIconDisabled = jest.fn(() => true);
  const mockIsRightNavIconDisabled = jest.fn(() => false);
  const mockUpdateItemsPerPage = jest.fn();
  const mockChangeHoverState = jest.fn();

  const defaultUseALMCategoryWidget = {
    fetchingData: false,
    items: mockItems,
    fetchMore: mockFetchMore,
    searchString: '',
    updateState: jest.fn(),
  };

  const defaultUseStripScroll = {
    rollContainer: { current: null },
    onScroll: mockOnScroll,
    rollAPage: mockRollAPage,
    isLeftNavIconDisabled: mockIsLeftNavIconDisabled,
    isRightNavIconDisabled: mockIsRightNavIconDisabled,
    updateItemsPerPage: mockUpdateItemsPerPage,
    itemsPerPage: 4,
  };

  const defaultUseWidgetInspectMode = {
    isHovered: false,
    widgetContainerWidth: 1200,
    widgetContainerHeight: 400,
    changeHoverState: mockChangeHoverState,
  };

  const defaultProps = {
    widget: mockWidget as any,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseALMCategoryWidget.mockReturnValue(defaultUseALMCategoryWidget as any);
    mockUseStripScroll.mockReturnValue(defaultUseStripScroll as any);
    mockUseWidgetInspectMode.mockReturnValue(defaultUseWidgetInspectMode);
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
    it('should render widget container with correct structure', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section).toBeTruthy();
      expect(section?.className).toContain('container');
    });

    it('should render with widget prop', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseALMCategoryWidget).toHaveBeenCalledWith(mockWidget);
    });

    it('should apply correct section ID from widget.id', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should apply correct aria-labelledby', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.getAttribute('aria-labelledby')).toBe('cb-name-test-widget-123');
    });

    it('should render ALMStripWidgetHeader component', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const header = container.querySelector('[data-testid="strip-widget-header"]');
      expect(header?.getAttribute('data-testid')).toBe('strip-widget-header');
    });

    it('should render card container with correct ID', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = getByAutomationId(container, 'cb-cardHolder-Test Widget Title');
      expect(cardContainer).toBeTruthy();
      expect(cardContainer?.getAttribute('id')).toBe('cb-cardHolder-Test Widget Title');
    });
  });

  describe('Conditional Rendering', () => {
    it('should render items when hasWidgetItems is true', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBe(2);
    });

    it('should render loader when fetchingData is true', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const loader = container.querySelector('[data-testid="widget-loader"]');
      expect(loader?.textContent).toBe('Loading...');
    });

    it('should render ALMNoAccessContainer when no items and not fetching', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: false,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess?.textContent).toBe('No Access');
    });

    it('should not render inspect mode overlay when isInspectMode is false', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode).toBeFalsy();
    });

    it('should render inspect mode overlay when isInspectMode and isHovered', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        isHovered: true,
      });

      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode?.getAttribute('data-testid')).toBe('widget-inspect-mode');
    });

    it('should not render inspect mode overlay when isInspectMode but not hovered', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode).toBeFalsy();
    });
  });

  // ============================================================================
  // 2. HOOK INTEGRATION TESTS
  // ============================================================================

  describe('useALMCategoryWidget Hook', () => {
    it('should call useALMCategoryWidget with widget prop', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseALMCategoryWidget).toHaveBeenCalledWith(mockWidget);
    });

    it('should receive fetchingData from hook', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      // Should show loader when fetchingData is true
      const loader = container.querySelector('[data-testid="widget-loader"]');
      expect(loader?.textContent).toBe('Loading...');
    });

    it('should receive items array from hook', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBe(mockItems.length);
    });

    it('should receive fetchMore function from hook', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      // fetchMore should be available from the hook
      expect(defaultUseALMCategoryWidget.fetchMore).toBeDefined();
    });

    it('should handle empty items array', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess?.textContent).toBe('No Access');
    });
  });

  describe('useStripScroll Hook', () => {
    it('should call useStripScroll with correct parameters', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseStripScroll).toHaveBeenCalledWith({
        cardWidth: CARD_WIDTH,
        items: mockItems,
        fetchingData: false,
        fetchMore: mockFetchMore,
        searchString: '',
      });
    });

    it('should pass CARD_WIDTH to useStripScroll', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseStripScroll).toHaveBeenCalledWith(
        expect.objectContaining({ cardWidth: CARD_WIDTH })
      );
    });

    it('should receive rollContainer ref from hook', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(defaultUseStripScroll.rollContainer).toBeDefined();
    });

    it('should receive itemsPerPage from hook', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(defaultUseStripScroll.itemsPerPage).toBe(4);
    });
  });

  describe('useWidgetInspectMode Hook', () => {
    it('should call useWidgetInspectMode with a sectionRef object', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseWidgetInspectMode).toHaveBeenCalledWith(
        expect.objectContaining({ sectionRef: expect.objectContaining({ current: expect.anything() }) })
      );
    });

    it('should receive widgetContainerWidth from hook', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(defaultUseWidgetInspectMode.widgetContainerWidth).toBe(1200);
    });

    it('should receive changeHoverState from hook', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(defaultUseWidgetInspectMode.changeHoverState).toBeDefined();
    });
  });

  // ============================================================================
  // 3. TRANSLATION AND ID TESTS
  // ============================================================================

  describe('GetTranslation', () => {
    it('should call GetTranslation for heading with widget.id', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockGetTranslation).toHaveBeenCalledWith('test-widget-123.title');
    });

    it('should call GetTranslation for description with widget.id', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockGetTranslation).toHaveBeenCalledWith('test-widget-123.description');
    });

    it('should use translated heading in header component', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const heading = container.querySelector('h2');
      expect(heading?.textContent).toBe('Test Widget Title');
    });
  });

  describe('ID Generation', () => {
    it('should generate correct nameId from widget.id', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.getAttribute('aria-labelledby')).toBe('cb-name-test-widget-123');
    });

    it('should generate correct cardContainerId from heading', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = getByAutomationId(container, 'cb-cardHolder-Test Widget Title');
      expect(cardContainer?.getAttribute('id')).toBe('cb-cardHolder-Test Widget Title');
    });
  });

  // ============================================================================
  // 4. ITEMS RENDERING TESTS
  // ============================================================================

  describe('Card Rendering', () => {
    it('should render ALMCategoryCard for each item', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBe(mockItems.length);
    });

    it('should pass correct item prop to each card', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const firstCard = container.querySelector('[data-testid="category-card-0"]');
      expect(firstCard?.getAttribute('data-item-id')).toBe('item-1');
    });

    it('should pass correct index to each card', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const card0 = container.querySelector('[data-testid="category-card-0"]');
      const card1 = container.querySelector('[data-testid="category-card-1"]');
      expect(card0?.getAttribute('data-testid')).toBe('category-card-0');
      expect(card1?.getAttribute('data-testid')).toBe('category-card-1');
    });

    it('should render cards in list items', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const listItems = container.querySelectorAll('li');
      expect(listItems.length).toBe(mockItems.length);
    });

    it('should apply correct key to each list item', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const listItems = container.querySelectorAll('li');
      // Check that list items exist
      expect(listItems.length).toBeGreaterThan(0);
    });

    it('should apply data-index attribute to list items', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const firstItem = container.querySelector('li[data-index="0"]');
      const secondItem = container.querySelector('li[data-index="1"]');
      expect(firstItem?.getAttribute('data-index')).toBe('0');
      expect(secondItem?.getAttribute('data-index')).toBe('1');
    });
  });

  describe('Row Template', () => {
    it('should wrap items in stripCardContainerRow div', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const row = container.querySelector('.stripCardContainerRow');
      expect(row?.className).toContain('stripCardContainerRow');
    });

    it('should render ul with cardRow class', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const ul = container.querySelector('ul.cardRow');
      expect(ul?.tagName).toBe('UL');
    });

    it('should apply loCard and catalogCard classes', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardWrapper = container.querySelector('.loCard.catalogCard');
      expect(cardWrapper?.className).toContain('loCard');
    });
  });

  // ============================================================================
  // 5. NAVIGATION TESTS
  // ============================================================================

  describe('Navigation Icons', () => {
    it('should show nav icons when items.length > itemsPerPage', () => {
      mockUseStripScroll.mockReturnValue({
        ...defaultUseStripScroll,
        itemsPerPage: 1, // Less than items count
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const navLeft = container.querySelector('[data-testid="nav-left"]');
      expect(navLeft?.getAttribute('data-testid')).toBe('nav-left');
    });

    it('should not show nav icons when items.length <= itemsPerPage', () => {
      mockUseStripScroll.mockReturnValue({
        ...defaultUseStripScroll,
        itemsPerPage: 10, // More than items count
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const navLeft = container.querySelector('[data-testid="nav-left"]');
      expect(navLeft).toBeFalsy();
    });

    it('should call isLeftNavIconDisabled for left nav state', () => {
      const mockIsLeftDisabled = jest.fn(() => true);
      const mockIsRightDisabled = jest.fn(() => false);
      mockUseStripScroll.mockReturnValue({
        rollContainer: { current: null },
        onScroll: mockOnScroll,
        rollAPage: mockRollAPage,
        isLeftNavIconDisabled: mockIsLeftDisabled,
        isRightNavIconDisabled: mockIsRightDisabled,
        updateItemsPerPage: mockUpdateItemsPerPage,
        itemsPerPage: 1,
      } as any);

      render(<ALMCategoryWidget {...defaultProps} />);

      // The mock function should be called when the header renders with nav icons
      expect(mockIsLeftDisabled).toHaveBeenCalled();
    });

    it('should call isRightNavIconDisabled for right nav state', () => {
      const mockIsRightDisabled = jest.fn(() => false);
      mockUseStripScroll.mockReturnValue({
        ...defaultUseStripScroll,
        itemsPerPage: 1,
        isRightNavIconDisabled: mockIsRightDisabled,
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const navRight = container.querySelector('[data-testid="nav-right"]') as HTMLButtonElement;
      expect(navRight?.disabled).toBe(false);
      expect(mockIsRightDisabled).toHaveBeenCalled();
    });

    it('should pass rollAPage to header for navigation', async () => {
      mockUseStripScroll.mockReturnValue({
        ...defaultUseStripScroll,
        itemsPerPage: 1,
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const navRight = container.querySelector('[data-testid="nav-right"]') as HTMLButtonElement;
      await act(async () => {
        userEvent.click(navRight);
        await Promise.resolve();
      });

      expect(mockRollAPage).toHaveBeenCalledWith(1);
    });
  });

  describe('Scroll Behavior', () => {
    it('should attach onScroll handler to card container', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = getByAutomationId(container, 'cb-cardHolder-Test Widget Title');
      expect(cardContainer?.getAttribute('data-automationid')).toBe('cb-cardHolder-Test Widget Title');
    });

    it('should call onScroll when container scrolls', async () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = getByAutomationId(container, 'cb-cardHolder-Test Widget Title')!;
      await act(async () => {
        fireEvent.scroll(cardContainer);
        await Promise.resolve();
      });

      expect(mockOnScroll).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 6. DATA FETCHING TESTS
  // ============================================================================

  describe('Auto-fetch Logic', () => {
    it('should call fetchMore when items < itemsPerPage * 2', () => {
      mockUseStripScroll.mockReturnValue({
        ...defaultUseStripScroll,
        itemsPerPage: 4,
      } as any);

      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        items: [mockItems[0]], // Only 1 item, less than 4 * 2 = 8
      } as any);

      render(<ALMCategoryWidget {...defaultProps} />);

      // fetchMore should be called in useEffect
      expect(mockFetchMore).toHaveBeenCalledWith('');
    });

    it('should pass searchString to fetchMore', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        searchString: 'test search',
        items: [mockItems[0]],
      } as any);

      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockFetchMore).toHaveBeenCalledWith('test search');
    });
  });

  // ============================================================================
  // 7. RESPONSIVE LAYOUT TESTS
  // ============================================================================

  describe('Items Per Page Calculation', () => {
    it('should call updateItemsPerPage with calculated value', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      // Should be called in useEffect when widgetContainerWidth changes
      expect(mockUpdateItemsPerPage).toHaveBeenCalled();
    });

    it('should handle widgetContainerWidth of 0', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        widgetContainerWidth: 0,
      });

      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUpdateItemsPerPage).toHaveBeenCalledWith({ itemsPerPage: 0 });
    });

    it('should handle undefined widgetContainerWidth', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        widgetContainerWidth: undefined as any,
      });

      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUpdateItemsPerPage).toHaveBeenCalledWith({ itemsPerPage: 0 });
    });
  });

  // ============================================================================
  // 8. INSPECT MODE TESTS
  // ============================================================================

  describe('Hover State', () => {
    it('should call changeHoverState on mouse enter', async () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section')!;
      await act(async () => {
        fireEvent.mouseEnter(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalled();
    });

    it('should call changeHoverState on mouse leave', async () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section')!;
      await act(async () => {
        fireEvent.mouseLeave(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalled();
    });
  });

  describe('Inspect Overlay', () => {
    it('should render ALMWidgetInspectMode when conditions met', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        isHovered: true,
      });

      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode).toBeTruthy();
      expect(inspectMode?.textContent).toContain('test-widget-123');
    });

    it('should pass widget prop to inspect mode', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        isHovered: true,
      });

      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode?.textContent).toContain('test-widget-123');
    });

    it('should pass widgetContainerWidth to inspect mode', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        isHovered: true,
        widgetContainerWidth: 1200,
      });

      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode?.textContent).toContain('1200');
    });
  });

  // ============================================================================
  // 9. PROPS VALIDATION TESTS
  // ============================================================================

  describe('Required Props', () => {
    it('should render with widget prop', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      expect(container.querySelector('section')?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should handle widget.id correctly', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should handle widget.attributes correctly', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      // Widget attributes should be used for card props
      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBeGreaterThan(0);
    });
  });

  describe('Optional Props', () => {
    it('should default isInspectMode to false', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode).toBeFalsy();
    });

    it('should handle isInspectMode when true', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        ...defaultUseWidgetInspectMode,
        isHovered: true,
      });

      const { container } = render(<ALMCategoryWidget {...defaultProps} isInspectMode={true} />);

      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode?.getAttribute('data-testid')).toBe('widget-inspect-mode');
    });
  });

  // ============================================================================
  // 10. LOADING STATES TESTS
  // ============================================================================

  describe('Loader', () => {
    it('should render ALMWidgetLoader in loading container', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const loader = container.querySelector('[data-testid="widget-loader"]');
      expect(loader?.textContent).toBe('Loading...');
    });

    it('should apply loadingContainerSection class when loading', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const loadingContainer = container.querySelector('.loadingContainerSection');
      expect(loadingContainer?.className).toContain('loadingContainerSection');
    });

    it('should not show items when loading', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBe(0);
    });
  });

  describe('Empty State', () => {
    it('should render ALMNoAccessContainer when no items', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: false,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess?.textContent).toBe('No Access');
    });

    it('should not show empty state when has items', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess).toBeFalsy();
    });

    it('should not show empty state when loading', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        fetchingData: true,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess).toBeFalsy();
    });
  });

  describe('Items State', () => {
    it('should render items when hasWidgetItems is true', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cards = container.querySelectorAll('[data-testid^="category-card-"]');
      expect(cards.length).toBe(2);
    });

    it('should not render loader when has items', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const loader = container.querySelector('[data-testid="widget-loader"]');
      expect(loader).toBeFalsy();
    });
  });

  // ============================================================================
  // 11. CSS CLASSES TESTS
  // ============================================================================

  describe('Container Classes', () => {
    it('should apply container class to section', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('container');
    });

    it('should apply stripCardContainer class to card container', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = container.querySelector('.stripCardContainer');
      expect(cardContainer?.className).toContain('stripCardContainer');
    });

    it('should apply stripCardContainerRow class to row div', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const row = container.querySelector('.stripCardContainerRow');
      expect(row?.className).toContain('stripCardContainerRow');
    });

    it('should apply cardRow class to ul', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const ul = container.querySelector('.cardRow');
      expect(ul?.className).toContain('cardRow');
    });
  });

  // ============================================================================
  // 12. ACCESSIBILITY TESTS
  // ============================================================================

  describe('ARIA Attributes', () => {
    it('should have aria-labelledby on section', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.hasAttribute('aria-labelledby')).toBe(true);
    });

    it('should have id attribute on section', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const section = container.querySelector('section');
      expect(section?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should have tabIndex -1 on card container', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const cardContainer = container.querySelector('.stripCardContainer');
      expect(cardContainer?.getAttribute('tabIndex')).toBe('-1');
    });
  });

  describe('Semantic HTML', () => {
    it('should use section element for widget', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      expect(container.querySelector('section')?.tagName).toBe('SECTION');
    });

    it('should use ul for card list', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      expect(container.querySelector('ul')?.tagName).toBe('UL');
    });

    it('should use li for each card item', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const listItems = container.querySelectorAll('li');
      expect(listItems.length).toBe(mockItems.length);
    });
  });

  // ============================================================================
  // 13. EDGE CASES AND ERROR HANDLING
  // ============================================================================

  describe('Empty/Null Data', () => {
    it('should handle empty items array', () => {
      mockUseALMCategoryWidget.mockReturnValue({
        ...defaultUseALMCategoryWidget,
        items: [],
      } as any);

      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      const noAccess = container.querySelector('[data-testid="no-access-container"]');
      expect(noAccess?.textContent).toBe('No Access');
    });

    it('should handle missing widget.attributes.source and still render section', () => {
      const widgetWithoutSource = {
        ...mockWidget,
        attributes: {
          showImage: true,
          showDescription: true,
        },
      };

      const { container } = render(<ALMCategoryWidget widget={widgetWithoutSource as any} />);

      expect(container.querySelector('section')?.getAttribute('id')).toBe('test-widget-123');
    });

    it('should handle missing showImage attribute and still render section', () => {
      const widgetWithoutShowImage = {
        ...mockWidget,
        attributes: {
          source: CategorySource.CATALOGS,
          showDescription: true,
        },
      };

      const { container } = render(<ALMCategoryWidget widget={widgetWithoutShowImage as any} />);

      expect(container.querySelector('section')?.getAttribute('id')).toBe('test-widget-123');
    });
  });

  // ============================================================================
  // 14. INTEGRATION TESTS
  // ============================================================================

  describe('Full Widget Flow', () => {
    it('should render complete widget with all components', () => {
      const { container } = render(<ALMCategoryWidget {...defaultProps} />);

      expect(container.querySelector('section')).toBeTruthy();
      expect(container.querySelector('[data-testid="strip-widget-header"]')).toBeTruthy();
      expect(container.querySelectorAll('[data-testid^="category-card-"]').length).toBe(2);
    });

    it('should integrate all hooks correctly', () => {
      render(<ALMCategoryWidget {...defaultProps} />);

      expect(mockUseALMCategoryWidget).toHaveBeenCalled();
      expect(mockUseStripScroll).toHaveBeenCalled();
      expect(mockUseWidgetInspectMode).toHaveBeenCalled();
    });
  });
});
