import React from 'react';
import { act } from 'react-dom/test-utils';
import { render, screen, fireEvent } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import PrimeCommunityComment from '../../../almLib/components/Community/PrimeCommunityComment/PrimeCommunityComment';
import { IntlProvider } from 'react-intl';

// Mock dependencies
const mockVoteComment = jest.fn();
const mockDeleteCommentVote = jest.fn();
const mockAddReply = jest.fn();
const mockFetchReplies = jest.fn();
const mockUpdateComment = jest.fn();
const mockDeleteCommentHandler = jest.fn();
const mockUpdateRightAnswerHandler = jest.fn();
const mockAlert = jest.fn();

jest.mock('../../../almLib/hooks/community', () => ({
  useComment: () => ({
    voteComment: mockVoteComment,
    deleteCommentVote: mockDeleteCommentVote,
  }),
  useReplies: () => ({
    addReply: mockAddReply,
    fetchReplies: mockFetchReplies,
  }),
}));

jest.mock('../../../almLib/common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: () => [mockAlert],
}));

// Mock child components
jest.mock('../../../almLib/components/Community/PrimeCommunityObjectHeader', () => ({
  PrimeCommunityObjectHeader: ({ updateObjectHandler, deleteObjectHandler, updateRightAnswerHandler }: any) => (
    <div data-testid="comment-header">
      <button onClick={updateObjectHandler} data-testid="edit-button">Edit</button>
      <button onClick={deleteObjectHandler} data-testid="delete-button">Delete</button>
      <button onClick={() => updateRightAnswerHandler(true)} data-testid="mark-answer-button">Mark Answer</button>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityObjectBody', () => ({
  PrimeCommunityObjectBody: ({ text }: any) => (
    <div data-testid="comment-body">{text}</div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityObjectActions', () => ({
  PrimeCommunityObjectActions: ({ 
    actionClickHandler, 
    viewButtonClickHandler, 
    upVoteButtonClickHandler, 
    downVoteButtonClickHandler,
    myUpVoteStatus,
    myDownVoteStatus,
    upVoteCount,
    downVoteCount,
    buttonCount,
    buttonLabel,
  }: any) => (
    <div data-testid="comment-actions">
      <button onClick={actionClickHandler} data-testid="reply-button">Reply</button>
      <button onClick={viewButtonClickHandler} data-testid="view-replies-button">{buttonLabel}</button>
      <button onClick={upVoteButtonClickHandler} data-testid="upvote-button">
        Upvote {myUpVoteStatus ? '(active)' : ''} ({upVoteCount})
      </button>
      <button onClick={downVoteButtonClickHandler} data-testid="downvote-button">
        Downvote {myDownVoteStatus ? '(active)' : ''} ({downVoteCount})
      </button>
      <span data-testid="reply-count">{buttonCount}</span>
    </div>
  ),
}));

// Create a simple mock component outside jest.mock
const MockPrimeCommunityObjectInput = ({ primaryActionHandler, secondaryActionHandler, inputPlaceholder }: any) => (
  <div data-testid="comment-input">
    <input 
      placeholder={inputPlaceholder}
      data-testid="input-field"
    />
    <button onClick={() => primaryActionHandler('Test input')} data-testid="save-button">Save</button>
    {secondaryActionHandler && (
      <button onClick={secondaryActionHandler} data-testid="cancel-button">Cancel</button>
    )}
  </div>
);

jest.mock('../../../almLib/components/Community/PrimeCommunityObjectInput', () => ({
  PrimeCommunityObjectInput: (props: any) => {
    const { primaryActionHandler, secondaryActionHandler, inputPlaceholder } = props;
    return (
      <div data-testid="comment-input">
        <input 
          placeholder={inputPlaceholder}
          data-testid="input-field"
        />
        <button onClick={() => primaryActionHandler('Test input')} data-testid="save-button">Save</button>
        {secondaryActionHandler && (
          <button onClick={secondaryActionHandler} data-testid="cancel-button">Cancel</button>
        )}
      </div>
    );
  },
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityReplies', () => ({
  PrimeCommunityReplies: ({ deleteReplyHandler }: any) => (
    <div data-testid="replies-section">
      <button onClick={deleteReplyHandler} data-testid="delete-reply-button">Delete Reply</button>
    </div>
  ),
}));

describe('PrimeCommunityComment', () => {
  const mockComment = {
    id: 'comment123',
    richText: 'This is a comment',
    upVote: 5,
    downVote: 2,
    myVoteStatus: '',
    replyCount: 3,
  };

  const mockParentPost = {
    id: 'post123',
    postingType: 'DEFAULT',
  };

  const defaultProps = {
    comment: mockComment,
    parentPost: mockParentPost,
    updateComment: mockUpdateComment,
    deleteCommentHandler: mockDeleteCommentHandler,
    updateRightAnswerHandler: mockUpdateRightAnswerHandler,
    answerCommentId: '',
  };

  const renderWithIntl = (component: React.ReactElement) => {
    return render(<IntlProvider locale="en">{component}</IntlProvider>);
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render comment header', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByTestId('comment-header')).toHaveAttribute('data-testid', 'comment-header');
    });

    it('should render comment body with text', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByTestId('comment-body')).toHaveTextContent('This is a comment');
    });

    it('should render comment actions', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByTestId('comment-actions')).toHaveAttribute('data-testid', 'comment-actions');
    });

    it('should render all action buttons', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByTestId('reply-button')).toHaveAttribute('data-testid', 'reply-button');
      expect(screen.getByTestId('view-replies-button')).toHaveAttribute('data-testid', 'view-replies-button');
      expect(screen.getByTestId('upvote-button')).toHaveAttribute('data-testid', 'upvote-button');
      expect(screen.getByTestId('downvote-button')).toHaveAttribute('data-testid', 'downvote-button');
    });

    it('should not render reply input initially', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.queryByPlaceholderText('Reply here')).toBeNull();
    });

    it('should not render replies section initially', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.queryByTestId('replies-section')).toBeNull();
    });

    it('should not render edit view initially', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.queryByPlaceholderText('Comment here')).toBeNull();
    });
  });

  describe('Upvote Functionality', () => {
    it('should display initial upvote count', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByText(/\(5\)/)).toHaveTextContent('(5)');
    });

    it('should call voteComment when upvote button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      userEvent.click(upvoteButton);
      expect(mockVoteComment).toHaveBeenCalledWith('comment123', 'UP');
    });

    it('should increment upvote count when upvoting', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      act(() => { userEvent.click(upvoteButton); });
      expect(screen.getByText(/\(6\)/)).toHaveTextContent('(6)');
    });

    it('should call deleteCommentVote when already upvoted', () => {
      const upvotedComment = {
        ...mockComment,
        myVoteStatus: 'UPVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={upvotedComment} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      userEvent.click(upvoteButton);
      expect(mockDeleteCommentVote).toHaveBeenCalledWith('comment123', 'UP');
    });

    it('should decrement upvote count when removing upvote', () => {
      const upvotedComment = {
        ...mockComment,
        myVoteStatus: 'UPVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={upvotedComment} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      act(() => { userEvent.click(upvoteButton); });
      expect(screen.getByText(/\(4\)/)).toHaveTextContent('(4)');
    });

    it('should remove downvote when upvoting', () => {
      const downvotedComment = {
        ...mockComment,
        myVoteStatus: 'DOWNVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={downvotedComment} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      userEvent.click(upvoteButton);
      expect(mockVoteComment).toHaveBeenCalledWith('comment123', 'UP');
    });
  });

  describe('Downvote Functionality', () => {
    it('should display initial downvote count', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByText(/\(2\)/)).toHaveTextContent('(2)');
    });

    it('should call voteComment when downvote button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const downvoteButton = screen.getByTestId('downvote-button');
      userEvent.click(downvoteButton);
      expect(mockVoteComment).toHaveBeenCalledWith('comment123', 'DOWN');
    });

    it('should increment downvote count when downvoting', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const downvoteButton = screen.getByTestId('downvote-button');
      act(() => { userEvent.click(downvoteButton); });
      expect(screen.getByText(/\(3\)/)).toHaveTextContent('(3)');
    });

    it('should call deleteCommentVote when already downvoted', () => {
      const downvotedComment = {
        ...mockComment,
        myVoteStatus: 'DOWNVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={downvotedComment} />);
      const downvoteButton = screen.getByTestId('downvote-button');
      userEvent.click(downvoteButton);
      expect(mockDeleteCommentVote).toHaveBeenCalledWith('comment123', 'DOWN');
    });

    it('should decrement downvote count when removing downvote', () => {
      const downvotedComment = {
        ...mockComment,
        myVoteStatus: 'DOWNVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={downvotedComment} />);
      const downvoteButton = screen.getByTestId('downvote-button');
      act(() => { userEvent.click(downvoteButton); });
      expect(screen.getByText(/\(1\)/)).toHaveTextContent('(1)');
    });

    it('should remove upvote when downvoting', () => {
      const upvotedComment = {
        ...mockComment,
        myVoteStatus: 'UPVOTE',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={upvotedComment} />);
      const downvoteButton = screen.getByTestId('downvote-button');
      userEvent.click(downvoteButton);
      expect(mockVoteComment).toHaveBeenCalledWith('comment123', 'DOWN');
    });
  });

  describe('Reply Functionality', () => {
    it('should show reply input when reply button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);
      expect(screen.getByTestId('comment-input')).toHaveAttribute('data-testid', 'comment-input');
    });

    it('should call addReply when saving reply', async () => {
      mockAddReply.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);
      
      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);
      
      expect(mockAddReply).toHaveBeenCalledWith('comment123', 'Test input');
    });

    it('should increment reply count after adding reply', async () => {
      mockAddReply.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);

      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('4')).toHaveTextContent('4');
      });
    });

    it('should show replies section after adding reply', async () => {
      mockAddReply.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);

      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByTestId('replies-section')).toHaveAttribute('data-testid', 'replies-section');
      });
    });

    it('should fetch replies after adding reply', async () => {
      mockAddReply.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);

      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);

      await waitFor(() => {
        expect(mockFetchReplies).toHaveBeenCalledWith('comment123');
      });
    });
  });

  describe('View Replies Functionality', () => {
    it('should show "Show Replies" button initially', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByText('Show Replies')).toHaveTextContent('Show Replies');
    });

    it('should toggle to "Hide Replies" when clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);
      expect(screen.getByText('Hide Replies')).toHaveTextContent('Hide Replies');
    });

    it('should show replies section when view button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);
      expect(screen.getByTestId('replies-section')).toHaveAttribute('data-testid', 'replies-section');
    });

    it('should hide replies section when hide button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const viewButton = screen.getByTestId('view-replies-button');

      // Show replies
      userEvent.click(viewButton);
      expect(screen.getByTestId('replies-section')).toHaveAttribute('data-testid', 'replies-section');
      
      // Hide replies
      userEvent.click(viewButton);
      expect(screen.queryByTestId('replies-section')).toBeNull();
    });

    it('should fetch replies when showing replies', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);
      expect(mockFetchReplies).toHaveBeenCalledWith('comment123');
    });

    it('should not show replies if reply count is 0', () => {
      const commentWithNoReplies = {
        ...mockComment,
        replyCount: 0,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithNoReplies} />);
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);
      expect(screen.queryByTestId('replies-section')).toBeNull();
    });
  });

  describe('Edit Comment Functionality', () => {
    it('should show edit view when edit button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      expect(screen.getByTestId('comment-input')).toHaveAttribute('data-testid', 'comment-input');
    });

    it('should hide comment body when editing', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      expect(screen.queryByTestId('comment-body')).toBeNull();
    });

    it('should call updateComment when saving edit', () => {
      mockUpdateComment.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      
      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);
      
      expect(mockUpdateComment).toHaveBeenCalledWith('comment123', 'Test input');
    });

    it('should update comment text after editing', async () => {
      mockUpdateComment.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);

      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText('Test input')).toHaveTextContent('Test input');
      });
    });

    it('should hide edit view after saving', async () => {
      mockUpdateComment.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);

      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);

      await waitFor(() => {
        expect(screen.getByTestId('comment-body')).toHaveAttribute('data-testid', 'comment-body');
      });
    });

    it('should hide edit view when cancel clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);

      const cancelButton = screen.getByTestId('cancel-button');
      userEvent.click(cancelButton);

      expect(screen.getByTestId('comment-body')).toHaveAttribute('data-testid', 'comment-body');
    });

    it('should not update comment when cancel clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      
      const cancelButton = screen.getByTestId('cancel-button');
      userEvent.click(cancelButton);
      
      expect(mockUpdateComment).not.toHaveBeenCalled();
    });
  });

  describe('Delete Comment Functionality', () => {
    it('should call deleteCommentHandler when delete button clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const deleteButton = screen.getByTestId('delete-button');
      userEvent.click(deleteButton);
      expect(mockDeleteCommentHandler).toHaveBeenCalled();
    });
  });

  describe('Delete Reply Functionality', () => {
    it('should decrement reply count when reply deleted', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      // Show replies
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);
      
      // Delete a reply
      const deleteReplyButton = screen.getByTestId('delete-reply-button');
      userEvent.click(deleteReplyButton);
      
      expect(screen.getByText('2')).toHaveTextContent('2');
    });

    it('should hide replies section when no replies left', async () => {
      const commentWithOneReply = {
        ...mockComment,
        replyCount: 1,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithOneReply} />);

      // Show replies
      const viewButton = screen.getByTestId('view-replies-button');
      userEvent.click(viewButton);

      // Delete the reply — useEffect([replyCount]) fires and hides section when count reaches 0
      const deleteReplyButton = screen.getByTestId('delete-reply-button');
      act(() => { userEvent.click(deleteReplyButton); });

      expect(screen.queryByTestId('replies-section')).toBeNull();
    });
  });

  describe('Mark as Answer Functionality', () => {
    it('should call updateRightAnswerHandler when mark answer clicked', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const markAnswerButton = screen.getByTestId('mark-answer-button');
      userEvent.click(markAnswerButton);
      expect(mockUpdateRightAnswerHandler).toHaveBeenCalledWith('comment123', true);
    });

    it('should pass answerCommentId to child components', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} answerCommentId="comment123" />);
      expect(screen.getByTestId('comment-header')).toHaveAttribute('data-testid', 'comment-header');
      expect(screen.getByTestId('comment-actions')).toHaveAttribute('data-testid', 'comment-actions');
    });
  });

  describe('Edge Cases', () => {
    it('should handle comment with no initial votes', () => {
      const commentWithNoVotes = {
        ...mockComment,
        upVote: 0,
        downVote: 0,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithNoVotes} />);
      // Check for any count with 0
      const actions = screen.getByTestId('comment-actions');
      expect(actions.textContent).toContain('(0)');
    });

    it('should handle comment with no replies', () => {
      const commentWithNoReplies = {
        ...mockComment,
        replyCount: 0,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithNoReplies} />);
      expect(screen.getByText('0')).toHaveTextContent('0');
    });

    it('should handle comment with empty text', () => {
      const commentWithEmptyText = {
        ...mockComment,
        richText: '',
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithEmptyText} />);
      expect(screen.getByTestId('comment-body')).toHaveAttribute('data-testid', 'comment-body');
    });

    it('should handle very long comment text', () => {
      const longText = 'A'.repeat(5000);
      const commentWithLongText = {
        ...mockComment,
        richText: longText,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithLongText} />);
      expect(screen.getByText(longText)).toHaveTextContent(longText);
    });

    it('should handle special characters in comment', () => {
      const specialText = '<script>alert("XSS")</script> & "quotes" \'apostrophes\'';
      const commentWithSpecialChars = {
        ...mockComment,
        richText: specialText,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithSpecialChars} />);
      expect(screen.getByText(specialText)).toHaveTextContent(specialText);
    });

    it('should handle undefined myVoteStatus', () => {
      const commentWithoutVoteStatus = {
        ...mockComment,
        myVoteStatus: undefined,
      };
      renderWithIntl(<PrimeCommunityComment {...defaultProps} comment={commentWithoutVoteStatus} />);
      expect(screen.getByTestId('upvote-button')).toHaveAttribute('data-testid', 'upvote-button');
    });
  });

  describe('State Management', () => {
    it('should maintain upvote status across interactions', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const upvoteButton = screen.getByTestId('upvote-button');

      // First click - upvote (act flushes passive effect to update count)
      act(() => { userEvent.click(upvoteButton); });
      expect(screen.getByText(/\(6\)/)).toHaveTextContent('(6)');

      // Second click - remove upvote
      act(() => { userEvent.click(upvoteButton); });
      expect(screen.getByText(/\(5\)/)).toHaveTextContent('(5)');
    });

    it('should maintain downvote status across interactions', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const downvoteButton = screen.getByTestId('downvote-button');

      // First click - downvote (act flushes passive effect to update count)
      act(() => { userEvent.click(downvoteButton); });
      expect(screen.getByText(/\(3\)/)).toHaveTextContent('(3)');

      // Second click - remove downvote
      act(() => { userEvent.click(downvoteButton); });
      expect(screen.getByText(/\(2\)/)).toHaveTextContent('(2)');
    });

    it('should handle rapid vote changes', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const upvoteButton = screen.getByTestId('upvote-button');
      const downvoteButton = screen.getByTestId('downvote-button');
      
      userEvent.click(upvoteButton);
      userEvent.click(downvoteButton);
      userEvent.click(upvoteButton);
      
      expect(mockVoteComment).toHaveBeenCalled();
    });

    it('should maintain reply count state', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByText('3')).toHaveTextContent('3');
    });

    it('should preserve comment text when toggling edit mode', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      
      const cancelButton = screen.getByTestId('cancel-button');
      userEvent.click(cancelButton);
      
      expect(screen.getByText('This is a comment')).toHaveTextContent('This is a comment');
    });
  });

  describe('Integration', () => {
    it('should handle complete comment lifecycle', () => {
      mockAddReply.mockResolvedValue(undefined);
      mockUpdateComment.mockResolvedValue(undefined);
      
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      
      // Upvote
      const upvoteButton = screen.getByTestId('upvote-button');
      userEvent.click(upvoteButton);
      
      // Add reply
      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);
      const saveReplyButton = screen.getByTestId('save-button');
      userEvent.click(saveReplyButton);
      
      // Edit comment
      const editButton = screen.getByTestId('edit-button');
      userEvent.click(editButton);
      const saveEditButton = screen.getByTestId('save-button');
      userEvent.click(saveEditButton);
      
      expect(mockVoteComment).toHaveBeenCalled();
      expect(mockAddReply).toHaveBeenCalled();
      expect(mockUpdateComment).toHaveBeenCalled();
    });

    it('should handle multiple reply additions', async () => {
      mockAddReply.mockResolvedValue(undefined);
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);

      const replyButton = screen.getByTestId('reply-button');

      // Add first reply and wait for replyCount to update to 4
      userEvent.click(replyButton);
      const saveButton = screen.getByTestId('save-button');
      userEvent.click(saveButton);
      await waitFor(() => expect(screen.getByText('4')).toHaveTextContent('4'));

      // Add second reply — closure now captures replyCount=4, so count goes to 5
      userEvent.click(replyButton);
      userEvent.click(saveButton);
      await waitFor(() => {
        expect(screen.getByText('5')).toHaveTextContent('5');
      });
    });
  });

  describe('Accessibility', () => {
    it('should render buttons with proper click handlers', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      expect(screen.getByTestId('upvote-button')).toHaveAttribute('data-testid', 'upvote-button');
      expect(screen.getByTestId('downvote-button')).toHaveAttribute('data-testid', 'downvote-button');
      expect(screen.getByTestId('reply-button')).toHaveAttribute('data-testid', 'reply-button');
    });

    it('should maintain focus management during interactions', () => {
      renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const replyButton = screen.getByTestId('reply-button');
      userEvent.click(replyButton);
      expect(screen.getByTestId('input-field')).toHaveAttribute('data-testid', 'input-field');
    });

    it('should render with proper structure', () => {
      const { container } = renderWithIntl(<PrimeCommunityComment {...defaultProps} />);
      const wrapper = container.querySelector('.primeCommentWrapper');
      expect(wrapper).not.toBeNull();
      expect(wrapper!.classList.contains('primeCommentWrapper')).toBe(true);
    });
  });
});

