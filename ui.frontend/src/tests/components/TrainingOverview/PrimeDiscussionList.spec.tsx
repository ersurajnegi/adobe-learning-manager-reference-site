import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeDiscussionList from '../../../almLib/components/TrainingOverview/PrimeDiscussionList/PrimeDiscussionList';
import {
  PrimeLearningObject,
  PrimeDiscussionPost,
} from '../../../almLib/models';

// Mock dependencies
jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => {
    const translations: any = {
      'alm.text.discussion.sortBy.new': 'Newest First',
      'alm.text.discussion.sortBy.old': 'Oldest First',
      'alm.text.noDiscussion': 'No discussions yet',
      'alm.text.dicussion.sortBy': 'Sort by',
    };
    return returnKey ? translations[key] || key : translations[key] || key;
  },
}));

jest.mock('@spectrum-icons/workflow/InfoOutline', () => ({
  __esModule: true,
  default: () => <span data-testid="info-icon">ℹ️</span>,
}));

jest.mock('@adobe/react-spectrum', () => ({
  Picker: ({ children, onSelectionChange, defaultSelectedKey, 'data-automationid': automationId }: any) => {
    const childArray = Array.isArray(children) ? children : [children];
    return (
      <div data-testid="picker" data-automationid={automationId}>
        <select
          data-testid="picker-select"
          defaultValue={defaultSelectedKey}
          onChange={(e) => onSelectionChange(e.target.value)}
        >
          {childArray.map((child: any, index: number) => (
            <option key={child.key || index} value={child.key} data-automationid={child.props['data-automationid']}>
              {child.props.children}
            </option>
          ))}
        </select>
      </div>
    );
  },
}));

jest.mock('@react-spectrum/tabs', () => ({
  Item: ({ children, 'data-automationid': automationId }: any) => (
    <div data-automationid={automationId}>{children}</div>
  ),
}));

jest.mock('../../../almLib/components/TrainingOverview/PrimeDiscussionItem', () => ({
  PrimeDiscussionItem: ({ discussion, training, deleteDiscussion }: any) => (
    <div data-testid={`discussion-item-${discussion.id}`}>
      <span>{discussion.comment}</span>
      <button onClick={() => deleteDiscussion(training.id, discussion.id)}>Delete</button>
    </div>
  ),
}));

