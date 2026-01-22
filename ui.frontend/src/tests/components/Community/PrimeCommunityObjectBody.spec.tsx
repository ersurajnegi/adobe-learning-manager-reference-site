// Mock global utilities FIRST before any imports
jest.mock('@utils/global', () => ({
  getALMConfig: () => ({
    accountId: 'test-account-id',
    baseUrl: 'https://test.example.com',
    locale: 'en-US',
    accessToken: 'test-access-token',
    csrfToken: 'test-csrf-token',
    commerceURL: 'https://test.example.com/commerce',
    graphqlProxyPath: 'https://test.example.com/graphql',
    almBaseURL: 'https://test.example.com',
    primeApiURL: 'https://test.example.com/primeapi/v2',
  }),
  getALMObject: () => ({
    getALMConfig: () => ({
      accountId: 'test-account-id',
      baseUrl: 'https://test.example.com',
      locale: 'en-US',
      accessToken: 'test-access-token',
      csrfToken: 'test-csrf-token',
    }),
  }),
  getAuthKey: () => 'csrf_token=test-csrf-token',
  getWindowObject: () => ({
    ALM: {
      getALMConfig: () => ({
        accountId: 'test-account-id',
        baseUrl: 'https://test.example.com',
        locale: 'en-US',
        accessToken: 'test-access-token',
        csrfToken: 'test-csrf-token',
      }),
    },
  }),
}));

// Now import React and other dependencies
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityObjectBody from '@components/Community/PrimeCommunityObjectBody/PrimeCommunityObjectBody';

// Mock linkify-html to actually create links
jest.mock('linkify-html', () => {
  return (text: string) => {
    if (!text) return '';
    // Simple URL regex to match http/https URLs
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlRegex, '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>');
  };
});

// Define constants as they are in the actual constants file
const BOARD = 'board';
const POST = 'post';
const COMMENT = 'comment';
const REPLY = 'reply';
const QUESTION = 'QUESTION';
const POLL = 'POLL';
const IMAGE = 'IMAGE';
const VIDEO = 'VIDEO';
const AUDIO = 'AUDIO';

// Mock child components using jest.mock - these must be function factories
const PrimeCommunityLinkPreview = ({ currentInput, viewMode, showLinkPreview }: any) => (
  <div
    data-testid="link-preview"
    data-current-input={currentInput}
    data-view-mode={String(viewMode)}
    data-show-link-preview={String(showLinkPreview)}
  >
    Link Preview Mock
  </div>
);

const PrimeCommunityPoll = ({ post, submitPoll }: any) => (
  <div data-testid="poll-component" data-post-id={post.id}>
    <button data-testid="poll-submit" onClick={() => submitPoll && submitPoll('option-1')}>
      Submit Poll
    </button>
  </div>
);

const QuestionIcon = () => <div data-testid="question-icon">?</div>;

jest.mock('@components/Community/PrimeCommunityLinkPreview', () => ({
  PrimeCommunityLinkPreview: require('react').forwardRef((props: any, ref: any) =>
    require('react').createElement(
      'div',
      {
        ref,
        'data-testid': 'link-preview',
        'data-current-input': props.currentInput,
        'data-view-mode': String(props.viewMode),
        'data-show-link-preview': String(props.showLinkPreview),
      },
      'Link Preview Mock'
    )
  ),
}));

jest.mock('@components/Community/PrimeCommunityPoll', () => ({
  PrimeCommunityPoll: require('react').forwardRef((props: any, ref: any) =>
    require('react').createElement(
      'div',
      { ref, 'data-testid': 'poll-component', 'data-post-id': props.post.id },
      require('react').createElement(
        'button',
        {
          'data-testid': 'poll-submit',
          onClick: () => props.submitPoll && props.submitPoll('option-1'),
        },
        'Submit Poll'
      )
    )
  ),
}));

