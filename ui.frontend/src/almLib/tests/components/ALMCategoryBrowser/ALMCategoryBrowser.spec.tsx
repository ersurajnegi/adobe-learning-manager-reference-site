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
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import { BrowserRouter } from 'react-router-dom';
import ALMCategoryBrowser from '../../../components/CategoryBrowser/ALMCategoryBrowser';

// Mock useNavigate
const mockNavigate = jest.fn();
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
}));

// Mock getPreferredLocalizedMetadata
jest.mock('../../../utils/translationService', () => ({
  getPreferredLocalizedMetadata: (data: any) => data[0] || data,
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/ChevronLeft', () => {
  return function ChevronLeft() {
    return <svg data-testid="chevron-left">ChevronLeft</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/ChevronRight', () => {
  return function ChevronRight() {
    return <svg data-testid="chevron-right">ChevronRight</svg>;
  };
});

describe('ALMCategoryBrowser', () => {
  const defaultMessages = {
    'alm.text.explore': 'Explore',
  };

  const mockCategoryBrowsers = {
    heading: [
      {
        title: 'Browse Categories',
        description: 'Explore our learning categories',
      },
    ],
    categories: [
      {
        localizedMetadata: [
          {
            title: 'Technology',
            description: 'Tech courses',
          },
        ],
        contentUrl: 'https://example.com/tech.jpg',
        catalogFilters: ['tech-catalog'],
        skillFilters: ['programming'],
        tagFilters: ['tech-tag'],
      },
      {
        localizedMetadata: [
          {
            title: 'Business',
            description: 'Business courses',
          },
        ],
        contentUrl: 'https://example.com/business.jpg',
        catalogFilters: ['business-catalog'],
        skillFilters: ['management'],
        tagFilters: ['business-tag'],
      },
    ],
  };

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <BrowserRouter>
        <IntlProvider locale="en" messages={defaultMessages}>
          {component}
        </IntlProvider>
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock getElementById for carousel width
    document.getElementById = jest.fn((id: string) => {
      if (id === 'carousel') {
        return { offsetWidth: 1000 } as HTMLElement;
      }
      return null;
    });
  });

  describe('Basic Rendering', () => {
    it('should render category browser section', () => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should render heading', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(screen.getByText('Browse Categories')).toBeTruthy();
        done();
      }, 100);
    });

    it('should render description', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(screen.getByText('Explore our learning categories')).toBeTruthy();
        done();
      }, 100);
    });

    it('should render carousel', () => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      expect(container.querySelector('#carousel')).toBeTruthy();
    });

    it('should render category list', () => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      expect(container.querySelector('#category-id')).toBeTruthy();
    });
  });

  describe('Category Display', () => {
    it('should render all categories', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(screen.getByText('Technology')).toBeTruthy();
        expect(screen.getByText('Business')).toBeTruthy();
        done();
      }, 100);
    });

    it('should render category titles', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(screen.getByText('Technology')).toBeTruthy();
        done();
      }, 100);
    });

    it('should render category descriptions', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(screen.getByText('Tech courses')).toBeTruthy();
        done();
      }, 100);
    });

    it('should render category images with correct src', (done) => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const images = container.querySelectorAll('img');
        expect(images.length).toBeGreaterThan(0);
        expect(images[0].getAttribute('src')).toBe('https://example.com/tech.jpg');
        done();
      }, 100);
    });

    it('should render category images with alt text', (done) => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const image = container.querySelector('[alt="Tech courses"]');
        expect(image).toBeTruthy();
        done();
      }, 100);
    });

    it('should render explore buttons', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const buttons = screen.getAllByText('Explore');
        expect(buttons.length).toBe(2);
        done();
      }, 100);
    });
  });

  describe('Navigation Arrows', () => {
    it('should render left navigation arrow', () => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      expect(screen.getByTestId('chevron-left')).toBeTruthy();
    });

    it('should render right navigation arrow', () => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      expect(screen.getByTestId('chevron-right')).toBeTruthy();
    });

    it('should have disabled left scroll initially', (done) => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const leftButton = container.querySelector('.categoriesLeft button');
        expect(leftButton?.className).toContain('disabledButton');
        done();
      }, 100);
    });
  });

  describe('Category Navigation', () => {
    it('should navigate to catalog with catalog filters', (done) => {
      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const exploreButtons = screen.getAllByText('Explore');
        fireEvent.click(exploreButtons[0]);

        expect(mockNavigate).toHaveBeenCalledWith({
          pathname: '/catalog',
          search: '?catalogs=tech-catalog&skillName=programming&tagName=tech-tag',
        });
        done();
      }, 100);
    });

    it('should navigate to catalog when clicking image', (done) => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const images = container.querySelectorAll('img');
        fireEvent.click(images[0]);

        expect(mockNavigate).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should handle navigation with empty filters', (done) => {
      const categoriesWithoutFilters = {
        ...mockCategoryBrowsers,
        categories: [
          {
            localizedMetadata: [{ title: 'General', description: 'General courses' }],
            contentUrl: 'https://example.com/general.jpg',
            catalogFilters: [],
            skillFilters: [],
            tagFilters: [],
          },
        ],
      };

      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={categoriesWithoutFilters}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const exploreButton = screen.getByText('Explore');
        fireEvent.click(exploreButton);

        expect(mockNavigate).toHaveBeenCalledWith({
          pathname: '/catalog',
          search: '?',
        });
        done();
      }, 100);
    });

    it('should handle navigation with only catalog filters', (done) => {
      const categoriesWithCatalogOnly = {
        ...mockCategoryBrowsers,
        categories: [
          {
            localizedMetadata: [{ title: 'Test', description: 'Test courses' }],
            contentUrl: 'https://example.com/test.jpg',
            catalogFilters: ['test-catalog'],
            skillFilters: [],
            tagFilters: [],
          },
        ],
      };

      renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={categoriesWithCatalogOnly}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        const exploreButton = screen.getByText('Explore');
        fireEvent.click(exploreButton);

        expect(mockNavigate).toHaveBeenCalledWith({
          pathname: '/catalog',
          search: '?catalogs=test-catalog',
        });
        done();
      }, 100);
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined categoryBrowsers', () => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser categoryBrowsers={undefined} catalogRoute="/catalog" />
      );

      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should handle empty categories array', (done) => {
      const emptyCategories = {
        heading: [{ title: 'Browse Categories', description: 'No categories' }],
        categories: [],
      };

      const { container } = renderWithProviders(
        <ALMCategoryBrowser categoryBrowsers={emptyCategories} catalogRoute="/catalog" />
      );

      setTimeout(() => {
        const categoryList = container.querySelectorAll('li');
        expect(categoryList.length).toBe(0);
        done();
      }, 100);
    });

    it('should handle single category', (done) => {
      const singleCategory = {
        ...mockCategoryBrowsers,
        categories: [mockCategoryBrowsers.categories[0]],
      };

      renderWithProviders(
        <ALMCategoryBrowser categoryBrowsers={singleCategory} catalogRoute="/catalog" />
      );

      setTimeout(() => {
        expect(screen.getByText('Technology')).toBeTruthy();
        done();
      }, 100);
    });

    it('should handle multiple filters of same type', (done) => {
      const multipleFilters = {
        ...mockCategoryBrowsers,
        categories: [
          {
            localizedMetadata: [{ title: 'Multi', description: 'Multiple filters' }],
            contentUrl: 'https://example.com/multi.jpg',
            catalogFilters: ['cat1', 'cat2'],
            skillFilters: ['skill1', 'skill2'],
            tagFilters: ['tag1', 'tag2'],
          },
        ],
      };

      renderWithProviders(
        <ALMCategoryBrowser categoryBrowsers={multipleFilters} catalogRoute="/catalog" />
      );

      setTimeout(() => {
        const exploreButton = screen.getByText('Explore');
        fireEvent.click(exploreButton);

        expect(mockNavigate).toHaveBeenCalledWith({
          pathname: '/catalog',
          search: '?catalogs=cat1,cat2&skillName=skill1,skill2&tagName=tag1,tag2',
        });
        done();
      }, 100);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with categories', (done) => {
      const { container } = renderWithProviders(
        <ALMCategoryBrowser
          categoryBrowsers={mockCategoryBrowsers}
          catalogRoute="/catalog"
        />
      );

      setTimeout(() => {
        expect(container.firstChild).toMatchSnapshot();
        done();
      }, 100);
    });
  });
});

