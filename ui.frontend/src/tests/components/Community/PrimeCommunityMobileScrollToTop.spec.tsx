import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeCommunityMobileScrollToTop from '@components/Community/PrimeCommunityMobileScrollToTop/PrimeCommunityMobileScrollToTop';

// Mock Spectrum Icon
jest.mock('@spectrum-icons/workflow/ChevronUp', () => {
  return function ChevronUp() {
    return <svg data-testid="chevron-up-icon">↑</svg>;
  };
});

describe('PrimeCommunityMobileScrollToTop', () => {
  let scrollToSpy: jest.SpyInstance;

  beforeEach(() => {
    scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    scrollToSpy.mockRestore();
  });

  const renderComponent = () => {
    return render(<PrimeCommunityMobileScrollToTop />);
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      // The wrapper div contains a button with the scroll-to-top icon
      expect(container.querySelector('button')).toBeInTheDocument();
      expect(container.querySelector('button')?.tagName).toBe('BUTTON');
    });

    it('should render the button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      expect(button).toBeInTheDocument();
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should render ChevronUp icon', () => {
      renderComponent();
      expect(screen.getByTestId('chevron-up-icon').tagName).toBe('svg');
    });

    it('should have correct button element', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      expect(button?.tagName).toBe('BUTTON');
    });
  });

  describe('Scroll Functionality', () => {
    it('should call window.scrollTo when clicked', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledTimes(1);
    });

    it('should scroll to top (0, 0) coordinates', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should scroll to top when button is clicked', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button') as HTMLElement;

      fireEvent.click(button);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should handle multiple clicks', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);
      fireEvent.click(wrapper);
      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledTimes(3);
    });

    it('should always scroll to same position', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);
      expect(scrollToSpy).toHaveBeenLastCalledWith(0, 0);

      fireEvent.click(wrapper);
      expect(scrollToSpy).toHaveBeenLastCalledWith(0, 0);
    });
  });

  describe('Event Handling', () => {
    it('should handle click event on wrapper div', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should handle rapid clicks', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      for (let i = 0; i < 10; i++) {
        fireEvent.click(wrapper);
      }

      expect(scrollToSpy).toHaveBeenCalledTimes(10);
    });
  });

  describe('Component Structure', () => {
    it('should have wrapper div containing button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');

      expect(button).toBeInTheDocument();
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should have button containing icon', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      const icon = button?.querySelector('[data-testid="chevron-up-icon"]');

      expect(icon).toBeInTheDocument();
      expect(icon?.tagName.toLowerCase()).toBe('svg');
    });

    it('should render in a fragment', () => {
      const { container } = renderComponent();
      // Component uses fragment (<>), so the wrapper div renders directly; it wraps a button
      expect(container.querySelector('button')).toBeInTheDocument();
      expect(container.querySelector('button')?.tagName).toBe('BUTTON');
    });
  });

  describe('CSS Classes', () => {
    it('should apply primeCommunityTopBack class to wrapper', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]');

      expect(wrapper?.className).toContain('primeCommunityTopBack');
    });

    it('should apply primeCommunityScrollToTopButton class to button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');

      expect(button?.className).toContain('primeCommunityScrollToTopButton');
    });
  });

  describe('Accessibility', () => {
    it('should render as a button element', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');

      expect(button).toBeInTheDocument();
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should be clickable', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button') as HTMLElement;

      fireEvent.click(button);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should have icon for visual indication', () => {
      renderComponent();
      expect(screen.getByTestId('chevron-up-icon').tagName.toLowerCase()).toBe('svg');
    });
  });

  describe('Icon Integration', () => {
    it('should render ChevronUp icon component', () => {
      renderComponent();
      const icon = screen.getByTestId('chevron-up-icon');
      expect(icon.tagName.toLowerCase()).toBe('svg');
    });

    it('should render icon inside button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      const icon = button?.querySelector('[data-testid="chevron-up-icon"]');

      expect(icon?.tagName.toLowerCase()).toBe('svg');
    });
  });

  describe('Props Handling', () => {
    it('should render without any props', () => {
      const { container } = render(<PrimeCommunityMobileScrollToTop />);
      expect(container.querySelector('[class*="primeCommunityTopBack"]')?.className).toContain('primeCommunityTopBack');
    });

    it('should ignore additional props', () => {
      const { container } = render(<PrimeCommunityMobileScrollToTop extraProp="test" />);
      expect(container.querySelector('[class*="primeCommunityTopBack"]')?.className).toContain('primeCommunityTopBack');
    });
  });

  describe('Edge Cases', () => {
    it('should handle click when page is already at top', () => {
      Object.defineProperty(window, 'scrollY', { value: 0, writable: true });

      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should handle click when page is scrolled down', () => {
      Object.defineProperty(window, 'scrollY', { value: 1000, writable: true });

      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;

      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should not break with null props', () => {
      const { container } = render(<PrimeCommunityMobileScrollToTop {...(null as any)} />);
      expect(container.querySelector('[class*="primeCommunityTopBack"]')?.className).toContain('primeCommunityTopBack');
    });

    it('should not break with undefined props', () => {
      const { container } = render(<PrimeCommunityMobileScrollToTop {...(undefined as any)} />);
      expect(container.querySelector('[class*="primeCommunityTopBack"]')?.className).toContain('primeCommunityTopBack');
    });
  });

  describe('Re-render Behavior', () => {
    it('should maintain functionality after re-render', () => {
      const { container, rerender } = renderComponent();

      rerender(<PrimeCommunityMobileScrollToTop />);

      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });

    it('should handle multiple re-renders', () => {
      const { container, rerender } = renderComponent();

      rerender(<PrimeCommunityMobileScrollToTop />);
      rerender(<PrimeCommunityMobileScrollToTop />);
      rerender(<PrimeCommunityMobileScrollToTop />);

      const wrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      fireEvent.click(wrapper);

      expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
    });
  });

});
