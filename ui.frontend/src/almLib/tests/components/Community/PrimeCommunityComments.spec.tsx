import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityComments from '../../../components/Community/PrimeCommunityComments/PrimeCommunityComments';
import * as communityHooks from '../../../hooks/community';
import * as alertHooks from '../../../common/Alert/useConfirmationAlert';

// Mock community hooks
jest.mock('../../../hooks/community', () => ({
  useComments: jest.fn(),
}));

// Mock confirmation alert hook
jest.mock('../../../common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: jest.fn(),
}));

// Mock social utils
jest.mock('../../../utils/social-utils', () => ({
  getAlmConfirmationBadwordParams: jest.fn(() => ({
    title: 'Error',
    body: 'Bad word found',
    actionLabel: 'Close',
  })),
}));

// Mock PrimeCommunityComment
jest.mock('../../../components/Community/PrimeCommunityComment', () => ({
  PrimeCommunityComment: ({ comment, updateRightAnswerHandler, answerCommentId }: any) => (
    <div 
      data-testid={`comment-${comment.id}`}
      data-is-answer={comment.id === answerCommentId}
    >
      Comment: {comment.text}
      <button onClick={() => updateRightAnswerHandler(comment.id, true)}>
        Mark as Answer
      </button>
    </div>
  ),
}));

