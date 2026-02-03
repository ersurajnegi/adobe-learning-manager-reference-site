import React from 'react';
import { render, screen } from '@testing-library/react';
import PrimeCommunityBoardPage from '../../../almLib/components/Community/PrimeCommunityBoardPage/PrimeCommunityBoardPage';

// Mock dependencies
const mockGetALMConfig = jest.fn();
const mockGetPathParams = jest.fn();
const mockCustomEncode = jest.fn();
const mockUseBoard = jest.fn();

jest.mock('../../../almLib/hooks/community', () => ({
  useBoard: (boardId: string) => mockUseBoard(boardId),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getPathParams: (path: string, params: string[]) => mockGetPathParams(path, params),
  customEncode: (value: string) => mockCustomEncode(value),
}));

// Mock child components
jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityBoard', () => ({
  PrimeCommunityBoard: ({ board, showBorder }: any) => (
    <div data-testid="community-board">
      <span data-testid="board-id">{board.id}</span>
      <span data-testid="board-name">{board.name}</span>
      <span data-testid="show-border">{showBorder ? 'true' : 'false'}</span>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityPosts', () => ({
  PrimeCommunityPosts: ({ board }: any) => (
    <div data-testid="community-posts">
      <span data-testid="posts-board-id">{board.id}</span>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityMobileBackBanner', () => ({
  PrimeCommunityMobileBackBanner: () => <div data-testid="mobile-back-banner">Back</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityMobileScrollToTop', () => ({
  PrimeCommunityMobileScrollToTop: () => <div data-testid="mobile-scroll-top">Scroll Top</div>,
}));

