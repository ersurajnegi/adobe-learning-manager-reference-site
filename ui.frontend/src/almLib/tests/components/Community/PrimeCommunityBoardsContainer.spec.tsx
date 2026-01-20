import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityBoardsContainer from '../../../components/Community/PrimeCommunityBoardsContainer/PrimeCommunityBoardsContainer';
import { PrimeBoard } from '../../../models/PrimeModels';

// Mock Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  lightTheme: {},
  Provider: ({ children }: any) => <div data-testid="spectrum-provider">{children}</div>,
}));

// Mock PrimeCommunityBoard
jest.mock('../../../components/Community/PrimeCommunityBoard', () => ({
  PrimeCommunityBoard: ({ board, showBorder }: any) => (
    <div data-testid={`board-${board.id}`} data-showborder={showBorder.toString()}>
      Board: {board.name}
    </div>
  ),
}));

describe('PrimeCommunityBoardsContainer', () => {
  const mockLoadMoreBoards = jest.fn();

  const createMockBoard = (id: string, name: string): PrimeBoard => ({
    id,
    name,
    description: `Description for ${name}`,
  } as PrimeBoard);

  const defaultProps = {
    boards: [
      createMockBoard('board-1', 'Board 1'),
      createMockBoard('board-2', 'Board 2'),
      createMockBoard('board-3', 'Board 3'),
    ],
    loadMoreBoards: mockLoadMoreBoards,
    hasMoreItems: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.loadMore': 'Load more',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityBoardsContainer {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render all boards', () => {
      renderComponent();
      expect(screen.getByTestId('board-board-1')).toBeTruthy();
      expect(screen.getByTestId('board-board-2')).toBeTruthy();
      expect(screen.getByTestId('board-board-3')).toBeTruthy();
    });

    it('should render load more container', () => {
      renderComponent();
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should pass showBorder true to boards', () => {
      renderComponent();
      const board = screen.getByTestId('board-board-1');
      expect(board.getAttribute('data-showborder')).toBe('true');
    });
  });

  describe('Boards Rendering', () => {
    it('should render boards with correct content', () => {
      renderComponent();
      expect(screen.getByText('Board: Board 1')).toBeTruthy();
      expect(screen.getByText('Board: Board 2')).toBeTruthy();
      expect(screen.getByText('Board: Board 3')).toBeTruthy();
    });

    it('should render single board', () => {
      renderComponent({ boards: [createMockBoard('board-1', 'Solo Board')] });
      expect(screen.getByTestId('board-board-1')).toBeTruthy();
      expect(screen.getByText('Board: Solo Board')).toBeTruthy();
    });

    it('should render many boards', () => {
      const manyBoards = Array.from({ length: 10 }, (_, i) => 
        createMockBoard(`board-${i}`, `Board ${i}`)
      );
      renderComponent({ boards: manyBoards });
      
      expect(screen.getByTestId('board-board-0')).toBeTruthy();
      expect(screen.getByTestId('board-board-9')).toBeTruthy();
    });

    it('should render empty when boards is null', () => {
      renderComponent({ boards: null });
      expect(screen.queryByTestId(/board-/)).toBeNull();
    });

    it('should render empty when boards is empty array', () => {
      renderComponent({ boards: [] });
      expect(screen.queryByTestId(/board-/)).toBeNull();
    });

    it('should use board id as key', () => {
      const boards = [
        createMockBoard('unique-1', 'Board 1'),
        createMockBoard('unique-2', 'Board 2'),
      ];
      renderComponent({ boards });
      
      expect(screen.getByTestId('board-unique-1')).toBeTruthy();
      expect(screen.getByTestId('board-unique-2')).toBeTruthy();
    });
  });

  describe('Load More Button', () => {
    it('should show load more button when hasMoreItems is true', () => {
      renderComponent({ hasMoreItems: true });
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should not show load more button when hasMoreItems is false', () => {
      renderComponent({ hasMoreItems: false });
      expect(screen.queryByText('Load more')).toBeNull();
    });

    it('should call loadMoreBoards when clicked', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      
      fireEvent.click(button);
      
      expect(mockLoadMoreBoards).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple clicks', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(mockLoadMoreBoards).toHaveBeenCalledTimes(3);
    });

    it('should be a button element', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      expect(button.tagName).toBe('BUTTON');
    });

    it('should have correct CSS classes', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      expect(button.className).toContain('almButton');
      expect(button.className).toContain('secondary');
    });

    it('should be wrapped in Spectrum Provider', () => {
      renderComponent();
      expect(screen.getByTestId('spectrum-provider')).toBeTruthy();
    });
  });

  describe('Load More Container', () => {
    it('should have load-more-boards id', () => {
      const { container } = renderComponent();
      const loadMoreContainer = container.querySelector('#load-more-boards');
      expect(loadMoreContainer).toBeTruthy();
    });

    it('should render empty string when no more items', () => {
      const { container } = renderComponent({ hasMoreItems: false });
      const loadMoreContainer = container.querySelector('#load-more-boards');
      expect(loadMoreContainer?.textContent).toBe('');
    });

    it('should contain button when has more items', () => {
      const { container } = renderComponent({ hasMoreItems: true });
      const loadMoreContainer = container.querySelector('#load-more-boards');
      const button = loadMoreContainer?.querySelector('button');
      expect(button).toBeTruthy();
    });
  });

  describe('Internationalization', () => {
    it('should display translated "Load more" text', () => {
      renderComponent();
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.loadMore': 'Charger plus',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityBoardsContainer {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Charger plus')).toBeTruthy();
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityBoardsContainer {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Load more')).toBeTruthy();
    });
  });

  describe('Props Handling', () => {
    it('should handle loadMoreBoards being undefined', () => {
      renderComponent({ loadMoreBoards: undefined });
      const button = screen.getByText('Load more');
      expect(() => fireEvent.click(button)).not.toThrow();
    });

    it('should handle loadMoreBoards being null', () => {
      renderComponent({ loadMoreBoards: null as any });
      const button = screen.getByText('Load more');
      expect(() => fireEvent.click(button)).not.toThrow();
    });

    it('should render with minimal props', () => {
      render(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityBoardsContainer
            boards={null}
            loadMoreBoards={jest.fn()}
            hasMoreItems={false}
          />
        </IntlProvider>
      );
      
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityBoardsContainer
            boards={null}
            loadMoreBoards={jest.fn()}
            hasMoreItems={false}
          />
        </IntlProvider>
      );
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle boards with duplicate IDs gracefully', () => {
      const duplicateBoards = [
        createMockBoard('same-id', 'Board 1'),
        createMockBoard('same-id', 'Board 2'),
      ];
      
      // React will warn about duplicate keys but shouldn't crash
      const { container } = renderComponent({ boards: duplicateBoards });
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle very long board names', () => {
      const longNameBoard = createMockBoard('board-1', 'A'.repeat(500));
      renderComponent({ boards: [longNameBoard] });
      expect(screen.getByText(`Board: ${'A'.repeat(500)}`)).toBeTruthy();
    });

    it('should handle special characters in board names', () => {
      const specialBoard = createMockBoard('board-1', 'Board & <Test> "with" \'quotes\'');
      renderComponent({ boards: [specialBoard] });
      expect(screen.getByText('Board: Board & <Test> "with" \'quotes\'')).toBeTruthy();
    });

    it('should handle empty board ID', () => {
      const emptyIdBoard = createMockBoard('', 'Empty ID Board');
      renderComponent({ boards: [emptyIdBoard] });
      expect(screen.getByTestId('board-')).toBeTruthy();
    });

    it('should handle hasMoreItems with no boards', () => {
      renderComponent({ boards: [], hasMoreItems: true });
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should handle hasMoreItems false with many boards', () => {
      const manyBoards = Array.from({ length: 100 }, (_, i) => 
        createMockBoard(`board-${i}`, `Board ${i}`)
      );
      renderComponent({ boards: manyBoards, hasMoreItems: false });
      expect(screen.queryByText('Load more')).toBeNull();
    });
  });

  describe('State Changes', () => {
    it('should update when boards prop changes', () => {
      const { rerender } = renderComponent();
      expect(screen.getAllByTestId(/board-/).length).toBe(3);
      
      const newBoards = [createMockBoard('new-1', 'New Board')];
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityBoardsContainer
            boards={newBoards}
            loadMoreBoards={mockLoadMoreBoards}
            hasMoreItems={true}
          />
        </IntlProvider>
      );
      
      expect(screen.getAllByTestId(/board-/).length).toBe(1);
      expect(screen.getByText('Board: New Board')).toBeTruthy();
    });

    it('should update when hasMoreItems changes', () => {
      const { rerender } = renderComponent({ hasMoreItems: true });
      expect(screen.getByText('Load more')).toBeTruthy();
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityBoardsContainer
            {...defaultProps}
            hasMoreItems={false}
          />
        </IntlProvider>
      );
      
      expect(screen.queryByText('Load more')).toBeNull();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with boards', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no boards', () => {
      const { container } = renderComponent({ boards: [] });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with load more button', () => {
      const { container } = renderComponent({ hasMoreItems: true });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot without load more button', () => {
      const { container } = renderComponent({ hasMoreItems: false });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

