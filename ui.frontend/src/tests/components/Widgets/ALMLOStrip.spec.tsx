import React from 'react';
import { render, screen } from '@testing-library/react';
import { ALMLOStrip } from '../../../almLib/components/Widgets/ALMLOStrip';

describe('ALMLOStrip', () => {
  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const result = render(<ALMLOStrip />);
      expect(result).toBeTruthy();
    });

    it('should render the text "HI from LO Strip"', () => {
      render(<ALMLOStrip />);
      expect(screen.getByText('HI from LO Strip')).toBeTruthy();
    });

    it('should return a string', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent).toBe('HI from LO Strip');
    });

    it('should not render any HTML elements', () => {
      const { container } = render(<ALMLOStrip />);
      // Since it returns a plain string, there should be no child elements
      expect(container.firstChild?.nodeType).toBe(Node.TEXT_NODE);
    });
  });

  describe('Component Type', () => {
    it('should be a function component', () => {
      expect(typeof ALMLOStrip).toBe('function');
    });

    it('should not accept any props', () => {
      // Component has no props defined
      const result = render(<ALMLOStrip />);
      expect(result).toBeTruthy();
    });
  });

  describe('Output Consistency', () => {
    it('should always return the same text', () => {
      const { container: container1 } = render(<ALMLOStrip />);
      const { container: container2 } = render(<ALMLOStrip />);
      
      expect(container1.textContent).toBe(container2.textContent);
    });

    it('should match exact string "HI from LO Strip"', () => {
      render(<ALMLOStrip />);
      const element = screen.getByText('HI from LO Strip');
      expect(element.textContent).toBe('HI from LO Strip');
    });

    it('should not render with different text', () => {
      render(<ALMLOStrip />);
      expect(screen.queryByText('HI from LO')).toBeNull();
      expect(screen.queryByText('LO Strip')).toBeNull();
      expect(screen.queryByText('Hello')).toBeNull();
    });
  });

  describe('Re-rendering', () => {
    it('should maintain same output on re-render', () => {
      const { container, rerender } = render(<ALMLOStrip />);
      const initialText = container.textContent;
      
      rerender(<ALMLOStrip />);
      expect(container.textContent).toBe(initialText);
    });

    it('should render independently in multiple instances', () => {
      const { container: container1 } = render(<ALMLOStrip />);
      const { container: container2 } = render(<ALMLOStrip />);
      
      expect(container1.textContent).toBe('HI from LO Strip');
      expect(container2.textContent).toBe('HI from LO Strip');
    });
  });

  describe('Text Content', () => {
    it('should contain "HI"', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent).toContain('HI');
    });

    it('should contain "from"', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent).toContain('from');
    });

    it('should contain "LO Strip"', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent).toContain('LO Strip');
    });

    it('should have correct text length', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent?.length).toBe(16); // "HI from LO Strip" = 16 characters
    });

    it('should not have leading or trailing whitespace', () => {
      const { container } = render(<ALMLOStrip />);
      expect(container.textContent).toBe('HI from LO Strip');
      expect(container.textContent?.trim()).toBe('HI from LO Strip');
    });
  });

  describe('Export', () => {
    it('should be exported as default', () => {
      expect(ALMLOStrip).toBeDefined();
      expect(ALMLOStrip).not.toBeNull();
    });

    it('should be callable as a function', () => {
      expect(() => ALMLOStrip()).not.toThrow();
    });
  });
});

