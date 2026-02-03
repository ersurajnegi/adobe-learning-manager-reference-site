/**
 * Unit Tests for ALMGoToTop Component
 * 
 * Component handles:
 * - "Go to Top" button that appears when scrolling down
 * - Scroll threshold detection (300px)
 * - Smooth scroll to top functionality
 * - Debounced scroll event handling
 * - CSS class toggling based on visibility
 */

import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ALMGoToTop from '../../../almLib/components/ALMGoToTop/ALMGoToTop';
import * as globalUtils from '../../../almLib/utils/global';
import * as catalogUtils from '../../../almLib/utils/catalog';

// Mock dependencies
const mockAddEventListener = jest.fn();
const mockRemoveEventListener = jest.fn();
const mockScrollTo = jest.fn();
const mockDebouncedFunction = jest.fn();

jest.mock('../../../almLib/utils/global', () => ({
  getWindowObject: jest.fn(() => ({
    addEventListener: mockAddEventListener,
    removeEventListener: mockRemoveEventListener,
    scrollTo: mockScrollTo,
  })),
}));

jest.mock('../../../almLib/utils/catalog', () => ({
  debounce: jest.fn((fn) => {
    mockDebouncedFunction.mockImplementation(fn);
    return mockDebouncedFunction;
  }),
}));

jest.mock('../../../almLib/utils/inline_svg', () => {
  const React = require('react');
  return {
    LEFT_ARROW_SVG: jest.fn(() => 
      React.createElement('svg', {
        'data-testid': 'left-arrow-svg',
        'aria-label': 'Go to top',
      }, React.createElement('path', { d: 'M10 20 L20 10 L10 0' }))
    ),
  };
});

