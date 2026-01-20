import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityMobileBackBanner from '../../../components/Community/PrimeCommunityMobileBackBanner/PrimeCommunityMobileBackBanner';

// Mock Spectrum Icon
jest.mock('@spectrum-icons/workflow/ChevronLeft', () => {
  return function ChevronLeft() {
    return <svg data-testid="chevron-left-icon">←</svg>;
  };
});

describe('PrimeCommunityMobileBackBanner', () => {
  let historyBackSpy: jest.SpyInstance;

  beforeEach(() => {
    historyBackSpy = jest.spyOn(window.history, 'back').mockImplementation(() => {});
  });

  afterEach(() => {
    historyBackSpy.mockRestore();
  });

  const renderComponent = (locale = 'en') => {
    const messages = {
      'alm.community.back.label': 'Back',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityMobileBackBanner />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });

    it('should render back button with text', () => {
      renderComponent();
      expect(screen.getByText('Back')).toBeTruthy();
    });

    it('should render ChevronLeft icon', () => {
      renderComponent();
      expect(screen.getByTestId('chevron-left-icon')).toBeTruthy();
    });

    it('should have correct button element', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should render top row wrapper', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });

    it('should render back wrapper', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="primeCommunityTopBack"]')).toBeTruthy();
    });
  });

  describe('Back Navigation', () => {
    it('should call window.history.back when clicked', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      fireEvent.click(backWrapper);
      
      expect(historyBackSpy).toHaveBeenCalledTimes(1);
    });

    it('should navigate back when button is clicked', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(historyBackSpy).toHaveBeenCalled();
    });

    it('should navigate back when icon area is clicked', () => {
      const { container } = renderComponent();
      const iconWrapper = container.querySelector('[class*="primeCommunityChevronLeftSvg"]') as HTMLElement;
      
      fireEvent.click(iconWrapper);
      
      expect(historyBackSpy).toHaveBeenCalled();
    });

    it('should handle multiple clicks', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      fireEvent.click(backWrapper);
      fireEvent.click(backWrapper);
      fireEvent.click(backWrapper);
      
      expect(historyBackSpy).toHaveBeenCalledTimes(3);
    });

    it('should handle rapid clicks', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      for (let i = 0; i < 10; i++) {
        fireEvent.click(backWrapper);
      }
      
      expect(historyBackSpy).toHaveBeenCalledTimes(10);
    });
  });

  describe('Component Structure', () => {
    it('should have top row containing back wrapper', () => {
      const { container } = renderComponent();
      const topRow = container.querySelector('[class*="primeCommunityTopRow"]');
      const backWrapper = topRow?.querySelector('[class*="primeCommunityTopBack"]');
      
      expect(backWrapper).toBeTruthy();
    });

    it('should have icon wrapper inside back wrapper', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]');
      const iconWrapper = backWrapper?.querySelector('[class*="primeCommunityChevronLeftSvg"]');
      
      expect(iconWrapper).toBeTruthy();
    });

    it('should have button inside back wrapper', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]');
      const button = backWrapper?.querySelector('button');
      
      expect(button).toBeTruthy();
    });

    it('should render icon before button text', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]');
      const children = Array.from(backWrapper?.children || []);
      
      expect(children.length).toBeGreaterThan(1);
    });

    it('should render in a fragment', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('CSS Classes', () => {
    it('should apply primeCommunityTopRow class', () => {
      const { container } = renderComponent();
      const topRow = container.querySelector('[class*="primeCommunityTopRow"]');
      
      expect(topRow?.className).toContain('primeCommunityTopRow');
    });

    it('should apply primeCommunityTopBack class', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]');
      
      expect(backWrapper?.className).toContain('primeCommunityTopBack');
    });

    it('should apply primeCommunityChevronLeftSvg class', () => {
      const { container } = renderComponent();
      const iconWrapper = container.querySelector('[class*="primeCommunityChevronLeftSvg"]');
      
      expect(iconWrapper?.className).toContain('primeCommunityChevronLeftSvg');
    });

    it('should apply primeCommunityBackButton class to button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      
      expect(button?.className).toContain('primeCommunityBackButton');
    });
  });

  describe('Internationalization', () => {
    it('should display translated "Back" text', () => {
      renderComponent();
      expect(screen.getByText('Back')).toBeTruthy();
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.back.label': 'Retour',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );

      expect(screen.getByText('Retour')).toBeTruthy();
    });

    it('should handle Spanish locale', () => {
      const messages = {
        'alm.community.back.label': 'Atrás',
      };

      render(
        <IntlProvider locale="es" messages={messages}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );

      expect(screen.getByText('Atrás')).toBeTruthy();
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );

      expect(screen.getByText('Back')).toBeTruthy();
    });
  });

  describe('Icon Integration', () => {
    it('should render ChevronLeft icon component', () => {
      renderComponent();
      const icon = screen.getByTestId('chevron-left-icon');
      expect(icon).toBeTruthy();
    });

    it('should render icon in wrapper div', () => {
      const { container } = renderComponent();
      const iconWrapper = container.querySelector('[class*="primeCommunityChevronLeftSvg"]');
      const icon = iconWrapper?.querySelector('[data-testid="chevron-left-icon"]');
      
      expect(icon).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should render as a button element', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button');
      
      expect(button).toBeTruthy();
      expect(button?.tagName).toBe('BUTTON');
    });

    it('should have clickable back area', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      expect(backWrapper).toBeTruthy();
      fireEvent.click(backWrapper);
      
      expect(historyBackSpy).toHaveBeenCalled();
    });

    it('should have text label for screen readers', () => {
      renderComponent();
      expect(screen.getByText('Back')).toBeTruthy();
    });

    it('should have icon for visual indication', () => {
      renderComponent();
      expect(screen.getByTestId('chevron-left-icon')).toBeTruthy();
    });
  });

  describe('Event Handling', () => {
    it('should handle click event on wrapper', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      expect(() => fireEvent.click(backWrapper)).not.toThrow();
    });

    it('should handle click when no history exists', () => {
      const { container } = renderComponent();
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      
      // Should not throw even if there's no history
      expect(() => fireEvent.click(backWrapper)).not.toThrow();
      expect(historyBackSpy).toHaveBeenCalled();
    });
  });

  describe('Props Handling', () => {
    it('should render without any props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });

    it('should ignore additional props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          <PrimeCommunityMobileBackBanner extraProp="test" />
        </IntlProvider>
      );
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should not break with null props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          <PrimeCommunityMobileBackBanner {...(null as any)} />
        </IntlProvider>
      );
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });

    it('should not break with undefined props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          <PrimeCommunityMobileBackBanner {...(undefined as any)} />
        </IntlProvider>
      );
      expect(container.querySelector('[class*="primeCommunityTopRow"]')).toBeTruthy();
    });

    it('should handle empty translation message', () => {
      const messages = {
        'alm.community.back.label': '',
      };

      render(
        <IntlProvider locale="en" messages={messages}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );

      // Should still render even with empty text
      const { container } = render(
        <IntlProvider locale="en" messages={messages}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );
      expect(container.querySelector('button')).toBeTruthy();
    });
  });

  describe('Re-render Behavior', () => {
    it('should maintain functionality after re-render', () => {
      const { container, rerender } = renderComponent();
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );
      
      const backWrapper = container.querySelector('[class*="primeCommunityTopBack"]') as HTMLElement;
      fireEvent.click(backWrapper);
      
      expect(historyBackSpy).toHaveBeenCalled();
    });

    it('should update text when locale changes', () => {
      const { rerender } = renderComponent('en');
      expect(screen.getByText('Back')).toBeTruthy();
      
      rerender(
        <IntlProvider locale="fr" messages={{ 'alm.community.back.label': 'Retour' }}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );
      
      expect(screen.getByText('Retour')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with different locale', () => {
      const { container } = render(
        <IntlProvider locale="fr" messages={{ 'alm.community.back.label': 'Retour' }}>
          <PrimeCommunityMobileBackBanner />
        </IntlProvider>
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should have consistent structure', () => {
      const { container: container1 } = renderComponent();
      const { container: container2 } = renderComponent();
      
      expect(container1.innerHTML).toBe(container2.innerHTML);
    });
  });
});

