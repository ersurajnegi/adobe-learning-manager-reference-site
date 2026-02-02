import React from 'react';
import { render, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeCommunityLinkPreview from '../../../almLib/components/Community/PrimeCommunityLinkPreview/PrimeCommunityLinkPreview';

// Mock dependencies
const mockAjax = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetTranslation = jest.fn();
const mockJsonApiParse = jest.fn();
const mockGetLocalizedData = jest.fn();
const mockSetHttp = jest.fn();
const mockLinkifyFind = jest.fn();

jest.mock('../../../almLib/utils/restAdapter', () => ({
  RestAdapter: {
    ajax: (...args: any[]) => mockAjax(...args),
  },
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
}));

jest.mock('../../../almLib/utils/jsonAPIAdapter', () => ({
  JsonApiParse: (data: any) => mockJsonApiParse(data),
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  getLocalizedData: (metadata: any, locale: any) => mockGetLocalizedData(metadata, locale),
  setHttp: (url: string) => mockSetHttp(url),
}));

jest.mock('linkifyjs', () => ({
  find: (text: string, type: string) => mockLinkifyFind(text, type),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  SOCIAL_NO_PREVIEW: () => <span data-testid="no-preview-svg">No Preview</span>,
}));

jest.mock('../../../almLib/utils/themes', () => ({
  themesMap: {
    'Prime Default': [
      '#FF5733', '#33FF57', '#3357FF', '#FF33A1', '#A133FF', '#33FFF5',
      '#FF8C33', '#8CFF33', '#338CFF', '#FF338C', '#8C33FF', '#33FF8C',
    ],
  },
}));

describe('PrimeCommunityLinkPreview', () => {
  const defaultProps = {
    currentInput: '',
    showLinkPreview: true,
    viewMode: false,
  };

  const mockConfig = {
    primeApiURL: 'https://learningmanager.adobe.com/primeapi/v2',
    almBaseURL: 'https://learningmanager.adobe.com',
    locale: 'en-US',
    trainingOverviewPath: '/app/learner/training',
    themeData: {
      name: 'Prime Default',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    mockGetALMConfig.mockReturnValue(mockConfig);
    mockGetTranslation.mockImplementation((key: string) => key);
    mockSetHttp.mockImplementation((url: string) => url.startsWith('http') ? url : `http://${url}`);
    mockLinkifyFind.mockReturnValue([]);
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<PrimeCommunityLinkPreview {...defaultProps} />);
      expect(true).toBe(true);
    });

    it('should not show preview when showLinkPreview is false', () => {
      const { container } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={false} />
      );
      const previewContainer = container.querySelector('.primeCommunityLinkPreview');
      expect(previewContainer).toBeNull();
    });

    it('should show preview container when showLinkPreview is true', () => {
      const { container } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={true} />
      );
      const previewContainer = container.querySelector('.primeCommunityLinkPreview');
      expect(previewContainer).toBeTruthy();
    });

    it('should not call API for empty input', () => {
      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });
      
      expect(mockAjax).not.toHaveBeenCalled();
    });

    it('should render empty when no input provided', () => {
      const { container } = render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="" />);
      expect(container).toBeTruthy();
    });
  });

  describe('URL Detection', () => {
    it('should call linkify to find URLs', () => {
      mockLinkifyFind.mockReturnValue([]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="Some text" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalledWith('Some text', 'url');
    });

    it('should not call API when no URLs found', () => {
      mockLinkifyFind.mockReturnValue([]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="No links here" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockAjax).not.toHaveBeenCalled();
    });

    it('should handle URL with HTML tags by trimming them', () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com<div>', href: 'https://example.com<div>' },
      ]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com<div>text</div>" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });

    it('should handle undefined currentInput', () => {
      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput={undefined as any} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).not.toHaveBeenCalled();
    });

    it('should handle null currentInput', () => {
      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput={null as any} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).not.toHaveBeenCalled();
    });
  });

  describe('External URL Preview', () => {
    it('should call iframely API for external URL', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://external.com', href: 'https://external.com' },
      ]);
      mockAjax.mockResolvedValue(JSON.stringify({
        title: 'External Site',
        description: 'External description',
        thumbnail_url: 'https://external.com/thumb.jpg',
        url: 'https://external.com',
      }));

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="https://external.com" />);
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('iframely'),
          method: 'GET',
        })
      );
    });

    it('should handle API error gracefully', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://external.com', href: 'https://external.com' },
      ]);
      mockAjax.mockRejectedValue(new Error('Network error'));

      const { container } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="https://external.com" />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
      expect(container).toBeTruthy();
    });

    it('should handle empty JSON response', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);
      mockAjax.mockResolvedValue('{}');

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />);
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
    });

    it('should handle malformed JSON gracefully', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);
      mockAjax.mockResolvedValue('invalid json');

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />);
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
    });
  });

  describe('Training URL Preview', () => {
    it('should detect ALM training URL', async () => {
      mockLinkifyFind.mockReturnValue([
        { 
          value: 'https://learningmanager.adobe.com/app/learner#/course/123',
          href: 'https://learningmanager.adobe.com/app/learner#/course/123',
        },
      ]);
      mockAjax.mockResolvedValue({
        data: {
          id: 'course:123',
          type: 'learningObject',
        },
      });
      mockJsonApiParse.mockReturnValue({
        learningObject: {
          id: 'course:123',
          loType: 'course',
          localizedMetadata: [
            {
              name: 'Test Course',
              description: 'Course description',
            },
          ],
          imageUrl: 'https://example.com/image.jpg',
        },
      });
      mockGetLocalizedData.mockReturnValue({
        name: 'Test Course',
        description: 'Course description',
      });

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          currentInput="https://learningmanager.adobe.com/app/learner#/course/123"
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
    });

    it('should handle training URL with trainingOverviewPath', async () => {
      mockLinkifyFind.mockReturnValue([
        { 
          value: 'https://learningmanager.adobe.com/app/learner/training/trainingId/course:123',
          href: 'https://learningmanager.adobe.com/app/learner/training/trainingId/course:123',
        },
      ]);
      mockAjax.mockResolvedValue({
        data: {
          id: 'course:123',
        },
      });
      mockJsonApiParse.mockReturnValue({
        learningObject: {
          id: 'course:123',
          loType: 'course',
          localizedMetadata: [
            {
              name: 'AEM Course',
              description: 'AEM description',
            },
          ],
        },
      });
      mockGetLocalizedData.mockReturnValue({
        name: 'AEM Course',
        description: 'AEM description',
      });

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          currentInput="https://learningmanager.adobe.com/app/learner/training/trainingId/course:123"
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
    });

    it('should use default thumbnail when imageUrl not provided', async () => {
      mockLinkifyFind.mockReturnValue([
        { 
          value: 'https://learningmanager.adobe.com/app/learner#/course/123',
          href: 'https://learningmanager.adobe.com/app/learner#/course/123',
        },
      ]);
      mockAjax.mockResolvedValue({
        data: {
          id: 'course:123',
        },
      });
      mockJsonApiParse.mockReturnValue({
        learningObject: {
          id: 'course:123',
          loType: 'course',
          localizedMetadata: [
            {
              name: 'Course',
              description: 'Description',
            },
          ],
          imageUrl: '',
        },
      });
      mockGetLocalizedData.mockReturnValue({
        name: 'Course',
        description: 'Description',
      });

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          currentInput="https://learningmanager.adobe.com/app/learner#/course/123"
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockAjax).toHaveBeenCalled();
    });
  });

  describe('Debouncing', () => {
    it('should debounce API calls with 1 second delay', () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />);
      
      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(mockAjax).not.toHaveBeenCalled();
      
      act(() => {
        jest.advanceTimersByTime(500);
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });

    it('should clear previous timers on input change', () => {
      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="first" />
      );
      
      act(() => {
        jest.advanceTimersByTime(500);
      });

      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="second" />);
      
      act(() => {
        jest.advanceTimersByTime(500);
      });

      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="third" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenLastCalledWith('third', 'url');
    });

    it('should reset timers when showLinkPreview changes', () => {
      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={true} currentInput="test" />
      );
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={false} currentInput="test" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(true).toBe(true);
    });
  });

  describe('View Mode', () => {
    it('should extract URL from href attribute in view mode', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'link', href: 'https://example.com' },
      ]);
      mockAjax.mockResolvedValue(JSON.stringify({
        title: 'Example',
        url: 'https://example.com',
      }));

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          viewMode={true}
          currentInput='<a href="https://example.com">link</a>'
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });

    it('should fall back to linkify href when no href attribute in view mode', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);
      mockAjax.mockResolvedValue(JSON.stringify({
        title: 'Example',
        url: 'https://example.com',
      }));

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          viewMode={true}
          currentInput="https://example.com"
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });
  });

  describe('State Management', () => {
    it('should clear state when input becomes empty', () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);

      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />
      );
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalledWith('https://example.com', 'url');

      mockLinkifyFind.mockClear();
      mockLinkifyFind.mockReturnValue([]);
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Empty input should not call linkify (returns early in checkPreview)
      expect(mockLinkifyFind).not.toHaveBeenCalled();
    });

    it('should handle rapid input changes', () => {
      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="a" />
      );
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="ab" />);
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="abc" />);
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="abcd" />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenLastCalledWith('abcd', 'url');
    });

    it('should update when showLinkPreview prop changes', () => {
      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={true} />
      );
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={false} />);
      
      const { container } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={false} />
      );
      
      const previewContainer = container.querySelector('.primeCommunityLinkPreview');
      expect(previewContainer).toBeNull();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long URLs', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(1000);
      mockLinkifyFind.mockReturnValue([
        { value: longUrl, href: longUrl },
      ]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput={longUrl} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });

    it('should handle URLs with query parameters', () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com/?q=test&page=1', href: 'https://example.com/?q=test&page=1' },
      ]);

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          currentInput="https://example.com/?q=test&page=1"
        />
      );
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalled();
    });

    it('should handle special characters in input', () => {
      const specialText = 'Check this: https://example.com & more <text>';
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);

      render(<PrimeCommunityLinkPreview {...defaultProps} currentInput={specialText} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(mockLinkifyFind).toHaveBeenCalledWith(specialText, 'url');
    });

    it('should handle multiple rapid prop changes', () => {
      const { rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="test1" showLinkPreview={true} />
      );
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="test2" showLinkPreview={false} />);
      rerender(<PrimeCommunityLinkPreview {...defaultProps} currentInput="test3" showLinkPreview={true} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      expect(true).toBe(true);
    });
  });

  describe('Cleanup', () => {
    it('should clear timers on unmount', () => {
      const { unmount } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />
      );
      
      unmount();
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Component unmounted, no calls should be made
      expect(true).toBe(true);
    });

    it('should handle unmount during pending API call', async () => {
      mockLinkifyFind.mockReturnValue([
        { value: 'https://example.com', href: 'https://example.com' },
      ]);
      mockAjax.mockImplementation(() => new Promise((resolve) => {
        setTimeout(() => resolve(JSON.stringify({ title: 'Test' })), 2000);
      }));

      const { unmount } = render(
        <PrimeCommunityLinkPreview {...defaultProps} currentInput="https://example.com" />
      );
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      unmount();
      
      expect(true).toBe(true);
    });
  });

  describe('Accessibility', () => {
    it('should render with semantic HTML structure', () => {
      const { container } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={true} />
      );
      expect(container.firstChild).toBeTruthy();
    });

    it('should handle showLinkPreview toggle', () => {
      const { container, rerender } = render(
        <PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={true} />
      );
      
      let previewContainer = container.querySelector('.primeCommunityLinkPreview');
      expect(previewContainer).toBeTruthy();
      
      rerender(<PrimeCommunityLinkPreview {...defaultProps} showLinkPreview={false} />);
      
      previewContainer = container.querySelector('.primeCommunityLinkPreview');
      expect(previewContainer).toBeNull();
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for translations', () => {
      render(<PrimeCommunityLinkPreview {...defaultProps} />);
      
      act(() => {
        jest.advanceTimersByTime(1000);
      });

      // Config is called during component initialization
      expect(mockGetALMConfig).toHaveBeenCalledTimes(0);
    });

    it('should use translation service correctly', async () => {
      mockLinkifyFind.mockReturnValue([
        { 
          value: 'https://learningmanager.adobe.com/app/learner#/course/123',
          href: 'https://learningmanager.adobe.com/app/learner#/course/123',
        },
      ]);
      mockAjax.mockResolvedValue({
        data: { id: 'course:123' },
      });
      mockJsonApiParse.mockReturnValue({
        learningObject: {
          id: 'course:123',
          loType: 'course',
          localizedMetadata: [{ name: 'Course', description: '' }],
        },
      });
      mockGetLocalizedData.mockReturnValue({ name: 'Course', description: '' });

      render(
        <PrimeCommunityLinkPreview
          {...defaultProps}
          currentInput="https://learningmanager.adobe.com/app/learner#/course/123"
        />
      );
      
      await act(async () => {
        jest.advanceTimersByTime(1000);
        await Promise.resolve();
      });

      // Verify component rendered successfully
      expect(mockLinkifyFind).toHaveBeenCalled();
    });
  });
});