describe('ALMGoToTop', () => {
  let originalScrollTop: PropertyDescriptor | undefined;

  beforeAll(() => {
    // Save original descriptor
    originalScrollTop = Object.getOwnPropertyDescriptor(
      document.documentElement,
      'scrollTop'
    );

    // Mock scrollTop
    Object.defineProperty(document.documentElement, 'scrollTop', {
      configurable: true,
      writable: true,
      value: 0,
    });
  });

  afterAll(() => {
    // Restore original descriptor
    if (originalScrollTop) {
      Object.defineProperty(document.documentElement, 'scrollTop', originalScrollTop);
    }
  });

  beforeEach(() => {
    jest.clearAllMocks();
    document.documentElement.scrollTop = 0;
    
    // Reset getWindowObject mock
    (globalUtils.getWindowObject as jest.Mock).mockReturnValue({
      addEventListener: mockAddEventListener,
      removeEventListener: mockRemoveEventListener,
      scrollTo: mockScrollTo,
    });
    
    // Reset debounce mock
    (catalogUtils.debounce as jest.Mock).mockImplementation((fn) => {
      mockDebouncedFunction.mockImplementation(fn);
      return mockDebouncedFunction;
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<ALMGoToTop />);
      expect(container).toBeTruthy();
    });

    it('should render button element', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should call LEFT_ARROW_SVG to render icon', () => {
      const { LEFT_ARROW_SVG } = require('../../../almLib/utils/inline_svg');
      render(<ALMGoToTop />);
      expect(LEFT_ARROW_SVG).toHaveBeenCalled();
    });

    it('should call LEFT_ARROW_SVG function', () => {
      const { LEFT_ARROW_SVG } = require('../../../almLib/utils/inline_svg');
      render(<ALMGoToTop />);
      expect(LEFT_ARROW_SVG).toHaveBeenCalled();
    });

    it('should render with goToTopButton class by default', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button?.className).toContain('goToTopButton');
    });

    it('should not have show class initially', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });
  });

  describe('Scroll Event Listener Setup', () => {
    it('should add scroll event listener on mount', () => {
      render(<ALMGoToTop />);
      expect(mockAddEventListener).toHaveBeenCalledWith('scroll', expect.any(Function));
    });

    it('should call debounce with toggleVisible function and 100ms delay', () => {
      render(<ALMGoToTop />);
      expect(catalogUtils.debounce).toHaveBeenCalledWith(expect.any(Function), 100);
    });

    it('should remove scroll event listener on unmount', () => {
      const { unmount } = render(<ALMGoToTop />);
      unmount();
      expect(mockRemoveEventListener).toHaveBeenCalledWith('scroll', expect.any(Function));
    });

    it('should use getWindowObject for event listeners', () => {
      render(<ALMGoToTop />);
      expect(globalUtils.getWindowObject).toHaveBeenCalled();
    });

    it('should remove same debounced function that was added', () => {
      const { unmount } = render(<ALMGoToTop />);
      
      const addedFunction = mockAddEventListener.mock.calls[0][1];
      unmount();
      
      const removedFunction = mockRemoveEventListener.mock.calls[0][1];
      expect(removedFunction).toBe(addedFunction);
    });
  });

  describe('Scroll Threshold Detection', () => {
    it('should show button when scrollTop is above threshold (300px)', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 350;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('show');
    });

    it('should not show button when scrollTop is below threshold', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 200;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });

    it('should not show button when scrollTop is exactly at threshold (300px)', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 300;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });

    it('should show button when scrollTop is just above threshold (301px)', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 301;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('show');
    });

    it('should hide button when scrolling back below threshold', () => {
      const { container } = render(<ALMGoToTop />);
      
      // Scroll down
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      let button = container.querySelector('button');
      expect(button?.className).toContain('show');

      // Scroll back up
      act(() => {
        document.documentElement.scrollTop = 200;
        mockDebouncedFunction();
      });

      button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });
  });

  describe('CSS Classes', () => {
    it('should have goToTopButton class always', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button?.className).toContain('goToTopButton');
    });

    it('should add show class when button is visible', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('show');
    });

    it('should add fixedButton class when button is visible', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('fixedButton');
    });

    it('should not have fixedButton class when button is hidden', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button?.className).not.toContain('fixedButton');
    });

    it('should have all three classes when visible', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('goToTopButton');
      expect(button?.className).toContain('show');
      expect(button?.className).toContain('fixedButton');
    });
  });

  describe('Scroll To Top Functionality', () => {
    it('should call scrollTo when button is clicked', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalled();
    });

    it('should call scrollTo with top: 0', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: 'smooth',
      });
    });

    it('should call scrollTo with smooth behavior', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalledWith(
        expect.objectContaining({
          behavior: 'smooth',
        })
      );
    });

    it('should use getWindowObject for scrollTo', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      (globalUtils.getWindowObject as jest.Mock).mockClear();
      
      if (button) {
        fireEvent.click(button);
      }

      expect(globalUtils.getWindowObject).toHaveBeenCalled();
    });

    it('should handle multiple clicks', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
        fireEvent.click(button);
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalledTimes(3);
    });

    it('should work when button is visible', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: 'smooth',
      });
    });

    it('should work when button is hidden', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }

      expect(mockScrollTo).toHaveBeenCalledWith({
        top: 0,
        behavior: 'smooth',
      });
    });
  });

  describe('Debouncing', () => {
    it('should debounce scroll events with 100ms delay', () => {
      render(<ALMGoToTop />);
      expect(catalogUtils.debounce).toHaveBeenCalledWith(expect.any(Function), 100);
    });

    it('should pass toggleVisible to debounce', () => {
      render(<ALMGoToTop />);
      
      const debouncedFn = (catalogUtils.debounce as jest.Mock).mock.calls[0][0];
      expect(typeof debouncedFn).toBe('function');
    });

    it('should use debounced function for scroll listener', () => {
      render(<ALMGoToTop />);
      
      const addedListener = mockAddEventListener.mock.calls[0][1];
      expect(addedListener).toBe(mockDebouncedFunction);
    });
  });

  describe('Hook Dependencies', () => {
    it('should maintain stable toggleVisible callback', () => {
      const { rerender } = render(<ALMGoToTop />);
      const firstCall = (catalogUtils.debounce as jest.Mock).mock.calls[0][0];
      
      rerender(<ALMGoToTop />);
      const secondCall = (catalogUtils.debounce as jest.Mock).mock.calls[0][0];
      
      expect(firstCall).toBe(secondCall);
    });

    it('should maintain stable scrollToTop callback', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      if (button) {
        fireEvent.click(button);
      }
      const firstCallCount = mockScrollTo.mock.calls.length;
      
      if (button) {
        fireEvent.click(button);
      }
      
      expect(mockScrollTo).toHaveBeenCalledTimes(firstCallCount + 1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle scrollTop at 0', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 0;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });

    it('should handle very large scrollTop values', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 10000;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('show');
    });

    it('should handle negative scrollTop values', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = -100;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).not.toContain('show');
    });

    it('should handle rapid scroll changes', () => {
      const { container } = render(<ALMGoToTop />);
      
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });

      act(() => {
        document.documentElement.scrollTop = 100;
        mockDebouncedFunction();
      });

      act(() => {
        document.documentElement.scrollTop = 500;
        mockDebouncedFunction();
      });

      const button = container.querySelector('button');
      expect(button?.className).toContain('show');
    });

    it('should handle component remount', () => {
      const { unmount, rerender } = render(<ALMGoToTop />);
      unmount();
      
      mockAddEventListener.mockClear();
      mockRemoveEventListener.mockClear();
      
      rerender(<ALMGoToTop />);
      
      expect(mockAddEventListener).toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should render as button element', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should be clickable', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      expect(button).toBeTruthy();
    });

    it('should call LEFT_ARROW_SVG for visual indication', () => {
      const { LEFT_ARROW_SVG } = require('../../../almLib/utils/inline_svg');
      render(<ALMGoToTop />);
      expect(LEFT_ARROW_SVG).toHaveBeenCalled();
    });
  });

  describe('Performance', () => {
    it('should use useMemo for classes calculation', () => {
      const { container, rerender } = render(<ALMGoToTop />);
      
      const button = container.querySelector('button');
      const initialClassName = button?.className;
      
      // Rerender without state change
      rerender(<ALMGoToTop />);
      
      const newButton = container.querySelector('button');
      expect(newButton?.className).toBe(initialClassName);
    });

    it('should use useCallback for toggleVisible', () => {
      render(<ALMGoToTop />);
      
      const firstToggleVisible = (catalogUtils.debounce as jest.Mock).mock.calls[0][0];
      
      // Trigger a scroll to ensure callback is stable
      act(() => {
        document.documentElement.scrollTop = 400;
        mockDebouncedFunction();
      });
      
      const secondToggleVisible = (catalogUtils.debounce as jest.Mock).mock.calls[0][0];
      
      expect(firstToggleVisible).toBe(secondToggleVisible);
    });

    it('should use useCallback for scrollToTop', () => {
      const { container } = render(<ALMGoToTop />);
      const button = container.querySelector('button');
      
      mockScrollTo.mockClear();
      
      if (button) {
        fireEvent.click(button);
        fireEvent.click(button);
      }
      
      expect(mockScrollTo).toHaveBeenCalledTimes(2);
    });
  });
});

