import { render, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import ALMCategoryCard from '@components/CustomPages/ALMCategoryCard/ALMCategoryCard';
import {
  useCategoryCard,
  IMAGE_HEIGHT,
  IMAGE_HIDDEN_HEIGHT,
} from '@hooks/customPages/useCategoryCard';
import { CategorySource } from '@models/CustomPages';
import { CATALOG, JAVASCRIPT_VOID_0 } from '@utils/constants';

// Helper function to get element by automation ID
const getByAutomationId = (container: HTMLElement, id: string) =>
  container.querySelector(`[data-automationid="${id}"]`);

// Mock the useCategoryCard hook
jest.mock('@hooks/customPages/useCategoryCard');

// Mock CSS module
jest.mock('@components/CustomPages/ALMCategoryCard/ALMCategoryCard.module.css', () => ({
  container: 'container',
  cardContainer: 'cardContainer',
  card: 'card',
  header: 'header',
  centeredImage: 'centeredImage',
  content: 'content',
  title: 'title',
  description: 'description',
}));

const mockUseCategoryCard = useCategoryCard as jest.MockedFunction<typeof useCategoryCard>;

describe('ALMCategoryCard Component', () => {
  // Mock data
  const mockCatalogItem = {
    id: 'catalog-123',
    name: 'Test Catalog',
    description: 'Test catalog description',
    type: CATALOG,
    imageUrl: 'https://example.com/image.jpg',
    contentImageUrl: 'https://example.com/catalog-image.jpg',
    isDefault: false,
    isListable: true,
    state: 'ACTIVE',
    dateCreated: '2024-01-01',
    dateUpdated: '2024-01-02',
  };

  const mockCustomPageItem = {
    id: 'page-456',
    name: 'Custom Page Category',
    description: 'Custom page description',
    imageUrl: 'https://example.com/page-image.jpg',
    pageId: 'custom-page-123',
  };

  const mockNavigateToCatalog = jest.fn();
  const mockNavigateToCustomPage = jest.fn();

  const defaultHookReturn = {
    imageHeight: IMAGE_HEIGHT,
    imageUrl: 'https://example.com/image.jpg',
    color: '#FF5733',
    name: 'Test Category',
    description: 'Test description',
    id: 'test-123',
    navigateToCatalog: mockNavigateToCatalog,
    navigateToCustomPage: mockNavigateToCustomPage,
  };

  const defaultProps = {
    item: mockCatalogItem,
    index: 0,
    source: CategorySource.CATALOGS,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockUseCategoryCard.mockReturnValue(defaultHookReturn);
  });

  // ============================================================================
  // 1. RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render the card with all default props', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = container.querySelector('[data-automationid="category-card-Test Category"]');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });

    it('should render card with catalog item', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith({
        item: mockCatalogItem,
        source: CategorySource.CATALOGS,
        hideImage: false,
      });
    });

    it('should render card with custom page item', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} item={mockCustomPageItem} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith({
        item: mockCustomPageItem,
        source: CategorySource.CATALOGS,
        hideImage: false,
      });
    });

    it('should apply correct automation IDs to elements', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      expect(getByAutomationId(container, 'category-card-Test Category')?.tagName.toLowerCase()).toBe('a');
      expect(getByAutomationId(container, 'category-card-image-Test Category')?.getAttribute('data-automationid')).toBe('category-card-image-Test Category');
      expect(getByAutomationId(container, 'category-card-title-Test Category')?.textContent).toBe('Test Category');
      expect(getByAutomationId(container, 'category-card-description-Test Category')?.textContent).toBe('Test description');
    });

    it('should render with correct index prop', () => {
      const { container, rerender } = render(<ALMCategoryCard {...defaultProps} index={0} />);
      let card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');

      rerender(<ALMCategoryCard {...defaultProps} index={5} />);
      card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });
  });

  describe('Conditional Rendering', () => {
    it('should render image when imageUrl exists and hideImage is false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.getAttribute('role')).toBe('img');
    });

    it('should not render image role when hideImage is true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv).toBeTruthy();
      expect(imageDiv?.getAttribute('role')).toBeFalsy();
    });

    it('should render colored header when no imageUrl', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const headerDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(headerDiv).toBeTruthy();
      expect(headerDiv?.getAttribute('role')).toBeFalsy();
    });

    it('should render description when hideDescription is false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.textContent).toBe('Test description');
    });

    it('should not render description when hideDescription is true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideDescription={true} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description).toBeFalsy();
    });
  });

  // ============================================================================
  // 2. IMAGE HANDLING TESTS
  // ============================================================================

  describe('Image Display', () => {
    it('should display background image with correct URL', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain('background-image: url(https://example.com/image.jpg)');
    });

    it('should apply correct image height', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain(`height: ${IMAGE_HEIGHT}px`);
    });

    it('should apply backgroundColor from color prop', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain('background-color: rgb(255, 87, 51)');
    });

    it('should include role="img" and aria-label for accessibility', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.getAttribute('role')).toBe('img');
      expect(imageDiv?.getAttribute('aria-label')).toBe('Test Category');
      expect(imageDiv?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should apply centeredImage class when image exists', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.className).toContain('centeredImage');
    });
  });

  describe('Image Hidden State', () => {
    it('should apply reduced height when hideImage is true', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageHeight: IMAGE_HIDDEN_HEIGHT,
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain(`height: ${IMAGE_HIDDEN_HEIGHT}px`);
    });

    it('should not display background image when hideImage is true', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).not.toContain('background-image');
    });

    it('should not apply backgroundColor when hideImage is true and no imageUrl', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
        imageHeight: IMAGE_HIDDEN_HEIGHT,
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).not.toContain('background-color');
    });
  });

  describe('Fallback Header', () => {
    it('should render fallback header when no imageUrl', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const headerDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(headerDiv?.getAttribute('role')).toBeFalsy();
    });

    it('should apply backgroundColor for fallback header', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const headerDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = headerDiv?.getAttribute('style');
      expect(style).toContain('background-color: rgb(255, 87, 51)');
    });

    it('should apply correct height for fallback header', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const headerDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = headerDiv?.getAttribute('style');
      expect(style).toContain(`height: ${IMAGE_HEIGHT}px`);
    });
  });

  // ============================================================================
  // 3. CONTENT DISPLAY TESTS
  // ============================================================================

  describe('Title Display', () => {
    it('should display name from useCategoryCard hook', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      expect(title?.textContent).toBe('Test Category');
    });

    it('should apply title attribute with name value', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      expect(title?.getAttribute('title')).toBe('Test Category');
    });

    it('should apply correct automation ID for title', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      expect(title?.getAttribute('data-automationid')).toBe('category-card-title-Test Category');
    });

    it('should render title in correct styles container', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      expect(title?.className).toContain('title');
    });
  });

  describe('Description Display', () => {
    it('should display description when not hidden', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.textContent).toBe('Test description');
    });

    it('should apply title attribute with description value', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.getAttribute('title')).toBe('Test description');
    });

    it('should apply correct automation ID for description', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.getAttribute('data-automationid')).toBe('category-card-description-Test Category');
    });

    it('should not render description element when hideDescription is true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideDescription={true} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description).toBeFalsy();
    });
  });

  // ============================================================================
  // 4. NAVIGATION TESTS
  // ============================================================================

  describe('Click Handling', () => {
    it('should call navigateToCustomPage when item has pageId', async () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} item={mockCustomPageItem} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      await act(async () => {
        fireEvent.click(card!);
        await Promise.resolve();
      });

      expect(mockNavigateToCustomPage).toHaveBeenCalledTimes(1);
      expect(mockNavigateToCatalog).not.toHaveBeenCalled();
    });

    it('should call navigateToCatalog when item has no pageId', async () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      await act(async () => {
        fireEvent.click(card!);
        await Promise.resolve();
      });

      expect(mockNavigateToCatalog).toHaveBeenCalledTimes(1);
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should not trigger navigation when disableLinks is true', async () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} disableLinks={true} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      await act(async () => {
        fireEvent.click(card!);
        await Promise.resolve();
      });

      expect(mockNavigateToCatalog).not.toHaveBeenCalled();
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should handle click on card anchor element', async () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');

      await act(async () => {
        fireEvent.click(card!);
        await Promise.resolve();
      });

      expect(mockNavigateToCatalog).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 5. ACCESSIBILITY TESTS
  // ============================================================================

  describe('Keyboard Navigation', () => {
    it('should have tabIndex 0 when disableLinks is false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.getAttribute('tabIndex')).toBe('0');
    });

    it('should have tabIndex -1 when disableLinks is true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} disableLinks={true} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.getAttribute('tabIndex')).toBe('-1');
    });

    it('should render as anchor element for proper semantics', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });
  });

  describe('ARIA Attributes', () => {
    it('should have aria-label on image element', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.getAttribute('aria-label')).toBe('Test Category');
    });

    it('should have aria-hidden="true" on decorative image', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should use proper role="img" for background images', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.getAttribute('role')).toBe('img');
    });

    it('should have title attributes for assistive technology', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      const description = getByAutomationId(container, 'category-card-description-Test Category');

      expect(title?.getAttribute('title')).toBe('Test Category');
      expect(description?.getAttribute('title')).toBe('Test description');
    });
  });

  describe('Semantic HTML', () => {
    it('should have href attribute', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.getAttribute('href')).toBe(JAVASCRIPT_VOID_0);
    });
  });

  // ============================================================================
  // 6. HOOK INTEGRATION TESTS
  // ============================================================================

  describe('useCategoryCard Hook', () => {
    it('should call useCategoryCard with correct parameters', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith({
        item: mockCatalogItem,
        source: CategorySource.CATALOGS,
        hideImage: false,
      });
    });

    it('should pass hideImage to hook when true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith({
        item: mockCatalogItem,
        source: CategorySource.CATALOGS,
        hideImage: true,
      });
    });

    it('should receive all properties from hook', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      const description = getByAutomationId(container, 'category-card-description-Test Category');
      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');

      expect(title?.textContent).toBe(defaultHookReturn.name);
      expect(description?.textContent).toBe(defaultHookReturn.description);

      const style = imageDiv?.getAttribute('style');
      expect(style).toContain(`height: ${defaultHookReturn.imageHeight}px`);
    });
  });

  // ============================================================================
  // 7. PROPS VALIDATION TESTS
  // ============================================================================

  describe('Required Props', () => {
    it('should handle item prop correctly', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} item={mockCustomPageItem} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          item: mockCustomPageItem,
        })
      );
    });

    it('should handle index prop correctly', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} index={3} />);
      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });

    it('should handle source prop correctly', () => {
      const { container } = render(
        <ALMCategoryCard {...defaultProps} source={CategorySource.PRODUCTS} />
      );

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          source: CategorySource.PRODUCTS,
        })
      );
    });
  });

  describe('Optional Props', () => {
    it('should default hideImage to false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          hideImage: false,
        })
      );
    });

    it('should default hideDescription to false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.textContent).toBe('Test description');
    });

    it('should default disableLinks to false', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.getAttribute('tabIndex')).toBe('0');
    });

    it('should handle hideImage prop when true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideImage={true} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          hideImage: true,
        })
      );
    });

    it('should handle hideDescription prop when true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} hideDescription={true} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description).toBeFalsy();
    });

    it('should handle disableLinks prop when true', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} disableLinks={true} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.getAttribute('tabIndex')).toBe('-1');
    });
  });

  // ============================================================================
  // 8. CATEGORY SOURCE TESTS
  // ============================================================================

  describe('Source Types', () => {
    it('should handle CategorySource.CATALOGS', () => {
      const { container } = render(
        <ALMCategoryCard {...defaultProps} source={CategorySource.CATALOGS} />
      );

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          source: CategorySource.CATALOGS,
        })
      );
    });

    it('should handle CategorySource.PRODUCTS', () => {
      const { container } = render(
        <ALMCategoryCard {...defaultProps} source={CategorySource.PRODUCTS} />
      );

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          source: CategorySource.PRODUCTS,
        })
      );
    });

    it('should handle CategorySource.ROLES', () => {
      const { container } = render(
        <ALMCategoryCard {...defaultProps} source={CategorySource.ROLES} />
      );

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          source: CategorySource.ROLES,
        })
      );
    });
  });

  // ============================================================================
  // 9. STYLING TESTS
  // ============================================================================

  describe('CSS Modules', () => {
    it('should apply container class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.className).toContain('container');
    });

    it('should apply cardContainer class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const cardContainer = container.querySelector('.cardContainer');
      expect(cardContainer?.className).toContain('cardContainer');
    });

    it('should apply card class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const cardElement = container.querySelector('.card');
      expect(cardElement?.className).toContain('card');
    });

    it('should apply header class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const header = container.querySelector('.header');
      expect(header?.className).toContain('header');
    });

    it('should apply content class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const content = container.querySelector('.content');
      expect(content?.className).toContain('content');
    });

    it('should apply title class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-Test Category');
      expect(title?.className).toContain('title');
    });

    it('should apply description class', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.className).toContain('description');
    });
  });

  describe('Dynamic Styles', () => {
    it('should apply inline height style to image', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain(`height: ${IMAGE_HEIGHT}px`);
    });

    it('should apply inline backgroundColor style', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain('background-color');
    });

    it('should apply inline backgroundImage style with URL', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      const style = imageDiv?.getAttribute('style');
      expect(style).toContain('background-image: url(https://example.com/image.jpg)');
    });

    it('should combine multiple classes correctly', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const imageDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(imageDiv?.className).toContain('header');
      expect(imageDiv?.className).toContain('centeredImage');
    });
  });

  // ============================================================================
  // 10. EDGE CASES AND ERROR HANDLING
  // ============================================================================

  describe('Missing Data', () => {
    it('should handle missing imageUrl gracefully', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const headerDiv = getByAutomationId(container, 'category-card-image-Test Category');
      expect(headerDiv?.getAttribute('data-automationid')).toBe('category-card-image-Test Category');
    });

    it('should handle missing description gracefully', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        description: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.textContent).toBe('');
    });

    it('should handle missing name gracefully', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        name: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-');
      expect(title?.textContent).toBe('');
    });

    it('should handle missing pageId gracefully', () => {
      const itemWithoutPageId = { ...mockCatalogItem };
      delete (itemWithoutPageId as any).pageId;

      const { container } = render(<ALMCategoryCard {...defaultProps} item={itemWithoutPageId} />);

      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });
  });

  describe('Invalid Props', () => {
    it('should handle null item prop', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} item={null} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          item: null,
        })
      );
    });

    it('should handle negative index', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} index={-1} />);
      const card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });

    it('should handle empty string values', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        name: '',
        description: '',
        imageUrl: '',
      });

      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const title = getByAutomationId(container, 'category-card-title-');
      expect(title?.textContent).toBe('');
    });
  });

  // ============================================================================
  // 11. INTEGRATION TESTS
  // ============================================================================

  describe('Full Component Flow', () => {
    it('should render complete card with all elements', () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      expect(getByAutomationId(container, 'category-card-Test Category')?.tagName.toLowerCase()).toBe('a');
      expect(getByAutomationId(container, 'category-card-image-Test Category')?.getAttribute('role')).toBe('img');
      expect(getByAutomationId(container, 'category-card-title-Test Category')?.textContent).toBe('Test Category');
      expect(getByAutomationId(container, 'category-card-description-Test Category')?.textContent).toBe('Test description');
    });

    it('should handle full user interaction flow', async () => {
      const { container } = render(<ALMCategoryCard {...defaultProps} />);

      const card = getByAutomationId(container, 'category-card-Test Category');

      await act(async () => {
        fireEvent.click(card!);
        await Promise.resolve();
      });

      expect(mockNavigateToCatalog).toHaveBeenCalled();
    });

    it('should update on prop changes', () => {
      const { container, rerender } = render(<ALMCategoryCard {...defaultProps} />);

      let description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description?.textContent).toBe('Test description');

      rerender(<ALMCategoryCard {...defaultProps} hideDescription={true} />);

      description = getByAutomationId(container, 'category-card-description-Test Category');
      expect(description).toBeFalsy();
    });
  });

  describe('Multiple Instances', () => {
    it('should render multiple cards with different indices', () => {
      const { container, rerender } = render(<ALMCategoryCard {...defaultProps} index={0} />);
      let card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');

      rerender(<ALMCategoryCard {...defaultProps} index={1} />);
      card = getByAutomationId(container, 'category-card-Test Category');
      expect(card?.tagName.toLowerCase()).toBe('a');
    });

    it('should maintain unique automation IDs per card', () => {
      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        name: 'First Card',
      });

      const { container, rerender } = render(<ALMCategoryCard {...defaultProps} />);
      expect(getByAutomationId(container, 'category-card-First Card')?.tagName.toLowerCase()).toBe('a');

      mockUseCategoryCard.mockReturnValue({
        ...defaultHookReturn,
        name: 'Second Card',
      });

      rerender(<ALMCategoryCard {...defaultProps} />);
      expect(getByAutomationId(container, 'category-card-Second Card')?.tagName.toLowerCase()).toBe('a');
    });

    it('should handle different items correctly', () => {
      const { rerender } = render(<ALMCategoryCard {...defaultProps} item={mockCatalogItem} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          item: mockCatalogItem,
        })
      );

      rerender(<ALMCategoryCard {...defaultProps} item={mockCustomPageItem} />);

      expect(mockUseCategoryCard).toHaveBeenCalledWith(
        expect.objectContaining({
          item: mockCustomPageItem,
        })
      );
    });
  });
});
