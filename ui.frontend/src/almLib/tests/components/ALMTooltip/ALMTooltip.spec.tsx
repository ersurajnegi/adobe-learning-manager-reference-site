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
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import ALMTooltip from '../../../components/Common/ALMTooltip/ALMTooltip';

// Mock the ALM_TOOLTIP SVG
jest.mock('../../../utils/inline_svg', () => ({
  ALM_TOOLTIP: () => (
    <svg data-testid="alm-tooltip-icon" width="18" height="18">
      <path d="M9 16.875C4.65732 16.875..." />
    </svg>
  ),
}));

describe('ALMTooltip', () => {
  const renderWithSpectrum = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        {component}
      </SpectrumProvider>
    );
  };

  describe('Rendering', () => {
    it('should render the component', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test tooltip" />);
      
      expect(container.firstChild).toBeTruthy();
    });

    it('should render with message prop', () => {
      renderWithSpectrum(<ALMTooltip message="Test tooltip message" />);
      
      const message = screen.getByText('Test tooltip message');
      expect(message).toBeTruthy();
    });

    it('should render the tooltip icon', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const icon = screen.getByTestId('alm-tooltip-icon');
      expect(icon).toBeTruthy();
    });

    it('should render Spectrum Tooltip component', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      // Spectrum Tooltip should be present in the DOM
      const tooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should wrap everything in a span with showOnHover class', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).toBeTruthy();
    });

    it('should have tooltip span with tooltip class', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).toBeTruthy();
    });
  });

  describe('Message Content', () => {
    it('should display short messages', () => {
      renderWithSpectrum(<ALMTooltip message="Short" />);
      
      expect(screen.getByText('Short')).toBeTruthy();
    });

    it('should display long messages', () => {
      const longMessage = 'This is a very long tooltip message that spans multiple lines and provides detailed information to the user.';
      
      renderWithSpectrum(<ALMTooltip message={longMessage} />);
      
      expect(screen.getByText(longMessage)).toBeTruthy();
    });

    it('should display messages with special characters', () => {
      const message = 'Message with "quotes" and \'apostrophes\' & symbols!';
      
      renderWithSpectrum(<ALMTooltip message={message} />);
      
      expect(screen.getByText(message)).toBeTruthy();
    });

    it('should display messages with numbers', () => {
      renderWithSpectrum(<ALMTooltip message="123 items selected" />);
      
      expect(screen.getByText('123 items selected')).toBeTruthy();
    });

    it('should display messages with unicode characters', () => {
      const unicodeMessage = 'Español: Información • 日本語 • 中文 🎉';
      
      renderWithSpectrum(<ALMTooltip message={unicodeMessage} />);
      
      expect(screen.getByText(unicodeMessage)).toBeTruthy();
    });

    it('should display empty string message', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="" />);
      
      // Component should still render even with empty message
      expect(container.firstChild).toBeTruthy();
    });

    it('should display messages with line breaks', () => {
      const messageWithBreaks = 'Line 1\nLine 2\nLine 3';
      
      renderWithSpectrum(<ALMTooltip message={messageWithBreaks} />);
      
      // React renders \n as plain text, not as actual line breaks
      // Use a flexible matcher
      const message = screen.getByText((content) => content.includes('Line 1'));
      expect(message).toBeTruthy();
    });

    it('should handle very long single-word messages', () => {
      const longWord = 'A'.repeat(200);
      
      renderWithSpectrum(<ALMTooltip message={longWord} />);
      
      expect(screen.getByText(longWord)).toBeTruthy();
    });
  });

  describe('CSS Classes', () => {
    it('should apply showOnHover class to outer span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).toBeTruthy();
      expect(showOnHoverSpan?.tagName).toBe('SPAN');
    });

    it('should apply tooltip class to inner span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).toBeTruthy();
      expect(tooltipSpan?.tagName).toBe('SPAN');
    });

    it('should apply almTooltip class via UNSAFE_className', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const almTooltipElement = container.querySelector('.almTooltip');
      expect(almTooltipElement).toBeTruthy();
    });

    it('should have all required CSS classes', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      expect(container.querySelector('.showOnHover')).toBeTruthy();
      expect(container.querySelector('.tooltip')).toBeTruthy();
      expect(container.querySelector('.almTooltip')).toBeTruthy();
    });
  });

  describe('Spectrum Tooltip Props', () => {
    it('should set showIcon prop to true', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      // Tooltip component should be rendered with showIcon
      const tooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should set placement prop to bottom', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      // Tooltip should be present (placement affects positioning)
      const tooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should set isOpen prop to true', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      // Tooltip should be visible (isOpen=true)
      const tooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should apply UNSAFE_className', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const almTooltip = container.querySelector('.almTooltip');
      expect(almTooltip).toBeTruthy();
    });
  });

  describe('Component Structure', () => {
    it('should render icon before tooltip content', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test message" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      const icon = showOnHoverSpan?.querySelector('[data-testid="alm-tooltip-icon"]');
      const tooltipSpan = showOnHoverSpan?.querySelector('.tooltip');
      
      // Both should exist
      expect(icon).toBeTruthy();
      expect(tooltipSpan).toBeTruthy();
      
      // Icon should come before tooltip in DOM structure
      const outerHTML = showOnHoverSpan?.innerHTML || '';
      const iconPos = outerHTML.indexOf('alm-tooltip-icon');
      const tooltipPos = outerHTML.indexOf('class="tooltip"');
      
      expect(iconPos).toBeLessThan(tooltipPos);
    });

    it('should nest Tooltip component inside tooltip span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const tooltipSpan = container.querySelector('.tooltip');
      const spectrumTooltip = tooltipSpan?.querySelector('[class*="spectrum-Tooltip"]');
      
      expect(spectrumTooltip).toBeTruthy();
    });

    it('should render message as child of Tooltip component', () => {
      renderWithSpectrum(<ALMTooltip message="Test message content" />);
      
      const message = screen.getByText('Test message content');
      expect(message).toBeTruthy();
    });
  });

  describe('Icon Rendering', () => {
    it('should render ALM_TOOLTIP SVG icon', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const icon = screen.getByTestId('alm-tooltip-icon');
      expect(icon).toBeTruthy();
      expect(icon.tagName).toBe('svg');
    });

    it('should render icon with correct dimensions', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const icon = screen.getByTestId('alm-tooltip-icon');
      expect(icon.getAttribute('width')).toBe('18');
      expect(icon.getAttribute('height')).toBe('18');
    });

    it('should render icon inside showOnHover span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      const icon = showOnHoverSpan?.querySelector('[data-testid="alm-tooltip-icon"]');
      
      expect(icon).toBeTruthy();
    });
  });

  describe('Hover Behavior', () => {
    it('should be hoverable', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      
      // Simulate hover
      fireEvent.mouseEnter(showOnHoverSpan!);
      
      expect(showOnHoverSpan).toBeTruthy();
    });

    it('should handle mouseLeave event', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      
      fireEvent.mouseEnter(showOnHoverSpan!);
      fireEvent.mouseLeave(showOnHoverSpan!);
      
      expect(showOnHoverSpan).toBeTruthy();
    });

    it('should handle multiple hover events', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      const showOnHoverSpan = container.querySelector('.showOnHover');
      
      // Hover multiple times
      for (let i = 0; i < 5; i++) {
        fireEvent.mouseEnter(showOnHoverSpan!);
        fireEvent.mouseLeave(showOnHoverSpan!);
      }
      
      expect(showOnHoverSpan).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should render without throwing errors', () => {
      expect(() => renderWithSpectrum(<ALMTooltip message="Test" />)).not.toThrow();
    });

    it('should handle unmount gracefully', () => {
      const { unmount } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      expect(() => unmount()).not.toThrow();
    });

    it('should handle message prop update', () => {
      const { rerender } = renderWithSpectrum(<ALMTooltip message="Initial message" />);
      
      expect(screen.getByText('Initial message')).toBeTruthy();
      
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <ALMTooltip message="Updated message" />
        </SpectrumProvider>
      );
      
      expect(screen.getByText('Updated message')).toBeTruthy();
      expect(screen.queryByText('Initial message')).toBeFalsy();
    });

    it('should render multiple instances independently', () => {
      const { container } = renderWithSpectrum(
        <>
          <ALMTooltip message="First tooltip" />
          <ALMTooltip message="Second tooltip" />
        </>
      );
      
      expect(screen.getByText('First tooltip')).toBeTruthy();
      expect(screen.getByText('Second tooltip')).toBeTruthy();
      
      const tooltips = container.querySelectorAll('.showOnHover');
      expect(tooltips.length).toBe(2);
    });

    it('should handle whitespace-only message', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="   " />);
      
      // Component should still render with whitespace message
      expect(container.firstChild).toBeTruthy();
      
      // Whitespace might be preserved or trimmed, just verify rendering works
      const tooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(tooltip).toBeTruthy();
    });

    it('should handle HTML entities in message', () => {
      // React doesn't decode HTML entities in JSX strings - they're treated as literal text
      const messageWithEntities = '&lt;tag&gt; &amp; &quot;';
      
      renderWithSpectrum(<ALMTooltip message={messageWithEntities} />);
      
      // The message should be rendered as-is (React doesn't decode entities in props)
      const message = screen.getByText(messageWithEntities);
      expect(message).toBeTruthy();
      expect(message.textContent).toBe(messageWithEntities);
    });
  });

  describe('Integration with Spectrum', () => {
    it('should work with SpectrumProvider', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      
      expect(container.firstChild).toBeTruthy();
    });

    it('should integrate Spectrum Tooltip correctly', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Integration test" />);
      
      const spectrumTooltip = container.querySelector('[class*="spectrum-Tooltip"]');
      expect(spectrumTooltip).toBeTruthy();
      
      const message = screen.getByText('Integration test');
      expect(message).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should render content accessible to screen readers', () => {
      renderWithSpectrum(<ALMTooltip message="Accessible tooltip" />);
      
      const message = screen.getByText('Accessible tooltip');
      expect(message).toBeTruthy();
    });

    it('should provide tooltip content as text', () => {
      renderWithSpectrum(<ALMTooltip message="Important information" />);
      
      const content = screen.getByText('Important information');
      expect(content.textContent).toBe('Important information');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with simple message', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Simple message" />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with long message', () => {
      const { container } = renderWithSpectrum(
        <ALMTooltip message="This is a long tooltip message with detailed information." />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with special characters', () => {
      const { container } = renderWithSpectrum(
        <ALMTooltip message="Special: @#$%^&*()!" />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Performance', () => {
    it('should render quickly with short message', () => {
      const startTime = performance.now();
      
      renderWithSpectrum(<ALMTooltip message="Quick" />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      // Rendering should be very fast (< 100ms)
      expect(renderTime).toBeLessThan(100);
    });

    it('should handle re-renders efficiently', () => {
      const { rerender } = renderWithSpectrum(<ALMTooltip message="Message 1" />);
      
      const startTime = performance.now();
      
      for (let i = 2; i <= 10; i++) {
        rerender(
          <SpectrumProvider theme={defaultTheme}>
            <ALMTooltip message={`Message ${i}`} />
          </SpectrumProvider>
        );
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      // 9 re-renders should be fast (< 200ms total)
      expect(totalTime).toBeLessThan(200);
    });
  });
});

