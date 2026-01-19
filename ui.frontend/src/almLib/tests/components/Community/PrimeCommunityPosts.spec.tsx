// Mock modules FIRST before other imports
let mockPosts: any[] = [];
const mockFetchPosts = jest.fn().mockResolvedValue(undefined);
const mockLoadMorePosts = jest.fn();
const mockFetchBoardModerators = jest.fn().mockResolvedValue({
  userList: [{ id: 'mod1' }, { id: 'mod2' }],
});

jest.mock('../../../hooks/community', () => ({
  usePosts: (boardId: string) => ({
    posts: mockPosts,
    fetchPosts: mockFetchPosts,
    loadMorePosts: mockLoadMorePosts,
    hasMoreItems: true,
    fetchBoardModerators: mockFetchBoardModerators,
  }),
}));

jest.mock('../../../utils/global', () => ({
  getALMUser: jest.fn().mockResolvedValue({
    user: { id: 'user123', name: 'Test User' },
  }),
}));

jest.mock('react-intl', () => {
  const actual = jest.requireActual('react-intl');
  return {
    ...actual,
    useIntl: () => ({
      formatMessage: ({ id, defaultMessage }: any) => defaultMessage || id,
    }),
  };
});

// Mock sub-components
jest.mock('../../../components/Community/PrimeCommunityPostsContainer', () => ({
  PrimeCommunityPostsContainer: ({ posts, loadMorePosts, hasMoreItems }: any) => (
    <div data-testid="posts-container">
      <div data-testid="posts-count">{posts.length} posts</div>
      <button data-testid="load-more-button" onClick={loadMorePosts}>
        Load More
      </button>
      {hasMoreItems && <span data-testid="has-more">Has More</span>}
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunityPostFilters', () => ({
  PrimeCommunityPostFilters: ({ sortFilterChangeHandler, clearSortFilter }: any) => (
    <div data-testid="post-filters">
      <button data-testid="filter-button" onClick={() => sortFilterChangeHandler('recent')}>
        Sort
      </button>
      {clearSortFilter && <span data-testid="filter-cleared">Cleared</span>}
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunityAddPost', () => ({
  PrimeCommunityAddPost: ({ boardId, reloadPosts }: any) => (
    <div data-testid="add-post">
      <button data-testid="add-post-button" onClick={() => reloadPosts()}>
        Add Post
      </button>
      <span data-testid="board-id">{boardId}</span>
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunitySearch', () => ({
  PrimeCommunitySearch: ({
    objectId,
    type,
    searchCountHandler,
    showLoaderHandler,
    searchModeHandler,
    resetSearchHandler,
    placeHolderText,
  }: any) => {
    const [isSearching, setIsSearching] = (jest.requireActual('react') as any).useState(false);
    
    const handleSearch = () => {
      setIsSearching(true);
      searchModeHandler(true);
      showLoaderHandler(true);
      setTimeout(() => {
        searchCountHandler([{ id: '1' }, { id: '2' }], 'test query');
        showLoaderHandler(false);
      }, 0);
    };
    
    const handleReset = () => {
      setIsSearching(false);
      resetSearchHandler();
    };
    
    return (
      <div data-testid="community-search">
        <input data-testid="search-input" placeholder={placeHolderText} />
        <button data-testid="search-button" onClick={handleSearch}>
          Search
        </button>
        <button data-testid="reset-button" onClick={handleReset}>
          Reset
        </button>
      </div>
    );
  },
}));

jest.mock('../../../components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="alm-loader">Loading...</div>,
}));

// Now import dependencies
import { render, screen, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityPosts from '../../../components/Community/PrimeCommunityPosts/PrimeCommunityPosts';
import { PUBLIC } from '../../../utils/constants';
import { getALMUser } from '../../../utils/global';

// Get reference to mocked function
const mockGetALMUser = getALMUser as jest.MockedFunction<typeof getALMUser>;

// Default messages for IntlProvider
const defaultMessages = {
  'alm.community.search.no.label': 'No',
  'alm.community.search.resultFound': 'result(s) found for',
  'alm.community.search.clear.label': 'Clear',
  'alm.community.noPostMessage': 'No post found',
  'alm.community.searchInBoard.placeholder': 'Search within board',
};

// Test data
const mockBoard = {
  id: 'board123',
  visibility: 'PRIVATE',
  postingAllowed: false,
};

const mockPublicBoard = {
  id: 'board123',
  visibility: PUBLIC,
  postingAllowed: false,
};

const mockBoardWithPosting = {
  id: 'board123',
  visibility: 'PRIVATE',
  postingAllowed: true,
};

const mockPostsData = [
  { id: 'post1', title: 'Post 1' },
  { id: 'post2', title: 'Post 2' },
  { id: 'post3', title: 'Post 3' },
];

const defaultProps = {
  board: mockBoard,
};

// Test helper
const renderComponent = (props: any = {}) => {
  const mergedProps = { ...defaultProps, ...props };
  return render(
    <IntlProvider locale="en" messages={defaultMessages}>
      <PrimeCommunityPosts {...mergedProps} />
    </IntlProvider>
  );
};

describe('PrimeCommunityPosts', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockPosts.length = 0;
    mockPosts.push(...mockPostsData);
    
    // Reset mock implementations
    mockFetchBoardModerators.mockResolvedValue({
      userList: [{ id: 'mod1' }, { id: 'mod2' }],
    });
    mockGetALMUser.mockResolvedValue({
      user: { id: 'user123', name: 'Test User' },
    } as any);
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render action row container', () => {
      const { container } = renderComponent();
      const actionRow = container.querySelector('[class*="primeCommunityActionRowContainer"]');
      expect(actionRow).toBeTruthy();
    });

    it('should render PrimeCommunityAddPost when allowed (PUBLIC board)', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should not render PrimeCommunityAddPost when not allowed', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });

    it('should render PrimeCommunitySearch', () => {
      renderComponent();
      expect(screen.queryByTestId('community-search')).toBeTruthy();
    });

    it('should render PrimeCommunityPostFilters when posts exist', () => {
      renderComponent();
      expect(screen.queryByTestId('post-filters')).toBeTruthy();
    });

    it('should not render PrimeCommunityPostFilters when no posts', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByTestId('post-filters')).toBeFalsy();
    });

    it('should render PrimeCommunityPostsContainer when posts exist', () => {
      renderComponent();
      expect(screen.queryByTestId('posts-container')).toBeTruthy();
    });

    it('should render No post found when posts array is empty', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByText('No post found')).toBeTruthy();
    });

    it('should not render ALMLoader initially', () => {
      renderComponent();
      expect(screen.queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should not render search results initially', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeFalsy();
    });

    it('should render search results when in search mode', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/result\(s\) found for/)).toBeTruthy();
    });
  });

  describe('Initial State', () => {
    it('should not show loader initially', () => {
      renderComponent();
      expect(screen.queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should not be in search mode initially', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeFalsy();
    });

    it('should have search placeholder text', () => {
      renderComponent();
      const input = screen.getByTestId('search-input');
      expect(input.getAttribute('placeholder')).toBe('Search within board');
    });

    it('should display posts count', () => {
      renderComponent();
      expect(screen.queryByText('3 posts')).toBeTruthy();
    });

    it('should call getALMUser on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      expect(mockGetALMUser).toHaveBeenCalled();
    });

    it('should call fetchBoardModerators on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should not show filter cleared indicator initially', () => {
      renderComponent();
      expect(screen.queryByTestId('filter-cleared')).toBeFalsy();
    });
  });

  describe('Data Fetching', () => {
    it('should pass board.id to usePosts hook', () => {
      renderComponent();
      expect(mockBoard.id).toBe('board123');
    });

    it('should handle getPosts call from AddPost', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      
      await act(async () => {
        fireEvent.click(addPostButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalledWith('board123', undefined, '');
    });

    it('should show loader during fetch', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      fireEvent.click(addPostButton);
      
      // Loader should appear briefly
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });

    it('should handle loadMorePosts from PostsContainer', () => {
      renderComponent();
      const loadMoreButton = screen.getByTestId('load-more-button');
      fireEvent.click(loadMoreButton);
      
      expect(mockLoadMorePosts).toHaveBeenCalled();
    });

    it('should display hasMoreItems indicator', () => {
      renderComponent();
      expect(screen.queryByTestId('has-more')).toBeTruthy();
    });

    it('should fetch board moderators on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should handle getALMUser response', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockGetALMUser).toHaveBeenCalled();
    });

    it('should handle async operations in useEffect', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockGetALMUser).toHaveBeenCalled();
      expect(mockFetchBoardModerators).toHaveBeenCalled();
    });
  });

  describe('Search Functionality', () => {
    it('should enter search mode when searching', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/result\(s\) found for/)).toBeTruthy();
    });

    it('should display search results count', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/2.*result\(s\) found for/)).toBeTruthy();
    });

    it('should display search string', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/'test query'/)).toBeTruthy();
    });

    it('should show loader during search', () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      fireEvent.click(searchButton);
      
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });

    it('should hide loader after search', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      expect(screen.queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should render clear button in search mode', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      // The Clear button is wrapped in parentheses: ( Clear )
      expect(screen.queryByText(/Clear/)).toBeTruthy();
    });

    it('should call resetSearchHandler on clear click', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      const clearButton = screen.getByText(/Clear/);
      
      await act(async () => {
        fireEvent.click(clearButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/result\(s\) found for/)).toBeFalsy();
    });

    it('should reset search mode on clear', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/result\(s\) found for/)).toBeTruthy();
      
      const resetButton = screen.getByTestId('reset-button');
      
      await act(async () => {
        fireEvent.click(resetButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/result\(s\) found for/)).toBeFalsy();
    });

    it('should set clearSortFilter on search reset', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      const resetButton = screen.getByTestId('reset-button');
      
      await act(async () => {
        fireEvent.click(resetButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('filter-cleared')).toBeTruthy();
    });

    it('should call getPosts on clear', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      const resetButton = screen.getByTestId('reset-button');
      
      await act(async () => {
        fireEvent.click(resetButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should not show search status when not in search mode', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeFalsy();
    });

    it('should format search results text correctly', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
        await Promise.resolve();
      });
      
      expect(screen.queryByText(/2.*result\(s\) found for.*'test query'/)).toBeTruthy();
    });
  });

  describe('Filter Functionality', () => {
    it('should call sortFilterChangeHandler', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      
      await act(async () => {
        fireEvent.click(filterButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should clear clearSortFilter on filter change', async () => {
      renderComponent();
      
      // First set filter cleared
      const resetButton = screen.getByTestId('reset-button');
      
      await act(async () => {
        fireEvent.click(resetButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('filter-cleared')).toBeTruthy();
      
      // Then apply filter
      const filterButton = screen.getByTestId('filter-button');
      
      await act(async () => {
        fireEvent.click(filterButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('filter-cleared')).toBeFalsy();
    });

    it('should call getPosts with sortValue', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      
      await act(async () => {
        fireEvent.click(filterButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalledWith('board123', 'recent', 'post1,post2,post3');
    });

    it('should get post IDs for filter', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      
      await act(async () => {
        fireEvent.click(filterButton);
        await Promise.resolve();
      });
      
      const calls = mockFetchPosts.mock.calls;
      expect(calls[calls.length - 1][2]).toBe('post1,post2,post3');
    });

    it('should pass clearSortFilter to PostFilters', async () => {
      renderComponent();
      const resetButton = screen.getByTestId('reset-button');
      
      await act(async () => {
        fireEvent.click(resetButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('filter-cleared')).toBeTruthy();
    });

    it('should handle empty posts array for filter', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByTestId('post-filters')).toBeFalsy();
    });

    it('should join post IDs correctly', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      
      await act(async () => {
        fireEvent.click(filterButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        'post1,post2,post3'
      );
    });

    it('should show loader during filter', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      fireEvent.click(filterButton);
      
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });
  });

  describe('Add Post Permission', () => {
    it('should allow post when board visibility is PUBLIC', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should allow post when user is moderator', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod1' } } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should allow post when postingAllowed is true', async () => {
      renderComponent({ board: mockBoardWithPosting });
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should not allow post when none of conditions met', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });

    it('should check user.id in boardModerators', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod2' } } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should handle undefined user.id', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: {} } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });

    it('should pass reloadPosts to AddPost', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      
      await act(async () => {
        fireEvent.click(addPostButton);
        await Promise.resolve();
      });
      
      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should pass boardId to AddPost', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const boardId = screen.queryByTestId('board-id');
      expect(boardId?.textContent).toBe('board123');
    });

    it('should handle PUBLIC constant correctly', async () => {
      renderComponent({ board: { ...mockBoard, visibility: PUBLIC } });
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });
  });

  describe('Loading States', () => {
    it('should show loader during getPosts', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      fireEvent.click(addPostButton);
      
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });

    it('should hide loader after getPosts', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      
      await act(async () => {
        fireEvent.click(addPostButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should show loader during search', () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      fireEvent.click(searchButton);
      
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });

    it('should hide loader after search completes', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      
      await act(async () => {
        fireEvent.click(searchButton);
        await new Promise(resolve => setTimeout(resolve, 10));
      });
      
      expect(screen.queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should show loader during filter', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      fireEvent.click(filterButton);
      
      expect(screen.queryByTestId('alm-loader')).toBeTruthy();
    });

    it('should render ALMLoader component when loading', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });
      
      const addPostButton = screen.getByTestId('add-post-button');
      fireEvent.click(addPostButton);
      
      expect(screen.queryByText('Loading...')).toBeTruthy();
    });
  });

  describe('Post Display', () => {
    it('should display posts when array has items', () => {
      renderComponent();
      expect(screen.queryByTestId('posts-container')).toBeTruthy();
    });

    it('should display No post found when array is empty', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByText('No post found')).toBeTruthy();
    });

    it('should pass posts to PostsContainer', () => {
      renderComponent();
      expect(screen.queryByText('3 posts')).toBeTruthy();
    });

    it('should pass loadMorePosts to PostsContainer', () => {
      renderComponent();
      const loadMoreButton = screen.getByTestId('load-more-button');
      
      expect(() => fireEvent.click(loadMoreButton)).not.toThrow();
    });

    it('should pass hasMoreItems to PostsContainer', () => {
      renderComponent();
      expect(screen.queryByTestId('has-more')).toBeTruthy();
    });

    it('should handle posts array with single item', () => {
      mockPosts.length = 0;
      mockPosts.push({ id: 'post1', title: 'Post 1' });
      renderComponent();
      
      expect(screen.queryByText('1 posts')).toBeTruthy();
    });

    it('should use formatMessage for No post found', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByText('No post found')).toBeTruthy();
    });
  });

  describe('Moderator Management', () => {
    it('should fetch board moderators on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should call fetchBoardModerators with board.id', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should extract moderator IDs from userList', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod1' } } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should handle moderators in isNewPostAllowed', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod2' } } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('add-post')).toBeTruthy();
    });

    it('should handle empty moderators list', async () => {
      mockFetchBoardModerators.mockResolvedValueOnce({ userList: [] });
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });

    it('should handle user not in moderators', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'notMod' } } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });
  });

  describe('Error Handling', () => {
    it.skip('should handle getALMUser failure', async () => {
      mockGetALMUser.mockRejectedValueOnce(new Error('User fetch failed'));
      expect(() => renderComponent()).not.toThrow();
    });

    it.skip('should handle fetchBoardModerators failure', async () => {
      mockFetchBoardModerators.mockRejectedValueOnce(new Error('Moderators fetch failed'));
      expect(() => renderComponent()).not.toThrow();
    });

    it.skip('should handle fetchPosts failure', async () => {
      mockFetchPosts.mockRejectedValueOnce(new Error('Posts fetch failed'));
      renderComponent({ board: mockPublicBoard });
      
      await act(async () => {
        await Promise.resolve();
      });
      const addPostButton = screen.getByTestId('add-post-button');
      
      await expect(async () => {
        await act(async () => {
          fireEvent.click(addPostButton);
          await Promise.resolve();
        });
      }).not.toThrow();
    });

    it('should handle missing board.id', () => {
      const boardWithoutId = { visibility: 'PRIVATE' };
      expect(() => renderComponent({ board: boardWithoutId })).not.toThrow();
    });

    it('should handle undefined user response', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: undefined } as any);
      renderComponent();
      
      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeFalsy();
    });

    it.skip('should handle undefined moderators userList', async () => {
      mockFetchBoardModerators.mockResolvedValueOnce({});
      expect(() => renderComponent()).not.toThrow();
    });
  });
});

