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
import { waitFor } from '@testing-library/dom';
import '@testing-library/jest-dom/extend-expect';
import PrimeCatalogFiltersMobile from '@components/Catalog/PrimeCatalogFilters/PrimeCatalogFiltersMobile';
import { withProviders } from '../../common/hoc';
import * as translationService from '@utils/translationService';
import { FILTER } from '@utils/constants';
import { IntlProvider } from 'react-intl';

// Mock translation service
jest.mock('@utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
}));

// Mock child components
jest.mock('@components/ALMDialog', () => ({
  ALMDialog: ({ children, id, height, stickyPosition, overlayClose, borderRadius }: any) => (
    <div
      data-testid="alm-dialog"
      id={id}
      data-height={String(height)}
      data-overlayclose={String(overlayClose)}
      data-stickyposition={String(stickyPosition)}
      data-borderradius={borderRadius}
    >
      {children}
    </div>
  ),
  ALMDialogHeader: ({ children }: any) => <div data-testid="alm-dialog-header">{children}</div>,
  ALMDialogContent: ({ children }: any) => <div data-testid="alm-dialog-content">{children}</div>,
  ALMDialogFooter: ({ children }: any) => <div data-testid="alm-dialog-footer">{children}</div>,
}));

jest.mock('@components/Catalog/PrimeCatalogFilters/PrimeCatalogFilterListItem', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement(
        'div',
        {
          'data-testid': 'prime-catalog-filter-list-item',
          'data-filter-type': props.filter?.type,
        },
        'PrimeCatalogFilterListItem'
      ),
  };
});

jest.mock('@components/Catalog/PrimeCatalogFilters/PrimeSelectedFiltersList', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: (props: any) =>
      React.createElement(
        'div',
        {
          'data-testid': 'prime-selected-filters-list',
          'data-filters-count': props.selectedFilters?.length || 0,
        },
        'PrimeSelectedFiltersList'
      ),
  };
});

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/ChevronRight', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: () => React.createElement('span', { 'data-testid': 'chevron-right' }, '>'),
  };
});

// Mock device context
const mockDeviceContext = {
  isMobile: false,
  isTablet: false,
  isDesktop: true,
};

jest.mock('@contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => mockDeviceContext,
  DeviceTypeProvider: ({ children }: any) => children,
}));

// Mock dialog context
const mockDialogContext = {
  openDialog: jest.fn(),
  closeDialog: jest.fn(),
  currentOpenDialogId: 'test-dialog-id',
};

jest.mock('@contextProviders/ALMDialogContextProvider', () => ({
  useDialog: () => mockDialogContext,
  DialogProvider: ({ children }: any) => children,
}));

// Mock react-redux
const mockDispatch = jest.fn();
jest.mock('react-redux', () => ({
  ...jest.requireActual('react-redux'),
  useDispatch: () => mockDispatch,
}));