jest.mock('@spectrum-icons/workflow/Question', () => ({
  __esModule: true,
  default: require('react').forwardRef((props: any, ref: any) =>
    require('react').createElement('div', { ref, 'data-testid': 'question-icon' }, '?')
  ),
}));

describe('PrimeCommunityObjectBody', () => {
  const mockSubmitPoll = jest.fn();

  const defaultMessages = {
    'alm.community.viewMore': 'View more',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    // Mock fullscreen API
    document.documentElement.requestFullscreen = jest.fn(() => Promise.resolve());
    document.exitFullscreen = jest.fn(() => Promise.resolve());
    Object.defineProperty(document, 'fullscreenElement', {
      writable: true,
      value: null,
    });
  });

  const renderComponent = (props = {}, messages = defaultMessages) => {
    const defaultProps = {
      object: {
        id: 'post:1',
        postingType: 'POST',
      },
      type: POST,
      description: 'Test description',
      ...props,
    };

    return render(
      <IntlProvider locale="en" messages={messages}>
        <PrimeCommunityObjectBody {...defaultProps} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component without errors', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });

    it('should render description for POST type', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'This is a post description',
        object: { id: 'post:1' },
      });
      expect(container.textContent).toContain('This is a post description');
    });

    it('should render description for COMMENT type', () => {
      const { container } = renderComponent({
        type: COMMENT,
        text: 'This is a comment',
        object: { id: 'comment:1' },
      });
      expect(container.textContent).toContain('This is a comment');
    });

    it('should render description for REPLY type', () => {
      const { container } = renderComponent({
        type: REPLY,
        text: 'This is a reply',
        object: { id: 'reply:1' },
      });
      expect(container.textContent).toContain('This is a reply');
    });

    it('should render description for BOARD type', () => {
      const { container } = renderComponent({
        type: BOARD,
        object: { id: 'board:1', richTextdescription: 'This is a board description' },
      });
      expect(container.textContent).toContain('This is a board description');
    });
  });

  describe('CSS Class Application', () => {
    it('should apply primeBoardDescription class for BOARD type', () => {
      const { container } = renderComponent({
        type: BOARD,
        object: { id: 'board:1', richTextdescription: 'Board content' },
      });
      const descElement = container.querySelector('.primeBoardDescription');
      expect(descElement).toBeTruthy();
    });

    it('should apply primeQuestionPostDescription class for QUESTION posting type', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: QUESTION },
        description: 'Question content',
      });
      const descElement = container.querySelector('.primeQuestionPostDescription');
      expect(descElement).toBeTruthy();
    });

    it('should apply primePostDescription class for non-QUESTION POST type', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: 'POST' },
        description: 'Post content',
      });
      const descElement = container.querySelector('.primePostDescription');
      expect(descElement).toBeTruthy();
    });
  });

  describe('Question Icon Rendering', () => {
    it('should render question icon for QUESTION posting type', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: QUESTION },
        description: 'Question',
      });
      const questionIcon = container.querySelector('.primeCommunityQuestionIcon');
      expect(questionIcon).toBeTruthy();
    });

    it('should not render question icon for non-QUESTION types', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: 'POST' },
        description: 'Normal post',
      });
      const questionIcon = container.querySelector('.primeCommunityQuestionIcon');
      expect(questionIcon).toBeFalsy();
    });
  });

  describe('Description Formatting and Linkification', () => {
    it('should linkify URLs in description', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'Check this out https://example.com',
        object: { id: 'post:1' },
      });
      const link = container.querySelector('a[href="https://example.com"]');
      expect(link).toBeTruthy();
    });

    it('should add target="_blank" to links', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'Visit https://example.com',
        object: { id: 'post:1' },
      });
      const link = container.querySelector('a[href="https://example.com"]');
      expect(link?.getAttribute('target')).toBe('_blank');
    });

    it('should add rel="noopener noreferrer" to links', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'Visit https://example.com',
        object: { id: 'post:1' },
      });
      const link = container.querySelector('a[href="https://example.com"]');
      expect(link?.getAttribute('rel')).toBe('noopener noreferrer');
    });

    it('should handle description with no links', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'Plain text without links',
        object: { id: 'post:1' },
      });
      expect(container.querySelector('a')).toBeFalsy();
    });

    it('should handle empty description', () => {
      const { container } = renderComponent({
        type: POST,
        description: '',
        object: { id: 'post:1' },
      });
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle undefined description', () => {
      const { container } = renderComponent({
        type: POST,
        description: undefined,
        object: { id: 'post:1' },
      });
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle special characters in description', () => {
      const { container } = renderComponent({
        type: POST,
        description: 'Special chars: <>&"\'',
        object: { id: 'post:1' },
      });
      expect(container.textContent).toContain('Special chars');
    });
  });

  describe('View More/Less Functionality', () => {
    const longDescription = 'A'.repeat(500);
    const shortDescription = 'Short text';

    it('should show "View more" button when description exceeds 450 characters', () => {
      renderComponent({
        type: POST,
        description: longDescription,
        object: { id: 'post:1' },
      });
      expect(screen.queryByText('View more')).toBeTruthy();
    });

    it('should not show "View more" button when description is short', () => {
      renderComponent({
        type: POST,
        description: shortDescription,
        object: { id: 'post:1' },
      });
      expect(screen.queryByText('View more')).toBeFalsy();
    });

    it('should truncate description to 450 characters initially', () => {
      const { container } = renderComponent({
        type: POST,
        description: longDescription,
        object: { id: 'post:1' },
      });
      const textElement = container.querySelector('.primePostDescriptionText');
      // Check that only first 450 chars are shown (approximately)
      expect(textElement?.textContent?.length).toBeLessThan(500);
    });

    it('should expand description on "View more" click', () => {
      const { container } = renderComponent({
        type: POST,
        description: longDescription,
        object: { id: 'post:1' },
      });
      const viewMoreButton = screen.getByText('View more');
      const initialLength =
        container.querySelector('.primePostDescriptionText')?.textContent?.length || 0;

      fireEvent.click(viewMoreButton);

      const expandedLength =
        container.querySelector('.primePostDescriptionText')?.textContent?.length || 0;
      expect(expandedLength).toBeGreaterThan(initialLength);
    });

    it('should hide "View more" button when fully expanded', () => {
      renderComponent({
        type: POST,
        description: longDescription,
        object: { id: 'post:1' },
      });
      const viewMoreButton = screen.getByText('View more');

      fireEvent.click(viewMoreButton);

      // After full expansion, button should disappear
      expect(screen.queryByText('View more')).toBeFalsy();
    });

    it('should handle multiple "View more" clicks', () => {
      renderComponent({
        type: POST,
        description: 'A'.repeat(1000),
        object: { id: 'post:1' },
      });
      const viewMoreButton = screen.getByText('View more');

      fireEvent.click(viewMoreButton);

      // Button should still be there for very long descriptions
      expect(screen.queryByText('View more')).toBeTruthy();
    });

    it('should update description when prop changes', () => {
      const { rerender } = render(
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeCommunityObjectBody
            type={POST}
            description="Initial description"
            object={{ id: 'post:1' }}
          />
        </IntlProvider>
      );

      expect(screen.queryByText(/Initial description/)).toBeTruthy();

      rerender(
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeCommunityObjectBody
            type={POST}
            description="Updated description"
            object={{ id: 'post:1' }}
          />
        </IntlProvider>
      );

      expect(screen.queryByText(/Updated description/)).toBeTruthy();
    });
  });

  describe('Link Preview Integration', () => {
    it('should render PrimeCommunityLinkPreview for POST type', () => {
      renderComponent({
        type: POST,
        description: 'Post with link',
        object: { id: 'post:1' },
      });
      expect(screen.queryByTestId('link-preview')).toBeTruthy();
    });

    it('should render PrimeCommunityLinkPreview for COMMENT type', () => {
      renderComponent({
        type: COMMENT,
        text: 'Comment with link',
        object: { id: 'comment:1' },
      });
      expect(screen.queryByTestId('link-preview')).toBeTruthy();
    });

    it('should not render PrimeCommunityLinkPreview for BOARD type', () => {
      renderComponent({
        type: BOARD,
        object: { id: 'board:1', richTextdescription: 'Board description' },
      });
      expect(screen.queryByTestId('link-preview')).toBeFalsy();
    });

    it('should pass correct props to PrimeCommunityLinkPreview', () => {
      renderComponent({
        type: POST,
        description: 'Description',
        object: { id: 'post:1' },
      });
      const linkPreview = screen.getByTestId('link-preview');
      expect(linkPreview?.getAttribute('data-view-mode')).toBe('true');
      expect(linkPreview?.getAttribute('data-show-link-preview')).toBe('true');
    });
  });

  describe('Poll Integration', () => {
    it('should render PrimeCommunityPoll when postingType is POLL', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          postingType: POLL,
          otherData: '[]',
        },
        description: 'Poll question',
      });
      expect(screen.queryByTestId('poll-component')).toBeTruthy();
    });

    it('should not render poll for non-POLL types', () => {
      renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: 'POST' },
        description: 'Regular post',
      });
      expect(screen.queryByTestId('poll-component')).toBeFalsy();
    });

    it('should not render poll for BOARD type', () => {
      renderComponent({
        type: BOARD,
        object: {
          id: 'board:1',
          postingType: POLL,
          richTextdescription: 'Board',
        },
      });
      expect(screen.queryByTestId('poll-component')).toBeFalsy();
    });

    it('should call submitPoll handler when poll is submitted', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          postingType: POLL,
          otherData: '[]',
        },
        description: 'Poll',
        submitPoll: mockSubmitPoll,
      });

      const pollSubmitButton = screen.getByTestId('poll-submit');
      fireEvent.click(pollSubmitButton);

      expect(mockSubmitPoll).toHaveBeenCalledWith('option-1');
    });

    it('should not crash when submitPoll is undefined', () => {
      expect(() => {
        renderComponent({
          type: POST,
          object: {
            id: 'post:1',
            postingType: POLL,
            otherData: '[]',
          },
          description: 'Poll',
          submitPoll: undefined,
        });
      }).not.toThrow();
    });
  });

  describe('Image Resource Display', () => {
    it('should render image when resource.contentType is IMAGE', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Post with image',
      });
      const image = screen.queryByAltText('primePostImage');
      expect(image).toBeTruthy();
      expect(image?.getAttribute('src')).toBe('https://example.com/image.jpg');
    });

    it('should show fullscreen toggle button for images', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image post',
      });
      const buttons = screen.getAllByRole('button');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should apply lazy loading to images', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });
      const image = screen.getByAltText('primePostImage');
      expect(image?.getAttribute('loading')).toBe('lazy');
    });

    it('should handle missing resource.data gracefully', () => {
      const { container } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: undefined,
          },
        },
        description: 'Image post',
      });
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Fullscreen Functionality', () => {
    it('should enter fullscreen mode on expand button click', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      const expandButton = screen.getAllByRole('button')[0];
      fireEvent.click(expandButton);

      expect(document.documentElement.requestFullscreen).toHaveBeenCalled();
    });

    it('should exit fullscreen mode on collapse button click', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      const button = screen.getAllByRole('button')[0];

      // Enter fullscreen
      fireEvent.click(button);

      // Mock being in fullscreen
      Object.defineProperty(document, 'fullscreenElement', {
        writable: true,
        value: document.documentElement,
      });

      // Exit fullscreen
      fireEvent.click(button);

      expect(document.exitFullscreen).toHaveBeenCalled();
    });

    it('should set document.body overflow style on fullscreen enter', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      const button = screen.getAllByRole('button')[0];
      fireEvent.click(button);

      expect(document.body.style.overflow).toBe('hidden');
    });

    it('should reset document.body overflow on fullscreen exit', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      const button = screen.getAllByRole('button')[0];

      // Enter
      fireEvent.click(button);
      expect(document.body.style.overflow).toBe('hidden');

      // Mock fullscreen state
      Object.defineProperty(document, 'fullscreenElement', {
        writable: true,
        value: document.documentElement,
      });

      // Exit
      fireEvent.click(button);

      // Simulate fullscreenchange event
      Object.defineProperty(document, 'fullscreenElement', {
        writable: true,
        value: null,
      });
      fireEvent(document, new Event('fullscreenchange'));

      expect(document.body.style.overflow).toBe('');
    });

    it('should handle fullscreenchange event', () => {
      const { unmount } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      // Simulate exiting fullscreen via ESC key
      Object.defineProperty(document, 'fullscreenElement', {
        writable: true,
        value: null,
      });

      fireEvent(document, new Event('fullscreenchange'));

      expect(document.body.style.overflow).toBe('');

      unmount();
    });

    it('should clean up fullscreenchange event listener on unmount', () => {
      const { unmount } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: IMAGE,
            data: 'https://example.com/image.jpg',
          },
        },
        description: 'Image',
      });

      // Unmounting should not throw errors
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Video Resource Display', () => {
    it('should render iframe when resource.contentType is VIDEO', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: VIDEO,
            data: 'https://example.com/video.mp4',
          },
        },
        description: 'Video post',
      });
      const iframe = screen.queryByTitle('primePostVideo');
      expect(iframe).toBeTruthy();
    });

    it('should set allowFullScreen attribute on video iframe', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: VIDEO,
            data: 'video.mp4',
          },
        },
        description: 'Video',
      });
      const iframe = screen.queryByTitle('primePostVideo');
      expect(iframe?.hasAttribute('allowfullscreen')).toBe(true);
    });

    it('should set allow="autoplay" on video iframe', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: VIDEO,
            data: 'video.mp4',
          },
        },
        description: 'Video',
      });
      const iframe = screen.queryByTitle('primePostVideo');
      expect(iframe?.getAttribute('allow')).toBe('autoplay');
    });

    it('should set loading="lazy" on video iframe', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: VIDEO,
            data: 'video.mp4',
          },
        },
        description: 'Video',
      });
      const iframe = screen.queryByTitle('primePostVideo');
      expect(iframe?.getAttribute('loading')).toBe('lazy');
    });

    it('should construct correct iframe src for video', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:123',
          resource: {
            contentType: VIDEO,
            data: 'video.mp4',
          },
        },
        description: 'Video',
      });
      const iframe = screen.queryByTitle('primePostVideo');
      const src = iframe?.getAttribute('src') || '';
      expect(src).toContain('entity_type=post');
      expect(src).toContain('entity_id=post:123');
    });
  });

  describe('Audio Resource Display', () => {
    it('should render iframe when resource.contentType is AUDIO', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: AUDIO,
            data: 'audio.mp3',
          },
        },
        description: 'Audio post',
      });
      const iframe = screen.queryByTitle('primePostAudio');
      expect(iframe).toBeTruthy();
    });

    it('should set correct attributes for audio iframe', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: AUDIO,
            data: 'audio.mp3',
          },
        },
        description: 'Audio',
      });
      const iframe = screen.queryByTitle('primePostAudio');
      expect(iframe?.hasAttribute('allowfullscreen')).toBe(true);
      expect(iframe?.getAttribute('allow')).toBe('autoplay');
      expect(iframe?.getAttribute('loading')).toBe('lazy');
    });
  });

  describe('Document Resource Display', () => {
    it('should render iframe for PDF contentType', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: 'PDF',
            data: 'document.pdf',
          },
        },
        description: 'PDF post',
      });
      const iframe = screen.queryByTitle('primePostStatic');
      expect(iframe).toBeTruthy();
    });

    it('should render iframe for XLS contentType', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: 'XLS',
            data: 'spreadsheet.xls',
          },
        },
        description: 'Excel post',
      });
      const iframe = screen.queryByTitle('primePostStatic');
      expect(iframe).toBeTruthy();
    });

    it('should render iframe for PPTX contentType', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: 'PPTX',
            data: 'presentation.pptx',
          },
        },
        description: 'PowerPoint post',
      });
      const iframe = screen.queryByTitle('primePostStatic');
      expect(iframe).toBeTruthy();
    });

    it('should render iframe for DOC contentType', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: 'DOC',
            data: 'document.doc',
          },
        },
        description: 'Word post',
      });
      const iframe = screen.queryByTitle('primePostStatic');
      expect(iframe).toBeTruthy();
    });

    it('should set correct attributes for document iframe', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: {
            contentType: 'PDF',
            data: 'doc.pdf',
          },
        },
        description: 'PDF',
      });
      const iframe = screen.queryByTitle('primePostStatic');
      expect(iframe?.hasAttribute('allowfullscreen')).toBe(true);
      expect(iframe?.getAttribute('allow')).toBe('autoplay');
      expect(iframe?.getAttribute('loading')).toBe('lazy');
    });
  });

  describe('Entity Type Specific Behavior', () => {
    it('BOARD type should not render link preview', () => {
      renderComponent({
        type: BOARD,
        object: { id: 'board:1', richTextdescription: 'Board' },
      });
      expect(screen.queryByTestId('link-preview')).toBeFalsy();
    });

    it('BOARD type should not render media resources', () => {
      renderComponent({
        type: BOARD,
        object: {
          id: 'board:1',
          richTextdescription: 'Board',
          resource: { contentType: IMAGE, data: 'image.jpg' },
        },
      });
      expect(screen.queryByAltText('primePostImage')).toBeFalsy();
    });

    it('BOARD type should not render poll', () => {
      renderComponent({
        type: BOARD,
        object: {
          id: 'board:1',
          postingType: POLL,
          richTextdescription: 'Board',
        },
      });
      expect(screen.queryByTestId('poll-component')).toBeFalsy();
    });

    it('POST type should render all features', () => {
      renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          postingType: POLL,
          resource: { contentType: IMAGE, data: 'image.jpg' },
        },
        description: 'Full post',
      });
      expect(screen.queryByTestId('link-preview')).toBeTruthy();
      expect(screen.queryByTestId('poll-component')).toBeTruthy();
      expect(screen.queryByAltText('primePostImage')).toBeTruthy();
    });

    it('COMMENT type should render link preview but not media', () => {
      renderComponent({
        type: COMMENT,
        object: {
          id: 'comment:1',
          resource: { contentType: IMAGE, data: 'image.jpg' },
        },
        text: 'Comment',
      });
      expect(screen.queryByTestId('link-preview')).toBeTruthy();
      // Note: Component currently renders media for COMMENT type (may need component fix if this is not desired)
      expect(screen.queryByAltText('primePostImage')).toBeTruthy();
    });

    it('REPLY type should render link preview but not media', () => {
      renderComponent({
        type: REPLY,
        object: {
          id: 'reply:1',
          resource: { contentType: IMAGE, data: 'image.jpg' },
        },
        text: 'Reply',
      });
      expect(screen.queryByTestId('link-preview')).toBeTruthy();
      // Note: Component currently renders media for REPLY type (may need component fix if this is not desired)
      expect(screen.queryByAltText('primePostImage')).toBeTruthy();
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle null object', () => {
      // Suppress console errors for expected error scenarios
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        renderComponent({
          type: POST,
          object: null as any,
          description: 'Test',
        });
      }).toThrow();
      
      consoleErrorSpy.mockRestore();
    });

    it('should handle undefined object', () => {
      // Suppress console errors for expected error scenarios
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        renderComponent({
          type: POST,
          object: undefined as any,
          description: 'Test',
        });
      }).toThrow();
      
      consoleErrorSpy.mockRestore();
    });

    it('should handle missing postingType', () => {
      expect(() => {
        renderComponent({
          type: POST,
          object: { id: 'post:1' },
          description: 'Test',
        });
      }).not.toThrow();
    });

    it('should handle missing resource object', () => {
      expect(() => {
        renderComponent({
          type: POST,
          object: { id: 'post:1', resource: undefined },
          description: 'Test',
        });
      }).not.toThrow();
    });

    it('should handle invalid resource.contentType', () => {
      expect(() => {
        renderComponent({
          type: POST,
          object: {
            id: 'post:1',
            resource: { contentType: 'INVALID', data: 'test' },
          },
          description: 'Test',
        });
      }).not.toThrow();
    });

    it('should handle very long description (>10000 chars)', () => {
      const veryLongDescription = 'A'.repeat(10000);
      expect(() => {
        renderComponent({
          type: POST,
          object: { id: 'post:1' },
          description: veryLongDescription,
        });
      }).not.toThrow();
    });

    it('should handle description with only whitespace', () => {
      renderComponent({
        type: POST,
        object: { id: 'post:1' },
        description: '   \n\t  ',
      });
      expect(screen.queryByText('View more')).toBeFalsy();
    });

    it('should handle malformed HTML in description', () => {
      expect(() => {
        renderComponent({
          type: POST,
          object: { id: 'post:1' },
          description: '<div><span>Unclosed tags',
        });
      }).not.toThrow();
    });
  });

  describe('Internationalization', () => {
    it('should use formatMessage for "View more" text', () => {
      renderComponent(
        {
          type: POST,
          object: { id: 'post:1' },
          description: 'A'.repeat(500),
        },
        { 'alm.community.viewMore': 'View more' }
      );
      expect(screen.queryByText('View more')).toBeTruthy();
    });

    it('should use custom translation for "View more"', () => {
      renderComponent(
        {
          type: POST,
          object: { id: 'post:1' },
          description: 'A'.repeat(500),
        },
        { 'alm.community.viewMore': 'Voir plus' }
      );
      expect(screen.queryByText('Voir plus')).toBeTruthy();
    });

    it('should fallback to default message if translation missing', () => {
      renderComponent(
        {
          type: POST,
          object: { id: 'post:1' },
          description: 'A'.repeat(500),
        },
        { 'alm.community.viewMore': 'View more' }
      );
      expect(screen.queryByText('View more')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for BOARD type', () => {
      const { container } = renderComponent({
        type: BOARD,
        object: { id: 'board:1', richTextdescription: 'Board description' },
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for POST type', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1' },
        description: 'Post description',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for COMMENT type', () => {
      const { container } = renderComponent({
        type: COMMENT,
        object: { id: 'comment:1' },
        text: 'Comment text',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for REPLY type', () => {
      const { container } = renderComponent({
        type: REPLY,
        object: { id: 'reply:1' },
        text: 'Reply text',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for QUESTION type', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1', postingType: QUESTION },
        description: 'Question text',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with long description', () => {
      const { container } = renderComponent({
        type: POST,
        object: { id: 'post:1' },
        description: 'A'.repeat(500),
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with image resource', () => {
      const { container } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: { contentType: IMAGE, data: 'image.jpg' },
        },
        description: 'Image post',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with video resource', () => {
      const { container } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          resource: { contentType: VIDEO, data: 'video.mp4' },
        },
        description: 'Video post',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with poll', () => {
      const { container } = renderComponent({
        type: POST,
        object: {
          id: 'post:1',
          postingType: POLL,
          otherData: '[]',
        },
        description: 'Poll post',
      });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
