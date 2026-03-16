/**
 * Unit Tests for AlertDialog
 * Focused test suite for alert dialog component
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import { AlertDialog, AlertType, renderAlert } from '../../../almLib/common/Alert/AlertDialog';

// Mock dependencies
const mockGetALMConfig = jest.fn();
const mockGetModalTheme = jest.fn();
const mockGetModalColorScheme = jest.fn();

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getModalTheme: (theme: string) => mockGetModalTheme(theme),
  getModalColorScheme: (theme: string) => mockGetModalColorScheme(theme),
}));

jest.mock('@spectrum-icons/workflow/Alert', () => {
  return function Alert(props: any) {
    return require('react').createElement('svg', {
      'data-testid': 'alert-icon',
      className: props.UNSAFE_className,
    });
  };
});

jest.mock('@spectrum-icons/workflow/CheckmarkCircleOutline', () => {
  return function CheckmarkCircleOutline(props: any) {
    return require('react').createElement('svg', {
      'data-testid': 'checkmark-icon',
      className: props.UNSAFE_className,
    });
  };
});

jest.mock('@adobe/react-spectrum', () => ({
  Provider: ({ children }: any) => children,
}));

describe('AlertDialog', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue({
      themeData: { name: 'light' },
    });
    mockGetModalTheme.mockReturnValue({});
    mockGetModalColorScheme.mockReturnValue('light');
  });

  describe('AlertType Enum', () => {
    it('should have success type', () => {
      expect(AlertType.success).toBe('success');
    });

    it('should have error type', () => {
      expect(AlertType.error).toBe('error');
    });
  });

  describe('renderAlert Function', () => {
    it('should render success icon for success type', () => {
      const { container } = render(<div>{renderAlert('success')}</div>);
      expect(container.querySelector('[data-testid="checkmark-icon"]')).toBeTruthy();
    });

    it('should render error icon for error type', () => {
      const { container } = render(<div>{renderAlert('error')}</div>);
      expect(container.querySelector('[data-testid="alert-icon"]')).toBeTruthy();
    });

    it('should apply success class to success icon', () => {
      const { container } = render(<div>{renderAlert('success')}</div>);
      const icon = container.querySelector('[data-testid="checkmark-icon"]');
      const classStr = icon?.getAttribute('class') || '';
      expect(classStr).toContain('success');
    });

    it('should apply error class to error icon', () => {
      const { container } = render(<div>{renderAlert('error')}</div>);
      const icon = container.querySelector('[data-testid="alert-icon"]');
      const classStr = icon?.getAttribute('class') || '';
      expect(classStr).toContain('error');
    });
  });

  describe('Component Rendering', () => {
    it('should render alert when show is true', () => {
      render(<AlertDialog type="success" show={true} message="Test message" />);
      expect(screen.getByRole('alert')).toBeTruthy();
    });

    it('should not render alert when show is false', () => {
      render(<AlertDialog type="success" show={false} message="Test message" />);
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('should render success type alert', () => {
      const { container } = render(<AlertDialog type="success" show={true} message="Success!" />);
      expect(container.querySelector('[data-testid="checkmark-icon"]')).toBeTruthy();
    });

    it('should render error type alert', () => {
      const { container } = render(<AlertDialog type="error" show={true} message="Error!" />);
      expect(container.querySelector('[data-testid="alert-icon"]')).toBeTruthy();
    });

    it('should render message content', () => {
      render(<AlertDialog type="success" show={true} message="Test message content" />);
      const alert = screen.getByRole('alert');
      expect(alert.innerHTML).toContain('Test message content');
    });

    it('should render HTML message', () => {
      render(<AlertDialog type="success" show={true} message="<strong>Bold message</strong>" />);
      const alert = screen.getByRole('alert');
      expect(alert.innerHTML).toContain('<strong>Bold message</strong>');
    });
  });

  describe('Accessibility', () => {
    it('should have alert role', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      const alert = screen.getByRole('alert');
      expect(alert).toBeTruthy();
    });

    it('should have aria-atomic attribute', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      const alert = screen.getByRole('alert');
      expect(alert.getAttribute('aria-atomic')).toBe('true');
    });

    it('should have aria-live attribute', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      const alert = screen.getByRole('alert');
      expect(alert.getAttribute('aria-live')).toBe('assertive');
    });
  });

  describe('Theme Integration', () => {
    it('should call getALMConfig to get theme', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should call getModalTheme with theme name', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      expect(mockGetModalTheme).toHaveBeenCalledWith('light');
    });

    it('should call getModalColorScheme with theme name', () => {
      render(<AlertDialog type="success" show={true} message="Test" />);
      expect(mockGetModalColorScheme).toHaveBeenCalledWith('light');
    });

    it('should handle missing theme data', () => {
      mockGetALMConfig.mockReturnValue({});
      render(<AlertDialog type="success" show={true} message="Test" />);
      expect(mockGetModalTheme).toHaveBeenCalledWith(undefined);
    });

    it('should handle dark theme', () => {
      mockGetALMConfig.mockReturnValue({
        themeData: { name: 'dark' },
      });
      render(<AlertDialog type="success" show={true} message="Test" />);
      expect(mockGetModalTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty message', () => {
      render(<AlertDialog type="success" show={true} message="" />);
      const alert = screen.getByRole('alert');
      expect(alert.innerHTML).toBe('');
    });

    it('should handle long messages', () => {
      const longMessage = 'A'.repeat(1000);
      render(<AlertDialog type="success" show={true} message={longMessage} />);
      const alert = screen.getByRole('alert');
      expect(alert.innerHTML).toContain(longMessage);
    });

    it('should handle special characters in message', () => {
      const specialMessage = '<>&"\'';
      render(<AlertDialog type="success" show={true} message={specialMessage} />);
      const alert = screen.getByRole('alert');
      // JSDOM escapes < > & characters in innerHTML
      expect(alert.innerHTML).toBe('&lt;&gt;&amp;"\'');
    });

    it('should toggle visibility', () => {
      const { rerender } = render(
        <AlertDialog type="success" show={true} message="Test" />
      );
      expect(screen.getByRole('alert')).toBeTruthy();

      rerender(<AlertDialog type="success" show={false} message="Test" />);
      expect(screen.queryByRole('alert')).toBeNull();
    });

    it('should change type', () => {
      const { container, rerender } = render(
        <AlertDialog type="success" show={true} message="Test" />
      );
      expect(container.querySelector('[data-testid="checkmark-icon"]')).toBeTruthy();

      rerender(<AlertDialog type="error" show={true} message="Test" />);
      expect(container.querySelector('[data-testid="alert-icon"]')).toBeTruthy();
    });
  });

  describe('CSS Classes', () => {
    it('should apply alert classes', () => {
      const { container } = render(
        <AlertDialog type="success" show={true} message="Test" />
      );
      const backdrop = container.querySelector('[class*="alertbackdrop"]');
      expect(backdrop).toBeTruthy();
    });

    it('should apply icon type class', () => {
      const { container } = render(
        <AlertDialog type="success" show={true} message="Test" />
      );
      const iconType = container.querySelector('[class*="alertIconType"]');
      expect(iconType).toBeTruthy();
    });

    it('should apply message class', () => {
      const { container } = render(
        <AlertDialog type="success" show={true} message="Test" />
      );
      const messageDiv = container.querySelector('[class*="alertMessage"]');
      expect(messageDiv).toBeTruthy();
    });
  });
});