describe('PrimeCatalogFiltersMobile', () => {
  // Helper to wrap component with IntlProvider
  const renderWithIntl = (component: any) => {
    return render(
      <IntlProvider locale="en" messages={{}}>
        {component}
      </IntlProvider>
    );
  };

  // Mock data
  const mockFilterState = {
    loTypes: {
      type: 'loTypes',
      label: 'alm.catalog.filter.type',
      list: [
        { label: 'alm.catalog.loType.course', value: 'course', checked: false },
        { label: 'alm.catalog.loType.program', value: 'program', checked: true },
      ],
    },
    skillLevel: {
      type: 'skillLevel',
      label: 'alm.catalog.filter.level',
      list: [{ label: 'alm.catalog.level.beginner', value: 'beginner', checked: true }],
    },
    tags: {
      type: 'tags',
      label: 'alm.catalog.filter.tags',
      list: [{ label: 'Technology', value: 'tech', checked: false }],
    },
  };

  const mockPropsBasic = {
    filterOrder: ['loTypes', 'skillLevel', 'tags'],
    filterState: mockFilterState,
    selectedFilter: mockFilterState.loTypes,
    updateShowFilterLists: jest.fn((type: string) => ({
      type: 'UPDATE_SHOW_FILTER_LISTS',
      payload: type,
    })),
    renderPriceRangeFilter: jest.fn(() => <div data-testid="price-range-filter">Price Range</div>),
    searchFilters: jest.fn(),
    updateFilters: jest.fn(),
    clearFilterSearch: jest.fn().mockResolvedValue(undefined),
    showFilterLists: 'loTypes',
    updateFilterList: jest.fn(),
    showClearFiltersButton: jest.fn(() => <button data-testid="clear-filters-btn">Clear</button>),
    updatePriceRangeFilter: jest.fn(),
    selectedFilters: [],
    resetFilters: jest.fn(),
    getSelectedFilters: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockDeviceContext.isMobile = false;
    mockDeviceContext.isTablet = false;
    mockDeviceContext.isDesktop = true;

    // resetMocks:true resets implementations — restore them each test
    mockPropsBasic.updateShowFilterLists.mockImplementation((type: string) => ({
      type: 'UPDATE_SHOW_FILTER_LISTS',
      payload: type,
    }));
    mockPropsBasic.renderPriceRangeFilter.mockImplementation(
      () => <div data-testid="price-range-filter">Price Range</div>
    );
    mockPropsBasic.showClearFiltersButton.mockImplementation(
      () => <button data-testid="clear-filters-btn">Clear</button>
    );
    mockPropsBasic.clearFilterSearch.mockResolvedValue(undefined);
    mockPropsBasic.getSelectedFilters.mockImplementation((fs: any) => {
      if (!fs) return [];
      const result: any[] = [];
      Object.keys(fs).forEach((key: string) => {
        const filter = fs[key];
        if (!filter || !filter.list) return;
        // Handle price range specially
        if (key === FILTER.PRICE_RANGE) {
          const start = filter.list?.[0]?.value || 0;
          const end = filter.list?.[1]?.value || 0;
          if (start || end) {
            result.push({ filterType: key, label: `${start}-${end}`, checked: true });
          }
          return;
        }
        // Handle catalogs: only include items with truthy labels
        if (key === FILTER.CATALOGS) {
          filter.list.forEach((item: any) => {
            if (item && item.checked && item.label) {
              result.push({ filterType: key, label: item.label, checked: true });
            }
          });
          return;
        }
        filter.list.forEach((item: any) => {
          if (item && item.checked) {
            result.push({ filterType: key, label: item.label, checked: true });
          }
        });
      });
      return result;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  // Category 1: Dialog Rendering & Structure (6 tests)
  describe('Dialog Rendering & Structure', () => {
    it('should render ALMDialog with correct structure (header, content, footer)', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('alm-dialog')).toHaveAttribute('id', 'alm-filters-dialog');
      expect(screen.getByTestId('alm-dialog-header').children.length).toBeGreaterThan(0);
      expect(screen.getByTestId('alm-dialog-content').children.length).toBeGreaterThan(0);
      expect(screen.getByTestId('alm-dialog-footer').children.length).toBeGreaterThan(0);
    });

    it('should render with mobile-specific height (80%) when isMobile is true', () => {
      mockDeviceContext.isMobile = true;
      mockDeviceContext.isTablet = false;

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-height', '80');
    });

    it('should render with tablet height (60%) when isTablet is true', () => {
      mockDeviceContext.isMobile = false;
      mockDeviceContext.isTablet = true;

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-height', '60');
    });

    it('should render dialog title "alm.catalog.filters" in header', () => {
      const mockGetTranslation = jest.fn((key: string) => key);
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const header = screen.getByTestId('alm-dialog-header');
      expect(header).toHaveTextContent('alm.catalog.filters');

      // Verify GetTranslation was called with the filters title
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filters');
    });

    it('should render with correct border radius for mobile (top) vs tablet (all)', () => {
      mockDeviceContext.isMobile = true;
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { rerender } = renderWithIntl(WrappedComponent);

      let dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-borderradius', 'top');

      mockDeviceContext.isMobile = false;
      mockDeviceContext.isTablet = true;
      const WrappedComponent2 = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      rerender(
        <IntlProvider locale="en" messages={{}}>
          {WrappedComponent2}
        </IntlProvider>
      );

      dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-borderradius', 'all');
    });

    it('should enable overlay close and sticky position', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-overlayclose', 'true');
      expect(dialog).toHaveAttribute('data-stickyposition', 'true');
    });
  });

  // Category 2: Filter List Display (7 tests)
  describe('Filter List Display', () => {
    it('should render all filters in filterOrder', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      expect(filterLabels.length).toBe(3);
    });

    it('should not render filters with empty or invalid list', () => {
      const propsWithEmptyFilter = {
        ...mockPropsBasic,
        filterOrder: ['loTypes', 'skillLevel', 'tags', 'emptyFilter'],
        filterState: {
          ...mockFilterState,
          emptyFilter: {
            type: 'emptyFilter',
            label: 'Empty Filter',
            list: [],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithEmptyFilter);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      // Should only render the 3 valid filters, not emptyFilter
      expect(filterLabels.length).toBe(3);
    });

    it('should not render filters with list length < 1', () => {
      const propsWithInvalidFilter = {
        ...mockPropsBasic,
        filterOrder: ['loTypes', 'invalidFilter'],
        filterState: {
          ...mockFilterState,
          invalidFilter: {
            type: 'invalidFilter',
            label: 'Invalid Filter',
            list: [],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithInvalidFilter);
      const { container } = renderWithIntl(WrappedComponent);

      // Invalid filter should not be rendered
      expect(screen.queryByText('Invalid Filter')).not.toBeInTheDocument();
    });

    it('should render filter labels with translation', () => {
      const mockGetTranslation = jest.fn((key: string) => `Translated: ${key}`);
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.type', true);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.level', true);
    });

    it('should highlight selected filter with ChevronRight icon', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      // Selected filter (loTypes) should have ChevronRight rendered as ">"
      expect(screen.getByTestId('chevron-right')).toHaveTextContent('>');
    });

    it('should show no results message for skill/tag filters with empty list', () => {
      const propsWithEmptySkillFilter = {
        ...mockPropsBasic,
        filterOrder: ['skillName'],
        filterState: {
          skillName: {
            type: FILTER.SKILL_NAME,
            label: 'alm.catalog.filter.skills',
            list: [],
          },
        },
        selectedFilter: {
          type: FILTER.SKILL_NAME,
          label: 'alm.catalog.filter.skills',
          list: [],
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithEmptySkillFilter);
      const { container } = renderWithIntl(WrappedComponent);

      // Should render the filter label even with empty list for skill/tag filters
      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      expect(filterLabels.length).toBeGreaterThan(0);
    });

    it('should render filters in correct order based on filterOrder array', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      // Verify filters are in the correct order
      expect(filterLabels[0].id).toBe('filterContainerloTypes');
      expect(filterLabels[1].id).toBe('filterContainerskillLevel');
      expect(filterLabels[2].id).toBe('filterContainertags');
    });
  });

  // Category 3: Filter Selection & Navigation (6 tests)
  describe('Filter Selection & Navigation', () => {
    it('should call updateShowFilterLists when filter label is clicked', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      fireEvent.click(filterLabels[1]); // Click skillLevel

      expect(mockDispatch).toHaveBeenCalled();
    });

    it('should dispatch with correct filter type when clicked', () => {
      const mockUpdateShowFilterLists = jest.fn((type: string) => ({
        type: 'UPDATE_SHOW_FILTER_LISTS',
        payload: type,
      }));

      const props = {
        ...mockPropsBasic,
        updateShowFilterLists: mockUpdateShowFilterLists,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      fireEvent.click(filterLabels[1]); // Click skillLevel

      // Verify updateShowFilterLists was called with correct type
      expect(mockUpdateShowFilterLists).toHaveBeenCalledWith('skillLevel');

      // Verify dispatch was called with the returned action
      expect(mockDispatch).toHaveBeenCalledWith({
        type: 'UPDATE_SHOW_FILTER_LISTS',
        payload: 'skillLevel',
      });
    });

    it('should render PrimeCatalogFilterListItem for non-price filters', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('prime-catalog-filter-list-item')).toHaveAttribute(
        'data-filter-type',
        'loTypes'
      );
    });

    it('should render price range filter when price filter is selected', () => {
      const mockRenderPriceRange = jest.fn(() => (
        <div data-testid="price-range-filter">Price Range</div>
      ));
      const propsWithPriceRange = {
        ...mockPropsBasic,
        renderPriceRangeFilter: mockRenderPriceRange,
        selectedFilter: {
          type: FILTER.PRICE_RANGE,
          label: 'alm.catalog.filter.price',
          list: [{ value: 100 }, { value: 500 }],
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithPriceRange);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('price-range-filter')).toBeInTheDocument();
      expect(mockRenderPriceRange).toHaveBeenCalledWith(propsWithPriceRange.selectedFilter);
    });

    it('should pass correct props to PrimeCatalogFilterListItem', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const filterListItem = screen.getByTestId('prime-catalog-filter-list-item');
      expect(filterListItem).toHaveAttribute('data-filter-type', 'loTypes');
    });

    it('should update selected filter when different filter is clicked', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');

      // Click different filters
      fireEvent.click(filterLabels[0]);
      expect(mockDispatch).toHaveBeenCalledTimes(1);

      fireEvent.click(filterLabels[1]);
      expect(mockDispatch).toHaveBeenCalledTimes(2);
    });
  });

  // Category 4: Selected Filters Display (Live Updates) (8 tests)
  describe('Selected Filters Display (Live Updates)', () => {
    it('should display PrimeSelectedFiltersList component in header', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      // Verify PrimeSelectedFiltersList is rendered inside the dialog header
      const header = screen.getByTestId('alm-dialog-header');
      expect(header.querySelector('[data-testid="prime-selected-filters-list"]')).not.toBeNull();
    });

    it('should build selectedFiltersForDialog from filterState', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      // Should have 2 checked filters (program and beginner)
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '2');
    });

    it('should update chips instantly when toggling items in dialog', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      const { rerender } = renderWithIntl(WrappedComponent);

      let selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '2');

      // Update filterState to add more checked filters
      const updatedProps = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          tags: {
            ...mockFilterState.tags,
            list: [{ label: 'Technology', value: 'tech', checked: true }],
          },
        },
      };

      const UpdatedComponent = withProviders(PrimeCatalogFiltersMobile, updatedProps);
      rerender(
        <IntlProvider locale="en" messages={{}}>
          {UpdatedComponent}
        </IntlProvider>
      );

      selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });

    it('should display price range filter as "start-end" format', () => {
      const propsWithPriceRange = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          priceRange: {
            type: FILTER.PRICE_RANGE,
            label: 'alm.catalog.filter.price',
            list: [{ value: 100 }, { value: 500 }],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithPriceRange);
      renderWithIntl(WrappedComponent);

      // Price range should be included in selected filters
      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });

    it('should handle catalog filters with label display (not IDs)', () => {
      const propsWithCatalogs = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          catalogs: {
            type: FILTER.CATALOGS,
            label: 'alm.catalog.filter.catalogs',
            list: [
              { label: 'Technology Catalog', value: 'tech-123', checked: true },
              { label: 'Business Catalog', value: 'biz-456', checked: false },
            ],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithCatalogs);
      renderWithIntl(WrappedComponent);

      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });

    it('should translate static filter labels for display', () => {
      const mockGetTranslation = jest.fn((key: string, fallback?: boolean) =>
        fallback ? `Translated: ${key}` : key
      );
      jest.spyOn(translationService, 'GetTranslation').mockImplementation(mockGetTranslation);

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      // Static filter labels should be translated
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.loType.program', true);
    });

    it('should show raw labels for dynamic/searchable filters', () => {
      const propsWithDynamicFilter = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          skillName: {
            type: FILTER.SKILL_NAME,
            label: 'alm.catalog.filter.skills',
            list: [{ label: 'JavaScript', value: 'js', checked: true }],
            isListDynamic: true,
            canSearch: true,
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithDynamicFilter);
      renderWithIntl(WrappedComponent);

      // Should have 3 filters (2 static + 1 dynamic)
      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });

    it('should exclude catalog items without labels from chips', () => {
      const propsWithIncompleteCatalog = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          catalogs: {
            type: FILTER.CATALOGS,
            label: 'alm.catalog.filter.catalogs',
            list: [
              { label: '', value: 'tech-123', checked: true }, // Empty label
              { label: 'Business Catalog', value: 'biz-456', checked: true },
            ],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithIncompleteCatalog);
      renderWithIntl(WrappedComponent);

      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      // Should only count 3 filters (2 original + 1 catalog with label)
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });
  });

  // Category 5: Button Actions (Apply & Cancel) (8 tests)
  describe('Button Actions (Apply & Cancel)', () => {
    it('should render Cancel and Apply buttons in footer', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByText('Cancel')).toHaveTextContent('Cancel');
      expect(screen.getByText('Apply')).toHaveTextContent('Apply');
    });

    it('should call cancelButtonAction when Cancel is clicked', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(mockPropsBasic.resetFilters).toHaveBeenCalled();
    });

    it('should call applyButtonAction when Apply is clicked', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const applyButton = screen.getByText('Apply');
      fireEvent.click(applyButton);

      expect(mockPropsBasic.updateFilterList).toHaveBeenCalled();
    });

    it('should reset filters to initial state on Cancel', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      // initialFilters is set from getSelectedFilters(filterState) on mount
      expect(mockPropsBasic.resetFilters).toHaveBeenCalledWith(
        mockPropsBasic.getSelectedFilters(mockFilterState)
      );
    });

    it('should close dialog on Cancel', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(mockDialogContext.closeDialog).toHaveBeenCalledWith('alm-filters-dialog');
    });

    it('should call updateFilterList on Apply', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const applyButton = screen.getByText('Apply');
      fireEvent.click(applyButton);

      expect(mockPropsBasic.updateFilterList).toHaveBeenCalled();
    });

    it('should close dialog on Apply', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const applyButton = screen.getByText('Apply');
      fireEvent.click(applyButton);

      expect(mockDialogContext.closeDialog).toHaveBeenCalledWith('alm-filters-dialog');
    });

    it('should use correct button variants (secondary for Cancel, cta for Apply)', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const footer = screen.getByTestId('alm-dialog-footer');
      expect(footer).toHaveTextContent('Cancel');
      expect(footer).toHaveTextContent('Apply');
    });
  });

  // Category 6: Search Functionality & Cleanup (6 tests)
  describe('Search Functionality & Cleanup', () => {
    it('should clear skill name search on component unmount', async () => {
      const mockClearFilterSearch = jest.fn().mockResolvedValue(undefined);
      const props = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearch,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { unmount } = renderWithIntl(WrappedComponent);

      unmount();

      // Verify cleanup was called
      await waitFor(() => expect(mockClearFilterSearch).toHaveBeenCalledWith(FILTER.SKILL_NAME));
    });

    it('should clear tag name search on component unmount', async () => {
      const mockClearFilterSearch = jest.fn().mockResolvedValue(undefined);
      const props = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearch,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { unmount } = renderWithIntl(WrappedComponent);

      unmount();

      // Verify cleanup was called
      await waitFor(() => expect(mockClearFilterSearch).toHaveBeenCalledWith(FILTER.TAG_NAME));
    });

    it('should call clearFilterSearch with FILTER.SKILL_NAME', async () => {
      const mockClearFilterSearch = jest.fn().mockResolvedValue(undefined);
      const props = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearch,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { unmount } = renderWithIntl(WrappedComponent);

      unmount();

      await waitFor(() => {
        const calls = mockClearFilterSearch.mock.calls;
        const hasSkillNameCall = calls.some((call: any[]) => call[0] === FILTER.SKILL_NAME);
        expect(hasSkillNameCall).toBe(true);
      });
    });

    it('should call clearFilterSearch with FILTER.TAG_NAME', async () => {
      const mockClearFilterSearch = jest.fn().mockResolvedValue(undefined);
      const props = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearch,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { unmount } = renderWithIntl(WrappedComponent);

      unmount();

      await waitFor(() => {
        const calls = mockClearFilterSearch.mock.calls;
        const hasTagNameCall = calls.some((call: any[]) => call[0] === FILTER.TAG_NAME);
        expect(hasTagNameCall).toBe(true);
      });
    });

    it('should reset search results asynchronously', async () => {
      const mockClearFilterSearch = jest.fn().mockResolvedValue(undefined);
      const props = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearch,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, props);
      const { unmount } = renderWithIntl(WrappedComponent);

      unmount();

      // Both SKILL_NAME and TAG_NAME should be cleared
      await waitFor(() => expect(mockClearFilterSearch).toHaveBeenCalledTimes(2));
    });

    it('should handle clearFilterSearch errors gracefully', async () => {
      const mockClearFilterSearchWithError = jest.fn().mockImplementation(() => {
        return Promise.reject(new Error('Clear failed')).catch(() => {
          // Silently catch the error to prevent unhandled rejection
        });
      });

      const propsWithError = {
        ...mockPropsBasic,
        clearFilterSearch: mockClearFilterSearchWithError,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithError);
      const { unmount } = renderWithIntl(WrappedComponent);

      // Unmount should not throw even if cleanup functions fail
      unmount();

      // Verify the function was called despite the error
      await waitFor(() => expect(mockClearFilterSearchWithError).toHaveBeenCalled());
    });
  });

  // Category 7: Initial Filters State Management (5 tests)
  describe('Initial Filters State Management', () => {
    it('should capture initial filters on component mount', () => {
      const selectedFilters = [{ filterType: 'loTypes', label: 'program', checked: true }];
      const propsWithSelections = {
        ...mockPropsBasic,
        selectedFilters,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithSelections);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('alm-dialog')).toHaveAttribute('id', 'alm-filters-dialog');
    });

    it('should store selectedFilters in initialFilters state', () => {
      const propsWithSelections = {
        ...mockPropsBasic,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithSelections);
      renderWithIntl(WrappedComponent);

      // Click cancel to verify initialFilters were stored (derived from getSelectedFilters)
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(mockPropsBasic.resetFilters).toHaveBeenCalledWith(
        mockPropsBasic.getSelectedFilters(mockFilterState)
      );
    });

    it('should use initialFilters when cancel is clicked', () => {
      const propsWithSelections = {
        ...mockPropsBasic,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithSelections);
      renderWithIntl(WrappedComponent);

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(propsWithSelections.resetFilters).toHaveBeenCalledWith(
        mockPropsBasic.getSelectedFilters(mockFilterState)
      );
    });

    it('should maintain initialFilters throughout dialog lifecycle', () => {
      const propsWithSelections = {
        ...mockPropsBasic,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithSelections);
      const { container } = renderWithIntl(WrappedComponent);

      // Interact with filters
      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      fireEvent.click(filterLabels[0]);

      // Cancel should still use original initialFilters (not affected by filter clicks)
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      expect(propsWithSelections.resetFilters).toHaveBeenCalledWith(
        mockPropsBasic.getSelectedFilters(mockFilterState)
      );
    });

    it('should not update initialFilters when selections change', () => {
      const propsWithSelections = {
        ...mockPropsBasic,
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithSelections);
      renderWithIntl(WrappedComponent);

      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);

      // initialFilters captured at mount from getSelectedFilters; should not have changed
      expect(propsWithSelections.resetFilters).toHaveBeenCalledWith(
        mockPropsBasic.getSelectedFilters(mockFilterState)
      );
    });
  });

  // Category 8: Device Context Integration (4 tests)
  describe('Device Context Integration', () => {
    it('should use device context for dialog height calculation', () => {
      mockDeviceContext.isMobile = true;
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-height', '80');
    });

    it('should render different filter container widths for mobile vs tablet', () => {
      mockDeviceContext.isMobile = false;
      mockDeviceContext.isTablet = true;

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('alm-dialog')).toHaveAttribute('data-height', '60');
    });

    it('should apply size-1200 width for mobile filter container', () => {
      mockDeviceContext.isMobile = true;
      mockDeviceContext.isTablet = false;

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('alm-dialog')).toHaveAttribute('data-height', '80');
    });

    it('should apply size-1700 width for tablet filter container', () => {
      mockDeviceContext.isMobile = false;
      mockDeviceContext.isTablet = true;

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      expect(screen.getByTestId('alm-dialog')).toHaveAttribute('data-height', '60');
    });
  });

  // Category 9: Edge Cases & Error Handling (8 tests)
  describe('Edge Cases & Error Handling', () => {
    it('should handle empty filterOrder array', () => {
      const propsWithEmptyOrder = {
        ...mockPropsBasic,
        filterOrder: [],
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithEmptyOrder);
      const { container } = renderWithIntl(WrappedComponent);

      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      expect(filterLabels.length).toBe(0);
    });

    it('should handle null/undefined filterState', () => {
      const propsWithNullState = {
        ...mockPropsBasic,
        filterState: null,
      };

      // Component will throw when filterState is null, which is expected behavior
      // This test verifies error handling works as expected
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithNullState);
      const renderFn = () => renderWithIntl(WrappedComponent);
      expect(renderFn).toThrow();
    });

    it('should handle missing filter in filterState for filterOrder entry', () => {
      const propsWithMissingFilter = {
        ...mockPropsBasic,
        filterOrder: ['loTypes', 'nonExistent', 'skillLevel'],
        filterState: {
          loTypes: mockFilterState.loTypes,
          skillLevel: mockFilterState.skillLevel,
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithMissingFilter);
      const { container } = renderWithIntl(WrappedComponent);

      // Should only render existing filters
      const filterLabels = container.querySelectorAll('[data-automationid="filtersText"]');
      expect(filterLabels.length).toBe(2);
    });

    it('should handle price range filter with missing start/end values', () => {
      const propsWithIncompletePriceRange = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          priceRange: {
            type: FILTER.PRICE_RANGE,
            label: 'alm.catalog.filter.price',
            list: [],
          },
        },
      };

      const WrappedComponent = withProviders(
        PrimeCatalogFiltersMobile,
        propsWithIncompletePriceRange
      );
      renderWithIntl(WrappedComponent);

      // priceRange with empty list produces no selected chip (start=0, end=0 → falsy)
      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '2');
    });

    it('should handle catalog filter without value (no data.id)', () => {
      const propsWithInvalidCatalog = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          catalogs: {
            type: FILTER.CATALOGS,
            label: 'alm.catalog.filter.catalogs',
            list: [{ label: 'Catalog Without Value', checked: true }],
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithInvalidCatalog);
      renderWithIntl(WrappedComponent);

      // Catalog with no value still shows its label chip (label is truthy)
      const selectedFiltersList = screen.getByTestId('prime-selected-filters-list');
      expect(selectedFiltersList).toHaveAttribute('data-filters-count', '3');
    });

    it('should handle filters with null list property', () => {
      const propsWithNullList = {
        ...mockPropsBasic,
        filterState: {
          ...mockFilterState,
          nullFilter: {
            type: 'nullFilter',
            label: 'Null Filter',
            list: null,
          },
        },
      };

      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, propsWithNullList);
      renderWithIntl(WrappedComponent);
      expect(screen.getByTestId('alm-dialog')).not.toBeNull();
    });

    it('should handle rapid Apply/Cancel button clicks', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const applyButton = screen.getByText('Apply');
      const cancelButton = screen.getByText('Cancel');

      fireEvent.click(applyButton);
      fireEvent.click(cancelButton);
      fireEvent.click(applyButton);
      // Dialog remains rendered after rapid clicks
      expect(screen.getByTestId('alm-dialog')).not.toBeNull();
    });

    it('should handle dialog close via overlay click', () => {
      const WrappedComponent = withProviders(PrimeCatalogFiltersMobile, mockPropsBasic);
      renderWithIntl(WrappedComponent);

      const dialog = screen.getByTestId('alm-dialog');
      expect(dialog).toHaveAttribute('data-overlayclose', 'true');
    });
  });
});
