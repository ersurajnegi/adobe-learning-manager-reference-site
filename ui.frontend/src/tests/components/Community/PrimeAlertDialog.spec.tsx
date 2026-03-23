import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrimeAlertDialog from '../../../almLib/components/Community/PrimeAlertDialog/PrimeAlertDialog';

// Mock dependencies
const mockGetALMConfig = jest.fn();
const mockGetModalTheme = jest.fn();
const mockGetModalColorScheme = jest.fn();
const mockSendEvent = jest.fn();
const mockOnPrimaryAction = jest.fn();
const mockOnSecondaryAction = jest.fn();

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getModalTheme: (themeName: string) => mockGetModalTheme(themeName),
  getModalColorScheme: (themeName: string) => mockGetModalColorScheme(themeName),
  sendEvent: (event: string) => mockSendEvent(event),
}));

jest.mock('../../../almLib/utils/widgets/common', () => ({
  PrimeEvent: {
    ALM_DISABLE_NAV_CONTROLS: 'ALM_DISABLE_NAV_CONTROLS',
    ALM_ENABLE_NAV_CONTROLS: 'ALM_ENABLE_NAV_CONTROLS',
  },
}));

// Mock Adobe React Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  Provider: ({ children, theme, colorScheme }: any) => (
    <div data-testid="provider" data-theme={theme} data-color-scheme={colorScheme}>
      {children}
    </div>
  ),
  DialogTrigger: ({ children }: any) => {
    const childArray = Array.isArray(children) ? children : [children];
    const button = childArray[0];
    const dialog = childArray[1];
    
    return (
      <div data-testid="dialog-trigger">
        {button}
        <div data-testid="dialog-content">{dialog}</div>
      </div>
    );
  },
  ActionButton: ({ id, UNSAFE_className, children }: any) => (
    <button id={id} className={UNSAFE_className} data-testid={id}>
      {children}
    </button>
  ),
  AlertDialog: ({
    variant,
    title,
    primaryActionLabel,
    onPrimaryAction,
    secondaryActionLabel,
    onSecondaryAction,
    autoFocusButton,
    UNSAFE_className,
    children,
  }: any) => (
    <div data-testid="alert-dialog" className={UNSAFE_className}>
      <span data-testid="dialog-variant">{variant}</span>
      <h2 data-testid="dialog-title">{title}</h2>
      <div data-testid="dialog-body">{children}</div>
      <button onClick={onPrimaryAction} data-testid="primary-action-btn">
        {primaryActionLabel}
      </button>
      {secondaryActionLabel && (
        <button onClick={onSecondaryAction} data-testid="secondary-action-btn">
          {secondaryActionLabel}
        </button>
      )}
      <span data-testid="auto-focus">{autoFocusButton}</span>
    </div>
  ),
}));

