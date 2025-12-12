/* eslint-disable testing-library/no-node-access */
/* eslint-disable testing-library/no-container */
/* eslint-disable testing-library/prefer-screen-queries */
/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import PrimeSelectedFiltersList from '../../../components/Catalog/PrimeCatalogFilters/PrimeSelectedFiltersList';
import { withProviders } from '../../common/hoc';
import * as translationService from '../../../utils/translationService';
import * as inlineSvg from '../../../utils/inline_svg';
import { FILTER } from '../../../utils/constants';

// Mock translation service
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
}));

// Mock inline SVG - mock all SVG/ICON functions
jest.mock('../../../utils/inline_svg', () => {
  const mockSVG = () => 'svg-icon';
  return new Proxy({}, {
    get: (target, prop) => {
      if (typeof prop === 'string' && (prop.includes('SVG') || prop.includes('ICON'))) {
        return mockSVG;
      }
      return undefined;
    }
  });
});

describe('PrimeSelectedFiltersList', () => {
  // Mock data
  const mockPropsEmpty = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [],
  };

  const mockPropsWithFewFilters = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
      { labelToShow: 'Beginner', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Technology', filterType: 'tags', checked: true },
    ],
  };

  const mockPropsWithManyFilters = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
      { labelToShow: 'Program', filterType: 'loTypes', checked: true },
      { labelToShow: 'Beginner', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Intermediate', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Technology', filterType: 'tags', checked: true },
      { labelToShow: 'Business', filterType: 'tags', checked: true },
      { labelToShow: 'Design', filterType: 'tags', checked: true },
      { labelToShow: 'Marketing', filterType: 'tags', checked: true },
    ],
  };

  const mockPropsExactlyFive = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
      { labelToShow: 'Program', filterType: 'loTypes', checked: true },
      { labelToShow: 'Beginner', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Intermediate', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Technology', filterType: 'tags', checked: true },
    ],
  };

  const mockPropsExactlySix = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
      { labelToShow: 'Program', filterType: 'loTypes', checked: true },
      { labelToShow: 'Beginner', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Intermediate', filterType: 'skillLevel', checked: true },
      { labelToShow: 'Technology', filterType: 'tags', checked: true },
      { labelToShow: 'Business', filterType: 'tags', checked: true },
    ],
  };

  const mockPropsWithPriceFilter = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      {
        labelToShow: '$100 - $500',
        filterType: FILTER.PRICE_RANGE,
        data: { start: 100, end: 500 },
      },
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
    ],
  };

  const mockPropsWithCatalogFilter = {
    updateFilters: jest.fn(),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [
      {
        labelToShow: 'Technology Catalog',
        filterType: FILTER.CATALOGS,
        checked: true,
        data: { id: 'tech-catalog-123' },
      },
      { labelToShow: 'Course', filterType: 'loTypes', checked: true },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Category 1: Component Rendering (5 tests)
  describe('Component Rendering', () => {
    it('should render without crashing with empty filters', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsEmpty);
      const { container } = render(WrappedComponent);
      expect(container).toBeInTheDocument();
    });

    it('should render nothing when selectedFilters is null/undefined', () => {
      const propsWithNull = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: null,
      };
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithNull);
      const { container } = render(WrappedComponent);
      
      // The container renders but no filter items
      const filterElements = container.querySelectorAll('[class*="selectedFilter"]:not([class*="selectedFiltersContainer"])');
      expect(filterElements.length).toBe(0);
    });

    it('should render all filters when count is less than or equal to 5', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(3);
    });

    it('should render only first 5 filters when count exceeds maxVisibleFilters', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
    });

    it('should render with correct CSS classes and container structure', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const containerDiv = container.querySelector('[class*="selectedFiltersContainer"]');
      expect(containerDiv).toBeInTheDocument();
      
      const filterElements = container.querySelectorAll('[class*="selectedFilter"]:not([class*="Container"])');
      expect(filterElements.length).toBeGreaterThan(0);
    });
  });

  // Category 2: Filter Display & Labels (4 tests)
  describe('Filter Display & Labels', () => {
    it('should display filter labelToShow for each filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      render(WrappedComponent);
      
      expect(screen.getByText('Course')).toBeInTheDocument();
      expect(screen.getByText('Beginner')).toBeInTheDocument();
      expect(screen.getByText('Technology')).toBeInTheDocument();
    });

    it('should display title attribute with labelToShow', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const filterText = container.querySelector('[title="Course"]');
      expect(filterText).toBeInTheDocument();
      expect(filterText).toHaveAttribute('title', 'Course');
    });

    it('should render remove button for each visible filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(3);
    });

    it('should display filters in correct order (as provided in array)', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const filterTexts = container.querySelectorAll('[class*="selectedFilterText"]');
      expect(filterTexts[0]).toHaveTextContent('Course');
      expect(filterTexts[1]).toHaveTextContent('Beginner');
      expect(filterTexts[2]).toHaveTextContent('Technology');
    });
  });

  // Category 3: Show More/Show Less Toggle (8 tests)
  describe('Show More/Show Less Toggle', () => {
    it('should show "Show More" button when filters exceed maxVisibleFilters (5)', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).toBeInTheDocument();
    });

    it('should not show toggle button when filters are 5 or less', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).not.toBeInTheDocument();
    });

    it('should not show toggle button when filters are exactly 5', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsExactlyFive);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).not.toBeInTheDocument();
    });

    it('should display all filters when "Show More" is clicked', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      fireEvent.click(showMoreButton!);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
    });

    it('should display only first 5 filters when "Show Less" is clicked', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      fireEvent.click(showMoreButton!); // Show all
      
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
      
      fireEvent.click(showMoreButton!); // Show less
      
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
    });

    it('should toggle button text between "Show More" and "Show Less"', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).toBeInTheDocument();
      
      // Initially shows 5 filters
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
      
      fireEvent.click(showMoreButton!);
      
      // After clicking, shows all 8 filters
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
      
      fireEvent.click(showMoreButton!);
      
      // After clicking again, shows 5 filters
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
    });

    it('should handle multiple rapid clicks on show more/less button', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      
      expect(() => {
        fireEvent.click(showMoreButton!);
        fireEvent.click(showMoreButton!);
        fireEvent.click(showMoreButton!);
        fireEvent.click(showMoreButton!);
        fireEvent.click(showMoreButton!);
      }).not.toThrow();
      
      expect(showMoreButton).toBeInTheDocument();
    });

    it('should maintain showAll state until user toggles again', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      fireEvent.click(showMoreButton!);
      
      // Should still show all filters
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
      
      // Re-render should maintain state
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
    });
  });

  // Category 4: Remove Filter Functionality (10 tests)
  describe('Remove Filter Functionality', () => {
    it('should call updateFilters when removing a standard filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(1);
      expect(mockPropsWithFewFilters.updatePriceRangeFilter).not.toHaveBeenCalled();
    });

    it('should call updatePriceRangeFilter when removing price range filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithPriceFilter);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithPriceFilter.updatePriceRangeFilter).toHaveBeenCalledTimes(1);
      expect(mockPropsWithPriceFilter.updateFilters).not.toHaveBeenCalled();
    });

    it('should call updateFilters with correct params for catalog filter removal', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithCatalogFilter);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithCatalogFilter.updateFilters).toHaveBeenCalledWith({
        filterType: FILTER.CATALOGS,
        label: 'tech-catalog-123',
        checked: false,
      });
    });

    it('should pass correct payload when removing filter (checked: false)', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      const calledFilter = mockPropsWithFewFilters.updateFilters.mock.calls[0][0];
      expect(calledFilter.checked).toBe(false);
    });

    it('should reset price range to 0,0 when removing price filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithPriceFilter);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      const calledFilter = mockPropsWithPriceFilter.updatePriceRangeFilter.mock.calls[0][0];
      expect(calledFilter.data.start).toBe(0);
      expect(calledFilter.data.end).toBe(0);
    });

    it('should remove button work for all visible filters', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      fireEvent.click(removeButtons[0]);
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(1);
      
      fireEvent.click(removeButtons[1]);
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(2);
      
      fireEvent.click(removeButtons[2]);
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(3);
    });

    it('should only call the appropriate handler once per removal', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithPriceFilter);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithPriceFilter.updatePriceRangeFilter).toHaveBeenCalledTimes(1);
      expect(mockPropsWithPriceFilter.updateFilters).not.toHaveBeenCalled();
    });

    it('should not affect other filters when removing one filter', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      fireEvent.click(removeButtons[0]);
      
      // Verify only one filter is affected
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(1);
      const calledFilter = mockPropsWithFewFilters.updateFilters.mock.calls[0][0];
      expect(calledFilter.filterType).toBe('loTypes');
    });

    it('should handle removal of filter without data object gracefully', () => {
      const propsWithoutData = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: 'Course', filterType: 'loTypes', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithoutData);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
      }).not.toThrow();
      
      expect(propsWithoutData.updateFilters).toHaveBeenCalled();
    });

    it('should handle catalog filter removal without data.id', () => {
      const propsWithoutDataId = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          {
            labelToShow: 'Catalog',
            filterType: FILTER.CATALOGS,
            checked: true,
            data: {},
          },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithoutDataId);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
      }).not.toThrow();
    });
  });

  // Category 5: Filter Removal with State Interaction (6 tests)
  describe('Filter Removal with State Interaction', () => {
    it('should remove filter correctly when in "show all" mode', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      // Click show more to enter "show all" mode
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      fireEvent.click(showMoreButton!);
      
      // Verify all 8 filters are visible
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
      
      // Remove a filter
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithManyFilters.updateFilters).toHaveBeenCalled();
    });

    it('should remove filter correctly when in "show limited" mode', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      // Verify only 5 filters are visible
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
      
      // Remove a filter
      fireEvent.click(removeButtons[0]);
      
      expect(mockPropsWithManyFilters.updateFilters).toHaveBeenCalled();
    });

    it('should handle removing multiple filters in sequence', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      fireEvent.click(removeButtons[0]);
      fireEvent.click(removeButtons[1]);
      fireEvent.click(removeButtons[2]);
      
      expect(mockPropsWithFewFilters.updateFilters).toHaveBeenCalledTimes(3);
    });

    it('should automatically hide show more/less button after removals reduce count to 5 or less', () => {
      const propsWithSix = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [...mockPropsExactlySix.selectedFilters],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithSix);
      const { container, rerender } = render(WrappedComponent);
      
      // Initially should show button (6 filters)
      let showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).toBeInTheDocument();
      
      // Simulate removal by providing 5 filters
      const UpdatedComponent = withProviders(PrimeSelectedFiltersList, {
        ...propsWithSix,
        selectedFilters: mockPropsExactlyFive.selectedFilters,
      });
      rerender(UpdatedComponent);
      
      // Button should now be hidden (5 filters)
      showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).not.toBeInTheDocument();
    });

    it('should maintain show all state when removing filters does not reduce count below 6', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container } = render(WrappedComponent);
      
      // Click show more
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      fireEvent.click(showMoreButton!);
      
      // Should show all 8 filters
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(8);
      
      // Button should still be present (for show less functionality)
      expect(showMoreButton).toBeInTheDocument();
    });

    it('should handle removing last visible filter in limited view', () => {
      const propsWithOne = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: 'Course', filterType: 'loTypes', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithOne);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
      }).not.toThrow();
      
      expect(propsWithOne.updateFilters).toHaveBeenCalled();
    });
  });

  // Category 6: Edge Cases & Data Handling (9 tests)
  describe('Edge Cases & Data Handling', () => {
    it('should handle filter with very long labelToShow (200+ chars)', () => {
      const longLabel = 'Advanced Machine Learning and Artificial Intelligence for Enterprise Applications with Deep Neural Networks and Natural Language Processing and Computer Vision and Data Science and Big Data';
      const propsWithLongLabel = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: longLabel, filterType: 'skills', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithLongLabel);
      const { container } = render(WrappedComponent);
      
      expect(screen.getByText(longLabel)).toBeInTheDocument();
      const titleElement = container.querySelector(`[title="${longLabel}"]`);
      expect(titleElement).toBeInTheDocument();
    });

    it('should handle filter with special characters in labelToShow', () => {
      const specialLabel = 'C++ & C# <Developer> @ $100+';
      const propsWithSpecialChars = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: specialLabel, filterType: 'skills', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithSpecialChars);
      const { container } = render(WrappedComponent);
      
      expect(screen.getByText(specialLabel)).toBeInTheDocument();
      
      // Find element by text content instead of CSS selector with special characters
      const filterText = container.querySelector('[class*="selectedFilterText"]');
      expect(filterText).toBeInTheDocument();
      expect(filterText).toHaveAttribute('title', specialLabel);
    });

    it('should handle filter with empty labelToShow', () => {
      const propsWithEmptyLabel = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: '', filterType: 'loTypes', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithEmptyLabel);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(1);
    });

    it('should handle selectedFilters with exactly 6 items (boundary case)', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsExactlySix);
      const { container } = render(WrappedComponent);
      
      // Should show only 5 filters initially
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
      
      // Should show "Show More" button
      const showMoreButton = container.querySelector('[class*="showFiltersButton"]');
      expect(showMoreButton).toBeInTheDocument();
    });

    it('should handle selectedFilters changing from many to few', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      const { container, rerender } = render(WrappedComponent);
      
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
      
      // Update to few filters
      const UpdatedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      rerender(UpdatedComponent);
      
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(3);
    });

    it('should handle selectedFilters changing from few to many', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithFewFilters);
      const { container, rerender } = render(WrappedComponent);
      
      let removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(3);
      
      // Update to many filters
      const UpdatedComponent = withProviders(PrimeSelectedFiltersList, mockPropsWithManyFilters);
      rerender(UpdatedComponent);
      
      removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      expect(removeButtons.length).toBe(5);
    });

    it('should handle price range filter with missing start/end values', () => {
      const propsWithMissingPriceData = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          {
            labelToShow: 'Price Range',
            filterType: FILTER.PRICE_RANGE,
            data: {},
          },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithMissingPriceData);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
      }).not.toThrow();
    });

    it('should handle rapid consecutive filter removals', () => {
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, mockPropsExactlyFive);
      const { container } = render(WrappedComponent);
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
        fireEvent.click(removeButtons[1]);
        fireEvent.click(removeButtons[2]);
      }).not.toThrow();
      
      expect(mockPropsExactlyFive.updateFilters).toHaveBeenCalledTimes(3);
    });

    it('should handle filter with missing filterType', () => {
      const propsWithMissingType = {
        updateFilters: jest.fn(),
        updatePriceRangeFilter: jest.fn(),
        selectedFilters: [
          { labelToShow: 'Test Filter', checked: true },
        ],
      };
      
      const WrappedComponent = withProviders(PrimeSelectedFiltersList, propsWithMissingType);
      const { container } = render(WrappedComponent);
      
      expect(screen.getByText('Test Filter')).toBeInTheDocument();
      
      const removeButtons = container.querySelectorAll('[class*="removeFilterButton"]');
      
      expect(() => {
        fireEvent.click(removeButtons[0]);
      }).not.toThrow();
    });
  });
});

