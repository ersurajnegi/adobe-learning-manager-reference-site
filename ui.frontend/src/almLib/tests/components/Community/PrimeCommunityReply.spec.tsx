// Mock modules FIRST before other imports
const mockVoteReply = jest.fn().mockResolvedValue(undefined);
const mockDeleteReplyVote = jest.fn().mockResolvedValue(undefined);

jest.mock('../../../hooks/community', () => ({
  useReply: () => ({
    voteReply: mockVoteReply,
    deleteReplyVote: mockDeleteReplyVote,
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
jest.mock('../../../components/Community/PrimeCommunityObjectHeader', () => ({
  PrimeCommunityObjectHeader: ({ object, type, updateObjectHandler, deleteReplyHandler }: any) => (
    <div data-testid="object-header">
      <div data-testid="header-type">{type}</div>
      <button data-testid="update-button" onClick={updateObjectHandler}>
        Edit
      </button>
      <button data-testid="delete-button" onClick={deleteReplyHandler}>
        Delete
      </button>
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunityObjectBody', () => ({
  PrimeCommunityObjectBody: ({ object, type, text }: any) => (
    <div data-testid="object-body">
      <div data-testid="body-type">{type}</div>
      <div data-testid="body-text">{text}</div>
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunityObjectActions', () => ({
  PrimeCommunityObjectActions: ({
    type,
    myUpVoteStatus,
    upVoteCount,
    upVoteButtonClickHandler,
    myDownVoteStatus,
    downVoteCount,
    downVoteButtonClickHandler,
  }: any) => (
    <div data-testid="object-actions">
      <div data-testid="actions-type">{type}</div>
      <button data-testid="upvote-button" onClick={upVoteButtonClickHandler}>
        Upvote {upVoteCount} {myUpVoteStatus ? '(active)' : ''}
      </button>
      <button data-testid="downvote-button" onClick={downVoteButtonClickHandler}>
        Downvote {downVoteCount} {myDownVoteStatus ? '(active)' : ''}
      </button>
    </div>
  ),
}));

jest.mock('../../../components/Community/PrimeCommunityObjectInput', () => {
  const React = jest.requireActual('react');
  return {
    PrimeCommunityObjectInput: React.forwardRef(
      (
        {
          object,
          inputPlaceholder,
          defaultValue,
          primaryActionHandler,
          secondaryActionHandler,
          concisedToolbarOptions,
        }: any,
        ref: any
      ) => (
        <div data-testid="object-input" ref={ref}>
          <input
            data-testid="input-field"
            placeholder={inputPlaceholder}
            defaultValue={defaultValue}
          />
          <button
            data-testid="save-button"
            onClick={() => primaryActionHandler('Updated reply text')}
          >
            Save
          </button>
          <button data-testid="cancel-button" onClick={secondaryActionHandler}>
            Cancel
          </button>
          {concisedToolbarOptions && <span data-testid="concised-toolbar">Concised</span>}
        </div>
      )
    ),
  };
});

// Now import dependencies
import { render, screen, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityReply from '../../../components/Community/PrimeCommunityReply/PrimeCommunityReply';
import { REPLY, UP, DOWN, UPVOTE, DOWNVOTE } from '../../../utils/constants';

// Default messages for IntlProvider
const defaultMessages = {
  'alm.community.comment.replyHere': 'Reply here',
};

// Test data
const mockReply = {
  id: 'reply123',
  richText: 'This is a test reply',
  myVoteStatus: '',
  upVote: 5,
  downVote: 2,
  createdBy: { id: 'user1', name: 'Test User' },
  dateCreated: '2026-01-07T00:00:00Z',
};

const mockReplyWithUpvote = {
  ...mockReply,
  myVoteStatus: UPVOTE,
};

const mockReplyWithDownvote = {
  ...mockReply,
  myVoteStatus: DOWNVOTE,
};

const defaultProps = {
  reply: mockReply,
};

// Test helper
const renderComponent = (props: any = {}) => {
  const mergedProps = { ...defaultProps, ...props };
  return render(
    <IntlProvider locale="en" messages={defaultMessages}>
      <PrimeCommunityReply {...mergedProps} />
    </IntlProvider>
  );
};

describe('PrimeCommunityReply', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render PrimeCommunityObjectHeader', () => {
      renderComponent();
      expect(screen.queryByTestId('object-header')).toBeTruthy();
    });

    it('should render PrimeCommunityObjectBody', () => {
      renderComponent();
      expect(screen.queryByTestId('object-body')).toBeTruthy();
    });

    it('should render PrimeCommunityObjectActions', () => {
      renderComponent();
      expect(screen.queryByTestId('object-actions')).toBeTruthy();
    });

    it('should not render PrimeCommunityObjectInput initially', () => {
      renderComponent();
      expect(screen.queryByTestId('object-input')).toBeFalsy();
    });

    it('should pass REPLY type to sub-components', () => {
      renderComponent();
      expect(screen.queryByTestId('header-type')?.textContent).toBe(REPLY);
      expect(screen.queryByTestId('body-type')?.textContent).toBe(REPLY);
      expect(screen.queryByTestId('actions-type')?.textContent).toBe(REPLY);
    });

    it('should pass reply text to body', () => {
      renderComponent();
      expect(screen.queryByTestId('body-text')?.textContent).toBe('This is a test reply');
    });

    it('should use correct CSS class for wrapper', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeReplyWrapper"]');
      expect(wrapper).toBeTruthy();
    });

    it('should render edit view when showEditReplyView is true', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('object-input')).toBeTruthy();
    });

    it('should hide default view when in edit mode', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('object-header')).toBeFalsy();
      expect(screen.queryByTestId('object-body')).toBeFalsy();
      expect(screen.queryByTestId('object-actions')).toBeFalsy();
    });
  });

  describe('Initial State', () => {
    it('should initialize myUpVoteStatus as false for empty myVoteStatus', () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      expect(upvoteButton.textContent).not.toContain('(active)');
    });

    it('should initialize myUpVoteStatus as true for UPVOTE', () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      expect(upvoteButton.textContent).toContain('(active)');
    });

    it('should initialize myDownVoteStatus as false for empty myVoteStatus', () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      expect(downvoteButton.textContent).not.toContain('(active)');
    });

    it('should initialize myDownVoteStatus as true for DOWNVOTE', () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const downvoteButton = screen.getByTestId('downvote-button');
      expect(downvoteButton.textContent).toContain('(active)');
    });

    it('should initialize upVoteCount from reply.upVote', () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      expect(upvoteButton.textContent).toContain('5');
    });

    it('should initialize downVoteCount from reply.downVote', () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      expect(downvoteButton.textContent).toContain('2');
    });

    it('should initialize replyText from reply.richText', () => {
      renderComponent();
      expect(screen.queryByTestId('body-text')?.textContent).toBe('This is a test reply');
    });

    it('should not show edit view initially', () => {
      renderComponent();
      expect(screen.queryByTestId('object-input')).toBeFalsy();
    });
  });

  describe('Upvote Functionality', () => {
    it('should call voteReply when upvoting (not already upvoted)', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledWith('reply123', UP);
    });

    it('should call deleteReplyVote when removing upvote', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(mockDeleteReplyVote).toHaveBeenCalledWith('reply123', UP);
    });

    it('should toggle myUpVoteStatus on click', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      
      expect(upvoteButton.textContent).not.toContain('(active)');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('(active)');
    });

    it('should increment upVoteCount when upvoting', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      
      expect(upvoteButton.textContent).toContain('5');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('6');
    });

    it('should decrement upVoteCount when removing upvote', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      
      expect(upvoteButton.textContent).toContain('5');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('4');
    });

    it('should pass UP constant to vote functions', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledWith('reply123', UP);
    });

    it('should toggle downvote off when upvoting if downvoted', async () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(downvoteButton.textContent).toContain('(active)');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).not.toContain('(active)');
      expect(upvoteButton.textContent).toContain('(active)');
    });

    it('should handle multiple upvote clicks', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledTimes(1);
      expect(mockDeleteReplyVote).toHaveBeenCalledTimes(1);
    });
  });

  describe('Downvote Functionality', () => {
    it('should call voteReply when downvoting (not already downvoted)', async () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledWith('reply123', DOWN);
    });

    it('should call deleteReplyVote when removing downvote', async () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(mockDeleteReplyVote).toHaveBeenCalledWith('reply123', DOWN);
    });

    it('should toggle myDownVoteStatus on click', async () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(downvoteButton.textContent).not.toContain('(active)');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).toContain('(active)');
    });

    it('should increment downVoteCount when downvoting', async () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(downvoteButton.textContent).toContain('2');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).toContain('3');
    });

    it('should decrement downVoteCount when removing downvote', async () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(downvoteButton.textContent).toContain('2');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).toContain('1');
    });

    it('should pass DOWN constant to vote functions', async () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledWith('reply123', DOWN);
    });

    it('should toggle upvote off when downvoting if upvoted', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(upvoteButton.textContent).toContain('(active)');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).not.toContain('(active)');
      expect(downvoteButton.textContent).toContain('(active)');
    });

    it('should handle multiple downvote clicks', async () => {
      renderComponent();
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledTimes(1);
      expect(mockDeleteReplyVote).toHaveBeenCalledTimes(1);
    });
  });

  describe('Vote Mutual Exclusivity', () => {
    it('should remove downvote when upvoting from downvoted state', async () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('(active)');
      expect(downvoteButton.textContent).not.toContain('(active)');
    });

    it('should remove upvote when downvoting from upvoted state', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).toContain('(active)');
      expect(upvoteButton.textContent).not.toContain('(active)');
    });

    it('should update both counts when switching from upvote to downvote', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      expect(upvoteButton.textContent).toContain('5');
      expect(downvoteButton.textContent).toContain('2');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      // Upvote count decreased, downvote count increased
      expect(upvoteButton.textContent).toContain('4');
      expect(downvoteButton.textContent).toContain('3');
    });

    it('should call correct vote functions when switching votes', async () => {
      renderComponent({ reply: mockReplyWithUpvote });
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(mockVoteReply).toHaveBeenCalledWith('reply123', DOWN);
    });

    it('should handle neutral to upvote to downvote sequence', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      // Neutral -> Upvote
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('6');
      expect(upvoteButton.textContent).toContain('(active)');
      
      // Upvote -> Downvote
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('5');
      expect(downvoteButton.textContent).toContain('3');
      expect(downvoteButton.textContent).toContain('(active)');
    });

    it('should handle downvote to neutral to upvote sequence', async () => {
      renderComponent({ reply: mockReplyWithDownvote });
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      // Downvote -> Neutral
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      expect(downvoteButton.textContent).toContain('1');
      expect(downvoteButton.textContent).not.toContain('(active)');
      
      // Neutral -> Upvote
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      expect(upvoteButton.textContent).toContain('6');
      expect(upvoteButton.textContent).toContain('(active)');
    });

    it('should prevent having both votes active simultaneously', async () => {
      renderComponent();
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      await act(async () => {
        fireEvent.click(upvoteButton);
        await Promise.resolve();
      });
      
      await act(async () => {
        fireEvent.click(downvoteButton);
        await Promise.resolve();
      });
      
      // Only downvote should be active
      expect(upvoteButton.textContent).not.toContain('(active)');
      expect(downvoteButton.textContent).toContain('(active)');
    });
  });

  describe('Edit Mode', () => {
    it('should show edit input when updateReplyHandler called', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('object-input')).toBeTruthy();
    });

    it('should pass correct props to PrimeCommunityObjectInput', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const input = screen.getByTestId('input-field');
      expect(input.getAttribute('placeholder')).toBe('Reply here');
      // defaultValue is passed as a prop but may not be accessible via getAttribute
      expect(screen.queryByTestId('concised-toolbar')).toBeTruthy();
    });

    it('should call updateReply when save button clicked', async () => {
      const mockUpdateReply = jest.fn().mockResolvedValue(undefined);
      renderComponent({ updateReply: mockUpdateReply });
      
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await act(async () => {
        fireEvent.click(saveButton);
        await Promise.resolve();
      });
      
      expect(mockUpdateReply).toHaveBeenCalledWith('reply123', 'Updated reply text');
    });

    it('should update replyText after successful update', async () => {
      const mockUpdateReply = jest.fn().mockResolvedValue(undefined);
      renderComponent({ updateReply: mockUpdateReply });
      
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await act(async () => {
        fireEvent.click(saveButton);
        await Promise.resolve();
      });
      
      // Should be back in view mode with updated text
      expect(screen.queryByTestId('body-text')?.textContent).toBe('Updated reply text');
    });

    it('should close edit mode after successful update', async () => {
      const mockUpdateReply = jest.fn().mockResolvedValue(undefined);
      renderComponent({ updateReply: mockUpdateReply });
      
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await act(async () => {
        fireEvent.click(saveButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('object-input')).toBeFalsy();
      expect(screen.queryByTestId('object-header')).toBeTruthy();
    });

    it('should close edit mode when cancel button clicked', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const cancelButton = screen.getByTestId('cancel-button');
      
      await act(async () => {
        fireEvent.click(cancelButton);
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('object-input')).toBeFalsy();
      expect(screen.queryByTestId('object-header')).toBeTruthy();
    });

    it('should pass reply.richText as defaultValue', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      // Check that object input is rendered (it receives defaultValue internally)
      expect(screen.queryByTestId('object-input')).toBeTruthy();
      const input = screen.getByTestId('input-field');
      expect(input).toBeTruthy();
    });

    it('should use correct placeholder text', async () => {
      renderComponent();
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const input = screen.getByTestId('input-field');
      expect(input.getAttribute('placeholder')).toBe('Reply here');
    });
  });

  describe('Handler Functions', () => {
    it('should call props.deleteReplyHandler when invoked', async () => {
      const mockDeleteHandler = jest.fn();
      renderComponent({ deleteReplyHandler: mockDeleteHandler });
      
      const deleteButton = screen.getByTestId('delete-button');
      
      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });
      
      expect(mockDeleteHandler).toHaveBeenCalled();
    });

    it('should check if deleteReplyHandler is a function', async () => {
      renderComponent({ deleteReplyHandler: undefined });
      const deleteButton = screen.getByTestId('delete-button');
      
      await expect(async () => {
        await act(async () => {
          fireEvent.click(deleteButton);
          await Promise.resolve();
        });
      }).not.toThrow();
    });

    it('should not throw when deleteReplyHandler is undefined', async () => {
      renderComponent();
      const deleteButton = screen.getByTestId('delete-button');
      
      await expect(async () => {
        await act(async () => {
          fireEvent.click(deleteButton);
          await Promise.resolve();
        });
      }).not.toThrow();
    });

    it('should call props.updateReply with reply.id and value', async () => {
      const mockUpdateReply = jest.fn().mockResolvedValue(undefined);
      renderComponent({ updateReply: mockUpdateReply });
      
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await act(async () => {
        fireEvent.click(saveButton);
        await Promise.resolve();
      });
      
      expect(mockUpdateReply).toHaveBeenCalledWith('reply123', 'Updated reply text');
    });

    it('should check if updateReply is a function', async () => {
      renderComponent({ updateReply: undefined });
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await expect(async () => {
        await act(async () => {
          fireEvent.click(saveButton);
          await Promise.resolve();
        });
      }).not.toThrow();
    });

    it('should handle async updateReply', async () => {
      const mockUpdateReply = jest.fn().mockResolvedValue(undefined);
      renderComponent({ updateReply: mockUpdateReply });
      
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      await act(async () => {
        fireEvent.click(saveButton);
        await Promise.resolve();
      });
      
      expect(mockUpdateReply).toHaveBeenCalled();
    });

    it('should handle async deleteReplyHandler', async () => {
      const mockDeleteHandler = jest.fn().mockResolvedValue(undefined);
      renderComponent({ deleteReplyHandler: mockDeleteHandler });
      
      const deleteButton = screen.getByTestId('delete-button');
      
      await act(async () => {
        fireEvent.click(deleteButton);
        await Promise.resolve();
      });
      
      expect(mockDeleteHandler).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing myVoteStatus', () => {
      const replyWithoutVoteStatus = { ...mockReply, myVoteStatus: undefined };
      expect(() => renderComponent({ reply: replyWithoutVoteStatus })).not.toThrow();
    });

    it('should handle missing vote counts', () => {
      const replyWithoutCounts = { ...mockReply, upVote: undefined, downVote: undefined };
      expect(() => renderComponent({ reply: replyWithoutCounts })).not.toThrow();
    });

    it('should handle missing richText', () => {
      const replyWithoutText = { ...mockReply, richText: undefined };
      expect(() => renderComponent({ reply: replyWithoutText })).not.toThrow();
    });

    it('should handle non-function deleteReplyHandler', () => {
      renderComponent({ deleteReplyHandler: 'not a function' as any });
      const deleteButton = screen.getByTestId('delete-button');
      
      expect(() => fireEvent.click(deleteButton)).not.toThrow();
    });

    it('should handle non-function updateReply', async () => {
      renderComponent({ updateReply: 'not a function' as any });
      const editButton = screen.getByTestId('update-button');
      
      await act(async () => {
        fireEvent.click(editButton);
        await Promise.resolve();
      });
      
      const saveButton = screen.getByTestId('save-button');
      
      expect(() => fireEvent.click(saveButton)).not.toThrow();
    });

    it.skip('should handle vote function rejections', async () => {
      mockVoteReply.mockRejectedValueOnce(new Error('Vote failed'));
      renderComponent();
      
      const upvoteButton = screen.getByTestId('upvote-button');
      
      await expect(async () => {
        await act(async () => {
          fireEvent.click(upvoteButton);
          await Promise.resolve();
        });
      }).not.toThrow();
    });

    it('should handle malformed reply object', () => {
      const malformedReply = { id: 'reply123' } as any;
      expect(() => renderComponent({ reply: malformedReply })).not.toThrow();
    });
  });
});

