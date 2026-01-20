import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMBrowseCatalog from '../../../components/Widgets/ALMBrowseCatalog/ALMBrowseCatalog';

// Mock utilities
const mockNavigateToCatalogPage = jest.fn();
const mockGetALMObject = jest.fn();

jest.mock('../../../utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../utils/themes', () => ({
  GetTileColorFromIndex: jest.fn((index) => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8'];
    return colors[index % colors.length];
  }),
}));

describe('ALMBrowseCatalog', () => {
  const mockCatalog = {
    id: 'catalog-123',
    name: 'JavaScript Fundamentals',
    imageUrl: 'https://example.com/catalog-image.jpg',
    description: 'Learn JavaScript basics',
  } as any;

  const mockAccount = {
    id: 'account-123',
  } as any;

  const mockUser = {
    id: 'user-123',
  } as any;

  const mockWidget = {
    type: 'catalog_browser',
    attributes: {},
  } as any;

  const defaultProps = {
    catalog: mockCatalog,
    account: mockAccount,
    user: mockUser,
    index: 0,
    widget: mockWidget,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup default mock for getALMObject
    mockGetALMObject.mockReturnValue({
      navigateToCatalogPage: mockNavigateToCatalogPage,
    });
  });

  const renderComponent = (props = {}) => {
    return render(<ALMBrowseCatalog {...defaultProps} {...props} />);
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render as a button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should display catalog name', () => {
      renderComponent();
      expect(screen.getByText('JavaScript Fundamentals')).toBeTruthy();
    });

    it('should render catalog name in text container', () => {
      const { container } = renderComponent();
      const textContainer = container.querySelector('[class*="textContainer"]');
      expect(textContainer?.textContent).toBe('JavaScript Fundamentals');
    });
  });

  describe('Background Styling', () => {
    it('should use background image when imageUrl provided', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button') as HTMLButtonElement;
      
      expect(button.style.backgroundImage).toContain('catalog-image.jpg');
    });

    it('should add hasImage class when imageUrl provided', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      
      expect(button?.className).toContain('hasImage');
    });

    it('should use background color when no imageUrl', () => {
      const catalogNoImage = {
        ...mockCatalog,
        imageUrl: '',
      };
      
      const { container } = renderComponent({ catalog: catalogNoImage });
      const button = container.querySelector('button');
      
      // Button should exist and not have hasImage class
      expect(button).toBeTruthy();
      expect(button?.className).not.toContain('hasImage');
    });

    it('should not add hasImage class when no imageUrl', () => {
      const catalogNoImage = {
        ...mockCatalog,
        imageUrl: '',
      };
      
      const { container } = renderComponent({ catalog: catalogNoImage });
      const button = container.querySelector('button');
      
      expect(button?.className).not.toContain('hasImage');
    });

    it('should get tile color from index', () => {
      const { GetTileColorFromIndex } = require('../../../utils/themes');
      renderComponent({ index: 2 });
      
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(2);
    });

    it('should use different colors for different indices', () => {
      const { GetTileColorFromIndex } = require('../../../utils/themes');
      
      renderComponent({ 
        index: 0,
        catalog: { ...mockCatalog, id: 'cat-1', imageUrl: '' }
      });
      
      renderComponent({ 
        index: 1,
        catalog: { ...mockCatalog, id: 'cat-2', imageUrl: '' }
      });
      
      // Verify GetTileColorFromIndex was called with different indices
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(0);
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(1);
    });
  });

  describe('Click Handler', () => {
    it('should navigate to catalog page on click', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({
        selectedListableCatalogIds: 'catalog-123',
      });
    });

    it('should pass correct catalog id on click', () => {
      const customCatalog = {
        ...mockCatalog,
        id: 'custom-catalog-456',
      };
      
      const { container } = renderComponent({ catalog: customCatalog });
      const button = container.querySelector('button') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({
        selectedListableCatalogIds: 'custom-catalog-456',
      });
    });
  });

  describe('Accessibility', () => {
    it('should have accessible label', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      
      expect(button?.getAttribute('aria-label')).toBe('JavaScript Fundamentals');
    });

    it('should have automation id', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      
      expect(button?.getAttribute('data-automationid')).toBe('JavaScript Fundamentals');
    });

    it('should use catalog name for both aria-label and data-automationid', () => {
      const customCatalog = {
        ...mockCatalog,
        name: 'Advanced Python',
      };
      
      const { container } = renderComponent({ catalog: customCatalog });
      const button = container.querySelector('button');
      
      expect(button?.getAttribute('aria-label')).toBe('Advanced Python');
      expect(button?.getAttribute('data-automationid')).toBe('Advanced Python');
    });
  });

  describe('Edge Cases', () => {
    it('should handle catalog with empty name', () => {
      const catalogEmptyName = {
        ...mockCatalog,
        name: '',
      };
      
      const { container } = renderComponent({ catalog: catalogEmptyName });
      expect(container).toBeTruthy();
    });

    it('should handle catalog with null imageUrl', () => {
      const catalogNullImage = {
        ...mockCatalog,
        imageUrl: null,
      };
      
      const { container } = renderComponent({ catalog: catalogNullImage });
      const button = container.querySelector('button');
      
      expect(button).toBeTruthy();
      expect(button?.className).not.toContain('hasImage');
    });

    it('should handle catalog with undefined imageUrl', () => {
      const catalogUndefinedImage = {
        ...mockCatalog,
        imageUrl: undefined,
      };
      
      const { container } = renderComponent({ catalog: catalogUndefinedImage });
      const button = container.querySelector('button');
      
      expect(button).toBeTruthy();
      expect(button?.className).not.toContain('hasImage');
    });

    it('should handle long catalog names', () => {
      const catalogLongName = {
        ...mockCatalog,
        name: 'This is a very long catalog name that might overflow the text container area',
      };
      
      renderComponent({ catalog: catalogLongName });
      expect(screen.getByText(/very long catalog name/)).toBeTruthy();
    });

    it('should handle high index values', () => {
      const { GetTileColorFromIndex } = require('../../../utils/themes');
      renderComponent({ index: 999 });
      
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(999);
    });

    it('should handle zero index', () => {
      const { GetTileColorFromIndex } = require('../../../utils/themes');
      renderComponent({ index: 0 });
      
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(0);
    });

    it('should handle negative index', () => {
      const { GetTileColorFromIndex } = require('../../../utils/themes');
      renderComponent({ index: -1 });
      
      expect(GetTileColorFromIndex).toHaveBeenCalledWith(-1);
    });
  });

  describe('Multiple Instances', () => {
    it('should render multiple catalogs independently', () => {
      const catalog1 = { ...mockCatalog, id: 'cat-1', name: 'Catalog 1' };
      const catalog2 = { ...mockCatalog, id: 'cat-2', name: 'Catalog 2' };
      
      const { container: container1 } = renderComponent({ catalog: catalog1, index: 0 });
      const { container: container2 } = renderComponent({ catalog: catalog2, index: 1 });
      
      expect(container1.textContent).toContain('Catalog 1');
      expect(container2.textContent).toContain('Catalog 2');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with image', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot without image', () => {
      const catalogNoImage = {
        ...mockCatalog,
        imageUrl: '',
      };
      const { container } = renderComponent({ catalog: catalogNoImage });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with different index', () => {
      const { container } = renderComponent({ index: 3 });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