describe('PrimeAlertDialog', () => {
  const defaultProps = {
    show: true,
    variant: 'confirmation',
    title: 'Confirm Action',
    body: 'Are you sure you want to proceed?',
    primaryActionLabel: 'Confirm',
    onPrimaryAction: mockOnPrimaryAction,
    secondaryActionLabel: 'Cancel',
    onSecondaryAction: mockOnSecondaryAction,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue({
      themeData: {
        name: 'light',
      },
    });
    mockGetModalTheme.mockReturnValue('lightTheme');
    mockGetModalColorScheme.mockReturnValue('light');
  });

  describe('Basic Rendering', () => {
    it('should render when show prop is true', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('provider').contains(screen.getByTestId('dialog-trigger'))).toBe(true);
    });

    it('should not render when show prop is false', () => {
      render(<PrimeAlertDialog {...defaultProps} show={false} />);
      expect(screen.queryByTestId('provider')).toBeNull();
    });

    it('should render DialogTrigger', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('dialog-trigger').contains(screen.getByTestId('alert-dialog'))).toBe(true);
    });

    it('should render AlertDialog', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('dialog-title').textContent).toBe('Confirm Action');
    });

    it('should render hidden ActionButton with correct id', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('showAlert').id).toBe('showAlert');
    });
  });

  describe('Dialog Content', () => {
    it('should render dialog title', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('dialog-title').textContent).toBe('Confirm Action');
    });

    it('should render dialog body', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('dialog-body').textContent).toBe('Are you sure you want to proceed?');
    });

    it('should render primary action button with label', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('primary-action-btn').textContent).toBe('Confirm');
    });

    it('should render secondary action button with label', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('secondary-action-btn').textContent).toBe('Cancel');
    });

    it('should set autoFocusButton to primary', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('auto-focus').textContent).toBe('primary');
    });

    it('should render variant', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('confirmation');
    });
  });

  describe('Dialog Variants', () => {
    it('should render confirmation variant', () => {
      render(<PrimeAlertDialog {...defaultProps} variant="confirmation" />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('confirmation');
    });

    it('should render warning variant', () => {
      render(<PrimeAlertDialog {...defaultProps} variant="warning" />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('warning');
    });

    it('should render error variant', () => {
      render(<PrimeAlertDialog {...defaultProps} variant="error" />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('error');
    });

    it('should render information variant', () => {
      render(<PrimeAlertDialog {...defaultProps} variant="information" />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('information');
    });
  });

  describe('Primary Action', () => {
    it('should call onPrimaryAction when primary button is clicked', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      
      fireEvent.click(primaryBtn);
      
      expect(mockOnPrimaryAction).toHaveBeenCalled();
    });

    it('should send enable nav controls event when primary action is triggered', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      
      fireEvent.click(primaryBtn);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });

    it('should not call onPrimaryAction if not provided', () => {
      render(<PrimeAlertDialog {...defaultProps} onPrimaryAction={undefined} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      
      fireEvent.click(primaryBtn);
      
      expect(mockOnPrimaryAction).not.toHaveBeenCalled();
    });

    it('should handle primary action without errors', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');

      fireEvent.click(primaryBtn);

      expect(mockOnPrimaryAction).toHaveBeenCalled();
    });
  });

  describe('Secondary Action', () => {
    it('should call onSecondaryAction when secondary button is clicked', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      
      fireEvent.click(secondaryBtn);
      
      expect(mockOnSecondaryAction).toHaveBeenCalled();
    });

    it('should send enable nav controls event when secondary action is triggered', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      
      fireEvent.click(secondaryBtn);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });

    it('should not call onSecondaryAction if not provided', () => {
      render(<PrimeAlertDialog {...defaultProps} onSecondaryAction={undefined} />);
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      
      fireEvent.click(secondaryBtn);
      
      expect(mockOnSecondaryAction).not.toHaveBeenCalled();
    });

    it('should not render secondary button if label not provided', () => {
      render(<PrimeAlertDialog {...defaultProps} secondaryActionLabel={undefined} />);
      expect(screen.queryByTestId('secondary-action-btn')).toBeNull();
    });

    it('should handle secondary action without errors', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const secondaryBtn = screen.getByTestId('secondary-action-btn');

      fireEvent.click(secondaryBtn);

      expect(mockOnSecondaryAction).toHaveBeenCalled();
    });
  });

  describe('Auto-open Functionality', () => {
    it('should auto-click hidden button when show prop is true', () => {
      render(<PrimeAlertDialog {...defaultProps} show={true} />);
      const hiddenButton = document.getElementById('showAlert');
      expect(hiddenButton?.id).toBe('showAlert');
    });

    it('should send disable nav controls event when dialog is shown', () => {
      render(<PrimeAlertDialog {...defaultProps} show={true} />);
      
      // Simulate the click that happens in useEffect
      const hiddenButton = screen.getByTestId('showAlert');
      fireEvent.click(hiddenButton);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_DISABLE_NAV_CONTROLS');
    });

    it('should not send events when show is false', () => {
      render(<PrimeAlertDialog {...defaultProps} show={false} />);
      expect(mockSendEvent).not.toHaveBeenCalled();
    });
  });

  describe('Theme Configuration', () => {
    it('should call getALMConfig to retrieve theme data', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should call getModalTheme with theme name', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(mockGetModalTheme).toHaveBeenCalledWith('light');
    });

    it('should call getModalColorScheme with theme name', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(mockGetModalColorScheme).toHaveBeenCalledWith('light');
    });

    it('should pass theme to Provider', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-theme')).toBe('lightTheme');
    });

    it('should pass color scheme to Provider', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-color-scheme')).toBe('light');
    });

    it('should handle dark theme', () => {
      mockGetALMConfig.mockReturnValue({
        themeData: {
          name: 'dark',
        },
      });
      mockGetModalTheme.mockReturnValue('darkTheme');
      mockGetModalColorScheme.mockReturnValue('dark');
      
      render(<PrimeAlertDialog {...defaultProps} />);
      
      expect(mockGetModalTheme).toHaveBeenCalledWith('dark');
      expect(mockGetModalColorScheme).toHaveBeenCalledWith('dark');
    });

    it('should handle missing theme data', () => {
      mockGetALMConfig.mockReturnValue({});
      
      render(<PrimeAlertDialog {...defaultProps} />);
      
      expect(mockGetModalTheme).toHaveBeenCalledWith(undefined);
      expect(mockGetModalColorScheme).toHaveBeenCalledWith(undefined);
    });
  });

  describe('Custom Classes', () => {
    it('should apply custom classes when provided', () => {
      render(<PrimeAlertDialog {...defaultProps} classes="custom-class" />);
      const alertDialog = screen.getByTestId('alert-dialog');
      expect(alertDialog.className).toContain('custom-class');
    });

    it('should apply default dialog button class', () => {
      render(<PrimeAlertDialog {...defaultProps} classes="custom-class" />);
      const alertDialog = screen.getByTestId('alert-dialog');
      expect(alertDialog.className).toContain('dialogButton');
    });

    it('should not apply custom classes when not provided', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const alertDialog = screen.getByTestId('alert-dialog');
      expect(alertDialog.className).not.toContain('custom-class');
    });

    it('should handle empty classes prop', () => {
      render(<PrimeAlertDialog {...defaultProps} classes="" />);
      expect(screen.getByTestId('dialog-title').textContent).toBe('Confirm Action');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty title', () => {
      render(<PrimeAlertDialog {...defaultProps} title="" />);
      expect(screen.getByTestId('dialog-title').textContent).toBe('');
    });

    it('should handle empty body', () => {
      render(<PrimeAlertDialog {...defaultProps} body="" />);
      expect(screen.getByTestId('dialog-body').textContent).toBe('');
    });

    it('should handle complex body content', () => {
      const complexBody = (
        <div>
          <p>Line 1</p>
          <p>Line 2</p>
        </div>
      );
      render(<PrimeAlertDialog {...defaultProps} body={complexBody} />);
      expect(screen.getByTestId('dialog-body').textContent).toContain('Line 1');
    });

    it('should handle null primary action label', () => {
      render(<PrimeAlertDialog {...defaultProps} primaryActionLabel={null} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      expect(primaryBtn.textContent).toBe('');
    });

    it('should handle undefined variant', () => {
      render(<PrimeAlertDialog {...defaultProps} variant={undefined} />);
      expect(screen.getByTestId('dialog-variant').textContent).toBe('');
    });

    it('should render when show changes from false to true', () => {
      const { rerender } = render(<PrimeAlertDialog {...defaultProps} show={false} />);
      expect(screen.queryByTestId('provider')).toBeNull();
      
      rerender(<PrimeAlertDialog {...defaultProps} show={true} />);
      expect(screen.getByTestId('provider').contains(screen.getByTestId('dialog-trigger'))).toBe(true);
    });

    it('should not render when show changes from true to false', () => {
      const { rerender } = render(<PrimeAlertDialog {...defaultProps} show={true} />);
      expect(screen.getByTestId('provider').contains(screen.getByTestId('dialog-trigger'))).toBe(true);
      
      rerender(<PrimeAlertDialog {...defaultProps} show={false} />);
      expect(screen.queryByTestId('provider')).toBeNull();
    });
  });

  describe('Integration', () => {
    it('should handle complete flow: show dialog, click primary', () => {
      render(<PrimeAlertDialog {...defaultProps} />);

      // Dialog is shown with correct title
      expect(screen.getByTestId('dialog-title').textContent).toBe('Confirm Action');
      
      // Simulate auto-open
      const hiddenButton = screen.getByTestId('showAlert');
      fireEvent.click(hiddenButton);
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_DISABLE_NAV_CONTROLS');
      
      // Click primary action
      const primaryBtn = screen.getByTestId('primary-action-btn');
      fireEvent.click(primaryBtn);
      
      expect(mockOnPrimaryAction).toHaveBeenCalled();
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });

    it('should handle complete flow: show dialog, click secondary', () => {
      render(<PrimeAlertDialog {...defaultProps} />);

      // Dialog is shown with correct title
      expect(screen.getByTestId('dialog-title').textContent).toBe('Confirm Action');
      
      // Simulate auto-open
      const hiddenButton = screen.getByTestId('showAlert');
      fireEvent.click(hiddenButton);
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_DISABLE_NAV_CONTROLS');
      
      // Click secondary action
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      fireEvent.click(secondaryBtn);
      
      expect(mockOnSecondaryAction).toHaveBeenCalled();
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });

    it('should handle multiple primary action clicks', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      
      fireEvent.click(primaryBtn);
      fireEvent.click(primaryBtn);
      fireEvent.click(primaryBtn);
      
      expect(mockOnPrimaryAction).toHaveBeenCalledTimes(3);
    });

    it('should handle alternating primary and secondary clicks', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const primaryBtn = screen.getByTestId('primary-action-btn');
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      
      fireEvent.click(primaryBtn);
      fireEvent.click(secondaryBtn);
      fireEvent.click(primaryBtn);
      
      expect(mockOnPrimaryAction).toHaveBeenCalledTimes(2);
      expect(mockOnSecondaryAction).toHaveBeenCalledTimes(1);
    });
  });

  describe('Provider Configuration', () => {
    it('should wrap content in Provider', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      const dialogTrigger = screen.getByTestId('dialog-trigger');
      expect(provider.contains(dialogTrigger)).toBe(true);
    });

    it('should configure Provider with theme and color scheme', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-theme')).toBe('lightTheme');
      expect(provider.getAttribute('data-color-scheme')).toBe('light');
    });
  });

  describe('Button Styles', () => {
    it('should apply primeAlertDialogButton class to hidden button', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const hiddenButton = screen.getByTestId('showAlert');
      expect(hiddenButton.className).toContain('primeAlertDialogButton');
    });

    it('should have correct button id', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      const hiddenButton = document.getElementById('showAlert');
      expect(hiddenButton?.id).toBe('showAlert');
    });
  });

  describe('Event Handling', () => {
    it('should send disable nav controls only once on initial render', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      
      const hiddenButton = screen.getByTestId('showAlert');
      fireEvent.click(hiddenButton);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_DISABLE_NAV_CONTROLS');
      expect(mockSendEvent).toHaveBeenCalledTimes(1);
    });

    it('should send enable nav controls when primary action is clicked', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      
      const primaryBtn = screen.getByTestId('primary-action-btn');
      fireEvent.click(primaryBtn);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });

    it('should send enable nav controls when secondary action is clicked', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      
      const secondaryBtn = screen.getByTestId('secondary-action-btn');
      fireEvent.click(secondaryBtn);
      
      expect(mockSendEvent).toHaveBeenCalledWith('ALM_ENABLE_NAV_CONTROLS');
    });
  });

  describe('Accessibility', () => {
    it('should set autoFocusButton to primary', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('auto-focus').textContent).toBe('primary');
    });

    it('should have dialog title for screen readers', () => {
      render(<PrimeAlertDialog {...defaultProps} title="Important Alert" />);
      expect(screen.getByTestId('dialog-title').textContent).toBe('Important Alert');
    });

    it('should have action buttons with labels', () => {
      render(<PrimeAlertDialog {...defaultProps} />);
      expect(screen.getByTestId('primary-action-btn').textContent).toBe('Confirm');
      expect(screen.getByTestId('secondary-action-btn').textContent).toBe('Cancel');
    });
  });
});

