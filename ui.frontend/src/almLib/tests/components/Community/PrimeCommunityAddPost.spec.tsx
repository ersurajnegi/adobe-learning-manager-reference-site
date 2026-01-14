import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityAddPost from '../../../components/Community/PrimeCommunityAddPost/PrimeCommunityAddPost';
import * as communityHooks from '../../../hooks/community';
import * as alertHooks from '../../../common/Alert/useConfirmationAlert';

// Mock PrimeEvent constant
const PrimeEvent = {
  ALM_SHOW_POST_CONFIRMATION: 'ALM_SHOW_POST_CONFIRMATION',
};

// Mock community hooks
jest.mock('../../../hooks/community', () => ({
  usePost: jest.fn(),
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

// Mock PrimeEvent from utils/widgets/common
jest.mock('../../../utils/widgets/common', () => ({
  PrimeEvent: {
    ALM_SHOW_POST_CONFIRMATION: 'ALM_SHOW_POST_CONFIRMATION',
  },
}));

// Mock PrimeCommunityAddPostButton
jest.mock('../../../components/Community/PrimeCommunityAddPostButton', () => ({
  PrimeCommunityAddPostButton: ({ savePostHandler, inMobileView }: any) => (
    <div data-testid={inMobileView ? 'mobile-button' : 'desktop-button'}>
      <button
        onClick={() =>
          savePostHandler('test input', 'discussion', null, false, null)
        }
      >
        {inMobileView ? 'Mobile Add Post' : 'Desktop Add Post'}
      </button>
    </div>
  ),
}));

describe('PrimeCommunityAddPost', () => {
  const mockAddPost = jest.fn();
  const mockAlmConfirmationAlert = jest.fn();
  const mockReloadPosts = jest.fn();

  const defaultProps = {
    boardId: 'board-123',
    reloadPosts: mockReloadPosts,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (communityHooks.usePost as jest.Mock).mockReturnValue({
      addPost: mockAddPost,
    });

    (alertHooks.useConfirmationAlert as jest.Mock).mockReturnValue([
      mockAlmConfirmationAlert,
    ]);

    mockAddPost.mockResolvedValue({ id: 'new-post-123' });
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.postPublished.label': 'Post Published',
      'alm.community.postPublished.successMessage':
        'Your post has been published. It may take some time to appear on the board.',
      'alm.community.ok.label': 'Ok',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityAddPost {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render desktop add post button', () => {
      renderComponent();
      expect(screen.getByTestId('desktop-button')).toBeTruthy();
    });

    it('should render mobile add post button', () => {
      renderComponent();
      expect(screen.getByTestId('mobile-button')).toBeTruthy();
    });

    it('should render both desktop and mobile buttons', () => {
      renderComponent();
      expect(screen.getByText('Desktop Add Post')).toBeTruthy();
      expect(screen.getByText('Mobile Add Post')).toBeTruthy();
    });
  });

  describe('Save Post Handler', () => {
    it('should call addPost when desktop button clicked', async () => {
      renderComponent();
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        'board-123',
        'test input',
        'discussion',
        null,
        false,
        null
      );
    });

    it('should call addPost when mobile button clicked', async () => {
      renderComponent();
      const button = screen.getByText('Mobile Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        'board-123',
        'test input',
        'discussion',
        null,
        false,
        null
      );
    });

    it('should use correct boardId', async () => {
      renderComponent({ boardId: 'custom-board-456' });
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        'custom-board-456',
        'test input',
        'discussion',
        null,
        false,
        null
      );
    });

    it('should handle successful post creation', async () => {
      mockAddPost.mockResolvedValue({ id: 'post-789', status: 'published' });

      renderComponent();
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      const result = await mockAddPost.mock.results[0].value;
      expect(result.id).toBe('post-789');
    });

    it('should handle post creation with any result', async () => {
      // The component doesn't handle errors, so we just test successful case
      mockAddPost.mockResolvedValue({ id: 'new-post', status: 'success' });

      renderComponent();
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      const result = await mockAddPost.mock.results[0].value;
      expect(result).toBeTruthy();
      expect(mockAddPost).toHaveBeenCalled();
    });
  });

  describe('Event Listeners', () => {
    it('should add event listener on mount', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      renderComponent();

      expect(addEventListenerSpy).toHaveBeenCalledWith(
        PrimeEvent.ALM_SHOW_POST_CONFIRMATION,
        expect.any(Function)
      );

      addEventListenerSpy.mockRestore();
    });

    it('should remove event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      const { unmount } = renderComponent();
      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        PrimeEvent.ALM_SHOW_POST_CONFIRMATION,
        expect.any(Function)
      );

      removeEventListenerSpy.mockRestore();
    });

    it('should show confirmation dialog when event dispatched', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Post Published',
        'Your post has been published. It may take some time to appear on the board.',
        'Ok',
        '',
        mockReloadPosts
      );
    });

    it('should call reloadPosts callback in confirmation', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalled();
      const reloadCallback = mockAlmConfirmationAlert.mock.calls[0][4];
      expect(reloadCallback).toBe(mockReloadPosts);
    });

    it('should handle multiple event dispatches', () => {
      renderComponent();

      const event1 = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      const event2 = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);

      document.dispatchEvent(event1);
      document.dispatchEvent(event2);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledTimes(2);
    });
  });

  describe('Internationalization', () => {
    it('should use translated confirmation title', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Post Published',
        expect.any(String),
        expect.any(String),
        '',
        mockReloadPosts
      );
    });

    it('should use translated confirmation message', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        expect.any(String),
        'Your post has been published. It may take some time to appear on the board.',
        expect.any(String),
        '',
        mockReloadPosts
      );
    });

    it('should use translated OK label', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        'Ok',
        '',
        mockReloadPosts
      );
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.postPublished.label': 'Publication publiée',
        'alm.community.postPublished.successMessage':
          'Votre publication a été publiée.',
        'alm.community.ok.label': 'D\'accord',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityAddPost {...defaultProps} />
        </IntlProvider>
      );

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Publication publiée',
        'Votre publication a été publiée.',
        'D\'accord',
        '',
        mockReloadPosts
      );
    });

    it('should use default messages if translations missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityAddPost {...defaultProps} />
        </IntlProvider>
      );

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Post Published',
        'Your post has been published. It may take some time to appear on the board.',
        'Ok',
        '',
        mockReloadPosts
      );
    });
  });

  describe('Props Handling', () => {
    it('should handle missing boardId', async () => {
      renderComponent({ boardId: undefined });
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        undefined,
        'test input',
        'discussion',
        null,
        false,
        null
      );
    });

    it('should handle missing reloadPosts callback', () => {
      renderComponent({ reloadPosts: undefined });

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(String),
        expect.any(String),
        '',
        undefined
      );
    });

    it('should pass empty string as fourth parameter', () => {
      renderComponent();

      const event = new Event(PrimeEvent.ALM_SHOW_POST_CONFIRMATION);
      document.dispatchEvent(event);

      const fourthParam = mockAlmConfirmationAlert.mock.calls[0][3];
      expect(fourthParam).toBe('');
    });
  });

  describe('Mobile vs Desktop Rendering', () => {
    it('should render mobile button with inMobileView prop', () => {
      renderComponent();
      const mobileButton = screen.getByTestId('mobile-button');
      expect(mobileButton).toBeTruthy();
    });

    it('should render desktop button without inMobileView prop', () => {
      renderComponent();
      const desktopButton = screen.getByTestId('desktop-button');
      expect(desktopButton).toBeTruthy();
    });

    it('should have different CSS classes for mobile and desktop', () => {
      const { container } = renderComponent();
      
      const desktopSection = container.querySelector('.primeAddPostButtonDiv');
      const mobileSection = container.querySelector('.primeAddPostButtonMobile');
      
      expect(desktopSection).toBeTruthy();
      expect(mobileSection).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid button clicks', async () => {
      renderComponent();
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      await Promise.all(mockAddPost.mock.results.map(r => r.value));
      expect(mockAddPost).toHaveBeenCalledTimes(3);
    });

    it('should handle both buttons clicked simultaneously', async () => {
      renderComponent();
      const desktopButton = screen.getByText('Desktop Add Post');
      const mobileButton = screen.getByText('Mobile Add Post');

      fireEvent.click(desktopButton);
      fireEvent.click(mobileButton);

      await Promise.all(mockAddPost.mock.results.map(r => r.value));
      expect(mockAddPost).toHaveBeenCalledTimes(2);
    });

    it('should handle component remount', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      const { unmount, rerender } = renderComponent();
      
      expect(addEventListenerSpy).toHaveBeenCalledTimes(1);
      
      unmount();
      expect(removeEventListenerSpy).toHaveBeenCalledTimes(1);

      rerender(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityAddPost {...defaultProps} />
        </IntlProvider>
      );

      expect(addEventListenerSpy).toHaveBeenCalledTimes(2);

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });

    it('should handle very long board IDs', async () => {
      const longBoardId = 'a'.repeat(1000);
      renderComponent({ boardId: longBoardId });
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        longBoardId,
        expect.any(String),
        expect.any(String),
        null,
        false,
        null
      );
    });

    it('should handle special characters in board ID', async () => {
      const specialBoardId = 'board-<script>alert("xss")</script>';
      renderComponent({ boardId: specialBoardId });
      const button = screen.getByText('Desktop Add Post');

      fireEvent.click(button);

      await mockAddPost.mock.results[0].value;
      expect(mockAddPost).toHaveBeenCalledWith(
        specialBoardId,
        expect.any(String),
        expect.any(String),
        null,
        false,
        null
      );
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with custom boardId', () => {
      const { container } = renderComponent({ boardId: 'custom-board' });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

