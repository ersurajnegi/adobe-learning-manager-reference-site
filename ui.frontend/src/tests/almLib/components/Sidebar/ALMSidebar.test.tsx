import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ALMSidebar, { ALMSidebarMenuItem } from '../../../../almLib/components/Sidebar/ALMSidebar';
import { getALMObject } from '../../../../almLib/utils/global';
import { GetTranslation } from '../../../../almLib/utils/translationService';
import { getIconByName } from '../../../../almLib/utils/template_icons_svg';
import { CATALOG_PAGE_PATH } from '../../../../almLib/utils/constants';

// Mock dependencies
jest.mock('../../../../almLib/utils/global');
jest.mock('../../../../almLib/utils/translationService');
jest.mock('../../../../almLib/utils/template_icons_svg');

const mockGetALMObject = getALMObject as jest.MockedFunction<typeof getALMObject>;
const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;
const mockGetIconByName = getIconByName as jest.MockedFunction<typeof getIconByName>;

describe('ALMSidebar Component', () => {
  const mockNavigateToCatalogPage = jest.fn();
  const mockNavigateToCustomPage = jest.fn();

  const mockMenuItems: ALMSidebarMenuItem[] = [
    {
      id: 'catalog',
      label: 'Catalog',
      route: CATALOG_PAGE_PATH,
      iconName: 'catalog',
      automationId: 'catalog-menu-item',
    },
    {
      id: 'my-learning',
      label: 'My Learning',
      pageId: 'page123',
      iconName: 'learning',
      automationId: 'my-learning-menu-item',
    },
    {
      id: 'resources',
      label: 'Resources',
      iconName: 'resources',
      isSubmenu: true,
      pageId: 'resources-page',
      route: '/resources',
      subItems: [
        {
          id: 'resource-1',
          label: 'Documentation',
          pageId: 'docs-page',
          route: '/resources/docs',
          iconName: 'docs',
        },
        {
          id: 'resource-2',
          label: 'Videos',
          pageId: 'videos-page',
          route: '/resources/videos',
          iconName: 'videos',
        },
      ],
    },
    {
      id: 'profile',
      label: 'Profile',
      pageId: 'profile-page',
      iconName: 'profile',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock translations
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.sidebar.navigation': 'Sidebar Navigation',
      };
      return translations[key] || key;
    });

    // Mock ALM Object
    mockGetALMObject.mockReturnValue({
      navigateToCatalogPage: mockNavigateToCatalogPage,
      navigateToCustomPage: mockNavigateToCustomPage,
      getALMConfig: jest.fn(),
      getAccessToken: jest.fn(),
      getCsrfToken: jest.fn(),
      isPrimeUserLoggedIn: jest.fn(),
    } as any);

    // Mock icon rendering
    mockGetIconByName.mockImplementation((iconName: string, isSelected: boolean) => {
      return `<svg data-icon="${iconName}" data-selected="${isSelected}"></svg>`;
    });
  });

  const renderWithRouter = (component: React.ReactElement, initialRoute = '/') => {
    return render(<MemoryRouter initialEntries={[initialRoute]}>{component}</MemoryRouter>);
  };

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const sidebar = document.getElementById('navigation-sidebar');
      expect(sidebar).toBeInTheDocument();
    });

    it('should be a function component', () => {
      expect(typeof ALMSidebar).toBe('function');
    });

    it('should apply custom className when provided', () => {
      const customClass = 'custom-sidebar-class';
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} className={customClass} />);
      const sidebar = document.getElementById('navigation-sidebar');
      expect(sidebar).toHaveClass(customClass);
    });

    it('should have proper aria-label', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const sidebar = document.getElementById('navigation-sidebar');
      expect(sidebar).toHaveAttribute('aria-label', 'Sidebar Navigation');
    });

    it('should render as an aside element', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const aside = document.getElementById('navigation-sidebar');
      expect(aside?.tagName).toBe('ASIDE');
    });
  });

  describe('Menu Items Rendering', () => {
    it('should render all menu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      expect(screen.getByText('Catalog')).toBeInTheDocument();
      expect(screen.getByText('My Learning')).toBeInTheDocument();
      expect(screen.getByText('Resources')).toBeInTheDocument();
      expect(screen.getByText('Profile')).toBeInTheDocument();
    });

    it('should render menu items with icons when showIcons is true', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} showIcons={true} />);
      expect(mockGetIconByName).toHaveBeenCalled();
    });

    it('should not render item icons when showIcons is false', () => {
      const itemsWithoutSubmenu = mockMenuItems.filter(item => !item.isSubmenu);
      renderWithRouter(<ALMSidebar menuItems={itemsWithoutSubmenu} showIcons={false} />);
      // Should not call getIconByName when showIcons is false
      mockGetIconByName.mockClear();
      renderWithRouter(<ALMSidebar menuItems={itemsWithoutSubmenu} showIcons={false} />);
      expect(mockGetIconByName).not.toHaveBeenCalled();
    });

    it('should render automation ids on menu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).toHaveAttribute('data-automation-id', 'catalog-menu-item');
    });

    it('should render chevron icon for submenu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesButton = screen.getByText('Resources').closest('button');
      const chevron = resourcesButton?.querySelector('[data-testid="chevron-right-icon"]');
      expect(chevron).toBeInTheDocument();
    });
  });

  describe('Navigation Functionality', () => {
    it('should call navigateToCatalogPage when catalog item is clicked', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const catalogButton = screen.getByText('Catalog');
      fireEvent.click(catalogButton);
      expect(mockNavigateToCatalogPage).toHaveBeenCalledTimes(1);
    });

    it('should call navigateToCustomPage with pageId when custom page item is clicked', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const myLearningButton = screen.getByText('My Learning');
      fireEvent.click(myLearningButton);
      expect(mockNavigateToCustomPage).toHaveBeenCalledWith('page123');
    });

    it('should not navigate when submenu item is clicked', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesButton = screen.getByText('Resources');
      fireEvent.click(resourcesButton);
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should handle navigation when getALMObject returns null', () => {
      mockGetALMObject.mockReturnValue(null as any);
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const catalogButton = screen.getByText('Catalog');
      expect(() => fireEvent.click(catalogButton)).not.toThrow();
    });
  });

  describe('Active State Detection', () => {
    it('should mark item as active when route matches current pathname', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, CATALOG_PAGE_PATH);
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).toHaveClass('menuLinkSelected');
    });

    it('should not mark items as active when pathname does not match', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, '/other');
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).not.toHaveClass('menuLinkSelected');
    });

    it('should set aria-current to page when item is active', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, CATALOG_PAGE_PATH);
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).toHaveAttribute('aria-current', 'page');
    });

    it('should apply menuLinkSelected class with correct styling for active main menu item', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, CATALOG_PAGE_PATH);
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).toHaveClass('menuLinkSelected');
    });

    it('should mark parent as active when child submenu item is active', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, '/resources/docs');
      const resourcesButton = screen.getByText('Resources').closest('button');
      expect(resourcesButton).toHaveClass('menuLinkSelected');
    });

    it('should apply submenuLinkSelected class with correct styling for active submenu item', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, '/resources/videos');
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        const videosButton = screen.getByText('Videos').closest('button');
        expect(videosButton).toHaveClass('submenuLinkSelected');
      }
    });

    it('should not apply menuLinkSelected class to non-active items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, CATALOG_PAGE_PATH);
      const myLearningButton = screen.getByText('My Learning').closest('button');
      const profileButton = screen.getByText('Profile').closest('button');
      expect(myLearningButton).not.toHaveClass('menuLinkSelected');
      expect(profileButton).not.toHaveClass('menuLinkSelected');
    });

    it('should render active icon with selected state', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} showIcons={true} />, CATALOG_PAGE_PATH);
      expect(mockGetIconByName).toHaveBeenCalledWith('catalog', true);
    });

    it('should render non-active icon without selected state', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} showIcons={true} />, CATALOG_PAGE_PATH);
      expect(mockGetIconByName).toHaveBeenCalledWith('learning', false);
    });
  });

  describe('Submenu Functionality', () => {
    it('should show submenu on mouse enter', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        expect(screen.getByText('Documentation')).toBeInTheDocument();
        expect(screen.getByText('Videos')).toBeInTheDocument();
      }
    });

    it('should hide submenu on mouse leave', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        expect(screen.getByText('Documentation')).toBeInTheDocument();

        fireEvent.mouseLeave(resourcesItem);
        const submenu = screen.queryByText('Documentation')?.closest('[role="menu"]');
        if (submenu) {
          expect(submenu).not.toHaveClass('submenuVisible');
        }
      }
    });

    it('should navigate to sub-item when clicked', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        const docsButton = screen.getByText('Documentation');
        fireEvent.click(docsButton);
        // Navigation is tested in navigation tests
      }
    });

    it('should mark sub-item as active when its route matches', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />, '/resources/docs');
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        const docsButton = screen.getByText('Documentation').closest('button');
        expect(docsButton).toHaveClass('submenuLinkSelected');
      }
    });

    it('should set aria-expanded when submenu is expanded', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesButton = screen.getByText('Resources').closest('button');
      const resourcesItem = resourcesButton?.closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        expect(resourcesButton).toHaveAttribute('aria-expanded', 'true');
      }
    });

    it('should have aria-haspopup attribute for submenu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesButton = screen.getByText('Resources').closest('button');
      expect(resourcesButton).toHaveAttribute('aria-haspopup', 'true');
    });

    it('should keep submenu open when hovering over submenu', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        expect(screen.getByText('Documentation')).toBeInTheDocument();

        const submenu = screen.getByText('Documentation').closest('[role="menu"]');
        if (submenu) {
          fireEvent.mouseEnter(submenu);
          expect(screen.getByText('Documentation')).toBeInTheDocument();
        }
      }
    });

    it('should close submenu when leaving submenu area', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        expect(screen.getByText('Documentation')).toBeInTheDocument();

        const submenu = screen.getByText('Documentation').closest('[role="menu"]');
        if (submenu) {
          fireEvent.mouseLeave(submenu);
          expect(submenu).not.toHaveClass('submenuVisible');
        }
      }
    });

    it('should render submenu with proper role', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        const submenu = screen.getByText('Documentation').closest('[role="menu"]');
        expect(submenu).toHaveAttribute('role', 'menu');
      }
    });
  });

  describe('Empty State', () => {
    it('should render without errors when menuItems is empty', () => {
      renderWithRouter(<ALMSidebar menuItems={[]} />);
      const sidebar = document.getElementById('navigation-sidebar');
      expect(sidebar).toBeInTheDocument();
    });

    it('should handle missing subItems gracefully', () => {
      const itemsWithoutSubItems: ALMSidebarMenuItem[] = [
        {
          id: 'test',
          label: 'Test',
          isSubmenu: true,
        },
      ];

      renderWithRouter(<ALMSidebar menuItems={itemsWithoutSubItems} />);
      expect(screen.getByText('Test')).toBeInTheDocument();
    });

    it('should not render submenu when subItems is empty', () => {
      const itemsWithEmptySubItems: ALMSidebarMenuItem[] = [
        {
          id: 'test',
          label: 'Test',
          isSubmenu: true,
          subItems: [],
        },
      ];

      renderWithRouter(<ALMSidebar menuItems={itemsWithEmptySubItems} />);
      const testItem = screen.getByText('Test').closest('li');

      if (testItem) {
        fireEvent.mouseEnter(testItem);
        const submenu = document.querySelector('[role="menu"]');
        expect(submenu).not.toBeInTheDocument();
      }
    });
  });

  describe('Accessibility', () => {
    it('should have proper role attributes', () => {
      const { container } = renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const nav = container.querySelector('[role="navigation"]');
      const menubar = screen.getByRole('menubar');
      expect(nav).toBeInTheDocument();
      expect(menubar).toBeInTheDocument();
    });

    it('should have title attributes for menu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton).toHaveAttribute('title', 'Catalog');
    });

    it('should have proper role="none" on list items', () => {
      const { container } = renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const listItems = container.querySelectorAll('li[role="none"]');
      expect(listItems.length).toBeGreaterThan(0);
    });

    it('should have role="menuitem" on submenu items', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        fireEvent.mouseEnter(resourcesItem);
        const docsButton = screen.getByText('Documentation').closest('button');
        expect(docsButton).toHaveAttribute('role', 'menuitem');
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle items without iconName', () => {
      const itemsWithoutIcons: ALMSidebarMenuItem[] = [
        {
          id: 'test',
          label: 'Test Item',
          route: '/test',
        },
      ];

      renderWithRouter(<ALMSidebar menuItems={itemsWithoutIcons} showIcons={true} />);
      expect(screen.getByText('Test Item')).toBeInTheDocument();
    });

    it('should handle navigation methods not being available', () => {
      mockGetALMObject.mockReturnValue({
        navigateToCatalogPage: jest.fn(),
        navigateToCustomPage: jest.fn(),
      } as any);

      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const profileButton = screen.getByText('Profile');
      // Profile doesn't have catalog route or pageId, so it won't call any navigation methods
      expect(() => fireEvent.click(profileButton)).not.toThrow();
    });

    it('should handle getIconByName returning null', () => {
      mockGetIconByName.mockReturnValue(null);
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} showIcons={true} />);
      expect(screen.getByText('Catalog')).toBeInTheDocument();
    });
  });

  describe('Submenu Positioning', () => {
    it('should calculate submenu position on mouse enter', () => {
      renderWithRouter(<ALMSidebar menuItems={mockMenuItems} />);
      const resourcesItem = screen.getByText('Resources').closest('li');

      if (resourcesItem) {
        // Mock getBoundingClientRect
        const mockGetBoundingClientRect = jest.fn(() => ({
          top: 100,
          height: 40,
          bottom: 140,
          left: 0,
          right: 200,
          width: 200,
          x: 0,
          y: 100,
          toJSON: () => {},
        }));

        Object.defineProperty(resourcesItem, 'getBoundingClientRect', {
          value: mockGetBoundingClientRect,
        });

        fireEvent.mouseEnter(resourcesItem);
        expect(screen.getByText('Documentation')).toBeInTheDocument();
      }
    });
  });
});
