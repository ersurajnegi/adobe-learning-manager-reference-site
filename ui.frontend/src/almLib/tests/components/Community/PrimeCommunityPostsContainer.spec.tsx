import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityPostsContainer from '../../../components/Community/PrimeCommunityPostsContainer/PrimeCommunityPostsContainer';
import { PrimePost } from '../../../models/PrimeModels';

// Mock Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  lightTheme: {},
  Provider: ({ children }: any) => <div data-testid="spectrum-provider">{children}</div>,
  Button: ({ children, onPress, variant, isQuiet, UNSAFE_className }: any) => (
    <button
      onClick={onPress}
      data-variant={variant}
      data-isquiet={isQuiet?.toString()}
      className={UNSAFE_className}
    >
      {children}
    </button>
  ),
}));

// Mock PrimeCommunityPost
jest.mock('../../../components/Community/PrimeCommunityPost', () => ({
  PrimeCommunityPost: ({ post }: any) => (
    <div data-testid={`post-${post.id}`}>
      Post: {post.text}
    </div>
  ),
}));

describe('PrimeCommunityPostsContainer', () => {
  const mockLoadMorePosts = jest.fn();

  const createMockPost = (id: string, text: string): PrimePost => ({
    id,
    text,
    dateCreated: new Date().toISOString(),
  } as PrimePost);

  const defaultProps = {
    posts: [
      createMockPost('post-1', 'Post 1'),
      createMockPost('post-2', 'Post 2'),
      createMockPost('post-3', 'Post 3'),
    ],
    loadMorePosts: mockLoadMorePosts,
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
        <PrimeCommunityPostsContainer {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render all posts', () => {
      renderComponent();
      expect(screen.getByTestId('post-post-1')).toBeTruthy();
      expect(screen.getByTestId('post-post-2')).toBeTruthy();
      expect(screen.getByTestId('post-post-3')).toBeTruthy();
    });

    it('should render load more container', () => {
      renderComponent();
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should render posts with correct content', () => {
      renderComponent();
      expect(screen.getByText('Post: Post 1')).toBeTruthy();
      expect(screen.getByText('Post: Post 2')).toBeTruthy();
      expect(screen.getByText('Post: Post 3')).toBeTruthy();
    });
  });

  describe('Posts Rendering', () => {
    it('should render single post', () => {
      renderComponent({ posts: [createMockPost('post-1', 'Solo Post')] });
      expect(screen.getByTestId('post-post-1')).toBeTruthy();
      expect(screen.getByText('Post: Solo Post')).toBeTruthy();
    });

    it('should render many posts', () => {
      const manyPosts = Array.from({ length: 10 }, (_, i) => 
        createMockPost(`post-${i}`, `Post ${i}`)
      );
      renderComponent({ posts: manyPosts });
      
      expect(screen.getByTestId('post-post-0')).toBeTruthy();
      expect(screen.getByTestId('post-post-9')).toBeTruthy();
    });

    it('should render empty when posts is null', () => {
      renderComponent({ posts: null });
      expect(screen.queryByTestId(/post-/)).toBeNull();
    });

    it('should render empty when posts is empty array', () => {
      renderComponent({ posts: [] });
      expect(screen.queryByTestId(/post-/)).toBeNull();
    });

    it('should use post id as key', () => {
      const posts = [
        createMockPost('unique-1', 'Post 1'),
        createMockPost('unique-2', 'Post 2'),
      ];
      renderComponent({ posts });
      
      expect(screen.getByTestId('post-unique-1')).toBeTruthy();
      expect(screen.getByTestId('post-unique-2')).toBeTruthy();
    });

    it('should render posts in order', () => {
      renderComponent();
      const posts = screen.getAllByTestId(/post-/);
      
      expect(posts[0].getAttribute('data-testid')).toBe('post-post-1');
      expect(posts[1].getAttribute('data-testid')).toBe('post-post-2');
      expect(posts[2].getAttribute('data-testid')).toBe('post-post-3');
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

    it('should call loadMorePosts when clicked', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      
      fireEvent.click(button);
      
      expect(mockLoadMorePosts).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple clicks', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(mockLoadMorePosts).toHaveBeenCalledTimes(3);
    });

    it('should be a button element', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      expect(button.tagName).toBe('BUTTON');
    });

    it('should have variant="cta" attribute', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      expect(button.getAttribute('data-variant')).toBe('cta');
    });

    it('should have isQuiet attribute', () => {
      renderComponent();
      const button = screen.getByText('Load more');
      expect(button.getAttribute('data-isquiet')).toBeTruthy();
    });

    it('should be wrapped in Spectrum Provider', () => {
      renderComponent();
      expect(screen.getByTestId('spectrum-provider')).toBeTruthy();
    });
  });

  describe('Load More Container', () => {
    it('should have load-more-posts id', () => {
      const { container } = renderComponent();
      const loadMoreContainer = container.querySelector('#load-more-posts');
      expect(loadMoreContainer).toBeTruthy();
    });

    it('should render empty string when no more items', () => {
      const { container } = renderComponent({ hasMoreItems: false });
      const loadMoreContainer = container.querySelector('#load-more-posts');
      expect(loadMoreContainer?.textContent).toBe('');
    });

    it('should contain button when has more items', () => {
      const { container } = renderComponent({ hasMoreItems: true });
      const loadMoreContainer = container.querySelector('#load-more-posts');
      const button = loadMoreContainer?.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should have correct CSS class', () => {
      const { container } = renderComponent();
      const loadMoreContainer = container.querySelector('#load-more-posts');
      expect(loadMoreContainer?.className).toContain('loadMoreContainer');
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
          <PrimeCommunityPostsContainer {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Charger plus')).toBeTruthy();
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityPostsContainer {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should handle German locale', () => {
      const messages = {
        'alm.community.loadMore': 'Mehr laden',
      };

      render(
        <IntlProvider locale="de" messages={messages}>
          <PrimeCommunityPostsContainer {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Mehr laden')).toBeTruthy();
    });
  });

  describe('Props Handling', () => {
    it('should handle loadMorePosts being undefined', () => {
      renderComponent({ loadMorePosts: undefined });
      const button = screen.getByText('Load more');
      expect(() => fireEvent.click(button)).not.toThrow();
    });

    it('should handle loadMorePosts being null', () => {
      renderComponent({ loadMorePosts: null as any });
      const button = screen.getByText('Load more');
      expect(() => fireEvent.click(button)).not.toThrow();
    });

    it('should render with minimal props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityPostsContainer
            posts={null}
            loadMorePosts={jest.fn()}
            hasMoreItems={false}
          />
        </IntlProvider>
      );
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle posts with duplicate IDs gracefully', () => {
      const duplicatePosts = [
        createMockPost('same-id', 'Post 1'),
        createMockPost('same-id', 'Post 2'),
      ];
      
      const { container } = renderComponent({ posts: duplicatePosts });
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle very long post text', () => {
      const longTextPost = createMockPost('post-1', 'A'.repeat(5000));
      renderComponent({ posts: [longTextPost] });
      expect(screen.getByText(`Post: ${'A'.repeat(5000)}`)).toBeTruthy();
    });

    it('should handle special characters in post text', () => {
      const specialPost = createMockPost('post-1', 'Post & <Test> "with" \'quotes\'');
      renderComponent({ posts: [specialPost] });
      expect(screen.getByText('Post: Post & <Test> "with" \'quotes\'')).toBeTruthy();
    });

    it('should handle empty post ID', () => {
      const emptyIdPost = createMockPost('', 'Empty ID Post');
      renderComponent({ posts: [emptyIdPost] });
      expect(screen.getByTestId('post-')).toBeTruthy();
    });

    it('should handle hasMoreItems with no posts', () => {
      renderComponent({ posts: [], hasMoreItems: true });
      expect(screen.getByText('Load more')).toBeTruthy();
    });

    it('should handle hasMoreItems false with many posts', () => {
      const manyPosts = Array.from({ length: 100 }, (_, i) => 
        createMockPost(`post-${i}`, `Post ${i}`)
      );
      renderComponent({ posts: manyPosts, hasMoreItems: false });
      expect(screen.queryByText('Load more')).toBeNull();
    });

    it('should handle unicode in post text', () => {
      const unicodePost = createMockPost('post-1', 'Post with emoji 🎉 and unicode ñ');
      renderComponent({ posts: [unicodePost] });
      expect(screen.getByText('Post: Post with emoji 🎉 and unicode ñ')).toBeTruthy();
    });

    it('should handle HTML-like content in post text', () => {
      const htmlPost = createMockPost('post-1', '<script>alert("test")</script>');
      renderComponent({ posts: [htmlPost] });
      expect(screen.getByText('Post: <script>alert("test")</script>')).toBeTruthy();
    });
  });

  describe('State Changes', () => {
    it('should update when posts prop changes', () => {
      const { rerender } = renderComponent();
      expect(screen.getAllByTestId(/post-/).length).toBe(3);
      
      const newPosts = [createMockPost('new-1', 'New Post')];
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityPostsContainer
            posts={newPosts}
            loadMorePosts={mockLoadMorePosts}
            hasMoreItems={true}
          />
        </IntlProvider>
      );
      
      expect(screen.getAllByTestId(/post-/).length).toBe(1);
      expect(screen.getByText('Post: New Post')).toBeTruthy();
    });

    it('should update when hasMoreItems changes', () => {
      const { rerender } = renderComponent({ hasMoreItems: true });
      expect(screen.getByText('Load more')).toBeTruthy();
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityPostsContainer
            {...defaultProps}
            hasMoreItems={false}
          />
        </IntlProvider>
      );
      
      expect(screen.queryByText('Load more')).toBeNull();
    });

    it('should handle posts changing from null to array', () => {
      const { rerender } = renderComponent({ posts: null });
      expect(screen.queryByTestId(/post-/)).toBeNull();
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityPostsContainer
            {...defaultProps}
          />
        </IntlProvider>
      );
      
      expect(screen.getAllByTestId(/post-/).length).toBe(3);
    });

    it('should handle posts changing from array to null', () => {
      const { rerender } = renderComponent();
      expect(screen.getAllByTestId(/post-/).length).toBe(3);
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.loadMore': 'Load more' }}>
          <PrimeCommunityPostsContainer
            posts={null}
            loadMorePosts={mockLoadMorePosts}
            hasMoreItems={true}
          />
        </IntlProvider>
      );
      
      expect(screen.queryByTestId(/post-/)).toBeNull();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with posts', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no posts', () => {
      const { container } = renderComponent({ posts: [] });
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

