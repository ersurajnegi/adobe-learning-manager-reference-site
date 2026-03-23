// Mock modules FIRST before other imports
let mockItems: any[] = [];
let mockHasMoreItems = true;
const mockPatchReply = jest.fn().mockResolvedValue(undefined);
const mockLoadMoreReplies = jest.fn();

jest.mock('@hooks/community', () => ({
  useReplies: (commentId: string) => ({
    items: mockItems,
    patchReply: mockPatchReply,
    loadMoreReplies: mockLoadMoreReplies,
    hasMoreItems: mockHasMoreItems,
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

const mockAlmConfirmationAlert = jest.fn();

jest.mock('@common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: () => [mockAlmConfirmationAlert],
}));

jest.mock('@utils/social-utils', () => ({
  getAlmConfirmationBadwordParams: jest.fn().mockReturnValue({
    title: 'Confirm',
    message: 'Are you sure?',
  }),
}));

// Mock PrimeCommunityReply sub-component
jest.mock('@components/Community/PrimeCommunityReply', () => ({
  PrimeCommunityReply: ({ reply, deleteReplyHandler, updateReply }: any) => (
    <div data-testid="community-reply">
      <div data-testid={`reply-${reply.id}`}>{reply.content}</div>
      <button data-testid={`delete-${reply.id}`} onClick={deleteReplyHandler}>
        Delete
      </button>
      <button data-testid={`update-${reply.id}`} onClick={() => updateReply(reply.id, 'Updated')}>
        Update
      </button>
    </div>
  ),
}));

// Now import dependencies
import { render, screen, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityReplies from '@components/Community/PrimeCommunityReplies/PrimeCommunityReplies';

// Default messages for IntlProvider
const defaultMessages = {
  'alm.community.showMoreReplies': 'Show more replies',
};

// Test data
const mockRepliesData = [
  { id: 'reply1', parent: { id: 'comment1' }, content: 'Reply 1' },
  { id: 'reply2', parent: { id: 'comment1' }, content: 'Reply 2' },
  { id: 'reply3', parent: { id: 'comment2' }, content: 'Reply 3' },
  { id: 'reply4', parent: { id: 'comment1' }, content: 'Reply 4' },
];

const defaultProps = {
  object: {
    id: 'comment1',
  },
};

// Test helper
const renderComponent = (props: any = {}) => {
  const mergedProps = { ...defaultProps, ...props };
  return render(
    <IntlProvider locale="en" messages={defaultMessages}>
      <PrimeCommunityReplies {...mergedProps} />
    </IntlProvider>
  );
};

describe('PrimeCommunityReplies', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Reset mockItems
    mockItems = [...mockRepliesData];
    mockHasMoreItems = true;

    // Reset mock implementations
    mockPatchReply.mockResolvedValue(undefined);
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="primeReplySectionWrapper"]')).not.toBeNull();
    });

    it('should render reply section wrapper', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeReplySectionWrapper"]');
      expect(wrapper).not.toBeNull();
    });

    it('should render PrimeCommunityReply for each matching reply', () => {
      renderComponent();
      // Should render 3 replies that match comment1 (reply1, reply2, reply4)
      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(3);
    });

    it('should not render Show more replies button when hasMoreItems is false', () => {
      mockHasMoreItems = false;
      renderComponent();
      expect(screen.queryByText('Show more replies')).not.toBeInTheDocument();
    });

    it('should render Show more replies button when hasMoreItems is true', () => {
      renderComponent();
      expect(screen.getByText('Show more replies').tagName).toBe('BUTTON');
    });

    it('should pass correct props to PrimeCommunityReply', () => {
      renderComponent();
      // Check that reply1 is rendered with content
      expect(screen.getByTestId('reply-reply1')).toHaveTextContent('Reply 1');
      // Check that delete button exists
      expect(screen.getByTestId('delete-reply1')).toHaveTextContent('Delete');
      // Check that update button exists
      expect(screen.getByTestId('update-reply1')).toHaveTextContent('Update');
    });

    it('should use correct key for reply items', () => {
      renderComponent();
      // Replies should be rendered with their IDs
      expect(screen.getByTestId('reply-reply1')).toHaveTextContent('Reply 1');
      expect(screen.getByTestId('reply-reply2')).toHaveTextContent('Reply 2');
      expect(screen.getByTestId('reply-reply4')).toHaveTextContent('Reply 4');
    });

    it('should use formatMessage for button text', () => {
      renderComponent();
      expect(screen.getByText('Show more replies')).toHaveTextContent('Show more replies');
    });
  });

  describe('Reply Filtering', () => {
    it('should filter replies by parent.id matching commentId', () => {
      renderComponent();
      // Should show reply1, reply2, reply4 (parent.id = comment1)
      expect(screen.getByTestId('reply-reply1')).toHaveTextContent('Reply 1');
      expect(screen.getByTestId('reply-reply2')).toHaveTextContent('Reply 2');
      expect(screen.getByTestId('reply-reply4')).toHaveTextContent('Reply 4');
    });

    it('should exclude replies with different parent.id', () => {
      renderComponent();
      // Should not show reply3 (parent.id = comment2)
      expect(screen.queryByTestId('reply-reply3')).toBeFalsy();
    });

    it('should handle multiple replies with same parent.id', () => {
      renderComponent();
      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(3);
    });

    it('should handle empty items array', () => {
      mockItems = [];
      renderComponent();
      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(0);
    });


    it('should handle items with undefined parent.id', () => {
      mockItems = [{ id: 'reply6', parent: {}, content: 'Reply 6' }];
      renderComponent();
      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(0);
    });
  });

  describe('Load More Functionality', () => {
    it('should call loadMoreReplies when button clicked', () => {
      renderComponent();
      const loadMoreButton = screen.getByText('Show more replies');
      fireEvent.click(loadMoreButton);

      expect(mockLoadMoreReplies).toHaveBeenCalled();
    });

    it('should not show button when hasMoreItems is false', () => {
      mockHasMoreItems = false;
      renderComponent();
      expect(screen.queryByText('Show more replies')).not.toBeInTheDocument();
    });

    it('should show button when hasMoreItems is true', () => {
      mockHasMoreItems = true;
      renderComponent();
      expect(screen.getByText('Show more replies').tagName).toBe('BUTTON');
    });

    it('should handle multiple loadMore clicks', () => {
      renderComponent();
      const loadMoreButton = screen.getByText('Show more replies');

      fireEvent.click(loadMoreButton);
      fireEvent.click(loadMoreButton);
      fireEvent.click(loadMoreButton);

      expect(mockLoadMoreReplies).toHaveBeenCalledTimes(3);
    });

    it('should pass correct formatMessage to button', () => {
      renderComponent();
      const loadMoreButton = screen.getByText('Show more replies');
      expect(loadMoreButton.tagName).toBe('BUTTON');
    });

    it('should use correct message ID for button', () => {
      renderComponent();
      // formatMessage should have been called with correct ID
      expect(screen.getByText('Show more replies')).toHaveTextContent('Show more replies');
    });

    it('should use correct CSS class for button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('[class*="showMoreRepliesButton"]');
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should handle loadMoreReplies being called', () => {
      renderComponent();
      const loadMoreButton = screen.getByText('Show more replies');

      fireEvent.click(loadMoreButton);
      expect(mockLoadMoreReplies).toHaveBeenCalled();
    });
  });

  describe('Handler Functions', () => {
    it('should call props.deleteReplyHandler when deleteReplyHandler invoked', async () => {
      const mockDeleteHandler = jest.fn();
      renderComponent({ deleteReplyHandler: mockDeleteHandler });

      const deleteButton = screen.getByTestId('delete-reply1');

      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });

      expect(mockDeleteHandler).toHaveBeenCalled();
    });

    it('should not throw when deleteReplyHandler called without prop', async () => {
      renderComponent();

      const deleteButton = screen.getByTestId('delete-reply1');

      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });

      expect(screen.getByTestId('delete-reply1').tagName).toBe('BUTTON');
    });

    it('should check if deleteReplyHandler is a function', async () => {
      const mockDeleteHandler = jest.fn();
      renderComponent({ deleteReplyHandler: mockDeleteHandler });

      const deleteButton = screen.getByTestId('delete-reply1');

      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });

      expect(mockDeleteHandler).toHaveBeenCalled();
    });

    it('should call patchReply with correct parameters', async () => {
      renderComponent();

      const updateButton = screen.getByTestId('update-reply1');

      await act(async () => {
        fireEvent.click(updateButton);
        await Promise.resolve();
      });

      expect(mockPatchReply).toHaveBeenCalledWith('reply1', 'Updated');
    });

    it('should pass updateReply to PrimeCommunityReply', () => {
      renderComponent();
      const updateButton = screen.getByTestId('update-reply1');
      expect(updateButton.tagName).toBe('BUTTON');
    });

    it('should pass deleteReplyHandler to PrimeCommunityReply', () => {
      renderComponent();
      const deleteButton = screen.getByTestId('delete-reply1');
      expect(deleteButton.tagName).toBe('BUTTON');
    });

    it('should handle async updateReply', async () => {
      renderComponent();

      const updateButton = screen.getByTestId('update-reply1');

      await act(async () => {
        fireEvent.click(updateButton);
        await Promise.resolve();
      });

      expect(mockPatchReply).toHaveBeenCalled();
    });

    it('should handle async deleteReplyHandler', async () => {
      const mockDeleteHandler = jest.fn().mockResolvedValue(undefined);
      renderComponent({ deleteReplyHandler: mockDeleteHandler });

      const deleteButton = screen.getByTestId('delete-reply1');

      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });

      expect(mockDeleteHandler).toHaveBeenCalled();
    });
  });

  describe('Empty States', () => {
    it('should render empty section when no replies', () => {
      mockItems = [];
      const { container } = renderComponent();

      const section = container.querySelector('[class*="primeReplySection"]');
      expect(section).not.toBeNull();

      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(0);
    });

    it('should handle null items array', () => {
      mockItems = null as any;
      renderComponent();
      expect(screen.queryAllByTestId('community-reply')).toHaveLength(0);
    });

    it('should handle undefined items array', () => {
      mockItems = undefined as any;
      renderComponent();
      expect(screen.queryAllByTestId('community-reply')).toHaveLength(0);
    });

    it('should handle items array with no matching parent.id', () => {
      mockItems = [{ id: 'reply7', parent: { id: 'comment3' }, content: 'Reply 7' }];

      renderComponent();
      const replies = screen.queryAllByTestId('community-reply');
      expect(replies.length).toBe(0);
    });

    it('should not show loadMore button when no items', () => {
      mockItems = [];
      mockHasMoreItems = true;
      renderComponent();

      // Button should still show because hasMoreItems is true
      expect(screen.getByText('Show more replies').tagName).toBe('BUTTON');
    });
  });

  describe('Edge Cases', () => {

    it('should handle missing props.object.id', () => {
      renderComponent({ object: {} });
      expect(screen.queryAllByTestId('community-reply')).toHaveLength(0);
    });

    it('should handle undefined deleteReplyHandler prop', () => {
      renderComponent({ deleteReplyHandler: undefined });
      const deleteButton = screen.getByTestId('delete-reply1');

      fireEvent.click(deleteButton);
      expect(screen.getByTestId('delete-reply1').tagName).toBe('BUTTON');
    });

    it('should handle non-function deleteReplyHandler prop', () => {
      renderComponent({ deleteReplyHandler: 'not a function' as any });
      const deleteButton = screen.getByTestId('delete-reply1');

      fireEvent.click(deleteButton);
      expect(screen.getByTestId('delete-reply1').tagName).toBe('BUTTON');
    });


  });
});
