// Mock getALMConfig FIRST - before any imports
jest.mock('@utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    communityBoardDetailsPath: '/app/learner/community/board',
    graphqlProxyPath: 'https://example.com/graphql',
    commerceURL: 'https://example.com/commerce',
    almBaseURL: 'https://example.com',
    primeApiURL: 'https://example.com/api',
  })),
}));

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityBoardOptions from '@components/Community/PrimeCommunityBoardOptions/PrimeCommunityBoardOptions';

// Mock clipboard API
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(),
  },
});

// Mock window.location
delete (window as any).location;
window.location = {
  href: 'https://example.com:8080/app/learner',
} as any;

describe('PrimeCommunityBoardOptions', () => {
  const mockBoardOptionsHandler = jest.fn();
  const mockCopyBoardUrlHandler = jest.fn();
  const mockReportBoardHandler = jest.fn();

  const defaultProps = {
    board: {
      id: 'board-123',
    },
    boardOptionsHandler: mockBoardOptionsHandler,
    copyBoardUrlHandler: mockCopyBoardUrlHandler,
    reportBoardHandler: mockReportBoardHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (navigator.clipboard.writeText as jest.Mock).mockClear();
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.board.copyUrl': 'Copy URL',
      'alm.community.board.report': 'Report',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityBoardOptions {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.querySelector('.primeBoardOptionsList')).not.toBeNull();
    });

    it('should render Copy URL option', () => {
      renderComponent();
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });

    it('should render Report option', () => {
      renderComponent();
      expect(screen.getByText('Report')).toHaveTextContent('Report');
    });

    it('should render separator', () => {
      const { container } = renderComponent();
      const separator = container.querySelector('.primeSeperator');
      expect(separator?.tagName).toBe('DIV');
    });
  });

  describe('Copy URL Functionality', () => {
    it('should have Copy URL option visible', () => {
      renderComponent();
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });

    it('should render Copy URL option inside the primeBoardOption container', () => {
      renderComponent();
      const copyButton = screen.getByText('Copy URL');

      expect(copyButton.parentElement?.className).toContain('primeBoardOption');
    });
  });

  describe('Report Functionality', () => {
    it('should call reportBoardHandler when Report clicked', () => {
      renderComponent();
      const reportButton = screen.getByText('Report');

      fireEvent.click(reportButton);

      expect(mockReportBoardHandler).toHaveBeenCalledTimes(1);
    });

    it('should handle missing reportBoardHandler', () => {
      renderComponent({ reportBoardHandler: undefined });
      const reportButton = screen.getByText('Report');

      fireEvent.click(reportButton);

      expect(mockReportBoardHandler).not.toHaveBeenCalled();
    });

    it('should handle multiple report clicks', () => {
      renderComponent();
      const reportButton = screen.getByText('Report');

      fireEvent.click(reportButton);
      fireEvent.click(reportButton);

      expect(mockReportBoardHandler).toHaveBeenCalledTimes(2);
    });
  });

  describe('Click Outside Handler', () => {
    it('should add event listener on mount', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');

      renderComponent();

      expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), true);

      addEventListenerSpy.mockRestore();
    });

    it('should remove event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      const { unmount } = renderComponent();
      unmount();

      expect(removeEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), true);

      removeEventListenerSpy.mockRestore();
    });

    it('should call boardOptionsHandler when clicking outside', () => {
      renderComponent();

      // Click outside the component
      fireEvent.click(document.body);

      expect(mockBoardOptionsHandler).toHaveBeenCalled();
    });

    it('should not call boardOptionsHandler when clicking inside', () => {
      const { container } = renderComponent();
      const optionsList = container.firstChild;

      // Click inside the component
      fireEvent.click(optionsList as Element);

      expect(mockBoardOptionsHandler).not.toHaveBeenCalled();
    });

    it('should handle missing boardOptionsHandler', () => {
      renderComponent({ boardOptionsHandler: undefined });

      fireEvent.click(document.body);

      expect(mockBoardOptionsHandler).not.toHaveBeenCalled();
    });

    it('should handle multiple outside clicks', () => {
      renderComponent();

      fireEvent.click(document.body);
      fireEvent.click(document.body);
      fireEvent.click(document.body);

      expect(mockBoardOptionsHandler).toHaveBeenCalledTimes(3);
    });
  });

  describe('Board Props', () => {
    it('should accept board with different ID', () => {
      renderComponent({ board: { id: 'xyz-789' } });
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });

    it('should accept board with special characters in ID', () => {
      renderComponent({ board: { id: 'board-<test>-123' } });
      expect(screen.getByText('Report')).toHaveTextContent('Report');
    });

    it('should accept board with empty ID', () => {
      renderComponent({ board: { id: '' } });
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });

    it('should accept board with very long ID', () => {
      const longId = 'a'.repeat(1000);
      renderComponent({ board: { id: longId } });
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });
  });

  describe('Internationalization', () => {
    it('should use translated Copy URL text', () => {
      renderComponent();
      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
    });

    it('should use translated Report text', () => {
      renderComponent();
      expect(screen.getByText('Report')).toHaveTextContent('Report');
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.board.copyUrl': "Copier l'URL",
        'alm.community.board.report': 'Signaler',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityBoardOptions {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText("Copier l'URL")).toHaveTextContent("Copier l'URL");
      expect(screen.getByText('Signaler')).toHaveTextContent('Signaler');
    });

    it('should use default messages if translations missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityBoardOptions {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
      expect(screen.getByText('Report')).toHaveTextContent('Report');
    });
  });

  describe('CSS Classes', () => {
    it('should apply primeBoardOption class to Copy URL', () => {
      renderComponent();
      const copyOption = screen.getByText('Copy URL').parentElement;
      expect(copyOption?.className).toContain('primeBoardOption');
    });

    it('should apply primeBoardCriticalOption class to Report', () => {
      const { container } = renderComponent();
      const reportOption = container.querySelector('.primeBoardCriticalOption');
      expect(reportOption?.textContent).toBe('Report');
    });

    it('should have primeBoardOptionsList class on container', () => {
      const { container } = renderComponent();
      const optionsList = container.querySelector('.primeBoardOptionsList');
      expect(optionsList?.tagName).toBe('DIV');
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid successive report clicks', () => {
      renderComponent();
      const reportButton = screen.getByText('Report');

      fireEvent.click(reportButton);
      fireEvent.click(reportButton);

      expect(mockReportBoardHandler).toHaveBeenCalledTimes(2);
    });

    it('should handle all handlers being undefined', () => {
      renderComponent({
        boardOptionsHandler: undefined,
        copyBoardUrlHandler: undefined,
        reportBoardHandler: undefined,
      });

      expect(screen.getByText('Copy URL')).toHaveTextContent('Copy URL');
      expect(screen.getByText('Report')).toHaveTextContent('Report');
    });

    it('should handle component remount', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');

      const { unmount, rerender } = renderComponent();

      expect(addEventListenerSpy).toHaveBeenCalledTimes(1);

      unmount();
      expect(removeEventListenerSpy).toHaveBeenCalledTimes(1);

      rerender(
        <IntlProvider
          locale="en"
          messages={{
            'alm.community.board.copyUrl': 'Copy URL',
            'alm.community.board.report': 'Report',
          }}
        >
          <PrimeCommunityBoardOptions {...defaultProps} />
        </IntlProvider>
      );

      expect(addEventListenerSpy).toHaveBeenCalledTimes(2);

      addEventListenerSpy.mockRestore();
      removeEventListenerSpy.mockRestore();
    });
  });
});
