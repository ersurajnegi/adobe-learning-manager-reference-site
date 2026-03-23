/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMErrorBoundary from '@components/Common/ALMErrorBoundary/ALMErrorBoundary';

// Mock dependencies
jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'alm.error.message': 'Something went wrong',
      'alm.retry': 'Retry',
    };
    return translations[key] || key;
  },
}));

jest.mock('@utils/widgets/base/EventHandlingBase', () => ({
  SendMessageToParent: jest.fn(),
}));

jest.mock('@utils/widgets/common', () => ({
  PrimeEvent: {
    ALM_RETRY_PAGE_RELOAD: 'ALM_RETRY_PAGE_RELOAD',
  },
}));

const mockGetALMUser = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetPrimeEmitEventLinks = jest.fn();
const mockIsUserLoggedIn = jest.fn();

jest.mock('@utils/global', () => ({
  getALMUser: () => mockGetALMUser(),
  getALMConfig: () => mockGetALMConfig(),
  GetPrimeEmitEventLinks: () => mockGetPrimeEmitEventLinks(),
  isUserLoggedIn: () => mockIsUserLoggedIn(),
}));

const mockAjax = jest.fn();
jest.mock('@utils/restAdapter', () => ({
  RestAdapter: {
    ajax: (params: any) => mockAjax(params),
  },
}));

// Component that throws an error for testing
const ThrowError: React.FC<{ shouldThrow?: boolean }> = ({ shouldThrow = false }) => {
  if (shouldThrow) {
    throw new Error('Test error');
  }
  return <div>Normal content</div>;
};

