/**
 * Unit Tests for LeftSideBar Component
 *
 * NOTE: Component is marked "Please Do not use this Component" - deprecated/legacy
 *
 * Component handles:
 * - Board toggle (My Boards / All Boards)
 * - Favorite boards display
 * - Navigation to board details
 * - DOM manipulation via getElementById
 *
 * Testing Strategy:
 * - Focus on key interactions
 * - Mock DOM manipulation
 * - Test board toggle behavior
 * - Test favorite boards rendering
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LeftSideBar from '../../../almLib/components/Social/LeftSideBar';

// Mock dependencies
const mockUseIntl = jest.fn();
const mockGetALMObject = jest.fn();

jest.mock('react-intl', () => ({
  useIntl: () => mockUseIntl(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('@spectrum-icons/workflow/Globe', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'globe-icon' }),
}));

jest.mock('@spectrum-icons/workflow/Article', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'article-icon' }),
}));

jest.mock('../../../almLib/components/Social/SectionLine', () => ({
  __esModule: true,
  default: ({ title, type }: any) =>
    require('react').createElement('div', { 'data-testid': `section-line-${type}` }, title),
}));

jest.mock('@adobe/react-spectrum', () => ({
  Grid: ({ children, id, areas, columns, UNSAFE_className, ...props }: any) =>
    require('react').createElement(
      'div',
      {
        'data-testid': id || 'grid',
        className: UNSAFE_className,
        ...props,
      },
      children
    ),
  View: ({ children, gridArea }: any) =>
    require('react').createElement('div', { 'data-testid': `view-${gridArea}` }, children),
}));

describe('LeftSideBar', () => {
  const mockLoadMyBoards = jest.fn();
  const mockNavigateToBoardDetailsPage = jest.fn();

  const mockFavBoards = [
    { id: 'fav-1', name: 'Favorite Board 1' },
    { id: 'fav-2', name: 'Favorite Board 2' },
    { id: 'fav-3', name: 'Favorite Board 3' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseIntl.mockReturnValue({
      formatMessage: ({ id, defaultMessage }: any) => {
        const translations: Record<string, string> = {
          'alm.text.boards': 'BOARDS',
          'alm.text.myBoards': 'My Boards',
          'alm.text.allBoards': 'All Boards',
          'alm.text.favourites': 'Favorites',
        };
        return translations[id] || defaultMessage;
      },
    });

    mockGetALMObject.mockReturnValue({
      navigateToBoardDetailsPage: mockNavigateToBoardDetailsPage,
    });

    // Mock getElementById to prevent null reference errors
    const mockElements = {
      gridElement1: document.createElement('div'),
      gridElement2: document.createElement('div'),
    };

    jest.spyOn(document, 'getElementById').mockImplementation((id: string) => {
      return mockElements[id as keyof typeof mockElements] || null;
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render BOARDS header', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByText('BOARDS')).toHaveTextContent('BOARDS');
    });

    it('should render My Boards option', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByText('My Boards')).toHaveTextContent('My Boards');
    });

    it('should render All Boards option', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByText('All Boards')).toHaveTextContent('All Boards');
    });

    it('should render Favorites header', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByText('Favorites')).toHaveTextContent('Favorites');
    });

    it('should render all favorite boards', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByText('Favorite Board 1')).toHaveTextContent('Favorite Board 1');
      expect(screen.getByText('Favorite Board 2')).toHaveTextContent('Favorite Board 2');
      expect(screen.getByText('Favorite Board 3')).toHaveTextContent('Favorite Board 3');
    });

    it('should render Article icon for My Boards', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByTestId('article-icon').tagName).toBe('svg');
    });

    it('should render Globe icon for All Boards', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByTestId('globe-icon').tagName).toBe('svg');
    });

    it('should render horizontal rules as separators', () => {
      const { container } = render(
        <LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />
      );

      const hrs = container.querySelectorAll('hr');
      expect(hrs.length).toBe(2);
    });
  });

  describe('Board Toggle Interaction', () => {
    it('should call loadMyBoards with true when My Boards is clicked', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const myBoardsText = screen.getByText('My Boards');
      userEvent.click(myBoardsText);

      expect(mockLoadMyBoards).toHaveBeenCalledWith(true);
    });

    it('should call loadMyBoards with false when All Boards is clicked', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const allBoardsText = screen.getByText('All Boards');
      userEvent.click(allBoardsText);

      expect(mockLoadMyBoards).toHaveBeenCalledWith(false);
    });

    it('should call loadMyBoards with true when My Boards icon is clicked', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const articleIcon = screen.getByTestId('article-icon').parentElement;
      userEvent.click(articleIcon!);

      expect(mockLoadMyBoards).toHaveBeenCalledWith(true);
    });

    it('should call loadMyBoards with false when All Boards icon is clicked', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const globeIcon = screen.getByTestId('globe-icon').parentElement;
      userEvent.click(globeIcon!);

      expect(mockLoadMyBoards).toHaveBeenCalledWith(false);
    });

    it('should call loadMyBoards on mount with true', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      // useEffect calls loadMyBoards(true) on mount
      expect(mockLoadMyBoards).toHaveBeenCalledWith(true);
    });
  });

  describe('Favorite Boards Interaction', () => {
    it('should navigate when favorite board is clicked', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const favBoard1 = screen.getByText('Favorite Board 1');
      userEvent.click(favBoard1);

      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('fav-1');
    });

    it('should navigate to correct board for each favorite', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const favBoard2 = screen.getByText('Favorite Board 2');
      userEvent.click(favBoard2);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('fav-2');

      const favBoard3 = screen.getByText('Favorite Board 3');
      userEvent.click(favBoard3);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('fav-3');
    });

    it('should render favorite boards with role="link"', () => {
      const { container } = render(
        <LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />
      );

      const links = container.querySelectorAll('[role="link"]');
      expect(links.length).toBe(mockFavBoards.length);
    });
  });

  describe('Empty States', () => {
    it('should render with empty favorite boards array', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={[]} />);

      expect(screen.getByText('Favorites')).toHaveTextContent('Favorites');
      expect(screen.getByText('My Boards')).toHaveTextContent('My Boards');
    });

    it('should not crash when favBoards is empty', () => {
      const { container } = render(
        <LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={[]} />
      );

      const favLinks = container.querySelectorAll('[role="link"]');
      expect(favLinks.length).toBe(0);
    });
  });

  describe('DOM Manipulation', () => {
    it('should call getElementById for gridElement1', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(document.getElementById).toHaveBeenCalledWith('gridElement1');
    });

    it('should call getElementById for gridElement2', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(document.getElementById).toHaveBeenCalledWith('gridElement2');
    });

    it('should handle null getElementById (will throw TypeError)', () => {
      jest.spyOn(document, 'getElementById').mockReturnValue(null);

      // Component attempts to call classList on null, which throws TypeError
      // This is expected behavior without null checks
      expect(() => {
        render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);
      }).toThrow(TypeError);
    });
  });

  describe('Accessibility', () => {
    it('should have tabIndex on My Boards text', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const myBoardsDiv = screen.getByText('My Boards');
      expect(myBoardsDiv).toHaveAttribute('tabindex', '0');
    });

    it('should have tabIndex on All Boards text', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const allBoardsDiv = screen.getByText('All Boards');
      expect(allBoardsDiv).toHaveAttribute('tabindex', '0');
    });

    it('should render favorite items with role="link"', () => {
      const { container } = render(
        <LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />
      );

      const linkElements = container.querySelectorAll('[role="link"]');
      expect(linkElements.length).toBeGreaterThan(0);
    });
  });

  describe('Translation Integration', () => {
    it('should call formatMessage for BOARDS header', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.boards',
        defaultMessage: 'BOARDS',
      });
    });

    it('should call formatMessage for My Boards', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.myBoards',
        defaultMessage: 'My Boards',
      });
    });

    it('should call formatMessage for All Boards', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.allBoards',
        defaultMessage: 'all Boards',
      });
    });

    it('should call formatMessage for Favorites', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.favourites',
        defaultMessage: 'Favorites',
      });
    });
  });

  describe('Grid Layout', () => {
    it('should render Grid components', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const grids = screen.getAllByTestId(/grid/);
      expect(grids.length).toBeGreaterThan(0);
    });

    it('should render View components with gridArea props', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      // Multiple View components with gridArea="header" exist
      const viewHeaders = screen.queryAllByTestId('view-header');
      expect(viewHeaders.length).toBeGreaterThan(0);

      expect(screen.getByTestId('view-left')).toHaveAttribute('data-testid', 'view-left');
      expect(screen.getByTestId('view-right')).toHaveAttribute('data-testid', 'view-right');
    });

    it('should render gridElement1 with id', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByTestId('gridElement1')).toHaveAttribute('data-testid', 'gridElement1');
    });

    it('should render gridElement2 with id', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      expect(screen.getByTestId('gridElement2')).toHaveAttribute('data-testid', 'gridElement2');
    });
  });

  describe('Edge Cases', () => {
    it('should handle multiple clicks on same board toggle', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const myBoardsText = screen.getByText('My Boards');

      userEvent.click(myBoardsText);
      userEvent.click(myBoardsText);
      userEvent.click(myBoardsText);

      expect(mockLoadMyBoards).toHaveBeenCalledTimes(4); // 1 on mount + 3 clicks
    });

    it('should handle rapid board switching', () => {
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={mockFavBoards} />);

      const myBoardsText = screen.getByText('My Boards');
      const allBoardsText = screen.getByText('All Boards');

      userEvent.click(myBoardsText);
      userEvent.click(allBoardsText);
      userEvent.click(myBoardsText);
      userEvent.click(allBoardsText);

      expect(mockLoadMyBoards).toHaveBeenCalledTimes(5); // 1 on mount + 4 clicks
    });

    it('should handle favorite board with special characters in name', () => {
      const specialFavBoards = [
        { id: 'special-1', name: "Board's Name with 'quotes'" },
        { id: 'special-2', name: 'Board & Name with & ampersands' },
      ];

      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={specialFavBoards} />);

      expect(screen.getByText("Board's Name with 'quotes'")).toHaveTextContent(
        "Board's Name with 'quotes'"
      );
      expect(screen.getByText('Board & Name with & ampersands')).toHaveTextContent(
        'Board & Name with & ampersands'
      );
    });

    it('should handle getALMObject returning null without crashing on render', () => {
      mockGetALMObject.mockReturnValue(null);

      // Render completes, no favorite-board click occurs so alm.navigateToBoardDetailsPage
      // is never called — component should not crash on render alone
      render(<LeftSideBar loadMyBoards={mockLoadMyBoards} favBoards={[]} />);

      expect(screen.getByText('BOARDS')).toHaveTextContent('BOARDS');
    });
  });
});
