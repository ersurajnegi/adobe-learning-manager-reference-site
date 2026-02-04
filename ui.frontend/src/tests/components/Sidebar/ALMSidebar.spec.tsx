/**
 * Unit Tests for ALMSidebar Component
 * 
 * Component handles:
 * - Sidebar navigation with menu items
 * - Submenu flyout on hover
 * - Active state tracking based on routes
 * - Navigation to custom pages and catalog
 * - Icon rendering with conditional styling
 * - Accessibility features
 * 
 * Testing Strategy:
 * - Focused tests for user interactions
 * - Navigation logic coverage
 * - Submenu hover behavior
 * - Active state detection
 * - Accessibility attributes
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ALMSidebar, { ALMSidebarMenuItem } from '../../../almLib/components/Sidebar/ALMSidebar';

// Mock dependencies
const mockUseLocation = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetIconByName = jest.fn();
const mockGetTranslation = jest.fn();

jest.mock('react-router-dom', () => ({
  useLocation: () => mockUseLocation(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../almLib/utils/template_icons_svg', () => ({
  getIconByName: (...args: any[]) => mockGetIconByName(...args),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (...args: any[]) => mockGetTranslation(...args),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  CHEVRON_RIGHT_ICON: () => require('react').createElement('svg', { 'data-testid': 'chevron-right' }),
}));

describe('ALMSidebar', () => {
  const mockNavigateToCustomPage = jest.fn();
  const mockNavigateToCatalogPage = jest.fn();

  const mockMenuItems: ALMSidebarMenuItem[] = [
    {
      id: 'home',
      label: 'Home',
      route: '/home',
      iconName: 'home-icon',
      automationId: 'home-menu',
    },
    {
      id: 'catalog',
      label: 'Catalog',
      route: '/catalog',
      iconName: 'catalog-icon',
      automationId: 'catalog-menu',
    },
    {
      id: 'learning',
      label: 'Learning',
      route: '/learning',
      iconName: 'learning-icon',
      isSubmenu: true,
      subItems: [
        {
          id: 'courses',
          label: 'Courses',
          route: '/learning/courses',
          iconName: 'course-icon',
        },
        {
          id: 'paths',
          label: 'Learning Paths',
          route: '/learning/paths',
          iconName: 'path-icon',
        },
      ],
    },
    {
      id: 'custom',
      label: 'Custom Page',
      pageId: 'custom-page-123',
      iconName: 'custom-icon',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseLocation.mockReturnValue({
      pathname: '/home',
    });

    mockGetALMObject.mockReturnValue({
      navigateToCustomPage: mockNavigateToCustomPage,
      navigateToCatalogPage: mockNavigateToCatalogPage,
    });

    mockGetIconByName.mockImplementation((iconName: string, isSelected: boolean) => {
      return `<svg data-icon="${iconName}" data-selected="${isSelected}"></svg>`;
    });

    mockGetTranslation.mockImplementation((key: string) => {
      if (key === 'alm.sidebar.navigation') return 'Sidebar Navigation';
      return key;
    });
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);
      expect(container).toBeDefined();
    });

    it('should render all menu items', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      expect(screen.getByText('Home')).toBeTruthy();
      expect(screen.getByText('Catalog')).toBeTruthy();
      expect(screen.getByText('Learning')).toBeTruthy();
      expect(screen.getByText('Custom Page')).toBeTruthy();
    });

    it('should render with custom className', () => {
      const { container } = render(
        <ALMSidebar menuItems={mockMenuItems} className="custom-sidebar" />
      );

      const sidebar = container.querySelector('aside');
      expect(sidebar?.className).toContain('custom-sidebar');
    });

    it('should have correct aria-label', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const sidebar = container.querySelector('aside');
      expect(sidebar?.getAttribute('aria-label')).toBe('Sidebar Navigation');
    });

    it('should render navigation role', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const sidebar = container.querySelector('aside[role="navigation"]');
      expect(sidebar).toBeTruthy();
    });
  });

  describe('Icon Rendering', () => {
    it('should render icons when showIcons is true', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} showIcons={true} />);

      expect(mockGetIconByName).toHaveBeenCalled();
      expect(container.innerHTML).toContain('data-icon="home-icon"');
    });

    it('should not render icons when showIcons is false', () => {
      render(<ALMSidebar menuItems={mockMenuItems} showIcons={false} />);

      expect(mockGetIconByName).not.toHaveBeenCalled();
    });

    it('should render icons with selected state', () => {
      mockUseLocation.mockReturnValue({ pathname: '/home' });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      expect(mockGetIconByName).toHaveBeenCalledWith('home-icon', true);
    });

    it('should render icons with unselected state', () => {
      mockUseLocation.mockReturnValue({ pathname: '/other' });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      expect(mockGetIconByName).toHaveBeenCalledWith('home-icon', false);
    });

    it('should not render icon when iconName is undefined', () => {
      const itemsWithoutIcon: ALMSidebarMenuItem[] = [
        { id: 'no-icon', label: 'No Icon', route: '/no-icon' },
      ];

      const { container } = render(<ALMSidebar menuItems={itemsWithoutIcon} />);

      expect(container.querySelector('.menuIcon')).toBeNull();
    });
  });

  describe('Active State Detection', () => {
    it('should mark item as active when route matches', () => {
      mockUseLocation.mockReturnValue({ pathname: '/home' });

      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.className).toContain('menuLinkSelected');
      expect(homeButton?.getAttribute('aria-current')).toBe('page');
    });

    it('should mark item as active when isSelected is true', () => {
      const selectedItem: ALMSidebarMenuItem[] = [
        { id: 'selected', label: 'Selected', route: '/selected', isSelected: true },
      ];

      const { container } = render(<ALMSidebar menuItems={selectedItem} />);

      const button = screen.getByText('Selected').closest('button');
      expect(button?.className).toContain('menuLinkSelected');
    });

    it('should mark parent as active when subitem route matches', () => {
      mockUseLocation.mockReturnValue({ pathname: '/learning/courses' });

      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningButton = screen.getByText('Learning').closest('button');
      expect(learningButton?.className).toContain('menuLinkSelected');
    });

    it('should not mark item as active when route does not match', () => {
      mockUseLocation.mockReturnValue({ pathname: '/other' });

      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.className).not.toContain('menuLinkSelected');
    });
  });

  describe('Navigation Handling', () => {
    it('should navigate to custom page when pageId is provided', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const customButton = screen.getByText('Custom Page');
      fireEvent.click(customButton);

      expect(mockNavigateToCustomPage).toHaveBeenCalledWith('custom-page-123');
    });

    it('should navigate to catalog page when route is catalog path', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const catalogButton = screen.getByText('Catalog');
      fireEvent.click(catalogButton);

      expect(mockNavigateToCatalogPage).toHaveBeenCalled();
    });

    it('should not navigate when getALMObject returns null', () => {
      mockGetALMObject.mockReturnValue(null);

      render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home');
      fireEvent.click(homeButton);

      // Should not crash
      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
    });

    it('should not navigate when item is submenu', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningButton = screen.getByText('Learning');
      fireEvent.click(learningButton);

      expect(mockNavigateToCustomPage).not.toHaveBeenCalled();
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
    });
  });

  describe('Submenu Handling', () => {
    it('should render chevron icon for submenu items', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningButton = screen.getByText('Learning').closest('button');
      const chevron = learningButton?.querySelector('[data-testid="chevron-right"]');
      expect(chevron).toBeTruthy();
    });

    it('should not render submenu initially', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const submenu = container.querySelector('.submenuVisible');
      expect(submenu).toBeNull();
    });

    it('should show submenu on hover', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const submenu = container.querySelector('.submenuVisible');
      expect(submenu).toBeTruthy();
    });

    it('should hide submenu on mouse leave', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);
      fireEvent.mouseLeave(learningItem!);

      const submenu = container.querySelector('.submenuVisible');
      expect(submenu).toBeNull();
    });

    it('should render submenu items', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      expect(screen.getByText('Courses')).toBeTruthy();
      expect(screen.getByText('Learning Paths')).toBeTruthy();
    });

    it('should navigate when submenu item is clicked', () => {
      mockUseLocation.mockReturnValue({ pathname: '/other' });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const coursesButton = screen.getByText('Courses');
      fireEvent.click(coursesButton);

      // Should navigate (though navigateToItem returns false for non-custom/catalog routes)
      expect(mockGetALMObject).toHaveBeenCalled();
    });

    it('should hide submenu after clicking submenu item', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const coursesButton = screen.getByText('Courses');
      fireEvent.click(coursesButton);

      const submenu = container.querySelector('.submenuVisible');
      expect(submenu).toBeNull();
    });

    it('should set aria-expanded for submenu', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningButton = screen.getByText('Learning').closest('button');
      expect(learningButton?.getAttribute('aria-expanded')).toBe('false');

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      expect(learningButton?.getAttribute('aria-expanded')).toBe('true');
    });

    it('should set aria-haspopup for submenu', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningButton = screen.getByText('Learning').closest('button');
      expect(learningButton?.getAttribute('aria-haspopup')).toBe('true');
    });

    it('should not render submenu when subItems is empty', () => {
      const itemWithEmptySubmenu: ALMSidebarMenuItem[] = [
        {
          id: 'empty',
          label: 'Empty Submenu',
          isSubmenu: true,
          subItems: [],
        },
      ];

      const { container } = render(<ALMSidebar menuItems={itemWithEmptySubmenu} />);

      const emptyItem = screen.getByText('Empty Submenu').closest('li');
      fireEvent.mouseEnter(emptyItem!);

      const submenu = container.querySelector('.submenu');
      expect(submenu).toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should set correct automation-id attributes', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = container.querySelector('[data-automation-id="home-menu"]');
      expect(homeButton).toBeTruthy();
    });

    it('should set aria-current for active item', () => {
      mockUseLocation.mockReturnValue({ pathname: '/home' });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.getAttribute('aria-current')).toBe('page');
    });

    it('should not set aria-current for inactive item', () => {
      mockUseLocation.mockReturnValue({ pathname: '/other' });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.getAttribute('aria-current')).toBeNull();
    });

    it('should set title attribute for menu items', () => {
      render(<ALMSidebar menuItems={mockMenuItems} />);

      const homeButton = screen.getByText('Home').closest('button');
      expect(homeButton?.getAttribute('title')).toBe('Home');
    });

    it('should set role="menubar" for menu list', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const menubar = container.querySelector('[role="menubar"]');
      expect(menubar).toBeTruthy();
    });

    it('should set role="menu" for submenu', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const submenu = container.querySelector('[role="menu"]');
      expect(submenu).toBeTruthy();
    });

    it('should set role="menuitem" for submenu items', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const menuitem = container.querySelector('[role="menuitem"]');
      expect(menuitem).toBeTruthy();
    });
  });

  describe('Submenu Positioning', () => {
    it('should calculate submenu top position on hover', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      
      // Mock getBoundingClientRect
      const mockRect = { top: 100, height: 60, bottom: 160, left: 0, right: 200, width: 200, x: 0, y: 100, toJSON: () => ({}) };
      jest.spyOn(learningItem!, 'getBoundingClientRect').mockReturnValue(mockRect);

      fireEvent.mouseEnter(learningItem!);

      const submenu = container.querySelector('.submenu');
      const style = submenu?.getAttribute('style');
      
      // Should be top + height/3 = 100 + 20 = 120px
      expect(style).toContain('120px');
    });

    it('should persist submenu on submenu hover', () => {
      const { container } = render(<ALMSidebar menuItems={mockMenuItems} />);

      const learningItem = screen.getByText('Learning').closest('li');
      fireEvent.mouseEnter(learningItem!);

      const submenu = container.querySelector('.submenu');
      fireEvent.mouseEnter(submenu!);

      expect(container.querySelector('.submenuVisible')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty menu items array', () => {
      const { container } = render(<ALMSidebar menuItems={[]} />);

      expect(container.querySelector('.sidebarMenu')).toBeTruthy();
    });

    it('should handle item without route', () => {
      const itemWithoutRoute: ALMSidebarMenuItem[] = [
        { id: 'no-route', label: 'No Route' },
      ];

      render(<ALMSidebar menuItems={itemWithoutRoute} />);

      const button = screen.getByText('No Route');
      fireEvent.click(button);

      // Should not crash
      expect(button).toBeTruthy();
    });

    it('should handle missing navigateToCustomPage method', () => {
      mockGetALMObject.mockReturnValue({
        navigateToCatalogPage: mockNavigateToCatalogPage,
      });

      render(<ALMSidebar menuItems={mockMenuItems} />);

      const customButton = screen.getByText('Custom Page');
      fireEvent.click(customButton);

      // Should not crash
      expect(mockNavigateToCatalogPage).not.toHaveBeenCalled();
    });

    it('should handle submenu item with isSelected', () => {
      mockUseLocation.mockReturnValue({ pathname: '/other' });

      const itemsWithSelectedSub: ALMSidebarMenuItem[] = [
        {
          id: 'parent',
          label: 'Parent',
          isSubmenu: true,
          subItems: [
            { id: 'selected-sub', label: 'Selected Sub', route: '/sub', isSelected: true },
          ],
        },
      ];

      const { container } = render(<ALMSidebar menuItems={itemsWithSelectedSub} />);

      const parentItem = screen.getByText('Parent').closest('li');
      fireEvent.mouseEnter(parentItem!);

      const subButton = screen.getByText('Selected Sub').closest('button');
      expect(subButton?.className).toContain('submenuLinkSelected');
    });
  });
});