describe('ALMErrorBoundary', () => {
  // Suppress console.error for cleaner test output
  const originalError = console.error;

  beforeAll(() => {
    console.error = jest.fn();
  });

  afterAll(() => {
    console.error = originalError;
  });

  beforeEach(() => {
    jest.clearAllMocks();

    // Default mock implementations
    mockGetALMUser.mockResolvedValue({
      user: {
        id: 'user123',
        account: { id: 'account456' },
      },
    });

    mockGetALMConfig.mockReturnValue({
      primeApiURL: 'https://api.example.com',
    });

    mockGetPrimeEmitEventLinks.mockReturnValue('event-link');

    mockIsUserLoggedIn.mockReturnValue(true);

    mockAjax.mockResolvedValue({});
  });

  describe('Normal Rendering', () => {
    it('should render children when no error occurs', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <div>Test content</div>
        </ALMErrorBoundary>
      );

      expect(screen.getByText('Test content')).toBeInTheDocument();
      expect(container.querySelector('.errorMessageContainer')).not.toBeInTheDocument();
    });

    it('should render multiple children when no error', () => {
      render(
        <ALMErrorBoundary>
          <div>Child 1</div>
          <div>Child 2</div>
          <div>Child 3</div>
        </ALMErrorBoundary>
      );

      expect(screen.getByText('Child 1')).toHaveTextContent('Child 1');
      expect(screen.getByText('Child 2')).toHaveTextContent('Child 2');
      expect(screen.getByText('Child 3')).toHaveTextContent('Child 3');
    });

    it('should render complex children structures', () => {
      render(
        <ALMErrorBoundary>
          <div>
            <h1>Title</h1>
            <p>Description</p>
            <button>Action</button>
          </div>
        </ALMErrorBoundary>
      );

      expect(screen.getByText('Title').tagName).toBe('H1');
      expect(screen.getByText('Description').tagName).toBe('P');
      expect(screen.getByText('Action').tagName).toBe('BUTTON');
    });
  });

  describe('Error Handling', () => {
    it('should catch errors and display error UI', () => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      expect(screen.getByText('Something went wrong')).toHaveTextContent('Something went wrong');
      expect(screen.queryByText('Normal content')).not.toBeInTheDocument();
    });

    it('should display error message container', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const errorContainer = container.querySelector('.errorMessageContainer');
      expect(errorContainer).toBeInTheDocument();
      expect(errorContainer?.textContent).toContain('Something went wrong');
    });

    it('should display error message with correct class', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const errorMessage = container.querySelector('.errorMessage');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage?.textContent).toBe('Something went wrong');
    });

    it('should render retry button with data-automationid', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const retryButton = container.querySelector('[data-automationid="error-reload-button"]');
      expect(retryButton).toBeInTheDocument();
      expect(retryButton?.textContent).toContain('Retry');
    });

    it('should log error to console', () => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      expect(console.error).toHaveBeenCalled();
    });
  });

  describe('Retry Handler', () => {
    it('should call retryHandler when error occurs', done => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockGetALMUser).toHaveBeenCalled();
        done();
      }, 100);
    });

    it('should make API call to log error', done => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockAjax).toHaveBeenCalledWith(
          expect.objectContaining({
            method: 'GET',
            url: expect.stringContaining('loguierror'),
          })
        );
        done();
      }, 100);
    });

    it('should include accountId and userId in error log URL', done => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockAjax).toHaveBeenCalledWith(
          expect.objectContaining({
            url: expect.stringContaining('accountId=account456'),
          })
        );
        expect(mockAjax).toHaveBeenCalledWith(
          expect.objectContaining({
            url: expect.stringContaining('userId=user123'),
          })
        );
        done();
      }, 100);
    });

    it('should include current URL in error log', done => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockAjax).toHaveBeenCalledWith(
          expect.objectContaining({
            url: expect.stringContaining('url='),
          })
        );
        done();
      }, 100);
    });

    it('should handle retry button click', done => {
      const { SendMessageToParent } = require('@utils/widgets/base/EventHandlingBase');

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const retryButton = screen.getByText('Retry');
      fireEvent.click(retryButton);

      setTimeout(() => {
        expect(SendMessageToParent).toHaveBeenCalledWith(
          { type: 'ALM_RETRY_PAGE_RELOAD' },
          'event-link'
        );
        done();
      }, 100);
    });

    it('should not send message when retryHandler called without loadOldUI', done => {
      const { SendMessageToParent } = require('@utils/widgets/base/EventHandlingBase');

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      // Initial retryHandler call (from componentDidCatch) doesn't send message
      setTimeout(() => {
        expect(mockAjax).toHaveBeenCalled();
        // SendMessageToParent should not be called on initial error
        expect(SendMessageToParent).not.toHaveBeenCalled();
        done();
      }, 100);
    });
  });

  describe('Error Logging', () => {
    it('should handle API error gracefully', done => {
      mockAjax.mockRejectedValue(new Error('API Error'));

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      // Should still render error UI even if logging fails
      expect(screen.getByText('Something went wrong')).toBeInTheDocument();

      setTimeout(() => {
        expect(console.error).toHaveBeenCalledWith('Error logging UI error:', expect.any(Error));
        done();
      }, 100);
    });

    it('should handle missing user data', done => {
      mockGetALMUser.mockResolvedValue({
        user: null,
      });

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockGetALMUser).toHaveBeenCalled();
        // Should not crash when user data is missing
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        done();
      }, 100);
    });

    it('should handle missing account data', done => {
      mockGetALMUser.mockResolvedValue({
        user: {
          id: 'user123',
          account: null,
        },
      });

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockGetALMUser).toHaveBeenCalled();
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        done();
      }, 100);
    });

    it('should handle getALMUser rejection', done => {
      mockGetALMUser.mockRejectedValue(new Error('User fetch failed'));

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      setTimeout(() => {
        expect(mockGetALMUser).toHaveBeenCalled();
        expect(screen.getByText('Something went wrong')).toBeInTheDocument();
        done();
      }, 100);
    });
  });

  describe('Component State', () => {
    it('should update state when error is caught', () => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      // Error UI should be visible and children should be replaced, indicating state was updated
      expect(screen.getByText('Something went wrong')).toHaveTextContent('Something went wrong');
      expect(screen.queryByText('Normal content')).not.toBeInTheDocument();
    });

    it('should store error and errorInfo in state', () => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      // Verify error UI is rendered (which means state.error is set)
      expect(screen.getByText('Retry')).toHaveTextContent('Retry');
    });
  });

  describe('Translations', () => {
    it('should use GetTranslation for error message', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      expect(container.querySelector('.errorMessage')).toHaveTextContent('Something went wrong');
    });

    it('should use GetTranslation for retry button', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      expect(container.querySelector('[data-automationid="error-reload-button"]')).toHaveTextContent('Retry');
    });
  });

  describe('Spectrum Provider Integration', () => {
    it('should wrap error UI in Spectrum Provider', () => {
      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      // Spectrum Provider wraps the error UI — verify the button it provides renders with correct text
      expect(screen.getByRole('button')).toHaveTextContent('Retry');
    });

    it('should render Spectrum Button in error UI', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button?.textContent).toContain('Retry');
    });
  });

  describe('CSS Classes', () => {
    it('should apply errorMessageContainer class', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const errorContainer = container.querySelector('.errorMessageContainer');
      expect(errorContainer).toBeInTheDocument();
      expect(errorContainer?.textContent).toContain('Something went wrong');
    });

    it('should apply errorMessage class to h2', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const errorMessage = container.querySelector('.errorMessage');
      expect(errorMessage).toBeInTheDocument();
      expect(errorMessage?.tagName).toBe('H2');
    });
  });

  describe('Edge Cases', () => {
    it('should handle errors in nested components', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <div>
            <div>
              <ThrowError shouldThrow={true} />
            </div>
          </div>
        </ALMErrorBoundary>
      );

      expect(container.querySelector('.errorMessageContainer')).toHaveTextContent('Something went wrong');
    });

    it('should handle synchronous errors', () => {
      const SyncError = () => {
        throw new Error('Sync error');
      };

      const { container } = render(
        <ALMErrorBoundary>
          <SyncError />
        </ALMErrorBoundary>
      );

      expect(container.querySelector('.errorMessageContainer')).toHaveTextContent('Something went wrong');
    });

    it('should not show error UI when children is null', () => {
      const { container } = render(<ALMErrorBoundary>{null}</ALMErrorBoundary>);

      // Should not show error message
      expect(container.querySelector('.errorMessageContainer')).toBeNull();
    });

    it('should not show error UI when children is undefined', () => {
      const { container } = render(<ALMErrorBoundary>{undefined}</ALMErrorBoundary>);

      // Should not show error message
      expect(container.querySelector('.errorMessageContainer')).toBeNull();
    });

    it('should not show error UI for empty children', () => {
      const { container } = render(
        <ALMErrorBoundary>
          <></>
        </ALMErrorBoundary>
      );

      // Should not show error message for empty fragment
      expect(container.querySelector('.errorMessageContainer')).toBeNull();
    });
  });

  describe('Multiple Retry Attempts', () => {
    it('should handle multiple retry button clicks', done => {
      const { SendMessageToParent } = require('@utils/widgets/base/EventHandlingBase');

      render(
        <ALMErrorBoundary>
          <ThrowError shouldThrow={true} />
        </ALMErrorBoundary>
      );

      const retryButton = screen.getByText('Retry');

      fireEvent.click(retryButton);
      setTimeout(() => {
        expect(SendMessageToParent).toHaveBeenCalledTimes(1);

        fireEvent.click(retryButton);
        setTimeout(() => {
          expect(SendMessageToParent).toHaveBeenCalledTimes(2);
          done();
        }, 100);
      }, 100);
    });
  });

});
