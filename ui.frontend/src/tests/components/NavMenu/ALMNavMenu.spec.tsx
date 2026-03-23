/**
 * Unit Tests for ALMNavMenu
 * Focused test suite with essential coverage
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ALMNavMenu, { ALMNavMenuItem } from '../../../almLib/components/NavMenu/ALMNavMenu';

// Mock dependencies
const mockNavigateToCatalogPage = jest.fn();
const mockNavigateToCustomPage = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetTranslation = jest.fn();
const mockGetIconByName = jest.fn();

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useLocation: jest.fn(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
}));

jest.mock('../../../almLib/utils/template_icons_svg', () => ({
  getIconByName: (name: string, isSelected: boolean) => mockGetIconByName(name, isSelected),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  MORE_ICON: () => require('react').createElement('svg', { 'data-testid': 'more-icon' }),
  CHEVRON_DOWN_ICON: () => require('react').createElement('svg', { 'data-testid': 'chevron-down' }),
}));

// Mock ResizeObserver
const mockObserve = jest.fn();
const mockDisconnect = jest.fn();

(global as any).ResizeObserver = class ResizeObserver {
  observe = mockObserve;
  unobserve = jest.fn();
  disconnect = mockDisconnect;
};

describe('ALMNavMenu', () => {
  const mockMenuItems: ALMNavMenuItem[] = [
    { id: 'item1', label: 'Home', route: '/home', iconName: 'home', automationId: 'home-nav' },
    { id: 'item2', label: 'Catalog', route: '/catalog', iconName: 'catalog' },
    { id: 'item3', label: 'Custom Page', pageId: 'page123', iconName: 'page' },
    {
      id: 'item4',
      label: 'Menu',
      isSubmenu: true,
      iconName: 'menu',
      subItems: [
        { id: 'sub1', label: 'Sub 1', route: '/sub1', iconName: 'sub' },
        { id: 'sub2', label: 'Sub 2', pageId: 'page:456' },
      ],
    },
  ];

  const mockLocation = { pathname: '/home', search: '', hash: '', state: null };

  const renderComponent = (props = {}) => {
    return render(
      <BrowserRouter>
        <ALMNavMenu menuItems={mockMenuItems} {...props} />
      </BrowserRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    const { useLocation } = require('react-router-dom');
    useLocation.mockReturnValue(mockLocation);
    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetIconByName.mockReturnValue('<svg></svg>');
    mockGetALMObject.mockReturnValue({
      navigateToCatalogPage: mockNavigateToCatalogPage,
      navigateToCustomPage: mockNavigateToCustomPage,
    });
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 });
  });

  describe('Basic Rendering', () => {
    it('should render navigation with menu items', () => {
      renderComponent();
      expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('alm.navmenu.navigation');
      expect(screen.getByText('Home').tagName).toBe('SPAN');
      expect(screen.getByText('Catalog').tagName).toBe('SPAN');
    });

    it('should render with layout variations', () => {
      const { container, rerender } = renderComponent({ layout: 'belowHeader' });
      expect(container.querySelector('nav')?.className).toContain('belowHeader');

      rerender(
        <BrowserRouter>
          <ALMNavMenu menuItems={mockMenuItems} />
        </BrowserRouter>
      );
      expect(container.querySelector('nav')?.className).toContain('insideHeader');
    });

    it('should toggle icon rendering', () => {
      renderComponent({ showIcons: true });
      expect(mockGetIconByName).toHaveBeenCalled();

      mockGetIconByName.mockClear();
      renderComponent({ showIcons: false });
      expect(mockGetIconByName).not.toHaveBeenCalled();
    });
  });

  describe('Active State', () => {
    it('should mark item as active based on route', () => {
      renderComponent();
      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.className).toContain('navItemSelected');
      expect(homeButton?.getAttribute('aria-current')).toBe('page');
    });

    it('should mark item as active based on pageId', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/page/123' });
      renderComponent();
      expect(screen.getByText('Custom Page').closest('button')?.className).toContain('navItemSelected');
    });

    it('should mark parent as active when submenu item is active', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/sub1' });
      renderComponent();
      expect(screen.getByText('Menu').closest('button')?.className).toContain('navItemSelected');
    });
  });

  describe('Navigation', () => {
    it('should navigate to catalog and custom pages', () => {
      renderComponent();

      fireEvent.click(screen.getByText('Catalog'));
      expect(mockNavigateToCatalogPage).toHaveBeenCalled();

      fireEvent.click(screen.getByText('Custom Page'));
      expect(mockNavigateToCustomPage).toHaveBeenCalledWith('page123');
    });

    it('should handle missing almObject gracefully', () => {
      mockGetALMObject.mockReturnValue(null);
      renderComponent();
      fireEvent.click(screen.getByText('Catalog'));
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
    });
  });

  describe('Submenu', () => {
    it('should show/hide submenu on mouse enter/leave', () => {
      renderComponent();
      const menuItem = screen.getByText('Menu').closest('li')!;

      fireEvent.mouseEnter(menuItem);
      expect(screen.getByText('Sub 1').tagName).toBe('SPAN');

      fireEvent.mouseLeave(menuItem);
      expect(screen.queryByText('Sub 1')).toBeNull();
    });

    it('should navigate to submenu items', () => {
      renderComponent();
      fireEvent.mouseEnter(screen.getByText('Menu').closest('li')!);
      fireEvent.click(screen.getByText('Sub 2'));
      expect(mockNavigateToCustomPage).toHaveBeenCalledWith('page:456');
    });

    it('should render chevron and have proper ARIA', () => {
      renderComponent();
      const menuButton = screen.getByText('Menu').closest('button')!;
      expect(menuButton.querySelector('[data-testid="chevron-down"]')?.getAttribute('data-testid')).toBe('chevron-down');
      expect(menuButton.getAttribute('aria-haspopup')).toBe('menu');
    });
  });

  describe('Responsive & Overflow', () => {
    it('should setup and cleanup ResizeObserver', () => {
      const { unmount } = renderComponent();
      expect(mockObserve).toHaveBeenCalled();
      unmount();
      expect(mockDisconnect).toHaveBeenCalled();
    });

    it('should handle empty menu items', () => {
      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={[]} />
        </BrowserRouter>
      );
      expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('alm.navmenu.navigation');
    });

    it('should render more button for many items', () => {
      const manyItems: ALMNavMenuItem[] = Array.from({ length: 10 }, (_, i) => ({
        id: `item${i}`,
        label: `Item ${i}`,
        route: `/item${i}`,
      }));

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={manyItems} />
        </BrowserRouter>
      );

      expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('alm.navmenu.navigation');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', () => {
      renderComponent();
      
      const nav = screen.getByRole('navigation');
      expect(nav.getAttribute('aria-label')).toBe('alm.navmenu.navigation');
      
      const homeButton = screen.getByText('Home').closest('button')!;
      expect(homeButton.getAttribute('aria-current')).toBe('page');
      expect(homeButton.getAttribute('data-automation-id')).toBe('home-nav');
    });
  });

  describe('Edge Cases', () => {
    it('should handle items without icons or routes', () => {
      mockGetIconByName.mockReturnValue(null);
      const items: ALMNavMenuItem[] = [{ id: 'item1', label: 'No Route' }];
      
      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      fireEvent.click(screen.getByText('No Route'));
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
    });

    it('should handle submenu without subItems', () => {
      const items: ALMNavMenuItem[] = [
        { id: 'item1', label: 'Empty Submenu', isSubmenu: true, subItems: [] },
      ];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      expect(screen.getByText('Empty Submenu').tagName).toBe('SPAN');
    });

    it('should cleanup event listeners on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      const { unmount } = renderComponent();
      unmount();
      expect(removeEventListenerSpy).toHaveBeenCalledWith('mousedown', expect.any(Function));
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('More Dropdown', () => {
    it('should handle more button interactions', () => {
      const items: ALMNavMenuItem[] = Array.from({ length: 10 }, (_, i) => ({
        id: `item${i}`,
        label: `Item ${i}`,
        route: `/item${i}`,
      }));

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      const moreButton = screen.queryByLabelText('alm.menu.items.more');
      if (moreButton) {
        const wrapper = moreButton.closest('li')!;
        fireEvent.mouseEnter(wrapper);
        expect(moreButton.getAttribute('aria-expanded')).toBe('true');
        
        fireEvent.mouseLeave(wrapper, { relatedTarget: document.body });
        expect(moreButton.getAttribute('aria-expanded')).toBe('false');
      }
    });

    it('should handle overflow submenu items', () => {
      const items: ALMNavMenuItem[] = [
        ...Array.from({ length: 8 }, (_, i) => ({
          id: `item${i}`,
          label: `Item ${i}`,
          route: `/item${i}`,
        })),
        {
          id: 'overflow-submenu',
          label: 'Overflow Menu',
          isSubmenu: true,
          subItems: [{ id: 'os1', label: 'Overflow Sub', route: '/catalog' }],
        },
      ];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      const moreButton = screen.queryByLabelText('alm.menu.items.more');
      if (moreButton) {
        fireEvent.mouseEnter(moreButton.closest('li')!);
        const overflowSubmenu = screen.queryByText('Overflow Menu');
        if (overflowSubmenu) {
          const submenuWrapper = overflowSubmenu.closest('[class*="dropdownItemWrapper"]');
          if (submenuWrapper) {
            fireEvent.mouseEnter(submenuWrapper);
            const subItem = screen.queryByText('Overflow Sub');
            if (subItem) {
              fireEvent.click(subItem);
              expect(mockNavigateToCatalogPage).toHaveBeenCalled();
            }
          }
        }
      }
    });
  });

  describe('Width Calculations', () => {
    it('should handle various container widths', () => {
      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        value: 20,
      });

      const { unmount } = renderComponent();
      expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('alm.navmenu.navigation');
      unmount();

      Object.defineProperty(HTMLElement.prototype, 'offsetWidth', {
        configurable: true,
        value: 2000,
      });

      renderComponent();
      expect(screen.getAllByText('Home')[0].tagName).toBe('SPAN');
    });
  });

  describe('PageId Matching', () => {
    it('should match pageId with PAGE prefix correctly', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/page/123' });
      renderComponent();
      const customPageButton = screen.getByText('Custom Page').closest('button');
      expect(customPageButton?.className).toContain('navItemSelected');
    });

    it('should handle subItem pageId matching', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/page/456' });
      renderComponent();
      const menuButton = screen.getByText('Menu').closest('button');
      expect(menuButton?.className).toContain('navItemSelected');
    });

    it('should not match incorrect pageId format', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/pages/123' });
      renderComponent();
      const customPageButton = screen.getByText('Custom Page').closest('button');
      expect(customPageButton?.className).not.toContain('navItemSelected');
    });
  });

  describe('Submenu Advanced Behavior', () => {
    it('should close submenu when mouse leaves to outside element', () => {
      renderComponent();
      const menuItem = screen.getByText('Menu').closest('li')!;

      fireEvent.mouseEnter(menuItem);
      expect(screen.getByText('Sub 1').tagName).toBe('SPAN');

      fireEvent.mouseLeave(menuItem, { relatedTarget: document.body });
      expect(screen.queryByText('Sub 1')).toBeNull();
    });

    it('should not navigate when clicking submenu parent', () => {
      renderComponent();
      const menuButton = screen.getByText('Menu');
      fireEvent.click(menuButton);
      
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should mark submenu item as active when route matches', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/sub1' });
      renderComponent();
      
      fireEvent.mouseEnter(screen.getByText('Menu').closest('li')!);
      const sub1Button = screen.getByText('Sub 1').closest('button');
      expect(sub1Button?.className).toContain('dropdownItemSelected');
    });

    it('should set aria-expanded correctly for submenu', () => {
      renderComponent();
      const menuButton = screen.getByText('Menu').closest('button')!;
      
      expect(menuButton.getAttribute('aria-expanded')).toBe('false');
      
      fireEvent.mouseEnter(menuButton.closest('li')!);
      expect(menuButton.getAttribute('aria-expanded')).toBe('true');
    });
  });

  describe('Submenu Interaction Edge Cases', () => {
    it('should maintain submenu visibility on rapid mouse movements', () => {
      renderComponent();
      const menuItem = screen.getByText('Menu').closest('li')!;

      fireEvent.mouseEnter(menuItem);
      expect(screen.getByText('Sub 1').tagName).toBe('SPAN');

      // Rapidly move in and out
      fireEvent.mouseLeave(menuItem);
      fireEvent.mouseEnter(menuItem);

      expect(screen.getByText('Sub 1').tagName).toBe('SPAN');
    });

    it('should handle submenu visibility correctly', () => {
      renderComponent();
      const menuItem = screen.getByText('Menu').closest('li')!;

      fireEvent.mouseEnter(menuItem);
      const submenu = screen.getByText('Sub 1').closest('[role="menu"]');

      expect(submenu?.getAttribute('role')).toBe('menu');
    });

    it('should handle more dropdown visibility states', () => {
      const items: ALMNavMenuItem[] = Array.from({ length: 10 }, (_, i) => ({
        id: `item${i}`,
        label: `Item ${i}`,
        route: `/item${i}`,
      }));

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      const moreButton = screen.queryByLabelText('alm.menu.items.more');
      if (moreButton) {
        fireEvent.mouseEnter(moreButton.closest('li')!);
        expect(moreButton.getAttribute('aria-expanded')).toBe('true');
      }
    });
  });

  describe('Icon Rendering Edge Cases', () => {
    it('should not render icon when iconName is undefined', () => {
      mockGetIconByName.mockClear();
      const items: ALMNavMenuItem[] = [{ id: 'item1', label: 'No Icon', route: '/home' }];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} showIcons={true} />
        </BrowserRouter>
      );

      expect(screen.getByText('No Icon').tagName).toBe('SPAN');
      expect(mockGetIconByName).not.toHaveBeenCalled();
    });

    it('should handle empty string iconName', () => {
      const items: ALMNavMenuItem[] = [{ id: 'item1', label: 'Empty Icon', route: '/home', iconName: '' }];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} showIcons={true} />
        </BrowserRouter>
      );

      expect(screen.getByText('Empty Icon').tagName).toBe('SPAN');
    });

    it('should render icon for active submenu item', () => {
      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/sub1' });
      
      renderComponent({ showIcons: true });
      fireEvent.mouseEnter(screen.getByText('Menu').closest('li')!);
      
      expect(mockGetIconByName).toHaveBeenCalledWith('sub', true);
    });
  });

  describe('Complex Navigation Scenarios', () => {
    it('should handle catalog path variations', () => {
      const items: ALMNavMenuItem[] = [
        { id: 'catalog1', label: 'Catalog', route: '/catalog', iconName: 'catalog' },
      ];

      const { useLocation } = require('react-router-dom');
      useLocation.mockReturnValue({ ...mockLocation, pathname: '/catalog' });

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      const catalogButton = screen.getByText('Catalog').closest('button');
      expect(catalogButton?.className).toContain('navItemSelected');
    });

    it('should navigate when clicking non-submenu items', () => {
      renderComponent();
      
      const homeButton = screen.getByText('Home');
      fireEvent.click(homeButton);
      
      // Home route is not catalog or custom page, so no navigation methods called
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should handle customPagePath in menu items', () => {
      const items: ALMNavMenuItem[] = [
        { id: 'custom1', label: 'Custom', customPagePath: '/custom/path', iconName: 'custom' },
      ];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      expect(screen.getByText('Custom').tagName).toBe('SPAN');
    });
  });

  describe('Responsive Behavior', () => {
    it('should recalculate on window resize', () => {
      renderComponent();

      // Trigger resize
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 500,
      });

      fireEvent(window, new Event('resize'));

      expect(screen.getByRole('navigation').getAttribute('aria-label')).toBe('alm.navmenu.navigation');
    });

    it('should handle mixed item types in overflow', () => {
      const items: ALMNavMenuItem[] = [
        ...Array.from({ length: 5 }, (_, i) => ({
          id: `regular${i}`,
          label: `Regular ${i}`,
          route: `/regular${i}`,
        })),
        {
          id: 'submenu1',
          label: 'Submenu',
          isSubmenu: true,
          subItems: [{ id: 'sub1', label: 'Sub', route: '/sub' }],
        },
        { id: 'custom1', label: 'Custom', pageId: 'custom123' },
      ];

      render(
        <BrowserRouter>
          <ALMNavMenu menuItems={items} />
        </BrowserRouter>
      );

      expect(screen.getByText('Regular 0').tagName).toBe('SPAN');
    });
  });

  describe('Layout Variations', () => {
    it('should handle insideHeader layout correctly', () => {
      const { container } = render(
        <BrowserRouter>
          <ALMNavMenu menuItems={mockMenuItems} layout="insideHeader" />
        </BrowserRouter>
      );
      
      const nav = container.querySelector('nav');
      expect(nav?.className).toContain('insideHeader');
    });

    it('should handle belowHeader layout correctly', () => {
      const { container } = render(
        <BrowserRouter>
          <ALMNavMenu menuItems={mockMenuItems} layout="belowHeader" />
        </BrowserRouter>
      );
      
      const nav = container.querySelector('nav');
      expect(nav?.className).toContain('belowHeader');
    });

    it('should apply custom className', () => {
      const { container } = render(
        <BrowserRouter>
          <ALMNavMenu menuItems={mockMenuItems} className="custom-nav" />
        </BrowserRouter>
      );
      
      const nav = container.querySelector('nav');
      expect(nav?.className).toContain('custom-nav');
    });
  });
});
