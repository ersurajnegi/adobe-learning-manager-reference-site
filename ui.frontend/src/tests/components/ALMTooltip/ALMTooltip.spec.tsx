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
import ALMTooltip from '@components/Common/ALMTooltip/ALMTooltip';

// Mock the ALM_TOOLTIP SVG
jest.mock('@utils/inline_svg', () => ({
  ALM_TOOLTIP: () => (
    <svg data-testid="alm-tooltip-icon" width="18" height="18">
      <path d="M9 16.875C4.65732 16.875..." />
    </svg>
  ),
}));

describe('ALMTooltip', () => {
  const renderWithSpectrum = (component: React.ReactElement) => {
    return render(<SpectrumProvider theme={defaultTheme}>{component}</SpectrumProvider>);
  };

  describe('Rendering', () => {
    it('should render an outer span with showOnHover class', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test tooltip" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).not.toBeNull();
      expect(showOnHoverSpan!.tagName).toBe('SPAN');
    });

    it('should render with message prop visible in DOM', () => {
      renderWithSpectrum(<ALMTooltip message="Test tooltip message" />);
      expect(screen.getByText('Test tooltip message')).toHaveTextContent('Test tooltip message');
    });

    it('should render the tooltip icon with correct tag', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      const icon = screen.getByTestId('alm-tooltip-icon');
      expect(icon.tagName).toBe('svg');
    });

    it('should render Spectrum Tooltip component with message text', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      // Spectrum Tooltip renders children as text; verify the message is present
      expect(screen.getByText('Test')).toHaveTextContent('Test');
    });

    it('should wrap everything in a span with showOnHover class', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).not.toBeNull();
      expect(showOnHoverSpan!.tagName).toBe('SPAN');
    });

    it('should have tooltip span with tooltip class', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).not.toBeNull();
      expect(tooltipSpan!.tagName).toBe('SPAN');
    });
  });

  describe('Message Content', () => {
    it('should display short messages', () => {
      renderWithSpectrum(<ALMTooltip message="Short" />);
      expect(screen.getByText('Short')).toHaveTextContent('Short');
    });

    it('should display long messages', () => {
      const longMessage =
        'This is a very long tooltip message that spans multiple lines and provides detailed information to the user.';
      renderWithSpectrum(<ALMTooltip message={longMessage} />);
      expect(screen.getByText(longMessage)).toHaveTextContent(longMessage);
    });

    it('should display messages with special characters', () => {
      const message = 'Message with "quotes" and \'apostrophes\' & symbols!';
      renderWithSpectrum(<ALMTooltip message={message} />);
      expect(screen.getByText(message)).toHaveTextContent(message);
    });

    it('should display messages with numbers', () => {
      renderWithSpectrum(<ALMTooltip message="123 items selected" />);
      expect(screen.getByText('123 items selected')).toHaveTextContent('123 items selected');
    });

    it('should display messages with unicode characters', () => {
      const unicodeMessage = 'Español: Información • 日本語 • 中文 🎉';
      renderWithSpectrum(<ALMTooltip message={unicodeMessage} />);
      expect(screen.getByText(unicodeMessage)).toHaveTextContent(unicodeMessage);
    });

    it('should render outer span even when message is empty string', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).not.toBeNull();
      expect(showOnHoverSpan!.tagName).toBe('SPAN');
    });

    it('should display messages with line breaks', () => {
      const messageWithBreaks = 'Line 1\nLine 2\nLine 3';
      renderWithSpectrum(<ALMTooltip message={messageWithBreaks} />);
      const message = screen.getByText(content => content.includes('Line 1'));
      expect(message.textContent).toContain('Line 1');
    });

    it('should handle very long single-word messages', () => {
      const longWord = 'A'.repeat(200);
      renderWithSpectrum(<ALMTooltip message={longWord} />);
      expect(screen.getByText(longWord)).toHaveTextContent(longWord);
    });
  });

  describe('CSS Classes', () => {
    it('should apply showOnHover class to outer span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).not.toBeNull();
      expect(showOnHoverSpan?.tagName).toBe('SPAN');
    });

    it('should apply tooltip class to inner span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).not.toBeNull();
      expect(tooltipSpan?.tagName).toBe('SPAN');
    });

    it('should apply almTooltip class via UNSAFE_className', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const almTooltipElement = container.querySelector('.almTooltip');
      expect(almTooltipElement).not.toBeNull();
      expect(almTooltipElement!.className).toContain('almTooltip');
    });
  });

  describe('Spectrum Tooltip Props', () => {
    it('should render Spectrum Tooltip with message content as text', () => {
      renderWithSpectrum(<ALMTooltip message="Test content" />);
      expect(screen.getByText('Test content')).toHaveTextContent('Test content');
    });

    it('should apply almTooltip class to Spectrum Tooltip', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const almTooltip = container.querySelector('.almTooltip');
      expect(almTooltip).not.toBeNull();
      expect(almTooltip!.className).toContain('almTooltip');
    });
  });

  describe('Component Structure', () => {
    it('should render icon before tooltip content in DOM order', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test message" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      const icon = showOnHoverSpan?.querySelector('[data-testid="alm-tooltip-icon"]');
      const tooltipSpan = showOnHoverSpan?.querySelector('.tooltip');

      expect(icon).not.toBeNull();
      expect(tooltipSpan).not.toBeNull();

      // Icon should come before tooltip in DOM structure
      const outerHTML = showOnHoverSpan?.innerHTML || '';
      const iconPos = outerHTML.indexOf('alm-tooltip-icon');
      const tooltipPos = outerHTML.indexOf('class="tooltip"');

      expect(iconPos).toBeLessThan(tooltipPos);
    });

    it('should nest Spectrum Tooltip text inside tooltip span', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Test" />);
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).not.toBeNull();
      // The tooltip span contains the message text rendered by the Spectrum Tooltip
      expect(tooltipSpan!.textContent).toContain('Test');
    });

    it('should render message as child of Tooltip component', () => {
      renderWithSpectrum(<ALMTooltip message="Test message content" />);
      expect(screen.getByText('Test message content')).toHaveTextContent('Test message content');
    });
  });

  describe('Icon Rendering', () => {
    it('should render ALM_TOOLTIP SVG icon with correct tag', () => {
      renderWithSpectrum(<ALMTooltip message="Test" />);
      const icon = screen.getByTestId('alm-tooltip-icon');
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
      expect(icon).not.toBeNull();
      expect(icon!.tagName).toBe('svg');
    });
  });

  describe('Hover Behavior', () => {
    it('should keep tooltip content visible after mouseEnter', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Hover test" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      fireEvent.mouseEnter(showOnHoverSpan!);
      expect(screen.getByText('Hover test')).toHaveTextContent('Hover test');
    });

    it('should keep tooltip content visible after mouseLeave', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Leave test" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      fireEvent.mouseEnter(showOnHoverSpan!);
      fireEvent.mouseLeave(showOnHoverSpan!);
      expect(screen.getByText('Leave test')).toHaveTextContent('Leave test');
    });

    it('should keep structure intact after multiple hover events', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Multi hover" />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      for (let i = 0; i < 5; i++) {
        fireEvent.mouseEnter(showOnHoverSpan!);
        fireEvent.mouseLeave(showOnHoverSpan!);
      }
      expect(screen.getByText('Multi hover')).toHaveTextContent('Multi hover');
    });
  });

  describe('Edge Cases', () => {
    it('should unmount cleanly and remove the tooltip content', () => {
      const { unmount } = renderWithSpectrum(<ALMTooltip message="Unmount test" />);
      expect(screen.getByText('Unmount test')).toHaveTextContent('Unmount test');
      unmount();
      expect(screen.queryByText('Unmount test')).toBeNull();
    });

    it('should update rendered message on prop change', () => {
      const { rerender } = renderWithSpectrum(<ALMTooltip message="Initial message" />);
      expect(screen.getByText('Initial message')).toHaveTextContent('Initial message');

      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <ALMTooltip message="Updated message" />
        </SpectrumProvider>
      );

      expect(screen.getByText('Updated message')).toHaveTextContent('Updated message');
      expect(screen.queryByText('Initial message')).toBeFalsy();
    });

    it('should render multiple instances independently', () => {
      const { container } = renderWithSpectrum(
        <>
          <ALMTooltip message="First tooltip" />
          <ALMTooltip message="Second tooltip" />
        </>
      );

      expect(screen.getByText('First tooltip')).toHaveTextContent('First tooltip');
      expect(screen.getByText('Second tooltip')).toHaveTextContent('Second tooltip');

      const tooltips = container.querySelectorAll('.showOnHover');
      expect(tooltips.length).toBe(2);
    });

    it('should render outer span for whitespace-only message', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="   " />);
      const showOnHoverSpan = container.querySelector('.showOnHover');
      expect(showOnHoverSpan).not.toBeNull();
      expect(showOnHoverSpan!.tagName).toBe('SPAN');
    });

    it('should render HTML entities in message as literal text', () => {
      const messageWithEntities = '&lt;tag&gt; &amp; &quot;';
      renderWithSpectrum(<ALMTooltip message={messageWithEntities} />);
      const message = screen.getByText(messageWithEntities);
      expect(message.textContent).toBe(messageWithEntities);
    });
  });

  describe('Integration with Spectrum', () => {
    it('should render message text inside the tooltip span via Spectrum Tooltip', () => {
      const { container } = renderWithSpectrum(<ALMTooltip message="Integration test" />);
      const tooltipSpan = container.querySelector('.tooltip');
      expect(tooltipSpan).not.toBeNull();
      expect(tooltipSpan!.textContent).toContain('Integration test');
    });
  });

  describe('Accessibility', () => {
    it('should render tooltip message text accessible in DOM', () => {
      renderWithSpectrum(<ALMTooltip message="Accessible tooltip" />);
      expect(screen.getByText('Accessible tooltip')).toHaveTextContent('Accessible tooltip');
    });

    it('should provide tooltip content as exact text', () => {
      renderWithSpectrum(<ALMTooltip message="Important information" />);
      const content = screen.getByText('Important information');
      expect(content.textContent).toBe('Important information');
    });
  });


  describe('Performance', () => {
    it('should render quickly with short message', () => {
      const startTime = performance.now();
      renderWithSpectrum(<ALMTooltip message="Quick" />);
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(100);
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

      // 9 re-renders should be fast (< 200ms total)
      expect(endTime - startTime).toBeLessThan(200);
    });
  });
});
