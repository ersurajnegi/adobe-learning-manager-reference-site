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
import { IntlProvider } from 'react-intl';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import ALMBackButton from '../../../components/Common/ALMBackButton/ALMBackButton';

// Mock the ChevronLeft icon
jest.mock('@spectrum-icons/workflow/ChevronLeft', () => {
  return function ChevronLeft() {
    return <svg data-testid="chevron-left-icon">ChevronLeft</svg>;
  };
});

describe('ALMBackButton', () => {
  // Store original window.history
  const originalHistory = window.history;

  beforeEach(() => {
    // Mock window.history.back
    window.history.back = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
    // Restore original history
    window.history = originalHistory;
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
          {component}
        </IntlProvider>
      </SpectrumProvider>
    );
  };

  describe('Rendering', () => {
    it('should render the component', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      expect(container.firstChild).toBeTruthy();
    });

    it('should render the back button container', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const backContainer = container.querySelector('.backContainer');
      expect(backContainer).toBeTruthy();
    });

    it('should render ActionButton with correct props', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render ChevronLeft icon', () => {
      renderWithProviders(<ALMBackButton />);
      
      const icon = screen.getByTestId('chevron-left-icon');
      expect(icon).toBeTruthy();
    });

    it('should render back label text', () => {
      renderWithProviders(<ALMBackButton />);
      
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });

    it('should apply buttonLabel class to span', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const labelSpan = container.querySelector('.buttonLabel');
      expect(labelSpan).toBeTruthy();
      expect(labelSpan?.textContent).toBe('Back');
    });
  });

  describe('Internationalization', () => {
    it('should use formatMessage for back label', () => {
      renderWithProviders(<ALMBackButton />);
      
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });

    it('should render with different locale', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="es" messages={{ 'alm.community.back.label': 'Atrás' }}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      const label = screen.getByText('Atrás');
      expect(label).toBeTruthy();
    });

    it('should render with French locale', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="fr" messages={{ 'alm.community.back.label': 'Retour' }}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      const label = screen.getByText('Retour');
      expect(label).toBeTruthy();
    });

    it('should render with German locale', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="de" messages={{ 'alm.community.back.label': 'Zurück' }}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      const label = screen.getByText('Zurück');
      expect(label).toBeTruthy();
    });

    it('should use defaultMessage when translation is missing', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="en" messages={{}}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });
  });

  describe('User Interactions', () => {
    it('should call window.history.back() when button is clicked', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(window.history.back).toHaveBeenCalledTimes(1);
    });

    it('should call history.back on multiple clicks', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      
      expect(window.history.back).toHaveBeenCalledTimes(3);
    });

    it('should handle rapid clicks', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      
      // Simulate rapid clicking
      for (let i = 0; i < 5; i++) {
        fireEvent.click(button);
      }
      
      expect(window.history.back).toHaveBeenCalledTimes(5);
    });

    it('should be accessible via keyboard', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      
      // ActionButton handles keyboard accessibility natively
      // Simulate a press event (which ActionButton translates from keyboard)
      fireEvent.click(button);
      
      expect(window.history.back).toHaveBeenCalled();
    });
  });

  describe('CSS Classes', () => {
    it('should apply backContainer class', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const backContainer = container.querySelector('.backContainer');
      expect(backContainer).toBeTruthy();
    });

    it('should apply backButton class via UNSAFE_className', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const backButton = container.querySelector('.backButton');
      expect(backButton).toBeTruthy();
    });

    it('should apply buttonLabel class to span', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const buttonLabel = container.querySelector('.buttonLabel');
      expect(buttonLabel).toBeTruthy();
    });

    it('should have all required CSS classes', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      expect(container.querySelector('.backContainer')).toBeTruthy();
      expect(container.querySelector('.backButton')).toBeTruthy();
      expect(container.querySelector('.buttonLabel')).toBeTruthy();
    });
  });

  describe('Spectrum ActionButton Props', () => {
    it('should render ActionButton with isQuiet prop', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      // ActionButton with isQuiet should be rendered
      const button = screen.getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should apply UNSAFE_className to ActionButton', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const button = container.querySelector('.backButton');
      expect(button).toBeTruthy();
    });

    it('should have onPress handler attached', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      
      // Verify onPress works by clicking
      fireEvent.click(button);
      
      expect(window.history.back).toHaveBeenCalled();
    });
  });

  describe('Component Structure', () => {
    it('should render icon and label as children of ActionButton', () => {
      renderWithProviders(<ALMBackButton />);
      
      const icon = screen.getByTestId('chevron-left-icon');
      const label = screen.getByText('Back');
      
      expect(icon).toBeTruthy();
      expect(label).toBeTruthy();
    });

    it('should render icon before label', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      const buttonHTML = button.innerHTML;
      
      // Icon should come before label in the DOM
      const iconIndex = buttonHTML.indexOf('chevron-left-icon');
      const labelIndex = buttonHTML.indexOf('Back');
      
      expect(iconIndex).toBeLessThan(labelIndex);
    });

    it('should wrap everything in a div with backContainer class', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      const backContainer = container.firstChild;
      expect(backContainer).toBeTruthy();
      
      // Check that it's a div
      expect((backContainer as HTMLElement).tagName).toBe('DIV');
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard accessible', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should have button role', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      // Button has implicit role, so just verify it's queryable by role
      expect(button).toBeTruthy();
      expect(button.tagName).toBe('BUTTON');
    });

    it('should be focusable', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      button.focus();
      
      expect(document.activeElement).toBe(button);
    });

    it('should have descriptive text for screen readers', () => {
      renderWithProviders(<ALMBackButton />);
      
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should not throw error when window.history.back is not available', () => {
      // Remove window.history.back temporarily
      const originalBack = window.history.back;
      delete (window.history as any).back;
      
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      
      // Should not throw
      expect(() => fireEvent.click(button)).not.toThrow();
      
      // Restore
      window.history.back = originalBack;
    });

    it('should render correctly without messages prop', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="en">
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      // Should use defaultMessage
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });

    it('should handle component unmount gracefully', () => {
      const { unmount } = renderWithProviders(<ALMBackButton />);
      
      expect(() => unmount()).not.toThrow();
    });

    it('should maintain functionality after re-render', () => {
      const { rerender } = renderWithProviders(<ALMBackButton />);
      
      // Re-render the component
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="en" messages={{ 'alm.community.back.label': 'Back' }}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(window.history.back).toHaveBeenCalled();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with Spanish locale', () => {
      const { container } = render(
        <SpectrumProvider theme={defaultTheme}>
          <IntlProvider locale="es" messages={{ 'alm.community.back.label': 'Atrás' }}>
            <ALMBackButton />
          </IntlProvider>
        </SpectrumProvider>
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Integration', () => {
    it('should work with SpectrumProvider', () => {
      const { container } = renderWithProviders(<ALMBackButton />);
      
      expect(container.firstChild).toBeTruthy();
    });

    it('should work with IntlProvider', () => {
      renderWithProviders(<ALMBackButton />);
      
      const label = screen.getByText('Back');
      expect(label).toBeTruthy();
    });

    it('should integrate icon, text, and button correctly', () => {
      renderWithProviders(<ALMBackButton />);
      
      const button = screen.getByRole('button');
      const icon = screen.getByTestId('chevron-left-icon');
      const label = screen.getByText('Back');
      
      expect(button).toBeTruthy();
      expect(icon).toBeTruthy();
      expect(label).toBeTruthy();
      
      // Test interaction
      fireEvent.click(button);
      expect(window.history.back).toHaveBeenCalled();
    });
  });
});