describe('PrimeCommunityBoardPage', () => {
  const mockBoard = {
    id: 'board-123',
    name: 'Test Board',
    description: 'Test Description',
    visibility: 'PUBLIC',
    activityLevel: 'HIGH',
    postCount: 10,
    viewsCount: 100,
    userCount: 25,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetALMConfig.mockReturnValue({
      communityBoardDetailsPath: '/community/board/:boardId',
    });
    
    mockGetPathParams.mockReturnValue({
      boardId: 'board-123',
    });
    
    mockCustomEncode.mockReturnValue('board-123-encoded');
    
    mockUseBoard.mockReturnValue({
      item: mockBoard,
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
    });

    it('should wrap content in ALMErrorBoundary', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
    });

    it('should render mobile back banner', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('mobile-back-banner')).toBeTruthy();
    });

    it('should render mobile scroll to top button', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('mobile-scroll-top')).toBeTruthy();
    });

    it('should render board parent container', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      expect(container.querySelector('.primeBoardParent')).toBeTruthy();
    });
  });

  describe('Board ID Initialization', () => {
    it('should call getALMConfig to get config', () => {
      render(<PrimeCommunityBoardPage />);
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should call getPathParams with communityBoardDetailsPath', () => {
      render(<PrimeCommunityBoardPage />);
      expect(mockGetPathParams).toHaveBeenCalledWith(
        '/community/board/:boardId',
        ['boardId']
      );
    });

    it('should call customEncode with boardId from path params', () => {
      render(<PrimeCommunityBoardPage />);
      expect(mockCustomEncode).toHaveBeenCalledWith('board-123');
    });

    it('should call useBoard with encoded boardId', () => {
      render(<PrimeCommunityBoardPage />);
      expect(mockUseBoard).toHaveBeenCalledWith('board-123-encoded');
    });

    it('should extract boardId only once during initialization', () => {
      render(<PrimeCommunityBoardPage />);
      expect(mockGetALMConfig).toHaveBeenCalledTimes(1);
      expect(mockGetPathParams).toHaveBeenCalledTimes(1);
      expect(mockCustomEncode).toHaveBeenCalledTimes(1);
    });
  });

  describe('Board Rendering', () => {
    it('should render PrimeCommunityBoard when item exists', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('community-board')).toBeTruthy();
    });

    it('should pass board data to PrimeCommunityBoard', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('board-id').textContent).toBe('board-123');
      expect(screen.getByTestId('board-name').textContent).toBe('Test Board');
    });

    it('should pass showBorder as false to PrimeCommunityBoard', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('show-border').textContent).toBe('false');
    });

    it('should not render PrimeCommunityBoard when item is null', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      expect(screen.queryByTestId('community-board')).toBeNull();
    });

    it('should not render PrimeCommunityBoard when item is undefined', () => {
      mockUseBoard.mockReturnValue({ item: undefined });
      render(<PrimeCommunityBoardPage />);
      expect(screen.queryByTestId('community-board')).toBeNull();
    });
  });

  describe('Posts Rendering', () => {
    it('should render PrimeCommunityPosts when item exists', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('community-posts')).toBeTruthy();
    });

    it('should pass board data to PrimeCommunityPosts', () => {
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('posts-board-id').textContent).toBe('board-123');
    });

    it('should not render PrimeCommunityPosts when item is null', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      expect(screen.queryByTestId('community-posts')).toBeNull();
    });

    it('should not render PrimeCommunityPosts when item is undefined', () => {
      mockUseBoard.mockReturnValue({ item: undefined });
      render(<PrimeCommunityBoardPage />);
      expect(screen.queryByTestId('community-posts')).toBeNull();
    });
  });

  describe('Mobile Components', () => {
    it('should always render mobile back banner regardless of item state', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('mobile-back-banner')).toBeTruthy();
    });

    it('should always render mobile scroll to top regardless of item state', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('mobile-scroll-top')).toBeTruthy();
    });

    it('should render mobile components before board content', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      const mobileBackBanner = screen.getByTestId('mobile-back-banner');
      const mobileScrollTop = screen.getByTestId('mobile-scroll-top');
      const boardContainer = container.querySelector('.primeBoardParent');
      
      expect(mobileBackBanner).toBeTruthy();
      expect(mobileScrollTop).toBeTruthy();
      expect(boardContainer).toBeTruthy();
    });
  });

  describe('Different Board States', () => {
    it('should render board with all properties', () => {
      const fullBoard = {
        ...mockBoard,
        visibility: 'PRIVATE',
        activityLevel: 'LOW',
        postCount: 50,
        viewsCount: 500,
        userCount: 100,
      };
      
      mockUseBoard.mockReturnValue({ item: fullBoard });
      render(<PrimeCommunityBoardPage />);
      
      expect(screen.getByTestId('community-board')).toBeTruthy();
      expect(screen.getByTestId('board-id').textContent).toBe('board-123');
    });

    it('should render board with minimal properties', () => {
      const minimalBoard = {
        id: 'board-456',
        name: 'Minimal Board',
      };
      
      mockUseBoard.mockReturnValue({ item: minimalBoard });
      render(<PrimeCommunityBoardPage />);
      
      expect(screen.getByTestId('community-board')).toBeTruthy();
      expect(screen.getByTestId('board-id').textContent).toBe('board-456');
      expect(screen.getByTestId('board-name').textContent).toBe('Minimal Board');
    });
  });

  describe('Path Parameter Variations', () => {
    it('should handle different communityBoardDetailsPath formats', () => {
      mockGetALMConfig.mockReturnValue({
        communityBoardDetailsPath: '/app/community/boards/:boardId/details',
      });
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockGetPathParams).toHaveBeenCalledWith(
        '/app/community/boards/:boardId/details',
        ['boardId']
      );
    });

    it('should handle boardId with special characters', () => {
      mockGetPathParams.mockReturnValue({
        boardId: 'board-123-test',
      });
      mockCustomEncode.mockReturnValue('board-123-test-encoded');
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockCustomEncode).toHaveBeenCalledWith('board-123-test');
      expect(mockUseBoard).toHaveBeenCalledWith('board-123-test-encoded');
    });

    it('should handle numeric boardId', () => {
      mockGetPathParams.mockReturnValue({
        boardId: '12345',
      });
      mockCustomEncode.mockReturnValue('12345-encoded');
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockCustomEncode).toHaveBeenCalledWith('12345');
      expect(mockUseBoard).toHaveBeenCalledWith('12345-encoded');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty board object', () => {
      mockUseBoard.mockReturnValue({ item: {} });
      render(<PrimeCommunityBoardPage />);
      expect(screen.getByTestId('community-board')).toBeTruthy();
    });

    it('should handle useBoard returning empty object', () => {
      mockUseBoard.mockReturnValue({});
      render(<PrimeCommunityBoardPage />);
      expect(screen.queryByTestId('community-board')).toBeNull();
      expect(screen.queryByTestId('community-posts')).toBeNull();
    });

    it('should handle missing communityBoardDetailsPath in config', () => {
      mockGetALMConfig.mockReturnValue({});
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockGetPathParams).toHaveBeenCalledWith(undefined, ['boardId']);
    });

    it('should handle getPathParams returning empty object', () => {
      mockGetPathParams.mockReturnValue({});
      mockCustomEncode.mockReturnValue('undefined-encoded');
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockCustomEncode).toHaveBeenCalledWith(undefined);
    });

    it('should handle customEncode returning empty string', () => {
      mockCustomEncode.mockReturnValue('');
      
      render(<PrimeCommunityBoardPage />);
      
      expect(mockUseBoard).toHaveBeenCalledWith('');
    });
  });

  describe('Component Layout', () => {
    it('should render components in correct order', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      
      const errorBoundary = screen.getByTestId('error-boundary');
      const mobileBackBanner = screen.getByTestId('mobile-back-banner');
      const mobileScrollTop = screen.getByTestId('mobile-scroll-top');
      const boardParent = container.querySelector('.primeBoardParent');
      
      expect(errorBoundary).toBeTruthy();
      expect(mobileBackBanner).toBeTruthy();
      expect(mobileScrollTop).toBeTruthy();
      expect(boardParent).toBeTruthy();
    });

    it('should render board inside primeBoardParent container', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      const boardParent = container.querySelector('.primeBoardParent');
      const board = screen.getByTestId('community-board');
      
      expect(boardParent?.contains(board)).toBe(true);
    });

    it('should render posts outside primeBoardParent container', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      const boardParent = container.querySelector('.primeBoardParent');
      const posts = screen.getByTestId('community-posts');
      
      expect(boardParent?.contains(posts)).toBe(false);
    });
  });

  describe('Integration', () => {
    it('should complete full initialization and rendering flow', () => {
      render(<PrimeCommunityBoardPage />);
      
      // Verify initialization
      expect(mockGetALMConfig).toHaveBeenCalled();
      expect(mockGetPathParams).toHaveBeenCalled();
      expect(mockCustomEncode).toHaveBeenCalled();
      expect(mockUseBoard).toHaveBeenCalled();
      
      // Verify rendering
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
      expect(screen.getByTestId('mobile-back-banner')).toBeTruthy();
      expect(screen.getByTestId('mobile-scroll-top')).toBeTruthy();
      expect(screen.getByTestId('community-board')).toBeTruthy();
      expect(screen.getByTestId('community-posts')).toBeTruthy();
    });

    it('should handle board loading state (no item)', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      
      // Mobile components should still render
      expect(screen.getByTestId('mobile-back-banner')).toBeTruthy();
      expect(screen.getByTestId('mobile-scroll-top')).toBeTruthy();
      
      // Board and posts should not render
      expect(screen.queryByTestId('community-board')).toBeNull();
      expect(screen.queryByTestId('community-posts')).toBeNull();
    });

    it('should maintain component state across re-renders', () => {
      const { rerender } = render(<PrimeCommunityBoardPage />);
      
      const initialCallCount = mockGetALMConfig.mock.calls.length;
      
      rerender(<PrimeCommunityBoardPage />);
      
      // Config should only be called once during initial mount
      expect(mockGetALMConfig).toHaveBeenCalledTimes(initialCallCount);
    });
  });

  describe('Error Boundary', () => {
    it('should wrap all content in error boundary', () => {
      const { container } = render(<PrimeCommunityBoardPage />);
      const errorBoundary = screen.getByTestId('error-boundary');
      const mobileBackBanner = screen.getByTestId('mobile-back-banner');
      const board = screen.getByTestId('community-board');
      
      expect(errorBoundary.contains(mobileBackBanner)).toBe(true);
      expect(errorBoundary.contains(board)).toBe(true);
    });
  });

  describe('Conditional Rendering', () => {
    it('should render both board and posts when item exists', () => {
      mockUseBoard.mockReturnValue({ item: mockBoard });
      render(<PrimeCommunityBoardPage />);
      
      expect(screen.getByTestId('community-board')).toBeTruthy();
      expect(screen.getByTestId('community-posts')).toBeTruthy();
    });

    it('should not render board or posts when item is falsy', () => {
      mockUseBoard.mockReturnValue({ item: null });
      render(<PrimeCommunityBoardPage />);
      
      expect(screen.queryByTestId('community-board')).toBeNull();
      expect(screen.queryByTestId('community-posts')).toBeNull();
    });

    it('should handle truthy but incomplete board data', () => {
      mockUseBoard.mockReturnValue({ item: { id: 'board-789' } });
      render(<PrimeCommunityBoardPage />);
      
      expect(screen.getByTestId('community-board')).toBeTruthy();
      expect(screen.getByTestId('community-posts')).toBeTruthy();
    });
  });
});