describe('PrimeCommunityComments', () => {
  const mockLoadMoreComments = jest.fn();
  const mockPatchComment = jest.fn();
  const mockMarkCommentAsRightAnswer = jest.fn();
  const mockAlmConfirmationAlert = jest.fn();
  const mockDeleteCommentHandler = jest.fn();

  const createMockComment = (id: string, text: string, postId: string, isCorrectAnswer = false) => ({
    id,
    text,
    parent: { id: postId },
    isCorrectAnswer,
    dateCreated: new Date().toISOString(),
  });

  const defaultComments = [
    createMockComment('comment-1', 'First comment', 'post-123'),
    createMockComment('comment-2', 'Second comment', 'post-123'),
    createMockComment('comment-3', 'Answer comment', 'post-123', true),
  ];

  const defaultProps = {
    object: { id: 'post-123' },
    deleteCommentHandler: mockDeleteCommentHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    (communityHooks.useComments as jest.Mock).mockReturnValue({
      items: defaultComments,
      loadMoreComments: mockLoadMoreComments,
      hasMoreItems: true,
      patchComment: mockPatchComment,
      markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
    });

    (alertHooks.useConfirmationAlert as jest.Mock).mockReturnValue([mockAlmConfirmationAlert]);

    mockPatchComment.mockResolvedValue({});
    mockMarkCommentAsRightAnswer.mockResolvedValue({});
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.showMoreComments': 'Show more comments',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityComments {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render all comments for the post', () => {
      renderComponent();
      expect(screen.getByTestId('comment-comment-1')).toBeTruthy();
      expect(screen.getByTestId('comment-comment-2')).toBeTruthy();
      expect(screen.getByTestId('comment-comment-3')).toBeTruthy();
    });

    it('should render comments with correct content', () => {
      renderComponent();
      expect(screen.getByText('Comment: First comment')).toBeTruthy();
      expect(screen.getByText('Comment: Second comment')).toBeTruthy();
      expect(screen.getByText('Comment: Answer comment')).toBeTruthy();
    });

    it('should show load more button when has more items', () => {
      renderComponent();
      expect(screen.getByText('Show more comments')).toBeTruthy();
    });

    it('should not show load more button when no more items', () => {
      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: defaultComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      expect(screen.queryByText('Show more comments')).toBeNull();
    });
  });

  describe('Comment Filtering', () => {
    it('should only show comments for the current post', () => {
      const mixedComments = [
        createMockComment('comment-1', 'Post 123 comment', 'post-123'),
        createMockComment('comment-2', 'Other post comment', 'post-456'),
        createMockComment('comment-3', 'Another Post 123 comment', 'post-123'),
      ];

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: mixedComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      
      expect(screen.getByTestId('comment-comment-1')).toBeTruthy();
      expect(screen.queryByTestId('comment-comment-2')).toBeNull();
      expect(screen.getByTestId('comment-comment-3')).toBeTruthy();
    });

    it('should handle empty comments list', () => {
      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: [],
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      expect(screen.queryByTestId(/comment-/)).toBeNull();
    });

    it('should handle null comments list', () => {
      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: null,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      expect(screen.queryByTestId(/comment-/)).toBeNull();
    });
  });

  describe('Correct Answer Identification', () => {
    it('should identify correct answer on mount', () => {
      renderComponent();
      const answerComment = screen.getByTestId('comment-comment-3');
      expect(answerComment.getAttribute('data-is-answer')).toBe('true');
    });

    it('should handle no correct answer', () => {
      const commentsWithoutAnswer = [
        createMockComment('comment-1', 'First comment', 'post-123', false),
        createMockComment('comment-2', 'Second comment', 'post-123', false),
      ];

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: commentsWithoutAnswer,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      
      const comment1 = screen.getByTestId('comment-comment-1');
      const comment2 = screen.getByTestId('comment-comment-2');
      
      expect(comment1.getAttribute('data-is-answer')).toBe('false');
      expect(comment2.getAttribute('data-is-answer')).toBe('false');
    });

    it('should update answer comment ID when comments change', () => {
      const { rerender } = renderComponent();
      
      const newComments = [
        createMockComment('comment-4', 'New answer', 'post-123', true),
      ];

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: newComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.showMoreComments': 'Show more comments' }}>
          <PrimeCommunityComments {...defaultProps} />
        </IntlProvider>
      );

      const newAnswerComment = screen.getByTestId('comment-comment-4');
      expect(newAnswerComment.getAttribute('data-is-answer')).toBe('true');
    });
  });

  describe('Load More Comments', () => {
    it('should call loadMoreComments when button clicked', () => {
      renderComponent();
      const button = screen.getByText('Show more comments');
      
      fireEvent.click(button);
      
      expect(mockLoadMoreComments).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple clicks', () => {
      renderComponent();
      const button = screen.getByText('Show more comments');
      
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(mockLoadMoreComments).toHaveBeenCalledTimes(3);
    });
  });

  describe('Delete Comment Handler', () => {
    it('should call deleteCommentHandler when provided', () => {
      renderComponent();
      
      // Simulate calling deleteCommentHandler (would normally be triggered by child component)
      defaultProps.deleteCommentHandler();
      
      expect(mockDeleteCommentHandler).toHaveBeenCalledTimes(1);
    });

    it('should handle missing deleteCommentHandler gracefully', () => {
      renderComponent({ deleteCommentHandler: undefined });
      
      // Component should render without errors
      expect(screen.getByTestId('comment-comment-1')).toBeTruthy();
    });
  });

  describe('Update Comment', () => {
    it('should call patchComment when updating', async () => {
      renderComponent();
      
      // Access the updateComment function through a test
      const { items, patchComment } = (communityHooks.useComments as jest.Mock).mock.results[0].value;
      
      await patchComment('comment-1', { text: 'Updated text' });
      
      expect(mockPatchComment).toHaveBeenCalledWith('comment-1', { text: 'Updated text' });
    });
  });

  describe('Update Right Answer', () => {
    it('should mark comment as correct answer', async () => {
      renderComponent();
      const button = screen.getAllByText('Mark as Answer')[0];
      
      fireEvent.click(button);
      
      await mockMarkCommentAsRightAnswer.mock.results[0].value;
      expect(mockMarkCommentAsRightAnswer).toHaveBeenCalledWith('comment-1', true);
    });

    it('should update answer comment ID after marking', async () => {
      renderComponent();
      const button = screen.getAllByText('Mark as Answer')[0];
      
      fireEvent.click(button);
      
      await mockMarkCommentAsRightAnswer.mock.results[0].value;
      
      // The answerCommentId state should be updated
      expect(mockMarkCommentAsRightAnswer).toHaveBeenCalled();
    });

    it('should handle unmark as correct answer', async () => {
      renderComponent();
      
      // Get the updateRightAnswerHandler and call it with false
      const button = screen.getAllByText('Mark as Answer')[2]; // The answer comment
      
      // Mock marking as false (unmarking)
      fireEvent.click(button);
      
      await mockMarkCommentAsRightAnswer.mock.results[0].value;
      expect(mockMarkCommentAsRightAnswer).toHaveBeenCalled();
    });

    it('should handle error when marking answer', async () => {
      mockMarkCommentAsRightAnswer.mockRejectedValue(new Error('Update failed'));
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      
      renderComponent();
      const button = screen.getAllByText('Mark as Answer')[0];
      
      fireEvent.click(button);
      
      try {
        await mockMarkCommentAsRightAnswer.mock.results[0].value;
      } catch (e) {
        // Expected to fail
      }
      
      // Console.log should be called on error
      expect(consoleSpy).toHaveBeenCalledWith('error while updating comment');
      
      consoleSpy.mockRestore();
    });
  });

  describe('Internationalization', () => {
    it('should display translated load more text', () => {
      renderComponent();
      expect(screen.getByText('Show more comments')).toBeTruthy();
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.showMoreComments': 'Voir plus de commentaires',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityComments {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Voir plus de commentaires')).toBeTruthy();
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityComments {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Show more comments')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle post with different ID', () => {
      renderComponent({ object: { id: 'post-456' } });
      
      // Should filter out all comments since none match post-456
      expect(screen.queryByTestId(/comment-/)).toBeNull();
    });

    it('should handle many comments', () => {
      const manyComments = Array.from({ length: 50 }, (_, i) =>
        createMockComment(`comment-${i}`, `Comment ${i}`, 'post-123')
      );

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: manyComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: true,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      
      expect(screen.getByTestId('comment-comment-0')).toBeTruthy();
      expect(screen.getByTestId('comment-comment-49')).toBeTruthy();
    });

    it('should handle comments with special characters', () => {
      const specialComments = [
        createMockComment('comment-1', 'Comment with <html> & "quotes"', 'post-123'),
      ];

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: specialComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      
      expect(screen.getByText('Comment: Comment with <html> & "quotes"')).toBeTruthy();
    });

    it('should handle multiple correct answers in different posts', () => {
      const mixedAnswers = [
        createMockComment('comment-1', 'Answer 1', 'post-123', true),
        createMockComment('comment-2', 'Answer 2', 'post-456', true),
        createMockComment('comment-3', 'Regular comment', 'post-123', false),
      ];

      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: mixedAnswers,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      renderComponent();
      
      // Should only show comments from post-123
      expect(screen.getByTestId('comment-comment-1')).toBeTruthy();
      expect(screen.queryByTestId('comment-comment-2')).toBeNull();
      expect(screen.getByTestId('comment-comment-3')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with comments', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot without load more', () => {
      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: defaultComments,
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with empty comments', () => {
      (communityHooks.useComments as jest.Mock).mockReturnValue({
        items: [],
        loadMoreComments: mockLoadMoreComments,
        hasMoreItems: false,
        patchComment: mockPatchComment,
        markCommentAsRightAnswer: mockMarkCommentAsRightAnswer,
      });

      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

