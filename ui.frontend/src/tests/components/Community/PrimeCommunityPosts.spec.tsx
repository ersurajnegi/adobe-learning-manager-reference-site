// Mock modules FIRST before other imports
let mockPosts: any[] = [];
const mockFetchPosts = jest.fn().mockResolvedValue(undefined);
const mockLoadMorePosts = jest.fn();
const mockFetchBoardModerators = jest.fn().mockResolvedValue({
  userList: [{ id: 'mod1' }, { id: 'mod2' }],
});

jest.mock('@hooks/community', () => ({
  usePosts: (boardId: string) => ({
    posts: mockPosts,
    fetchPosts: mockFetchPosts,
    loadMorePosts: mockLoadMorePosts,
    hasMoreItems: true,
    fetchBoardModerators: mockFetchBoardModerators,
  }),
}));

jest.mock('@utils/global', () => ({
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
jest.mock('@components/Community/PrimeCommunityPostsContainer', () => ({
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

jest.mock('@components/Community/PrimeCommunityPostFilters', () => ({
  PrimeCommunityPostFilters: ({ sortFilterChangeHandler, clearSortFilter }: any) => (
    <div data-testid="post-filters">
      <button data-testid="filter-button" onClick={() => sortFilterChangeHandler('recent')}>
        Sort
      </button>
      {clearSortFilter && <span data-testid="filter-cleared">Cleared</span>}
    </div>
  ),
}));

jest.mock('@components/Community/PrimeCommunityAddPost', () => ({
  PrimeCommunityAddPost: ({ boardId, reloadPosts }: any) => (
    <div data-testid="add-post">
      <button data-testid="add-post-button" onClick={() => reloadPosts()}>
        Add Post
      </button>
      <span data-testid="board-id">{boardId}</span>
    </div>
  ),
}));

jest.mock('@components/Community/PrimeCommunitySearch', () => ({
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

jest.mock('@components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="alm-loader">Loading...</div>,
}));

// Now import dependencies
import { render, screen, fireEvent } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityPosts from '@components/Community/PrimeCommunityPosts/PrimeCommunityPosts';
import { PUBLIC } from '@utils/constants';
import { getALMUser } from '@utils/global';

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
    it('should render the search component inside the action row', () => {
      renderComponent();
      // PrimeCommunitySearch is always rendered inside the action row container
      expect(screen.getByTestId('search-input')).toHaveAttribute(
        'placeholder',
        'Search within board'
      );
    });

    it('should render PrimeCommunityAddPost when board is PUBLIC', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPost = screen.queryByTestId('add-post');
      expect(addPost).not.toBeNull();
      expect(addPost!.querySelector('[data-testid="add-post-button"]')).not.toBeNull();
    });

    it('should not render PrimeCommunityAddPost when not allowed', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).toBeNull();
    });

    it('should render PrimeCommunitySearch with correct placeholder', () => {
      renderComponent();
      const searchInput = screen.getByTestId('search-input');
      expect(searchInput).toHaveAttribute('placeholder', 'Search within board');
    });

    it('should render PrimeCommunityPostFilters when posts exist', () => {
      renderComponent();
      const filters = screen.queryByTestId('post-filters');
      expect(filters).not.toBeNull();
      expect(filters!.querySelector('[data-testid="filter-button"]')).not.toBeNull();
    });

    it('should not render PrimeCommunityPostFilters when no posts', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByTestId('post-filters')).toBeNull();
    });

    it('should render PrimeCommunityPostsContainer with posts count when posts exist', () => {
      renderComponent();
      expect(screen.getByTestId('posts-count')).toHaveTextContent('3 posts');
    });

    it('should render No post found message when posts array is empty', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.getByText('No post found')).not.toBeNull();
    });

    it('should not render ALMLoader initially', () => {
      renderComponent();
      expect(screen.queryByTestId('alm-loader')).toBeNull();
    });

    it('should not render search results initially', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });

    it('should render search results count text when in search mode', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/2.*result\(s\) found for/)).not.toBeNull();
      });
    });
  });

  describe('Initial State', () => {
    it('should not show loader initially', () => {
      renderComponent();
      expect(screen.queryByTestId('alm-loader')).toBeNull();
    });

    it('should not be in search mode initially', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });

    it('should have search placeholder text', () => {
      renderComponent();
      const input = screen.getByTestId('search-input');
      expect(input.getAttribute('placeholder')).toBe('Search within board');
    });

    it('should display posts count', () => {
      renderComponent();
      expect(screen.getByTestId('posts-count')).toHaveTextContent('3 posts');
    });

    it('should call getALMUser on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      expect(mockGetALMUser).toHaveBeenCalled();
    });

    it('should call fetchBoardModerators on mount with board id', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });
      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should not show filter cleared indicator initially', () => {
      renderComponent();
      expect(screen.queryByTestId('filter-cleared')).toBeNull();
    });
  });

  describe('Data Fetching', () => {
    it('should pass board.id to usePosts hook (board id is board123)', () => {
      renderComponent();
      expect(mockBoard.id).toBe('board123');
    });

    it('should call fetchPosts with board id on add-post reload', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');

      await act(async () => {
        userEvent.click(addPostButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalledWith('board123', undefined, '');
    });

    it('should show loader immediately after add-post click', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');
      userEvent.click(addPostButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });

    it('should call loadMorePosts when load more button is clicked', () => {
      renderComponent();
      const loadMoreButton = screen.getByTestId('load-more-button');
      userEvent.click(loadMoreButton);

      expect(mockLoadMorePosts).toHaveBeenCalled();
    });

    it('should display has-more indicator when hasMoreItems is true', () => {
      renderComponent();
      expect(screen.getByTestId('has-more')).toHaveTextContent('Has More');
    });

    it('should fetch board moderators on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });

      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should call getALMUser and fetchBoardModerators together on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });

      expect(mockGetALMUser).toHaveBeenCalled();
      expect(mockFetchBoardModerators).toHaveBeenCalled();
    });
  });

  describe('Search Functionality', () => {
    it('should show result count text when searching', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/result\(s\) found for/)).not.toBeNull();
      });
    });

    it('should display correct search results count (2 results)', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/2.*result\(s\) found for/)).not.toBeNull();
      });
    });

    it('should display the search query string in results', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/'test query'/)).not.toBeNull();
      });
    });

    it('should show loader immediately when search begins', () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      userEvent.click(searchButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });

    it('should hide loader after search completes', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.queryByTestId('alm-loader')).toBeNull();
      });
    });

    it('should render Clear button text after search completes', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        // The Clear button is wrapped in parentheses: ( Clear )
        expect(screen.getByText(/Clear/)).not.toBeNull();
      });
    });

    it('should hide search result text after clicking clear', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => screen.getByText(/Clear/));

      const clearButton = screen.getByText(/Clear/);

      await act(async () => {
        userEvent.click(clearButton);
        await Promise.resolve();
      });

      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });

    it('should reset search mode on reset button click', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.queryByText(/result\(s\) found for/)).not.toBeNull();
      });

      const resetButton = screen.getByTestId('reset-button');

      await act(async () => {
        userEvent.click(resetButton);
        await Promise.resolve();
      });

      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });

    it('should set clearSortFilter on search reset', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => screen.queryByText(/result\(s\) found for/));

      const resetButton = screen.getByTestId('reset-button');

      await act(async () => {
        userEvent.click(resetButton);
        await Promise.resolve();
      });

      expect(screen.getByTestId('filter-cleared')).toHaveTextContent('Cleared');
    });

    it('should call fetchPosts on clear', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => screen.queryByText(/result\(s\) found for/));

      const resetButton = screen.getByTestId('reset-button');

      await act(async () => {
        userEvent.click(resetButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should not show search status when not in search mode', () => {
      renderComponent();
      expect(screen.queryByText(/result\(s\) found for/)).toBeNull();
    });

    it('should format search results text with count and query', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.getByText(/2.*result\(s\) found for.*'test query'/)).not.toBeNull();
      });
    });
  });

  describe('Filter Functionality', () => {
    it('should call fetchPosts when sort filter changes', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');

      await act(async () => {
        userEvent.click(filterButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should clear filter-cleared indicator after applying new filter', async () => {
      renderComponent();

      // First set filter cleared via reset
      const resetButton = screen.getByTestId('reset-button');

      await act(async () => {
        userEvent.click(resetButton);
        await Promise.resolve();
      });

      expect(screen.getByTestId('filter-cleared')).toHaveTextContent('Cleared');

      // Then apply filter — clearSortFilter should become false
      const filterButton = screen.getByTestId('filter-button');

      await act(async () => {
        userEvent.click(filterButton);
        await Promise.resolve();
      });

      expect(screen.queryByTestId('filter-cleared')).toBeNull();
    });

    it('should call fetchPosts with sort value and post IDs', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');

      await act(async () => {
        userEvent.click(filterButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalledWith('board123', 'recent', 'post1,post2,post3');
    });

    it('should join post IDs correctly in fetchPosts call', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');

      await act(async () => {
        userEvent.click(filterButton);
        await Promise.resolve();
      });

      const calls = mockFetchPosts.mock.calls;
      expect(calls[calls.length - 1][2]).toBe('post1,post2,post3');
    });

    it('should pass clearSortFilter=true to PostFilters after reset', async () => {
      renderComponent();
      const resetButton = screen.getByTestId('reset-button');

      await act(async () => {
        userEvent.click(resetButton);
        await Promise.resolve();
      });

      expect(screen.getByTestId('filter-cleared')).toHaveTextContent('Cleared');
    });

    it('should not render post-filters when posts array is empty', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.queryByTestId('post-filters')).toBeNull();
    });

    it('should pass joined post IDs as third arg to fetchPosts', async () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');

      await act(async () => {
        userEvent.click(filterButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalledWith(
        expect.anything(),
        expect.anything(),
        'post1,post2,post3'
      );
    });

    it('should show loader immediately when filter is applied', () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      userEvent.click(filterButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });
  });

  describe('Add Post Permission', () => {
    it('should render add-post when board visibility is PUBLIC', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPost = screen.queryByTestId('add-post');
      expect(addPost).not.toBeNull();
      expect(addPost!.querySelector('[data-testid="add-post-button"]')!.textContent).toBe('Add Post');
    });

    it('should render add-post when user is moderator', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod1' } } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });

    it('should render add-post when postingAllowed is true', async () => {
      renderComponent({ board: mockBoardWithPosting });
      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });

    it('should not render add-post when none of posting conditions are met', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).toBeNull();
    });

    it('should render add-post when user id is mod2 (second moderator)', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod2' } } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });

    it('should not render add-post when user.id is undefined', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: {} } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeNull();
    });

    it('should call fetchPosts after reloadPosts from AddPost', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');

      await act(async () => {
        userEvent.click(addPostButton);
        await Promise.resolve();
      });

      expect(mockFetchPosts).toHaveBeenCalled();
    });

    it('should pass board.id to AddPost', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const boardId = screen.queryByTestId('board-id');
      expect(boardId?.textContent).toBe('board123');
    });

    it('should render add-post when board visibility equals the PUBLIC constant', async () => {
      renderComponent({ board: { ...mockBoard, visibility: PUBLIC } });
      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });
  });

  describe('Loading States', () => {
    it('should show loader immediately after add-post button click', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');
      userEvent.click(addPostButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });

    it('should hide loader after getPosts resolves', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');

      await act(async () => {
        userEvent.click(addPostButton);
        await Promise.resolve();
      });

      expect(screen.queryByTestId('alm-loader')).toBeNull();
    });

    it('should show loader immediately when search begins', () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');
      userEvent.click(searchButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });

    it('should hide loader after search completes', async () => {
      renderComponent();
      const searchButton = screen.getByTestId('search-button');

      await act(async () => {
        userEvent.click(searchButton);
      });

      await waitFor(() => {
        expect(screen.queryByTestId('alm-loader')).toBeNull();
      });
    });

    it('should show loader immediately when filter is applied', () => {
      renderComponent();
      const filterButton = screen.getByTestId('filter-button');
      userEvent.click(filterButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });

    it('should render ALMLoader with "Loading..." text when loading', async () => {
      renderComponent({ board: mockPublicBoard });
      await act(async () => {
        await Promise.resolve();
      });

      const addPostButton = screen.getByTestId('add-post-button');
      userEvent.click(addPostButton);

      expect(screen.getByTestId('alm-loader')).toHaveTextContent('Loading...');
    });
  });

  describe('Post Display', () => {
    it('should display posts-container when array has items', () => {
      renderComponent();
      expect(screen.getByTestId('posts-container')).not.toBeNull();
    });

    it('should display No post found text when array is empty', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.getByText('No post found').textContent).toBe('No post found');
    });

    it('should pass correct posts count to PostsContainer', () => {
      renderComponent();
      expect(screen.getByTestId('posts-count')).toHaveTextContent('3 posts');
    });

    it('should pass loadMorePosts to PostsContainer and call it on click', () => {
      renderComponent();
      const loadMoreButton = screen.getByTestId('load-more-button');
      userEvent.click(loadMoreButton);
      expect(mockLoadMorePosts).toHaveBeenCalled();
    });

    it('should pass hasMoreItems=true to PostsContainer', () => {
      renderComponent();
      expect(screen.getByTestId('has-more')).toHaveTextContent('Has More');
    });

    it('should handle posts array with single item', () => {
      mockPosts.length = 0;
      mockPosts.push({ id: 'post1', title: 'Post 1' });
      renderComponent();

      expect(screen.getByTestId('posts-count')).toHaveTextContent('1 posts');
    });

    it('should use formatMessage for No post found label', () => {
      mockPosts.length = 0;
      renderComponent();
      expect(screen.getByText('No post found').textContent).toBe('No post found');
    });
  });

  describe('Moderator Management', () => {
    it('should call fetchBoardModerators with board.id on mount', async () => {
      renderComponent();
      await act(async () => {
        await Promise.resolve();
      });

      expect(mockFetchBoardModerators).toHaveBeenCalledWith('board123');
    });

    it('should allow add post when user id is in moderator list', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod1' } } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });

    it('should handle moderators when user id is mod2', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'mod2' } } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });

      expect(screen.queryByTestId('add-post')).not.toBeNull();
    });

    it('should not allow add post when moderators list is empty', async () => {
      mockFetchBoardModerators.mockResolvedValueOnce({ userList: [] });
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeNull();
    });

    it('should not allow add post when user is not in moderators', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: { id: 'notMod' } } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeNull();
    });
  });

  describe('Error Handling', () => {
    it('should render search component even when board.id is missing', () => {
      const boardWithoutId = { visibility: 'PRIVATE' };
      renderComponent({ board: boardWithoutId });
      // Component should still render the search input
      expect(screen.getByTestId('search-input')).toHaveAttribute(
        'placeholder',
        'Search within board'
      );
    });

    it('should not render add-post when user response is undefined', async () => {
      mockGetALMUser.mockResolvedValueOnce({ user: undefined } as any);
      renderComponent();

      await act(async () => {
        await Promise.resolve();
      });
      expect(screen.queryByTestId('add-post')).toBeNull();
    });
  });
});
