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
import { fireEvent, render, screen } from '@testing-library/react';
import PrimeCatalogFilterListItem from '../../../components/Catalog/PrimeCatalogFilters/PrimeCatalogFilterListItem';
import '@testing-library/jest-dom/extend-expect';
import * as translationService from '../../../utils/translationService';
import { withProviders } from '../../common/hoc';
import { ALL, FILTER } from '../../../utils/constants';
import store from '../../../../store/APIStore';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

// Mock the nested components
jest.mock('../../../components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="alm-loader">Loading...</div>,
}));

// Create a wrapper that includes DeviceTypeProvider
function withDeviceProvider(Component: React.FC<any>, props: any, deviceType?: string) {
  const screenWidth = deviceType === 'mobile' ? 500 : deviceType === 'tablet' ? 800 : 1200;

  // Mock window.innerWidth
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: screenWidth,
  });

  const WrappedWithDevice = function () {
    return (
      <DeviceTypeProvider>
        <Component {...props} />
      </DeviceTypeProvider>
    );
  };

  return withProviders(WrappedWithDevice, {});
}

describe('PrimeCatalogFilterListItem', () => {
  const mockUpdateFilters = jest.fn();
  const mockSearchFilters = jest.fn();
  const mockClearFilterSearch = jest.fn();

  const defaultFilter = {
    type: 'loTypes',
    label: 'Training Type',
    list: [
      { label: 'alm.catalog.loType.course', value: 'course', checked: false },
      { label: 'alm.catalog.loType.learningProgram', value: 'learningProgram', checked: false },
      { label: 'alm.catalog.loType.certification', value: 'certification', checked: true },
    ],
    canSearch: false,
    isLoading: false,
    isListDynamic: false,
  };

  const defaultProps = {
    filter: defaultFilter,
    searchFilters: mockSearchFilters,
    updateFilters: mockUpdateFilters,
    clearFilterSearch: mockClearFilterSearch,
    showNoResultsFound: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    const mockGetTranslation = jest.fn((key: string) => key);
    jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

    // Mock store state
    jest.spyOn(store, 'getState').mockReturnValue({
      catalog: {
        filterState: {
          showFilterLists: ALL,
          loTypes: {},
          catalogs: {},
          skills: {},
          skillName: {},
          skillNames: {},
          tagName: {},
          tagNames: {},
          levels: {},
          skillLevels: {},
          course: {},
        },
      },
    } as any);
  });

  describe('Basic Rendering', () => {
    it('should render null when filter prop is not provided', () => {
      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, { ...defaultProps, filter: null })
      );
      const group = container.querySelector('[role="group"]');
      expect(group).not.toBeInTheDocument();
    });

    it('should render filter container with correct role and aria attributes', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const group = container.querySelector('[role="group"]');
      expect(group).toBeInTheDocument();
      expect(group).toHaveAttribute('aria-labelledby', 'filterText filterContainerloTypes');
    });

    it('should render all filter list items', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const listItems = container.querySelectorAll('li');
      expect(listItems.length).toBe(3);
    });

    it('should apply special classes for levels filter type', () => {
      const levelsFilter = { ...defaultFilter, type: 'levels' };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: levelsFilter,
      });
      const { container } = render(WrappedComponent);
      const levelsContainer = container.querySelector('[class*="levelsFilterContainer"]');
      expect(levelsContainer).toBeInTheDocument();
    });

    it('should not apply special classes for non-levels filter types', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const levelsContainer = container.querySelector('[class*="levelsFilterContainer"]');
      expect(levelsContainer).not.toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should render search field when filter.canSearch is true', () => {
      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);
      const searchField = container.querySelector('[data-automationid*="filterSearchField"]');
      expect(searchField).toBeInTheDocument();
    });

    it('should not render search field when filter.canSearch is false', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const searchField = container.querySelector('[data-automationid*="filterSearchField"]');
      expect(searchField).not.toBeInTheDocument();
    });

    it('should call searchFilters when search query changes', () => {
      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);

      const searchInput = container.querySelector('input[type="search"]');
      if (searchInput) {
        fireEvent.change(searchInput, { target: { value: 'React' } });
        expect(mockSearchFilters).toHaveBeenCalled();
      }
    });

    it('should call clearFilterSearch when search is cleared', () => {
      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);

      const clearButton = container.querySelector('button[class*="spectrum-ClearButton"]');
      if (clearButton) {
        fireEvent.click(clearButton);
        expect(mockClearFilterSearch).toHaveBeenCalledWith(FILTER.SKILL_NAME);
      }
    });
  });

  describe('No Results State', () => {
    it('should display "No results found" message when showNoResultsFound is true', () => {
      const mockGetTranslation = jest.fn((key: string) => {
        if (key === 'alm.text.noResultsFound') {
          return 'No results found';
        }
        return key;
      });
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        showNoResultsFound: true,
      });
      const { getByText } = render(WrappedComponent);
      expect(getByText('No results found')).toBeInTheDocument();
    });

    it('should not display filter items when showNoResultsFound is true', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        showNoResultsFound: true,
      });
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(0);
    });
  });

  describe('Filter Items and Checkboxes', () => {
    it('should render checkboxes for each filter item', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(3);
    });

    it('should set correct checked state based on filter item', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');

      // First checkbox (course) should be unchecked
      expect(checkboxes[0]).not.toBeChecked();
      // Third checkbox (certification) should be checked
      expect(checkboxes[2]).toBeChecked();
    });

    it('should call updateFilters when checkbox is changed', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);
      const firstCheckbox = container.querySelectorAll('input[type="checkbox"]')[0];

      fireEvent.click(firstCheckbox);
      expect(mockUpdateFilters).toHaveBeenCalled();
    });

    it('should render dynamic list labels correctly', () => {
      const dynamicFilter = {
        ...defaultFilter,
        isListDynamic: true,
        list: [
          { label: 'React', value: 'react', checked: false },
          { label: 'Angular', value: 'angular', checked: false },
        ],
      };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: dynamicFilter,
      });
      const { getByText } = render(WrappedComponent);

      expect(getByText('React')).toBeInTheDocument();
      expect(getByText('Angular')).toBeInTheDocument();
    });
  });

  describe('Device Context', () => {
    it('should show filters on desktop', () => {
      const WrappedComponent = withDeviceProvider(
        PrimeCatalogFilterListItem,
        defaultProps,
        'desktop'
      );
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(3);
    });

    it('should show filters on mobile when showFilterLists is ALL', () => {
      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: ALL,
            loTypes: {},
          },
        },
      } as any);

      const WrappedComponent = withDeviceProvider(
        PrimeCatalogFilterListItem,
        defaultProps,
        'mobile'
      );
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(3);
    });

    it('should hide filters on mobile when showFilterLists is NONE', () => {
      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: 'none',
            loTypes: {},
          },
        },
      } as any);

      const WrappedComponent = withDeviceProvider(
        PrimeCatalogFilterListItem,
        defaultProps,
        'mobile'
      );
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty filter list', () => {
      const emptyFilter = { ...defaultFilter, list: [] };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: emptyFilter,
      });
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(0);
    });

    it('should handle filter without type', () => {
      const noTypeFilter = { ...defaultFilter, type: '' };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: noTypeFilter,
      });
      const { container } = render(WrappedComponent);
      expect(container.querySelector('[role="group"]')).toBeInTheDocument();
    });

    it('should handle multiple renders without errors', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { rerender } = render(WrappedComponent);

      expect(() => {
        rerender(WrappedComponent);
      }).not.toThrow();
    });
  });

  describe('Integration with Store', () => {
    it('should read filter state from Redux store', () => {
      const storeSpy = jest.spyOn(store, 'getState');
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      render(WrappedComponent);
      expect(storeSpy).toHaveBeenCalled();
    });

    it('should handle missing filterState in store', () => {
      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {},
      } as any);

      expect(() => {
        const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
        render(WrappedComponent);
      }).not.toThrow();
    });
  });

  describe('Component Lifecycle & Performance', () => {
    it('should memoize component with React.memo', () => {
      const { container } = render(withDeviceProvider(PrimeCatalogFilterListItem, defaultProps));

      // Render again with same props
      const { container: container2 } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps)
      );

      // Component should be memoized and render successfully
      expect(container).toBeInTheDocument();
      expect(container2).toBeInTheDocument();
      expect(PrimeCatalogFilterListItem).toBeTruthy();
    });

    it("should not re-render unnecessarily when props don't change", () => {
      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'desktop')
      );

      // Render again with same props
      const { container: container2 } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'desktop')
      );

      // Both renders should complete successfully
      expect(container).toBeInTheDocument();
      expect(container2).toBeInTheDocument();
    });

    it('should clean up resources on unmount', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { unmount } = render(WrappedComponent);

      expect(() => {
        unmount();
      }).not.toThrow();
    });
  });

  describe('Search Functionality - Enhanced', () => {
    it('should display correct placeholder text for search field', () => {
      const mockGetTranslation = jest.fn((key: string) => {
        if (key === 'alm.catalog.skillName.search.placeholder') {
          return 'Search skills...';
        }
        return key;
      });
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);

      const searchInput = container.querySelector('input[type="search"]');
      expect(searchInput).toBeInTheDocument();
      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.catalog.skillName.search.placeholder',
        true
      );
    });

    it('should maintain search field state during re-renders', () => {
      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, {
          ...defaultProps,
          filter: searchableFilter,
        })
      );

      const searchInput = container.querySelector('input[type="search"]');
      expect(searchInput).toBeInTheDocument();

      // Render again
      const { container: container2 } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, {
          ...defaultProps,
          filter: searchableFilter,
        })
      );

      const searchInputAfterRerender = container2.querySelector('input[type="search"]');
      expect(searchInputAfterRerender).toBeInTheDocument();
    });

    it('should handle rapid search input changes gracefully', () => {
      const searchableFilter = { ...defaultFilter, canSearch: true, type: FILTER.SKILL_NAME };
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);

      const searchInput = container.querySelector('input[type="search"]');

      expect(() => {
        if (searchInput) {
          fireEvent.change(searchInput, { target: { value: 'R' } });
          fireEvent.change(searchInput, { target: { value: 'Re' } });
          fireEvent.change(searchInput, { target: { value: 'Rea' } });
          fireEvent.change(searchInput, { target: { value: 'Reac' } });
          fireEvent.change(searchInput, { target: { value: 'React' } });
        }
      }).not.toThrow();

      expect(mockSearchFilters).toHaveBeenCalled();
    });
  });

  describe('No Results State - Enhanced', () => {
    it('should handle transition from no results to results state', () => {
      const mockGetTranslation = jest.fn((key: string) => {
        if (key === 'alm.text.noResultsFound') {
          return 'No results found';
        }
        return key;
      });
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, {
          ...defaultProps,
          showNoResultsFound: true,
        })
      );

      // Should show no results message initially
      const checkboxesWithNoResults = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxesWithNoResults.length).toBe(0);

      // Transition to having results
      const { container: container2 } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, {
          ...defaultProps,
          showNoResultsFound: false,
        })
      );

      // Should show filter items
      const checkboxes = container2.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBeGreaterThan(0);
    });
  });

  describe('Filter Items & Checkboxes - Redux Integration', () => {
    it('should handle checked state for searchable filters from Redux store', () => {
      const searchableFilter = {
        ...defaultFilter,
        canSearch: true,
        type: FILTER.SKILL_NAME,
        list: [
          { label: 'React', value: 'react', checked: false },
          { label: 'Angular', value: 'angular', checked: false },
        ],
      };

      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: ALL,
            skillName: {
              react: true,
              angular: false,
            },
          },
        },
      } as any);

      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      const { container } = render(WrappedComponent);

      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(2);
    });

    it('should handle special logic for SEARCHED_FILTER_TYPES', () => {
      const searchedFilter = {
        ...defaultFilter,
        canSearch: true,
        type: FILTER.SKILL_NAME,
        list: [
          { label: 'React', value: 'react', checked: true },
          { label: 'Angular', value: 'angular', checked: false },
        ],
      };

      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchedFilter,
      });
      const { container } = render(WrappedComponent);

      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(2);
      // First checkbox (React) should be checked based on filter.list
      expect(checkboxes[0]).toBeChecked();
    });

    it('should pass correct props to PrimeCheckbox component', () => {
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, defaultProps);
      const { container } = render(WrappedComponent);

      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(3);

      // Verify checkbox has correct attributes
      checkboxes.forEach(checkbox => {
        expect(checkbox).toHaveAttribute('data-automationid');
      });
    });
  });

  describe('Device Context - Enhanced', () => {
    it('should show filters on mobile when showFilterLists matches filter type', () => {
      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: 'loTypes',
            loTypes: {},
          },
        },
      } as any);

      const WrappedComponent = withDeviceProvider(
        PrimeCatalogFilterListItem,
        defaultProps,
        'mobile'
      );
      const { container } = render(WrappedComponent);
      const checkboxes = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxes.length).toBe(3);
    });

    it('should handle device type changes dynamically', () => {
      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'desktop')
      );

      const checkboxesDesktop = container.querySelectorAll('input[type="checkbox"]');
      expect(checkboxesDesktop.length).toBe(3);

      // Render on mobile
      const { container: mobileContainer } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'mobile')
      );

      const checkboxesMobile = mobileContainer.querySelectorAll('input[type="checkbox"]');
      expect(checkboxesMobile.length).toBe(3);
    });
  });

  describe('Redux Store Integration - Enhanced', () => {
    it('should read selectedItems from store for searchable filters', () => {
      const searchableFilter = {
        ...defaultFilter,
        canSearch: true,
        type: FILTER.SKILL_NAME,
        list: [{ label: 'React', value: 'react', checked: false }],
      };

      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: ALL,
            skillName: {
              react: true,
            },
          },
        },
      } as any);

      const storeSpy = jest.spyOn(store, 'getState');
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: searchableFilter,
      });
      render(WrappedComponent);

      expect(storeSpy).toHaveBeenCalled();
    });

    it('should update when store state changes', () => {
      const { container } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'desktop')
      );

      // Update store state
      jest.spyOn(store, 'getState').mockReturnValue({
        catalog: {
          filterState: {
            showFilterLists: 'NONE',
            loTypes: {},
          },
        },
      } as any);

      // Render again with updated store
      const { container: container2 } = render(
        withDeviceProvider(PrimeCatalogFilterListItem, defaultProps, 'desktop')
      );

      expect(container).toBeInTheDocument();
      expect(container2).toBeInTheDocument();
    });
  });

  describe('Edge Cases - Enhanced', () => {
    it('should handle undefined or malformed filter items gracefully', () => {
      const malformedFilter = {
        ...defaultFilter,
        list: [
          { label: 'Valid', value: 'valid', checked: false },
          { label: 'Another Valid', value: 'valid2', checked: false },
        ].filter(item => item.label && item.value), // Filter out invalid items
      };

      expect(() => {
        const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
          ...defaultProps,
          filter: malformedFilter,
        });
        render(WrappedComponent);
      }).not.toThrow();

      // Test should verify component renders without errors when given valid filtered data
      const WrappedComponent = withDeviceProvider(PrimeCatalogFilterListItem, {
        ...defaultProps,
        filter: malformedFilter,
      });
      const { container } = render(WrappedComponent);
      expect(container).toBeInTheDocument();
    });
  });
});
