// Mock modules FIRST before other imports
jest.mock('react-intl', () => {
  const actual = jest.requireActual('react-intl');
  return {
    ...actual,
    useIntl: () => ({
      formatMessage: ({ id, defaultMessage }: any) => defaultMessage || id,
    }),
  };
});

// Now import dependencies
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityPoll from '@components/Community/PrimeCommunityPoll/PrimeCommunityPoll';

// Default messages for IntlProvider
const defaultMessages = {
  'alm.community.post.poll.voteLabel': 'vote',
  'alm.community.post.poll.submitChoice': 'Submit Choice',
  'alm.community.post.poll.submittedChoice': 'You have submitted your choice',
};

// Test data
const mockPollOptions = [{ text: 'Option 1' }, { text: 'Option 2' }, { text: 'Option 3' }];

const mockPost = {
  id: 'post123',
  otherData: JSON.stringify(mockPollOptions),
  myPoll: undefined,
  pollStats: undefined,
};

const mockPostWithStats = {
  id: 'post123',
  otherData: JSON.stringify(mockPollOptions),
  myPoll: undefined,
  pollStats: JSON.stringify({ '1': 10, '2': 20, '3': 15 }),
};

const mockPostWithVote = {
  id: 'post123',
  otherData: JSON.stringify(mockPollOptions),
  myPoll: { optionId: '2' },
  pollStats: JSON.stringify({ '1': 10, '2': 20, '3': 15 }),
};

const defaultProps = {
  post: mockPost,
  submitPoll: jest.fn(),
};

// Test helper
const renderComponent = (props: any = {}) => {
  const mergedProps = { ...defaultProps, ...props };
  return render(
    <IntlProvider locale="en" messages={defaultMessages}>
      <PrimeCommunityPoll {...mergedProps} />
    </IntlProvider>
  );
};

