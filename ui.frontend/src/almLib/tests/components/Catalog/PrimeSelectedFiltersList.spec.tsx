import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeSelectedFiltersList from '../../../components/Catalog/PrimeCatalogFilters/PrimeSelectedFiltersList';

// Mock inline SVG
jest.mock('../../../utils/inline_svg', () => ({
  CLOSE_SVG: () => '<svg data-testid="close-icon">X</svg>',
}));

// Mock translation service
const mockGetTranslation = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
}));

// Mock constants
jest.mock('../../../utils/constants', () => ({
  FILTER: {
    PRICE_RANGE: 'priceRange',
    CATALOGS: 'catalogs',
    LO_TYPE: 'loType',
    DURATION: 'duration',
  },
}));

describe('PrimeSelectedFiltersList', () => {
  const mockUpdateFilters = jest.fn();
  const mockUpdatePriceRangeFilter = jest.fn();

  const createFilter = (labelToShow: string, filterType: string, data?: any) => ({
    labelToShow,
    filterType,
    checked: true,
    data,
  });

  const defaultProps = {
    updateFilters: mockUpdateFilters,
    updatePriceRangeFilter: mockUpdatePriceRangeFilter,
    selectedFilters: [
      createFilter('Course', 'loType'),
      createFilter('Certification', 'loType'),
      createFilter('0-30 minutes', 'duration'),
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.text.showMore': 'Show More',
        'alm.text.showLess': 'Show Less',
      };
      return translations[key] || key;
    });
  });

  const renderComponent = (props = {}) => {
    return render(<PrimeSelectedFiltersList {...defaultProps} {...props} />);
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="selectedFiltersContainer"]')).toBeTruthy();
    });

    it('should render all filters when count is less than or equal to 5', () => {
      renderComponent();
      expect(screen.getByText('Course')).toBeTruthy();
      expect(screen.getByText('Certification')).toBeTruthy();
      expect(screen.getByText('0-30 minutes')).toBeTruthy();
    });

    it('should render remove button for each filter', () => {
      const { container } = renderComponent();
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(3);
    });

    it('should render empty container when no filters', () => {
      const { container } = renderComponent({ selectedFilters: [] });
      const filtersContainer = container.querySelector('[class*="selectedFiltersContainer"]');
      expect(filtersContainer?.children.length).toBe(0);
    });

    it('should render null/undefined selectedFilters gracefully', () => {
      const { container } = renderComponent({ selectedFilters: null });
      expect(container.querySelector('[class*="selectedFiltersContainer"]')).toBeTruthy();
    });
  });

  describe('Filter Display', () => {
    it('should show only first 5 filters initially when more than 5 exist', () => {
      const manyFilters = Array.from({ length: 10 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      renderComponent({ selectedFilters: manyFilters });
      
      expect(screen.getByText('Filter 1')).toBeTruthy();
      expect(screen.getByText('Filter 5')).toBeTruthy();
      expect(screen.queryByText('Filter 6')).toBeNull();
    });

    it('should display filter label as title attribute', () => {
      renderComponent();
      const filterSpan = screen.getByTitle('Course');
      expect(filterSpan).toBeTruthy();
      expect(filterSpan.textContent).toBe('Course');
    });

    it('should render filter with data-automationid', () => {
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]');
      expect(removeButton).toBeTruthy();
    });
  });

  describe('Show More/Less Functionality', () => {
    const manyFilters = Array.from({ length: 8 }, (_, i) => 
      createFilter(`Filter ${i + 1}`, 'loType')
    );

    it('should show "Show More" button when more than 5 filters', () => {
      renderComponent({ selectedFilters: manyFilters });
      expect(screen.getByText('Show More')).toBeTruthy();
    });

    it('should not show "Show More" button when 5 or fewer filters', () => {
      renderComponent();
      expect(screen.queryByText('Show More')).toBeNull();
    });

    it('should expand to show all filters when "Show More" clicked', () => {
      renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      expect(screen.getByText('Filter 6')).toBeTruthy();
      expect(screen.getByText('Filter 7')).toBeTruthy();
      expect(screen.getByText('Filter 8')).toBeTruthy();
    });

    it('should change button text to "Show Less" after expanding', () => {
      renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      expect(screen.getByText('Show Less')).toBeTruthy();
      expect(screen.queryByText('Show More')).toBeNull();
    });

    it('should collapse to show only 5 filters when "Show Less" clicked', () => {
      renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      const showLessButton = screen.getByText('Show Less');
      fireEvent.click(showLessButton);
      
      expect(screen.getByText('Filter 5')).toBeTruthy();
      expect(screen.queryByText('Filter 6')).toBeNull();
    });

    it('should toggle multiple times correctly', () => {
      renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      let showLessButton = screen.getByText('Show Less');
      fireEvent.click(showLessButton);
      
      expect(screen.getByText('Show More')).toBeTruthy();
      
      const showMoreAgain = screen.getByText('Show More');
      fireEvent.click(showMoreAgain);
      
      expect(screen.getByText('Filter 8')).toBeTruthy();
    });
  });

  describe('Remove Filter - Standard Filters', () => {
    it('should call updateFilters when remove button clicked', () => {
      renderComponent();
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      expect(mockUpdateFilters).toHaveBeenCalledTimes(1);
    });

    it('should set checked to false for standard filter', () => {
      renderComponent();
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.checked).toBe(false);
    });

    it('should preserve other filter properties when removing', () => {
      renderComponent();
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.labelToShow).toBe('Course');
      expect(callArg.filterType).toBe('loType');
    });

    it('should not call updatePriceRangeFilter for standard filters', () => {
      renderComponent();
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      expect(mockUpdatePriceRangeFilter).not.toHaveBeenCalled();
    });
  });

  describe('Remove Filter - Price Range', () => {
    const priceRangeFilter = {
      labelToShow: '$10 - $50',
      filterType: 'priceRange',
      checked: true,
      data: { start: 10, end: 50 },
    };

    it('should call updatePriceRangeFilter for price range filter', () => {
      renderComponent({ selectedFilters: [priceRangeFilter] });
      const { container } = renderComponent({ selectedFilters: [priceRangeFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilter$10 - $50"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      expect(mockUpdatePriceRangeFilter).toHaveBeenCalledTimes(1);
    });

    it('should reset price range to 0-0', () => {
      renderComponent({ selectedFilters: [priceRangeFilter] });
      const { container } = renderComponent({ selectedFilters: [priceRangeFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilter$10 - $50"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdatePriceRangeFilter.mock.calls[0][0];
      expect(callArg.data.start).toBe(0);
      expect(callArg.data.end).toBe(0);
    });

    it('should not call updateFilters for price range', () => {
      renderComponent({ selectedFilters: [priceRangeFilter] });
      const { container } = renderComponent({ selectedFilters: [priceRangeFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilter$10 - $50"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      expect(mockUpdateFilters).not.toHaveBeenCalled();
    });
  });

  describe('Remove Filter - Catalogs', () => {
    const catalogFilter = {
      labelToShow: 'Sales Catalog',
      filterType: 'catalogs',
      checked: true,
      data: { id: 'catalog-123', name: 'Sales Catalog' },
    };

    it('should call updateFilters for catalog filter', () => {
      renderComponent({ selectedFilters: [catalogFilter] });
      const { container } = renderComponent({ selectedFilters: [catalogFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilterSales Catalog"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      expect(mockUpdateFilters).toHaveBeenCalledTimes(1);
    });

    it('should use catalog id as label', () => {
      renderComponent({ selectedFilters: [catalogFilter] });
      const { container } = renderComponent({ selectedFilters: [catalogFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilterSales Catalog"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.label).toBe('catalog-123');
    });

    it('should set checked to false for catalog filter', () => {
      renderComponent({ selectedFilters: [catalogFilter] });
      const { container } = renderComponent({ selectedFilters: [catalogFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilterSales Catalog"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.checked).toBe(false);
    });

    it('should include correct filterType', () => {
      renderComponent({ selectedFilters: [catalogFilter] });
      const { container } = renderComponent({ selectedFilters: [catalogFilter] });
      const removeButton = container.querySelector('[data-automationid="removeFilterSales Catalog"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.filterType).toBe('catalogs');
    });

    it('should handle catalog filter without data.id', () => {
      const catalogWithoutId = { ...catalogFilter, data: {} };
      renderComponent({ selectedFilters: [catalogWithoutId] });
      const { container } = renderComponent({ selectedFilters: [catalogWithoutId] });
      const removeButton = container.querySelector('[data-automationid="removeFilterSales Catalog"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      
      // Should fall through to standard filter removal
      const callArg = mockUpdateFilters.mock.calls[0][0];
      expect(callArg.checked).toBe(false);
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label on remove button', () => {
      const { container } = renderComponent();
      const removeButton = container.querySelector('[aria-label="Course"]');
      expect(removeButton).toBeTruthy();
    });

    it('should have unique aria-labels for each filter', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[aria-label="Course"]')).toBeTruthy();
      expect(container.querySelector('[aria-label="Certification"]')).toBeTruthy();
      expect(container.querySelector('[aria-label="0-30 minutes"]')).toBeTruthy();
    });

    it('should render Show More button as a button element', () => {
      const manyFilters = Array.from({ length: 8 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      renderComponent({ selectedFilters: manyFilters });
      
      const button = screen.getByText('Show More');
      expect(button.tagName).toBe('BUTTON');
    });

    it('should render remove buttons as button elements', () => {
      const { container } = renderComponent();
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      removeButtons.forEach(button => {
        expect(button.tagName).toBe('BUTTON');
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle filter with very long label', () => {
      const longLabelFilter = createFilter('A'.repeat(200), 'loType');
      renderComponent({ selectedFilters: [longLabelFilter] });
      
      expect(screen.getByTitle('A'.repeat(200))).toBeTruthy();
    });

    it('should handle filter with special characters in label', () => {
      const specialFilter = createFilter('Test & <Label> "with" \'quotes\'', 'loType');
      renderComponent({ selectedFilters: [specialFilter] });
      
      expect(screen.getByText('Test & <Label> "with" \'quotes\'')).toBeTruthy();
    });

    it('should handle exactly 5 filters (boundary case)', () => {
      const fiveFilters = Array.from({ length: 5 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      renderComponent({ selectedFilters: fiveFilters });
      
      expect(screen.queryByText('Show More')).toBeNull();
    });

    it('should handle exactly 6 filters (boundary case)', () => {
      const sixFilters = Array.from({ length: 6 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      renderComponent({ selectedFilters: sixFilters });
      
      expect(screen.getByText('Show More')).toBeTruthy();
      expect(screen.queryByText('Filter 6')).toBeNull();
    });

    it('should handle single filter', () => {
      const singleFilter = [createFilter('Single', 'loType')];
      renderComponent({ selectedFilters: singleFilter });
      
      expect(screen.getByText('Single')).toBeTruthy();
      expect(screen.queryByText('Show More')).toBeNull();
    });

    it('should handle empty string label', () => {
      const emptyLabelFilter = createFilter('', 'loType');
      const { container } = renderComponent({ selectedFilters: [emptyLabelFilter] });
      
      expect(container.querySelector('[class*="selectedFilter"]')).toBeTruthy();
    });

    it('should handle filter without data property', () => {
      const filterWithoutData = {
        labelToShow: 'No Data Filter',
        filterType: 'custom',
        checked: true,
      };
      renderComponent({ selectedFilters: [filterWithoutData] });
      
      expect(screen.getByText('No Data Filter')).toBeTruthy();
    });

    it('should handle rapid clicks on remove button', () => {
      renderComponent();
      const { container } = renderComponent();
      const removeButton = container.querySelector('[data-automationid="removeFilterCourse"]') as HTMLElement;
      
      fireEvent.click(removeButton);
      fireEvent.click(removeButton);
      fireEvent.click(removeButton);
      
      expect(mockUpdateFilters).toHaveBeenCalledTimes(3);
    });

    it('should handle rapid toggle of Show More/Less', () => {
      const manyFilters = Array.from({ length: 10 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      const showLessButton = screen.getByText('Show Less');
      fireEvent.click(showLessButton);
      
      const showMoreAgain = screen.getByText('Show More');
      fireEvent.click(showMoreAgain);
      
      expect(screen.getByText('Filter 10')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with few filters', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with many filters (collapsed)', () => {
      const manyFilters = Array.from({ length: 8 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      const { container } = renderComponent({ selectedFilters: manyFilters });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with many filters (expanded)', () => {
      const manyFilters = Array.from({ length: 8 }, (_, i) => 
        createFilter(`Filter ${i + 1}`, 'loType')
      );
      const { container } = renderComponent({ selectedFilters: manyFilters });
      
      const showMoreButton = screen.getByText('Show More');
      fireEvent.click(showMoreButton);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no filters', () => {
      const { container } = renderComponent({ selectedFilters: [] });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

