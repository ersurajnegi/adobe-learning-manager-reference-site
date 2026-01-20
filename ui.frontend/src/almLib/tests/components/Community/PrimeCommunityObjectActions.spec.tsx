import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityObjectActions from '../../../components/Community/PrimeCommunityObjectActions/PrimeCommunityObjectActions';

// Mock inline SVG
jest.mock('../../../utils/inline_svg', () => ({
  SOCIAL_LIKE_SVG: () => '👍',
  SOCIAL_LIKE_FILLED_SVG: () => '👍✅',
  SOCIAL_DISLIKE_SVG: () => '👎',
  SOCIAL_DISLIKE_FILLED_SVG: () => '👎✅',
  DOWNLOAD_ICON: () => '⬇️',
}));

// Mock constants
jest.mock('../../../utils/constants', () => ({
  COMMENT: 'comment',
  REPLY: 'reply',
}));

describe('PrimeCommunityObjectActions', () => {
  const mockViewButtonClickHandler = jest.fn();
  const mockUpVoteButtonClickHandler = jest.fn();
  const mockDownVoteButtonClickHandler = jest.fn();
  const mockActionClickHandler = jest.fn();

  const defaultProps = {
    type: 'post',
    buttonLabel: 'Comments',
    buttonCount: 5,
    upVoteCount: 10,
    downVoteCount: 2,
    myUpVoteStatus: false,
    myDownVoteStatus: false,
    viewButtonClickHandler: mockViewButtonClickHandler,
    upVoteButtonClickHandler: mockUpVoteButtonClickHandler,
    downVoteButtonClickHandler: mockDownVoteButtonClickHandler,
    actionClickHandler: mockActionClickHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.comment.rightAnswer': 'RIGHT ANSWER',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityObjectActions {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render view button with label and count', () => {
      renderComponent();
      expect(screen.getByText('Comments (5)')).toBeTruthy();
    });

    it('should render upvote button with count', () => {
      renderComponent();
      expect(screen.getByText('10')).toBeTruthy();
    });

    it('should render downvote button with count', () => {
      renderComponent();
      expect(screen.getByText('2')).toBeTruthy();
    });

    it('should render unfilled like icon when not upvoted', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('👍');
      expect(container.textContent).not.toContain('👍✅');
    });

    it('should render unfilled dislike icon when not downvoted', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('👎');
      expect(container.textContent).not.toContain('👎✅');
    });
  });

  describe('Vote Status Icons', () => {
    it('should render filled like icon when upvoted', () => {
      const { container } = renderComponent({ myUpVoteStatus: true });
      expect(container.textContent).toContain('👍✅');
    });

    it('should render filled dislike icon when downvoted', () => {
      const { container } = renderComponent({ myDownVoteStatus: true });
      expect(container.textContent).toContain('👎✅');
    });

    it('should render both filled icons when both voted', () => {
      const { container } = renderComponent({
        myUpVoteStatus: true,
        myDownVoteStatus: true,
      });
      expect(container.textContent).toContain('👍✅');
      expect(container.textContent).toContain('👎✅');
    });

    it('should handle myUpVoteStatus as false explicitly', () => {
      const { container } = renderComponent({ myUpVoteStatus: false });
      expect(container.textContent).toContain('👍');
      expect(container.textContent).not.toContain('👍✅');
    });

    it('should handle myDownVoteStatus as false explicitly', () => {
      const { container } = renderComponent({ myDownVoteStatus: false });
      expect(container.textContent).toContain('👎');
      expect(container.textContent).not.toContain('👎✅');
    });
  });

  describe('Button Click Handlers', () => {
    it('should call viewButtonClickHandler when view button clicked', () => {
      renderComponent();
      const button = screen.getByText('Comments (5)');
      
      fireEvent.click(button);
      
      expect(mockViewButtonClickHandler).toHaveBeenCalledTimes(1);
    });

    it('should call upVoteButtonClickHandler when upvote button clicked', () => {
      renderComponent();
      const buttons = screen.getAllByRole('button');
      const upvoteButton = buttons.find(btn => btn.textContent?.includes('10'));
      
      fireEvent.click(upvoteButton!);
      
      expect(mockUpVoteButtonClickHandler).toHaveBeenCalledTimes(1);
    });

    it('should call downVoteButtonClickHandler when downvote button clicked', () => {
      renderComponent();
      const buttons = screen.getAllByRole('button');
      const downvoteButton = buttons.find(btn => btn.textContent?.includes('2'));
      
      fireEvent.click(downvoteButton!);
      
      expect(mockDownVoteButtonClickHandler).toHaveBeenCalledTimes(1);
    });

    it('should handle multiple clicks on same button', () => {
      renderComponent();
      const button = screen.getByText('Comments (5)');
      
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(mockViewButtonClickHandler).toHaveBeenCalledTimes(3);
    });

    it('should handle missing viewButtonClickHandler', () => {
      renderComponent({ viewButtonClickHandler: undefined });
      const button = screen.getByText('Comments (5)');
      
      expect(() => fireEvent.click(button)).not.toThrow();
    });

    it('should handle missing upVoteButtonClickHandler', () => {
      renderComponent({ upVoteButtonClickHandler: undefined });
      const buttons = screen.getAllByRole('button');
      const upvoteButton = buttons.find(btn => btn.textContent?.includes('10'));
      
      expect(() => fireEvent.click(upvoteButton!)).not.toThrow();
    });

    it('should handle missing downVoteButtonClickHandler', () => {
      renderComponent({ downVoteButtonClickHandler: undefined });
      const buttons = screen.getAllByRole('button');
      const downvoteButton = buttons.find(btn => btn.textContent?.includes('2'));
      
      expect(() => fireEvent.click(downvoteButton!)).not.toThrow();
    });
  });

  describe('Type-specific Rendering', () => {
    it('should render action button for COMMENT type', () => {
      renderComponent({ type: 'comment', actionLabel: 'Reply' });
      expect(screen.getByText('Reply')).toBeTruthy();
    });

    it('should call actionClickHandler for COMMENT type', () => {
      renderComponent({ type: 'comment', actionLabel: 'Reply' });
      const button = screen.getByText('Reply');
      
      fireEvent.click(button);
      
      expect(mockActionClickHandler).toHaveBeenCalledTimes(1);
    });

    it('should not render action button for non-COMMENT type', () => {
      renderComponent({ type: 'post', actionLabel: 'Reply' });
      expect(screen.queryByText('Reply')).toBeNull();
    });

    it('should not render view button for REPLY type', () => {
      renderComponent({ type: 'reply' });
      expect(screen.queryByText(/Comments/)).toBeNull();
    });

    it('should render view button for non-REPLY types', () => {
      renderComponent({ type: 'post' });
      expect(screen.getByText('Comments (5)')).toBeTruthy();
    });

    it('should render view button for COMMENT type', () => {
      renderComponent({ type: 'comment' });
      expect(screen.getByText('Comments (5)')).toBeTruthy();
    });
  });

  describe('Right Answer Badge', () => {
    it('should not show right answer badge when object is undefined', () => {
      renderComponent({ object: undefined, answerCommentId: 'comment-1' });
      expect(screen.queryByText('RIGHT ANSWER')).toBeNull();
    });

    it('should not show right answer badge when object.id does not match', () => {
      renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: 'comment-2',
      });
      expect(screen.queryByText('RIGHT ANSWER')).toBeNull();
    });

    it('should show right answer badge when object.id matches answerCommentId', () => {
      renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: 'comment-1',
      });
      expect(screen.getByText('RIGHT ANSWER')).toBeTruthy();
    });

    it('should not show right answer badge when answerCommentId is undefined', () => {
      renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: undefined,
      });
      expect(screen.queryByText('RIGHT ANSWER')).toBeNull();
    });

    it('should handle empty string answerCommentId', () => {
      renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: '',
      });
      expect(screen.queryByText('RIGHT ANSWER')).toBeNull();
    });
  });

  describe('Vote Counts', () => {
    it('should display zero upvote count', () => {
      renderComponent({ upVoteCount: 0 });
      expect(screen.getByText('0')).toBeTruthy();
    });

    it('should display zero downvote count', () => {
      renderComponent({ downVoteCount: 0 });
      expect(screen.getByText('0')).toBeTruthy();
    });

    it('should display large vote counts', () => {
      renderComponent({ upVoteCount: 9999, downVoteCount: 8888 });
      expect(screen.getByText('9999')).toBeTruthy();
      expect(screen.getByText('8888')).toBeTruthy();
    });

    it('should handle negative vote counts', () => {
      renderComponent({ upVoteCount: -5, downVoteCount: -3 });
      expect(screen.getByText('-5')).toBeTruthy();
      expect(screen.getByText('-3')).toBeTruthy();
    });
  });

  describe('Button Counts', () => {
    it('should display zero button count', () => {
      renderComponent({ buttonCount: 0 });
      expect(screen.getByText('Comments (0)')).toBeTruthy();
    });

    it('should display large button count', () => {
      renderComponent({ buttonCount: 10000 });
      expect(screen.getByText('Comments (10000)')).toBeTruthy();
    });

    it('should handle custom button label', () => {
      renderComponent({ buttonLabel: 'Replies', buttonCount: 3 });
      expect(screen.getByText('Replies (3)')).toBeTruthy();
    });

    it('should handle empty button label', () => {
      renderComponent({ buttonLabel: '', buttonCount: 5 });
      expect(screen.getByText('(5)')).toBeTruthy();
    });
  });

  describe('Internationalization', () => {
    it('should use translated right answer label', () => {
      renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: 'comment-1',
      });
      expect(screen.getByText('RIGHT ANSWER')).toBeTruthy();
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.comment.rightAnswer': 'BONNE RÉPONSE',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityObjectActions
            {...defaultProps}
            object={{ id: 'comment-1' }}
            answerCommentId="comment-1"
          />
        </IntlProvider>
      );

      expect(screen.getByText('BONNE RÉPONSE')).toBeTruthy();
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityObjectActions
            {...defaultProps}
            object={{ id: 'comment-1' }}
            answerCommentId="comment-1"
          />
        </IntlProvider>
      );

      expect(screen.getByText('RIGHT ANSWER')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle all handlers being undefined', () => {
      const { container } = renderComponent({
        viewButtonClickHandler: undefined,
        upVoteButtonClickHandler: undefined,
        downVoteButtonClickHandler: undefined,
        actionClickHandler: undefined,
      });
      
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle special characters in labels', () => {
      renderComponent({
        buttonLabel: 'Comments & Replies <test>',
        actionLabel: 'Reply "now"',
      });
      
      expect(screen.getByText(/Comments & Replies <test>/)).toBeTruthy();
    });

    it('should render all buttons simultaneously', () => {
      renderComponent({ type: 'comment', actionLabel: 'Reply' });
      const buttons = screen.getAllByRole('button');
      
      // Should have: Reply, Comments, Upvote, Downvote
      expect(buttons.length).toBeGreaterThanOrEqual(4);
    });

    it('should handle very long action label', () => {
      const longLabel = 'A'.repeat(100);
      renderComponent({ type: 'comment', actionLabel: longLabel });
      expect(screen.getByText(longLabel)).toBeTruthy();
    });

    it('should maintain vote status with zero counts', () => {
      const { container } = renderComponent({
        upVoteCount: 0,
        downVoteCount: 0,
        myUpVoteStatus: true,
        myDownVoteStatus: true,
      });
      
      expect(container.textContent).toContain('👍✅');
      expect(container.textContent).toContain('👎✅');
      expect(container.textContent).toContain('0');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with default props', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with right answer badge', () => {
      const { container } = renderComponent({
        object: { id: 'comment-1' },
        answerCommentId: 'comment-1',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for COMMENT type', () => {
      const { container } = renderComponent({
        type: 'comment',
        actionLabel: 'Reply',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for REPLY type', () => {
      const { container } = renderComponent({ type: 'reply' });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with voted status', () => {
      const { container } = renderComponent({
        myUpVoteStatus: true,
        myDownVoteStatus: true,
      });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