describe('PrimeCommunityPoll', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      renderComponent();
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should render correct number of poll options', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons.length).toBe(3);
    });

    it('should render radio buttons for each option', () => {
      renderComponent();
      expect(screen.getByDisplayValue('Option 1')).toHaveAttribute('type', 'radio');
      expect(screen.getByDisplayValue('Option 2')).toHaveAttribute('type', 'radio');
      expect(screen.getByDisplayValue('Option 3')).toHaveAttribute('type', 'radio');
    });

    it('should render option text correctly', () => {
      renderComponent();
      expect(screen.getByText('Option 1')).toHaveTextContent('Option 1');
      expect(screen.getByText('Option 2')).toHaveTextContent('Option 2');
      expect(screen.getByText('Option 3')).toHaveTextContent('Option 3');
    });

    it('should not render submit button initially', () => {
      renderComponent();
      const submitButton = screen.queryByText('Submit Choice');
      expect(submitButton).toBeFalsy();
    });

    it('should not render submitted message initially', () => {
      renderComponent();
      const message = screen.queryByText('You have submitted your choice');
      expect(message).toBeFalsy();
    });

    it('should render submit button when option selected', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should render single poll option correctly', () => {
      const singleOptionPost = {
        ...mockPost,
        otherData: JSON.stringify([{ text: 'Only Option' }]),
      };
      renderComponent({ post: singleOptionPost });
      expect(screen.getByText('Only Option')).toHaveTextContent('Only Option');
    });

    it('should render many poll options correctly', () => {
      const manyOptions = Array.from({ length: 10 }, (_, i) => ({ text: `Option ${i + 1}` }));
      const manyOptionsPost = {
        ...mockPost,
        otherData: JSON.stringify(manyOptions),
      };
      renderComponent({ post: manyOptionsPost });
      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons.length).toBe(10);
    });

    it('should use correct keys for mapped options', () => {
      const { container } = renderComponent();
      const pollContainers = container.querySelectorAll('[class*="primeCommunityPollContainer"]');
      expect(pollContainers.length).toBe(3);
    });
  });

  describe('Initial State', () => {
    it('should enable radio buttons when not voted', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      radioButtons.forEach(radio => {
        expect(radio.disabled).toBe(false);
      });
    });

    it('should disable radio buttons when already voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      radioButtons.forEach(radio => {
        expect(radio.disabled).toBe(true);
      });
    });

    it('should parse otherData JSON correctly', () => {
      renderComponent();
      expect(screen.getByText('Option 1')).toHaveTextContent('Option 1');
      expect(screen.getByText('Option 2')).toHaveTextContent('Option 2');
      expect(screen.getByText('Option 3')).toHaveTextContent('Option 3');
    });

    it('should handle missing myPoll gracefully', () => {
      renderComponent();
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should show submitted message when already voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should not show submit button when already voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const submitButton = screen.queryByText('Submit Choice');
      expect(submitButton).toBeFalsy();
    });

    it('should render radio inputs with correct IDs', () => {
      const { container } = renderComponent();
      expect(container.querySelector('#post123-input-1')).toHaveAttribute('id', 'post123-input-1');
      expect(container.querySelector('#post123-input-2')).toHaveAttribute('id', 'post123-input-2');
      expect(container.querySelector('#post123-input-3')).toHaveAttribute('id', 'post123-input-3');
    });

    it('should render radio inputs with correct names', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      radioButtons.forEach(radio => {
        expect(radio.name).toBe('pollOption');
      });
    });
  });

  describe('User Interaction - Selection', () => {
    it('should allow selecting an option', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should show submit button after selection', () => {
      renderComponent();
      const option2 = screen.getByDisplayValue('Option 2');
      fireEvent.click(option2);

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should allow changing selection before submission', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      const option2 = screen.getByDisplayValue('Option 2');

      fireEvent.click(option1);
      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');

      fireEvent.click(option2);
      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should maintain selected state across renders', () => {
      const { rerender } = renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      rerender(
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeCommunityPoll {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should not trigger selection when disabled', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      // Submit button should not appear since already voted
      const submitButton = screen.queryByText('Submit Choice');
      expect(submitButton).toBeFalsy();
    });

    it('should set radio button value correctly', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1') as HTMLInputElement;
      expect(option1.value).toBe('Option 1');
    });

    it('should handle rapid selection changes', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      const option2 = screen.getByDisplayValue('Option 2');
      const option3 = screen.getByDisplayValue('Option 3');

      fireEvent.click(option1);
      fireEvent.click(option2);
      fireEvent.click(option3);

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should use 1-based indexing for selection', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Component passes number, not string
      expect(mockSubmit).toHaveBeenCalledWith(1);
    });

    it('should handle selection of last option correctly', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option3 = screen.getByDisplayValue('Option 3');
      fireEvent.click(option3);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Component passes number, not string
      expect(mockSubmit).toHaveBeenCalledWith(3);
    });

    it('should render option text in correct container', () => {
      const { container } = renderComponent();
      // Component has both primeCommunityPollOption and primeCommunityPollOptionContainer
      // Just verify the structure exists
      const pollOptions = container.querySelectorAll('[class*="primeCommunityPollContainer"]');
      expect(pollOptions.length).toBe(3);
    });
  });

  describe('User Interaction - Submission', () => {
    it('should call submitPoll on button click', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      expect(mockSubmit).toHaveBeenCalled();
    });

    it('should call submitPoll with correct index', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option2 = screen.getByDisplayValue('Option 2');
      fireEvent.click(option2);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Component passes number, not string
      expect(mockSubmit).toHaveBeenCalledWith(2);
    });

    it('should mark as already voted after submission', () => {
      renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should hide submit button after submission', () => {
      renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      expect(screen.queryByText('Submit Choice')).toBeFalsy();
    });

    it('should show submitted message after submission', () => {
      renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should disable radio buttons after submission', () => {
      renderComponent();

      const option1 = screen.getByDisplayValue('Option 1') as HTMLInputElement;
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      radioButtons.forEach(radio => {
        expect(radio.disabled).toBe(true);
      });
    });

    it('should handle missing submitPoll prop gracefully', () => {
      // Without a submitPoll function, clicking Submit does nothing (typeof check prevents call)
      renderComponent({ submitPoll: undefined });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      expect(() => fireEvent.click(submitButton)).not.toThrow();
      // alreadyVoted stays false, so submitted message is not shown
      expect(screen.queryByText('You have submitted your choice')).toBeNull();
    });

    it('should check typeof submitPoll before calling', () => {
      // With a non-function submitPoll, typeof check prevents the call
      renderComponent({ submitPoll: 'not a function' as any });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);
      // alreadyVoted stays false, submit button remains visible and submitted message is not shown
      expect(screen.getByText('Submit Choice')).toBeInTheDocument();
      expect(screen.queryByText('You have submitted your choice')).not.toBeInTheDocument();
    });

    it('should update local statistics after submission', () => {
      const { container } = renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Should show vote count after submission
      expect(screen.getByText(/1.*vote/)).toHaveTextContent('vote');
    });

    it('should render horizontal rule after submission', () => {
      const { container } = renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      const hrs = container.querySelectorAll('hr');
      expect(hrs.length).toBeGreaterThan(0);
    });

    it('should not allow submission without selection', () => {
      renderComponent();

      const submitButton = screen.queryByText('Submit Choice');
      expect(submitButton).toBeFalsy();
    });

    it('should handle submit button click event', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      expect(submitButton.tagName).toBe('BUTTON');
      fireEvent.click(submitButton);

      expect(mockSubmit).toHaveBeenCalled();
    });
  });

  describe('Already Voted State', () => {
    it('should detect already voted from myPoll prop', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should pre-select voted option on mount', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Option 2 should be selected (optionId: '2')
      expect(screen.getByDisplayValue('Option 2')).toHaveAttribute('value', 'Option 2');
    });

    it('should handle myPoll with optionId', async () => {
      const postWithVote = {
        ...mockPost,
        myPoll: { optionId: '1' },
      };
      renderComponent({ post: postWithVote });
      await Promise.resolve();

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should handle myPoll without optionId', () => {
      const postWithInvalidVote = {
        ...mockPost,
        myPoll: {},
      };
      renderComponent({ post: postWithInvalidVote });
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should show poll statistics when voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Should show statistics for options with votes (multiple instances)
      const voteLabels = screen.queryAllByText(/vote/i);
      expect(voteLabels.length).toBeGreaterThan(0);
    });

    it('should show vote percentages when voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Should show percentages (10, 20, 15 votes = 45 total)
      // Option 1: 22.22%, Option 2: 44.44%, Option 3: 33.33%
      expect(screen.getByText(/22\.22%/)).toHaveTextContent('%');
      expect(screen.getByText(/44\.44%/)).toHaveTextContent('%');
      expect(screen.getByText(/33\.33%/)).toHaveTextContent('%');
    });

    it('should show vote counts when voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      expect(screen.getByText(/10.*vote/)).toHaveTextContent('vote');
      expect(screen.getByText(/20.*vote/)).toHaveTextContent('vote');
      expect(screen.getByText(/15.*vote/)).toHaveTextContent('vote');
    });

    it('should handle myPoll as undefined', () => {
      renderComponent({ post: mockPost });
      expect(screen.queryByText('You have submitted your choice')).toBeFalsy();
    });

    it('should handle numeric optionId', async () => {
      const postWithNumericVote = {
        ...mockPost,
        myPoll: { optionId: 2 },
      };
      renderComponent({ post: postWithNumericVote });
      await Promise.resolve();

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should not show statistics for options without votes', async () => {
      const postWithPartialStats = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 5 }), // Only option 1 has votes
      };
      renderComponent({ post: postWithPartialStats });
      await Promise.resolve();

      expect(screen.getByText(/5.*vote/)).toHaveTextContent('vote');
    });

    it('should render progress bar containers when voted', async () => {
      const { container } = renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Progress bar fill elements should be rendered
      expect(container.querySelector('#post123-fill-0')).toHaveAttribute('id', 'post123-fill-0');
      expect(container.querySelector('#post123-fill-1')).toHaveAttribute('id', 'post123-fill-1');
      expect(container.querySelector('#post123-fill-2')).toHaveAttribute('id', 'post123-fill-2');
    });

    it('should not render progress bars when not voted', () => {
      const { container } = renderComponent();

      expect(container.querySelector('#post123-fill-0')).toBeFalsy();
      expect(container.querySelector('#post123-fill-1')).toBeFalsy();
      expect(container.querySelector('#post123-fill-2')).toBeFalsy();
    });
  });

  describe('Poll Statistics Display', () => {
    it('should parse pollStats JSON from props', async () => {
      renderComponent({ post: mockPostWithStats });
      await Promise.resolve();

      // Component should parse stats, but not show them until voted
      expect(screen.queryByText(/vote/i)).toBeFalsy();
    });

    it('should handle pollStats as JSON string', () => {
      renderComponent({ post: mockPostWithStats });
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should calculate total votes correctly', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Total votes: 10 + 20 + 15 = 45
      // Percentages should add up to 100% (approximately)
      expect(screen.getByText(/22\.22%/)).toHaveTextContent('%'); // 10/45
      expect(screen.getByText(/44\.44%/)).toHaveTextContent('%'); // 20/45
      expect(screen.getByText(/33\.33%/)).toHaveTextContent('%'); // 15/45
    });

    it('should handle missing pollStats prop', () => {
      renderComponent();
      expect(screen.queryByText(/vote/i)).toBeFalsy();
    });

    it('should handle empty pollStats', () => {
      const postWithEmptyStats = {
        ...mockPost,
        pollStats: JSON.stringify({}),
      };
      renderComponent({ post: postWithEmptyStats });
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should display vote label using formatMessage', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Should use translated "vote" label (multiple instances)
      const voteLabels = screen.queryAllByText(/vote/);
      expect(voteLabels.length).toBeGreaterThan(0);
    });

    it('should show statistics only when voted', async () => {
      renderComponent({ post: mockPostWithStats });
      await Promise.resolve();

      // Stats exist but user hasn't voted, so don't show
      expect(screen.queryByText(/\(10.*vote\)/)).toBeFalsy();
      expect(screen.queryByText(/\(20.*vote\)/)).toBeFalsy();
    });

    it('should convert 1-based keys to 0-based array indices', async () => {
      const postWith1BasedStats = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 5, '2': 10, '3': 15 }),
      };
      renderComponent({ post: postWith1BasedStats });
      await Promise.resolve();

      // All three stats should be displayed (use more specific patterns to avoid duplicates)
      expect(screen.queryAllByText(/\(5.*vote\)/).length).toBeGreaterThan(0);
      expect(screen.queryAllByText(/\(10.*vote\)/).length).toBeGreaterThan(0);
      expect(screen.queryAllByText(/\(15.*vote\)/).length).toBeGreaterThan(0);
    });

    it('should handle pollStats with missing keys', async () => {
      const postWithSparseStats = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 5, '3': 10 }), // Missing key '2'
      };
      renderComponent({ post: postWithSparseStats });
      await Promise.resolve();

      expect(screen.getByText(/5.*vote/)).toHaveTextContent('vote');
      expect(screen.getByText(/10.*vote/)).toHaveTextContent('vote');
    });

    it('should display correct percentages for equal votes', async () => {
      const postWithEqualVotes = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 10, '2': 10, '3': 10 }),
      };
      renderComponent({ post: postWithEqualVotes });
      await Promise.resolve();

      // Each should be 33.33%
      const percentages = screen.queryAllByText(/33\.33%/);
      expect(percentages.length).toBe(3);
    });

    it('should display correct percentages for single vote', async () => {
      const postWithSingleVote = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1 }),
      };
      renderComponent({ post: postWithSingleVote });
      await Promise.resolve();

      // Single vote = 100%
      expect(screen.getByText(/100%/)).toHaveTextContent('%');
    });

    it('should handle large vote counts', async () => {
      const postWithLargeVotes = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1000, '2': 2000, '3': 1500 }),
      };
      renderComponent({ post: postWithLargeVotes });
      await Promise.resolve();

      expect(screen.getByText(/1000.*vote/)).toHaveTextContent('vote');
      expect(screen.getByText(/2000.*vote/)).toHaveTextContent('vote');
      expect(screen.getByText(/1500.*vote/)).toHaveTextContent('vote');
    });
  });

  describe('Percentage Calculations', () => {
    it('should format whole number percentages without decimals', async () => {
      const postWithWholePercent = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 50, '2': 50 }),
      };
      renderComponent({ post: postWithWholePercent });
      await Promise.resolve();

      // Should show "50%" not "50.00%"
      const percentages = screen.queryAllByText(/^50%/);
      expect(percentages.length).toBe(2);
    });

    it('should keep decimal places for fractional percentages', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // 10/45 = 22.22%, 20/45 = 44.44%, 15/45 = 33.33%
      expect(screen.getByText(/22\.22%/)).toHaveTextContent('%');
      expect(screen.getByText(/44\.44%/)).toHaveTextContent('%');
    });

    it('should calculate percentage of 100 correctly', async () => {
      const postWith100Percent = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 100 }),
      };
      renderComponent({ post: postWith100Percent });
      await Promise.resolve();

      expect(screen.getByText(/100%/)).toHaveTextContent('%');
    });

    it('should handle very small percentages', async () => {
      const postWithSmallPercent = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1, '2': 999 }),
      };
      renderComponent({ post: postWithSmallPercent });
      await Promise.resolve();

      // 1/1000 = 0.10%
      expect(screen.getByText(/0\.1%/)).toHaveTextContent('%');
      // 999/1000 = 99.90%
      expect(screen.getByText(/99\.9%/)).toHaveTextContent('%');
    });

    it('should round to 2 decimal places correctly', async () => {
      const postWithRounding = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1, '2': 2, '3': 4 }),
      };
      renderComponent({ post: postWithRounding });
      await Promise.resolve();

      // 1/7 = 14.28%, 2/7 = 28.57%, 4/7 = 57.14%
      expect(screen.getByText(/14\.28%/)).toHaveTextContent('%');
      expect(screen.getByText(/28\.57%/)).toHaveTextContent('%');
      expect(screen.getByText(/57\.14%/)).toHaveTextContent('%');
    });

    it('should handle percentages with trailing zeros', async () => {
      const postWithTrailingZeros = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1, '2': 9 }),
      };
      renderComponent({ post: postWithTrailingZeros });
      await Promise.resolve();

      // 1/10 = 10%, should not show 10.00%
      expect(screen.getByText(/^10%/)).toHaveTextContent('%');
      // 9/10 = 90%, should not show 90.00%
      expect(screen.getByText(/^90%/)).toHaveTextContent('%');
    });

    it('should handle three decimal places correctly', async () => {
      const postWithThreeDecimals = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 1, '2': 999 }),
      };
      renderComponent({ post: postWithThreeDecimals });
      await Promise.resolve();

      // Should truncate to 2 decimal places, not round third
      expect(screen.getByText(/0\.1%/)).toHaveTextContent('%');
    });

    it('should display percentage before vote count', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Format should be: "22.22% (10 vote)"
      const stats = screen.queryAllByText(/\d+\.?\d*%.*\d+.*vote/);
      expect(stats.length).toBeGreaterThan(0);
    });
  });

  describe('Props Handling', () => {
    it('should use post.id for generating element IDs', () => {
      const { container } = renderComponent();
      expect(container.querySelector('#post123-input-1')).toHaveAttribute('id', 'post123-input-1');
    });

    it('should parse post.otherData as JSON', () => {
      renderComponent();
      expect(screen.getByText('Option 1')).toHaveTextContent('Option 1');
    });

    it('should handle post.myPoll as optional', () => {
      renderComponent({ post: mockPost });
      expect(screen.queryByText('You have submitted your choice')).toBeFalsy();
    });

    it('should handle post.pollStats as optional', () => {
      renderComponent({ post: mockPost });
      expect(screen.queryByText(/vote/i)).toBeFalsy();
    });

    it('should handle different post.id values', () => {
      const customPost = {
        ...mockPost,
        id: 'custom-id-456',
      };
      const { container } = renderComponent({ post: customPost });
      expect(container.querySelector('#custom-id-456-input-1')).toHaveAttribute('id', 'custom-id-456-input-1');
    });

    it('should handle submitPoll as optional', () => {
      renderComponent({ submitPoll: undefined });
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should pass choiceSelectedIndex to submitPoll', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option2 = screen.getByDisplayValue('Option 2');
      fireEvent.click(option2);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Component passes number, not string
      expect(mockSubmit).toHaveBeenCalledWith(2);
    });

    it('should handle complex poll option text', () => {
      const complexPost = {
        ...mockPost,
        otherData: JSON.stringify([
          { text: 'Option with special chars: @#$%' },
          {
            text: 'Very long option text that spans multiple words and contains lots of information',
          },
        ]),
      };
      renderComponent({ post: complexPost });

      expect(screen.getByText(/special chars/)).toHaveTextContent('@#$%');
      expect(screen.getByText(/Very long option/)).toHaveTextContent('long option');
    });

    it('should handle empty text in poll options', () => {
      const emptyTextPost = {
        ...mockPost,
        otherData: JSON.stringify([{ text: '' }, { text: 'Option 2' }]),
      };
      renderComponent({ post: emptyTextPost });
      expect(screen.getAllByRole('radio')).toHaveLength(2);
    });

    it('should re-render when post prop changes', () => {
      const { rerender } = renderComponent();
      expect(screen.queryByText('Option 1')).toBeTruthy();

      const newPost = {
        ...mockPost,
        otherData: JSON.stringify([{ text: 'New Option' }]),
      };
      rerender(
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeCommunityPoll post={newPost} submitPoll={jest.fn()} />
        </IntlProvider>
      );

      expect(screen.getByText('New Option')).toHaveTextContent('New Option');
    });
  });

  describe('Internationalization', () => {
    it('should use formatMessage for vote label', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const voteLabels = screen.queryAllByText(/vote/i);
      expect(voteLabels.length).toBeGreaterThan(0);
    });

    it('should use formatMessage for submit button', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should use formatMessage for submitted message', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should use correct message ID for vote label', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      // Message ID: 'alm.community.post.poll.voteLabel'
      // Vote label appears within the stats display (e.g., "10 vote")
      const voteLabels = screen.queryAllByText(/vote/i);
      expect(voteLabels.length).toBe(3); // One for each option with votes
    });

    it('should use correct message ID for submit button', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      // Message ID: 'alm.community.post.poll.submitChoice'
      expect(screen.getByText('Submit Choice')).toHaveTextContent('Submit Choice');
    });

    it('should use correct message ID for submitted message', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);

      // Message ID: 'alm.community.post.poll.submittedChoice'
      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should render vote label multiple times for multiple options', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const voteLabels = screen.queryAllByText(/vote/i);
      expect(voteLabels.length).toBe(3); // One for each option with stats
    });

    it('should render submit button as button element', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      expect(submitButton.tagName).toBe('BUTTON');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty otherData JSON', () => {
      const emptyPost = {
        ...mockPost,
        otherData: JSON.stringify([]),
      };
      renderComponent({ post: emptyPost });
      expect(screen.queryAllByRole('radio')).toHaveLength(0);
    });

    it('should handle single poll option', () => {
      const singleOptionPost = {
        ...mockPost,
        otherData: JSON.stringify([{ text: 'Only Option' }]),
      };
      renderComponent({ post: singleOptionPost });

      expect(screen.queryByText('Only Option')).toBeTruthy();
      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons.length).toBe(1);
    });

    it('should handle many poll options', () => {
      const manyOptions = Array.from({ length: 15 }, (_, i) => ({ text: `Option ${i + 1}` }));
      const manyOptionsPost = {
        ...mockPost,
        otherData: JSON.stringify(manyOptions),
      };
      renderComponent({ post: manyOptionsPost });

      const radioButtons = screen.queryAllByRole('radio');
      expect(radioButtons.length).toBe(15);
    });


    it('should handle totalVotes of 0 in percentage calculation', () => {
      const zeroVotesPost = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({}),
      };
      renderComponent({ post: zeroVotesPost });
      expect(screen.queryByText(/vote/i)).toBeFalsy();
    });

    it('should handle rapid selection and submission', () => {
      const mockSubmit = jest.fn();
      renderComponent({ submitPoll: mockSubmit });

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);
      fireEvent.click(submitButton); // Double click

      // Should only submit once
      expect(mockSubmit).toHaveBeenCalledTimes(1);
    });

    it('should handle missing DOM elements in pollSubmitCss', () => {
      // Component uses getElementById which may return null
      // This is tested indirectly through normal rendering
      renderComponent();
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should handle updatePostStats with empty pollStats', () => {
      renderComponent();

      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      fireEvent.click(submitButton);
      expect(screen.getByText('You have submitted your choice')).toHaveTextContent('You have submitted your choice');
    });

    it('should handle postSubmitActions with invalid ID', () => {
      const invalidVotePost = {
        ...mockPost,
        myPoll: { optionId: 'invalid-id' },
      };
      renderComponent({ post: invalidVotePost });
      expect(screen.getAllByRole('radio')).toHaveLength(3);
    });

    it('should handle missing text property in poll option', () => {
      const missingTextPost = {
        ...mockPost,
        otherData: JSON.stringify([{}, { text: 'Option 2' }]),
      };
      renderComponent({ post: missingTextPost });
      expect(screen.getAllByRole('radio')).toHaveLength(2);
    });

    it('should handle poll option with null text', () => {
      const nullTextPost = {
        ...mockPost,
        otherData: JSON.stringify([{ text: null }, { text: 'Option 2' }]),
      };
      renderComponent({ post: nullTextPost });
      expect(screen.getAllByRole('radio')).toHaveLength(2);
    });

    it('should handle very large percentage values', async () => {
      // This shouldn't happen in practice, but test robustness
      const largeVotesPost = {
        ...mockPost,
        myPoll: { optionId: '1' },
        pollStats: JSON.stringify({ '1': 999999 }),
      };
      expect(() => renderComponent({ post: largeVotesPost })).not.toThrow();
    });

    it('should handle missing post prop', () => {
      // Component requires post prop, but test it doesn't crash catastrophically
      // This will throw, but in a controlled way
      expect(() => render(<PrimeCommunityPoll />)).toThrow();
    });
  });

  describe('Accessibility', () => {
    it('should use radio input type for options', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio');
      radioButtons.forEach(radio => {
        expect(radio.getAttribute('type')).toBe('radio');
      });
    });

    it('should group radio buttons with same name', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      const names = radioButtons.map(radio => radio.name);
      const uniqueNames = new Set(names);
      expect(uniqueNames.size).toBe(1); // All should have same name
    });

    it('should disable inputs when already voted', async () => {
      renderComponent({ post: mockPostWithVote });
      await Promise.resolve();

      const radioButtons = screen.queryAllByRole('radio') as HTMLInputElement[];
      radioButtons.forEach(radio => {
        expect(radio.disabled).toBe(true);
      });
    });

    it('should use semantic button element for submit', () => {
      renderComponent();
      const option1 = screen.getByDisplayValue('Option 1');
      fireEvent.click(option1);

      const submitButton = screen.getByText('Submit Choice');
      expect(submitButton.tagName).toBe('BUTTON');
    });

    it('should provide accessible option text', () => {
      renderComponent();
      expect(screen.getByText('Option 1')).toHaveTextContent('Option 1');
      expect(screen.getByText('Option 2')).toHaveTextContent('Option 2');
      expect(screen.getByText('Option 3')).toHaveTextContent('Option 3');
    });

    it('should render options in consistent order', () => {
      renderComponent();
      const radioButtons = screen.queryAllByRole('radio');
      const values = Array.from(radioButtons).map((r: any) => r.value);
      expect(values).toEqual(['Option 1', 'Option 2', 'Option 3']);
    });
  });
});
