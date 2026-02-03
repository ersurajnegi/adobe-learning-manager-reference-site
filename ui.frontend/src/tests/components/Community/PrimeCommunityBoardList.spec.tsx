import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

// Mock dependencies
const mockFetchBoards = jest.fn();
const mockLoadMoreBoards = jest.fn();
const mockGetQueryParamsFromUrl = jest.fn();

// Shared mock state
const mockState = {
  items: [] as any[],
  hasMoreItems: true,
  skills: [] as any[],
  currentSkill: '',
  posts: [] as any[],
};

const mockUseBoards = jest.fn();
const mockUsePosts = jest.fn();

jest.mock('../../../almLib/hooks/community', () => ({
  useBoards: (...args: any[]) => mockUseBoards(...args),
  usePosts: (...args: any[]) => mockUsePosts(...args),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getQueryParamsFromUrl: () => mockGetQueryParamsFromUrl(),
}));

// Mock child components
jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

jest.mock('../../../almLib/components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="loader">Loading...</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityBoardFilters', () => ({
  PrimeCommunityBoardFilters: ({ sortFilterChangeHandler, skillFilterChangeHandler, skills, selectedSkill }: any) => (
    <div data-testid="board-filters">
      <button onClick={() => sortFilterChangeHandler('-dateCreated')} data-testid="sort-filter-btn">Sort</button>
      <button onClick={() => skillFilterChangeHandler('skill123')} data-testid="skill-filter-btn">Filter Skill</button>
      <span data-testid="skills-count">{skills?.length || 0}</span>
      <span data-testid="selected-skill">{selectedSkill}</span>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityBoardsContainer', () => ({
  PrimeCommunityBoardsContainer: ({ boards, loadMoreBoards, hasMoreItems }: any) => (
    <div data-testid="boards-container">
      <div data-testid="boards-count">{boards?.length || 0}</div>
      <button onClick={loadMoreBoards} data-testid="load-more-btn" disabled={!hasMoreItems}>Load More</button>
      <span data-testid="has-more">{hasMoreItems ? 'yes' : 'no'}</span>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityMobileBackBanner', () => ({
  PrimeCommunityMobileBackBanner: () => <div data-testid="mobile-back-banner">Back</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityMobileScrollToTop', () => ({
  PrimeCommunityMobileScrollToTop: () => <div data-testid="mobile-scroll-top">Scroll Top</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityPost', () => ({
  PrimeCommunityPost: ({ post }: any) => <div data-testid={`post-${post.id}`}>{post.title}</div>,
}));

jest.mock('../../../almLib/components/Community/PrimeCommunitySearch', () => ({
  PrimeCommunitySearch: ({ searchCountHandler, showLoaderHandler, searchModeHandler, resetSearchHandler, placeHolderText }: any) => (
    <div data-testid="search-component">
      <input placeholder={placeHolderText} data-testid="search-input" />
      <button onClick={() => {
        searchModeHandler(true);
        showLoaderHandler(false);
        searchCountHandler([{ id: '1' }, { id: '2' }], 'test query');
      }} data-testid="search-btn">Search</button>
      <button onClick={() => {
        showLoaderHandler(true);
      }} data-testid="show-loader-btn">Show Loader</button>
      <button onClick={resetSearchHandler} data-testid="reset-search-btn">Reset</button>
    </div>
  ),
}));

// Import component after mocks
import PrimeCommunityBoardList from '../../../almLib/components/Community/PrimeCommunityBoardList/PrimeCommunityBoardList';

describe('PrimeCommunityBoardList', () => {
  const renderWithIntl = (component: React.ReactElement) => {
    return render(<IntlProvider locale="en">{component}</IntlProvider>);
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetQueryParamsFromUrl.mockReturnValue({ skill: '' });
    
    // Reset mock state
    mockState.items = [
      { id: 'board1', name: 'Board 1' },
      { id: 'board2', name: 'Board 2' },
    ];
    mockState.skills = [
      { id: 'skill1', name: 'Skill 1' },
      { id: 'skill2', name: 'Skill 2' },
    ];
    mockState.currentSkill = '';
    mockState.posts = [];
    mockState.hasMoreItems = true;
    
    mockFetchBoards.mockResolvedValue(undefined);
    
    // Configure mock hooks
    mockUseBoards.mockReturnValue({
      items: mockState.items,
      fetchBoards: mockFetchBoards,
      loadMoreBoards: mockLoadMoreBoards,
      hasMoreItems: mockState.hasMoreItems,
      skills: mockState.skills,
      currentSkill: mockState.currentSkill,
    });
    
    mockUsePosts.mockReturnValue({
      posts: mockState.posts,
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
    });

    it('should render mobile components', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('mobile-back-banner')).toBeTruthy();
      expect(screen.getByTestId('mobile-scroll-top')).toBeTruthy();
    });

    it('should render board filters', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('board-filters')).toBeTruthy();
    });

    it('should render search component', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('search-component')).toBeTruthy();
    });

    it('should render boards container when items exist', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('boards-container')).toBeTruthy();
    });
  });

  describe('Board Display', () => {
    it('should display boards count', () => {
      mockState.items = [
        { id: 'board1', name: 'Board 1' },
        { id: 'board2', name: 'Board 2' },
      ];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('boards-count').textContent).toBe('2');
    });

    it('should show "No boards found" message when no boards', async () => {
      mockState.items = [];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      // Wait for useEffect
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText('No boards found')).toBeTruthy();
    });

    it('should pass boards to container', () => {
      mockState.items = [
        { id: 'board1', name: 'Board 1' },
        { id: 'board2', name: 'Board 2' },
        { id: 'board3', name: 'Board 3' },
      ];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('boards-count').textContent).toBe('3');
    });

    it('should pass hasMoreItems as true to container', () => {
      mockState.hasMoreItems = true;
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('has-more').textContent).toBe('yes');
    });

    it('should pass hasMoreItems as false when no more items', () => {
      mockState.hasMoreItems = false;
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('has-more').textContent).toBe('no');
    });

    it('should call loadMoreBoards when load more clicked', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      const loadMoreBtn = screen.getByTestId('load-more-btn');
      fireEvent.click(loadMoreBtn);
      expect(mockLoadMoreBoards).toHaveBeenCalled();
    });
  });

  describe('Sort Filter Functionality', () => {
    it('should call fetchBoards when sort filter changes', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const sortBtn = screen.getByTestId('sort-filter-btn');
      fireEvent.click(sortBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalledWith('-dateCreated', '');
    });

    it('should show loader when sorting', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const sortBtn = screen.getByTestId('sort-filter-btn');
      fireEvent.click(sortBtn);
      
      expect(screen.getByTestId('loader')).toBeTruthy();
    });
  });

  describe('Skill Filter Functionality', () => {
    it('should call fetchBoards when skill filter changes', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const skillBtn = screen.getByTestId('skill-filter-btn');
      fireEvent.click(skillBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalledWith('-dateUpdated', 'skill123');
    });

    it('should show loader when filtering by skill', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const skillBtn = screen.getByTestId('skill-filter-btn');
      fireEvent.click(skillBtn);
      
      expect(screen.getByTestId('loader')).toBeTruthy();
    });

    it('should display current skill in filter', () => {
      mockState.currentSkill = 'javascript';
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('selected-skill').textContent).toBe('javascript');
    });

    it('should pass skills to filter component', () => {
      mockState.skills = [
        { id: 'skill1', name: 'Skill 1' },
        { id: 'skill2', name: 'Skill 2' },
        { id: 'skill3', name: 'Skill 3' },
      ];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('skills-count').textContent).toBe('3');
    });
  });

  describe('Search Functionality', () => {
    it('should render search placeholder', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByPlaceholderText('Search within community')).toBeTruthy();
    });

    it('should enter search mode when search is triggered', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText(/result\(s\) found for/)).toBeTruthy();
    });

    it('should display search results count', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText('2 result(s) found for \'test query\'')).toBeTruthy();
    });

    it('should display search query string', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText(/'test query'/)).toBeTruthy();
    });

    it('should show clear button in search mode', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText(/Clear/)).toBeTruthy();
    });

    it('should display posts in search mode', async () => {
      mockState.posts = [
        { id: 'post1', title: 'Post 1' },
        { id: 'post2', title: 'Post 2' },
      ];
      mockUsePosts.mockReturnValue({
        posts: mockState.posts,
      });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByTestId('post-post1')).toBeTruthy();
      expect(screen.getByTestId('post-post2')).toBeTruthy();
    });

    it('should hide boards container in search mode', async () => {
      mockState.posts = [{ id: 'post1', title: 'Post 1' }];
      mockUsePosts.mockReturnValue({
        posts: mockState.posts,
      });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.queryByTestId('boards-container')).toBeNull();
    });

    it('should reset search when clear is clicked', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      
      const clearBtn = screen.getByText(/Clear/).closest('button');
      fireEvent.click(clearBtn!);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalled();
    });

    it('should call reset search handler from search component', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const resetBtn = screen.getByTestId('reset-search-btn');
      fireEvent.click(resetBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalled();
    });

    it('should not show search results when loader is visible', () => {
      mockState.posts = [{ id: 'post1', title: 'Post 1' }];
      mockUsePosts.mockReturnValue({
        posts: mockState.posts,
      });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      // Show loader
      const showLoaderBtn = screen.getByTestId('show-loader-btn');
      fireEvent.click(showLoaderBtn);
      
      // Search results should not be visible with loader
      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });
  });

  describe('Query Parameters', () => {
    it('should use skill from query params', () => {
      mockGetQueryParamsFromUrl.mockReturnValue({ skill: 'react' });
      mockState.currentSkill = 'react';
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      expect(screen.getByTestId('selected-skill').textContent).toBe('react');
    });

    it('should handle missing query params', () => {
      mockGetQueryParamsFromUrl.mockReturnValue(null);
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      expect(screen.getByTestId('selected-skill').textContent).toBe('');
    });

    it('should handle empty skill in query params', () => {
      mockGetQueryParamsFromUrl.mockReturnValue({ skill: '' });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      expect(screen.getByTestId('selected-skill').textContent).toBe('');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty items array', async () => {
      mockState.items = [];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(screen.getByText('No boards found')).toBeTruthy();
    });

    it('should handle empty skills array', () => {
      mockState.skills = [];
      mockUseBoards.mockReturnValue({
        items: mockState.items,
        fetchBoards: mockFetchBoards,
        loadMoreBoards: mockLoadMoreBoards,
        hasMoreItems: mockState.hasMoreItems,
        skills: mockState.skills,
        currentSkill: mockState.currentSkill,
      });
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('skills-count').textContent).toBe('0');
    });

    it('should handle empty posts array in search mode', async () => {
      mockState.posts = [];
      mockUsePosts.mockReturnValue({
        posts: mockState.posts,
      });
      
      renderWithIntl(<PrimeCommunityBoardList />);
      
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      // Should not show any posts
      expect(screen.queryByTestId(/post-/)).toBeNull();
    });
  });

  describe('Integration', () => {
    it('should handle complete filter workflow', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      // Apply skill filter
      const skillBtn = screen.getByTestId('skill-filter-btn');
      fireEvent.click(skillBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalledWith('-dateUpdated', 'skill123');
      
      // Apply sort filter
      const sortBtn = screen.getByTestId('sort-filter-btn');
      fireEvent.click(sortBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalledWith('-dateCreated', 'skill123');
    });

    it('should maintain filters when resetting search', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      // Apply filters
      const skillBtn = screen.getByTestId('skill-filter-btn');
      fireEvent.click(skillBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalled();
      
      // Enter search mode
      const searchBtn = screen.getByTestId('search-btn');
      fireEvent.click(searchBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      
      // Reset search
      const resetBtn = screen.getByTestId('reset-search-btn');
      fireEvent.click(resetBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalledWith('-dateUpdated', 'skill123');
    });

    it('should load more boards after filtering', async () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      
      // Apply filter
      const sortBtn = screen.getByTestId('sort-filter-btn');
      fireEvent.click(sortBtn);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockFetchBoards).toHaveBeenCalled();
      
      // Load more
      const loadMoreBtn = screen.getByTestId('load-more-btn');
      fireEvent.click(loadMoreBtn);
      
      expect(mockLoadMoreBoards).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should render semantic HTML structure', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoardList />);
      expect(container.querySelector('.primeCommunityHeaderRow')).toBeTruthy();
    });

    it('should have accessible buttons', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('sort-filter-btn')).toBeTruthy();
      expect(screen.getByTestId('skill-filter-btn')).toBeTruthy();
    });

    it('should pass correct props to child components', () => {
      renderWithIntl(<PrimeCommunityBoardList />);
      expect(screen.getByTestId('boards-container')).toBeTruthy();
      expect(screen.getByTestId('board-filters')).toBeTruthy();
      expect(screen.getByTestId('search-component')).toBeTruthy();
    });
  });
});