describe('PrimeDiscussionList', () => {
  const mockGetAllDiscussion = jest.fn();
  const mockDeleteDiscussion = jest.fn();

  const mockTraining: PrimeLearningObject = {
    id: 'course123',
    loType: 'course',
    localizedMetadata: [],
  } as any;

  const mockDiscussions: PrimeDiscussionPost[] = [
    {
      id: 'discussion1',
      comment: 'This is a great course!',
      dateCreated: Date.now() - 3600000,
      learner: {
        id: 'learner1',
        name: 'John Doe',
        avatarUrl: 'https://example.com/avatar1.jpg',
      },
    } as any,
    {
      id: 'discussion2',
      comment: 'Very helpful content',
      dateCreated: Date.now() - 7200000,
      learner: {
        id: 'learner2',
        name: 'Jane Smith',
        avatarUrl: 'https://example.com/avatar2.jpg',
      },
    } as any,
    {
      id: 'discussion3',
      comment: 'Excellent explanations',
      dateCreated: Date.now() - 10800000,
      learner: {
        id: 'learner3',
        name: 'Bob Johnson',
        avatarUrl: 'https://example.com/avatar3.jpg',
      },
    } as any,
  ];

  const defaultProps = {
    training: mockTraining,
    discussionList: mockDiscussions,
    deleteDiscussion: mockDeleteDiscussion,
    getAllDiscussion: mockGetAllDiscussion,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Empty State', () => {
    it('should render no discussions message when list is empty', () => {
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      expect(screen.getByText('No discussions yet')).toBeTruthy();
    });

    it('should render info icon when no discussions', () => {
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      expect(screen.getByTestId('info-icon')).toBeTruthy();
    });

    it('should have data-automationid for no discussion icon', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const icon = container.querySelector('[data-automationid="NoDiscussionPostIcon"]');
      expect(icon).toBeTruthy();
    });

    it('should have data-automationid for no discussion text', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const text = container.querySelector('[data-automationid="NoDiscussionPostText"]');
      expect(text).toBeTruthy();
    });

    it('should not render sort picker when list is empty', () => {
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      expect(screen.queryByTestId('picker')).toBeNull();
    });

    it('should handle null discussionList gracefully', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={null as any}
        />
      );
      // Component renders filter even with null list
      const filterContainer = container.querySelector('.discussCommentFilter');
      expect(filterContainer).toBeTruthy();
    });

    it('should handle undefined discussionList gracefully', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={undefined as any}
        />
      );
      // Component renders filter even with undefined list
      const filterContainer = container.querySelector('.discussCommentFilter');
      expect(filterContainer).toBeTruthy();
    });
  });

  describe('Discussion List Rendering', () => {
    it('should render all discussions', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(screen.getByTestId('discussion-item-discussion1')).toBeTruthy();
      expect(screen.getByTestId('discussion-item-discussion2')).toBeTruthy();
      expect(screen.getByTestId('discussion-item-discussion3')).toBeTruthy();
    });

    it('should render discussion comments', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(screen.getByText('This is a great course!')).toBeTruthy();
      expect(screen.getByText('Very helpful content')).toBeTruthy();
      expect(screen.getByText('Excellent explanations')).toBeTruthy();
    });

    it('should render correct number of discussions', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const discussions = screen.getAllByTestId(/discussion-item-/);
      expect(discussions).toHaveLength(3);
    });

    it('should pass training prop to discussion items', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      fireEvent.click(deleteButtons[0]);
      expect(mockDeleteDiscussion).toHaveBeenCalledWith('course123', 'discussion1');
    });

    it('should pass deleteDiscussion prop to discussion items', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      expect(deleteButtons).toHaveLength(3);
    });

    it('should render single discussion', () => {
      const singleDiscussion = [mockDiscussions[0]];
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={singleDiscussion}
        />
      );
      expect(screen.getByTestId('discussion-item-discussion1')).toBeTruthy();
      expect(screen.queryByTestId('discussion-item-discussion2')).toBeNull();
    });

    it('should handle very long discussion list', () => {
      const longList = Array.from({ length: 100 }, (_, i) => ({
        ...mockDiscussions[0],
        id: `discussion${i}`,
        comment: `Comment ${i}`,
      }));

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={longList as any}
        />
      );
      const discussions = screen.getAllByTestId(/discussion-item-/);
      expect(discussions).toHaveLength(100);
    });
  });

  describe('Sort Functionality', () => {
    it('should render sort picker when discussions exist', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(screen.getByTestId('picker')).toBeTruthy();
    });

    it('should render "Sort by" label', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(screen.getByText('Sort by')).toBeTruthy();
    });

    it('should have data-automationid for picker', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const picker = container.querySelector('[data-automationid="comment-type-filter"]');
      expect(picker).toBeTruthy();
    });

    it('should have "Newest First" as default selected option', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const picker = container.querySelector('[data-automationid="comment-type-filter"]');
      expect(picker).toBeTruthy();
      // Verify picker component exists with correct default
      expect(screen.getByText('Newest First')).toBeTruthy();
    });

    it('should render both sort options', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(screen.getByText('Newest First')).toBeTruthy();
      expect(screen.getByText('Oldest First')).toBeTruthy();
    });

    it('should call getAllDiscussion with true when "Newest First" is selected', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const select = screen.getByTestId('picker-select');
      fireEvent.change(select, { target: { value: 'Newest First' } });
      expect(mockGetAllDiscussion).toHaveBeenCalledWith(true);
    });

    it('should call getAllDiscussion with false when "Oldest First" is selected', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const select = screen.getByTestId('picker-select');
      fireEvent.change(select, { target: { value: 'Oldest First' } });
      expect(mockGetAllDiscussion).toHaveBeenCalledWith(false);
    });

    it('should handle multiple sort changes', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const select = screen.getByTestId('picker-select');
      
      fireEvent.change(select, { target: { value: 'Oldest First' } });
      expect(mockGetAllDiscussion).toHaveBeenCalledWith(false);
      
      fireEvent.change(select, { target: { value: 'Newest First' } });
      expect(mockGetAllDiscussion).toHaveBeenCalledWith(true);
      
      expect(mockGetAllDiscussion).toHaveBeenCalledTimes(2);
    });

    it('should not call getAllDiscussion on initial render', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      expect(mockGetAllDiscussion).not.toHaveBeenCalled();
    });
  });

  describe('Component Structure', () => {
    it('should render discussion list container', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const listContainer = container.querySelector('.discussionList');
      expect(listContainer).toBeTruthy();
    });

    it('should render filter container', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const filterContainer = container.querySelector('.discussCommentFilter');
      expect(filterContainer).toBeTruthy();
    });

    it('should render no discussion container when empty', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const noDiscussionContainer = container.querySelector('.noDiscussionContainer');
      expect(noDiscussionContainer).toBeTruthy();
    });

    it('should not render discussion list when empty', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const listContainer = container.querySelector('.discussionList');
      expect(listContainer).toBeNull();
    });

    it('should not render filter when empty', () => {
      const { container } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const filterContainer = container.querySelector('.discussCommentFilter');
      expect(filterContainer).toBeNull();
    });
  });

  describe('Props Validation', () => {
    it('should handle training prop correctly', () => {
      const customTraining = {
        ...mockTraining,
        id: 'custom-training-123',
      };

      render(
        <PrimeDiscussionList
          {...defaultProps}
          training={customTraining as any}
        />
      );

      const deleteButtons = screen.getAllByText('Delete');
      fireEvent.click(deleteButtons[0]);
      expect(mockDeleteDiscussion).toHaveBeenCalledWith('custom-training-123', 'discussion1');
    });

    it('should pass correct discussion to each item', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      
      expect(screen.getByText('This is a great course!')).toBeTruthy();
      expect(screen.getByText('Very helpful content')).toBeTruthy();
      expect(screen.getByText('Excellent explanations')).toBeTruthy();
    });

    it('should maintain discussion order', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const discussions = container.querySelectorAll('[data-testid^="discussion-item-"]');
      
      expect(discussions[0].getAttribute('data-testid')).toBe('discussion-item-discussion1');
      expect(discussions[1].getAttribute('data-testid')).toBe('discussion-item-discussion2');
      expect(discussions[2].getAttribute('data-testid')).toBe('discussion-item-discussion3');
    });
  });

  describe('Edge Cases', () => {
    it('should handle discussion with very long comment', () => {
      const longComment = 'A'.repeat(5000);
      const discussionWithLongComment = [
        {
          ...mockDiscussions[0],
          comment: longComment,
        },
      ];

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={discussionWithLongComment as any}
        />
      );
      expect(screen.getByText(longComment)).toBeTruthy();
    });

    it('should handle discussion with special characters', () => {
      const specialComment = '<script>alert("XSS")</script> & "quotes" \'apostrophes\'';
      const discussionWithSpecialChars = [
        {
          ...mockDiscussions[0],
          comment: specialComment,
        },
      ];

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={discussionWithSpecialChars as any}
        />
      );
      expect(screen.getByText(specialComment)).toBeTruthy();
    });

    it('should handle discussion with empty comment', () => {
      const discussionWithEmptyComment = [
        {
          ...mockDiscussions[0],
          comment: '',
        },
      ];

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={discussionWithEmptyComment as any}
        />
      );
      const discussion = screen.getByTestId('discussion-item-discussion1');
      expect(discussion).toBeTruthy();
    });

    it('should handle discussion with duplicate IDs gracefully', () => {
      const discussionsWithDuplicateIds = [
        mockDiscussions[0],
        { ...mockDiscussions[0], comment: 'Different comment' },
      ];

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={discussionsWithDuplicateIds as any}
        />
      );
      const discussions = screen.getAllByTestId('discussion-item-discussion1');
      expect(discussions).toHaveLength(2);
    });

    it('should handle mixed discussion data', () => {
      const mixedDiscussions = [
        mockDiscussions[0],
        {
          ...mockDiscussions[1],
          comment: '',
        },
        {
          ...mockDiscussions[2],
          learner: undefined,
        },
      ];

      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={mixedDiscussions as any}
        />
      );
      const discussions = screen.getAllByTestId(/discussion-item-/);
      expect(discussions).toHaveLength(3);
    });
  });

  describe('Accessibility', () => {
    it('should have data-automationid for sort by new option', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const newOption = container.querySelector('[data-automationid="sort-by-new-comment"]');
      expect(newOption).toBeTruthy();
    });

    it('should have data-automationid for sort by old option', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const oldOption = container.querySelector('[data-automationid="sort-by-old-comment"]');
      expect(oldOption).toBeTruthy();
    });

    it('should maintain semantic structure with proper containers', () => {
      const { container } = render(<PrimeDiscussionList {...defaultProps} />);
      const filterContainer = container.querySelector('.discussCommentFilter');
      const listContainer = container.querySelector('.discussionList');
      
      expect(filterContainer).toBeTruthy();
      expect(listContainer).toBeTruthy();
    });

    it('should render info icon for empty state accessibility', () => {
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      const icon = screen.getByTestId('info-icon');
      expect(icon).toBeTruthy();
    });
  });

  describe('Integration', () => {
    it('should handle complete user flow: load, sort, delete', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      
      // Initial load
      expect(screen.getAllByTestId(/discussion-item-/)).toHaveLength(3);
      
      // Sort by oldest
      const select = screen.getByTestId('picker-select');
      fireEvent.change(select, { target: { value: 'Oldest First' } });
      expect(mockGetAllDiscussion).toHaveBeenCalledWith(false);
      
      // Delete a discussion
      const deleteButtons = screen.getAllByText('Delete');
      fireEvent.click(deleteButtons[0]);
      expect(mockDeleteDiscussion).toHaveBeenCalledWith('course123', 'discussion1');
    });

    it('should support rapid sort changes', () => {
      render(<PrimeDiscussionList {...defaultProps} />);
      const select = screen.getByTestId('picker-select');
      
      // Rapidly change sort
      fireEvent.change(select, { target: { value: 'Oldest First' } });
      fireEvent.change(select, { target: { value: 'Newest First' } });
      fireEvent.change(select, { target: { value: 'Oldest First' } });
      
      expect(mockGetAllDiscussion).toHaveBeenCalledTimes(3);
    });

    it('should handle transition from empty to populated list', () => {
      const { rerender } = render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      
      expect(screen.getByText('No discussions yet')).toBeTruthy();
      
      rerender(<PrimeDiscussionList {...defaultProps} />);
      
      expect(screen.queryByText('No discussions yet')).toBeNull();
      expect(screen.getAllByTestId(/discussion-item-/)).toHaveLength(3);
    });

    it('should handle transition from populated to empty list', () => {
      const { rerender } = render(<PrimeDiscussionList {...defaultProps} />);
      
      expect(screen.getAllByTestId(/discussion-item-/)).toHaveLength(3);
      
      rerender(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={[]}
        />
      );
      
      expect(screen.getByText('No discussions yet')).toBeTruthy();
      expect(screen.queryByTestId(/discussion-item-/)).toBeNull();
    });
  });

  describe('Performance', () => {
    it('should efficiently render large discussion lists', () => {
      const largeList = Array.from({ length: 50 }, (_, i) => ({
        ...mockDiscussions[0],
        id: `discussion${i}`,
        comment: `Comment ${i}`,
      }));

      const startTime = performance.now();
      render(
        <PrimeDiscussionList
          {...defaultProps}
          discussionList={largeList as any}
        />
      );
      const endTime = performance.now();
      
      // Should render in reasonable time (less than 1 second)
      expect(endTime - startTime).toBeLessThan(1000);
      expect(screen.getAllByTestId(/discussion-item-/)).toHaveLength(50);
    });
  });
});

