import { render, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import ALMHtmlWidget from '../../../components/CustomPages/ALMHtmlWidget/ALMHtmlWidget';
import { useStyleInjection } from '../../../hooks/widgets/useStyleInjection';
import { useScriptExecution } from '../../../hooks/widgets/useScriptExecution';
import { useWidgetInspectMode } from '../../../hooks/customPages/useALMInspectMode';
import DOMPurify from 'dompurify';

// Mock dependencies
jest.mock('../../../hooks/widgets/useStyleInjection');
jest.mock('../../../hooks/widgets/useScriptExecution');
jest.mock('../../../hooks/customPages/useALMInspectMode');
jest.mock('dompurify');

// Mock components
jest.mock('../../../components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: ({ widget }: any) => <div data-testid="widget-inspect-mode">{widget.id}</div>,
}));

// Mock CSS module
jest.mock('../../../components/CustomPages/ALMHtmlWidget/ALMHtmlWidget.module.css', () => ({
  htmlSection: 'htmlSection',
}));

const mockUseStyleInjection = useStyleInjection as jest.MockedFunction<typeof useStyleInjection>;
const mockUseScriptExecution = useScriptExecution as jest.MockedFunction<typeof useScriptExecution>;
const mockUseWidgetInspectMode = useWidgetInspectMode as jest.MockedFunction<
  typeof useWidgetInspectMode
>;
const mockDOMPurify = DOMPurify as jest.Mocked<typeof DOMPurify>;

describe('ALMHtmlWidget Component', () => {
  const mockWidget = {
    id: 'widget-123',
    widgetRef: 'HTML_WIDGET',
    attributes: {
      html: '<div class="test-content">Test HTML</div>',
      css: '.test-content { color: red; }',
      javascript: 'console.log("test");',
    },
  };

  const mockChangeHoverState = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 1200,
      widgetContainerHeight: 400,
      changeHoverState: mockChangeHoverState,
    });

    mockDOMPurify.sanitize.mockImplementation((html: any) => html);

    mockUseStyleInjection.mockImplementation(() => {});
    mockUseScriptExecution.mockImplementation(() => {});
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should render with correct widget id', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const widgetDiv = container.querySelector(`#${mockWidget.id}`);
      expect(widgetDiv).toBeTruthy();
    });

    it('should render HTML content', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const content = container.querySelector('.test-content');
      expect(content).toBeTruthy();
      expect(content?.textContent).toBe('Test HTML');
    });

    it('should apply htmlSection class', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const section = container.querySelector('section');
      expect(section?.className).toContain('htmlSection');
    });
  });

  // ============================================================================
  // 2. HTML SANITIZATION TESTS
  // ============================================================================

  describe('HTML Sanitization', () => {
    it('should call DOMPurify.sanitize with HTML', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockDOMPurify.sanitize).toHaveBeenCalledWith(mockWidget.attributes.html);
    });

    it('should sanitize malicious script tags', () => {
      const maliciousWidget = {
        ...mockWidget,
        attributes: {
          html: '<div>Safe</div><script>alert("xss")</script>',
        },
      };

      mockDOMPurify.sanitize.mockReturnValue('<div>Safe</div>');

      const { container } = render(<ALMHtmlWidget widget={maliciousWidget as any} />);
      expect(mockDOMPurify.sanitize).toHaveBeenCalled();
      const widgetDiv = container.querySelector(`#${mockWidget.id}`);
      expect(widgetDiv?.innerHTML).toBe('<div>Safe</div>');
    });

    it('should handle empty HTML', () => {
      const emptyWidget = {
        ...mockWidget,
        attributes: { html: '' },
      };

      mockDOMPurify.sanitize.mockReturnValue('');

      const { container } = render(<ALMHtmlWidget widget={emptyWidget as any} />);
      expect(mockDOMPurify.sanitize).toHaveBeenCalledWith('');
      const widgetDiv = container.querySelector(`#${mockWidget.id}`);
      expect(widgetDiv?.innerHTML).toBe('');
    });

    it('should memoize sanitized HTML', () => {
      const { rerender } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      
      mockDOMPurify.sanitize.mockClear();
      
      // Rerender with same HTML
      rerender(<ALMHtmlWidget widget={mockWidget as any} />);
      
      // Should not call sanitize again due to useMemo
      expect(mockDOMPurify.sanitize).not.toHaveBeenCalled();
    });

    it('should re-sanitize when HTML changes', () => {
      const { rerender } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      
      mockDOMPurify.sanitize.mockClear();
      
      const newWidget = {
        ...mockWidget,
        attributes: { html: '<div>New HTML</div>' },
      };
      
      rerender(<ALMHtmlWidget widget={newWidget as any} />);
      
      expect(mockDOMPurify.sanitize).toHaveBeenCalledWith('<div>New HTML</div>');
    });
  });

  // ============================================================================
  // 3. CSS INJECTION TESTS
  // ============================================================================

  describe('CSS Injection', () => {
    it('should call useStyleInjection with CSS and widget id', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockUseStyleInjection).toHaveBeenCalledWith(
        mockWidget.attributes.css,
        mockWidget.id
      );
    });

    it('should handle empty CSS', () => {
      const widgetWithoutCSS = {
        ...mockWidget,
        attributes: { ...mockWidget.attributes, css: '' },
      };

      render(<ALMHtmlWidget widget={widgetWithoutCSS as any} />);
      expect(mockUseStyleInjection).toHaveBeenCalledWith('', mockWidget.id);
    });

    it('should handle missing CSS attribute', () => {
      const widgetWithoutCSS = {
        ...mockWidget,
        attributes: { html: '<div>Test</div>' },
      };

      render(<ALMHtmlWidget widget={widgetWithoutCSS as any} />);
      expect(mockUseStyleInjection).toHaveBeenCalledWith('', mockWidget.id);
    });
  });

  // ============================================================================
  // 4. JAVASCRIPT EXECUTION TESTS
  // ============================================================================

  describe('JavaScript Execution', () => {
    it('should call useScriptExecution with JavaScript and widget id', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockUseScriptExecution).toHaveBeenCalledWith(
        mockWidget.attributes.javascript,
        mockWidget.id
      );
    });

    it('should handle empty JavaScript', () => {
      const widgetWithoutJS = {
        ...mockWidget,
        attributes: { ...mockWidget.attributes, javascript: '' },
      };

      render(<ALMHtmlWidget widget={widgetWithoutJS as any} />);
      expect(mockUseScriptExecution).toHaveBeenCalledWith('', mockWidget.id);
    });

    it('should handle missing JavaScript attribute', () => {
      const widgetWithoutJS = {
        ...mockWidget,
        attributes: { html: '<div>Test</div>' },
      };

      render(<ALMHtmlWidget widget={widgetWithoutJS as any} />);
      expect(mockUseScriptExecution).toHaveBeenCalledWith('', mockWidget.id);
    });
  });

  // ============================================================================
  // 5. INSPECT MODE TESTS
  // ============================================================================

  describe('Inspect Mode', () => {
    it('should call useWidgetInspectMode', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockUseWidgetInspectMode).toHaveBeenCalled();
    });

    it('should not render inspect overlay by default', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeFalsy();
    });

    it('should not render inspect overlay when not hovered', () => {
      const { container } = render(
        <ALMHtmlWidget widget={mockWidget as any} isInspectMode={true} />
      );
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeFalsy();
    });

    it('should render inspect overlay when in inspect mode and hovered', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 1200,
        widgetContainerHeight: 400,
        changeHoverState: mockChangeHoverState,
      });

      const { container } = render(
        <ALMHtmlWidget widget={mockWidget as any} isInspectMode={true} />
      );
      
      const inspectMode = container.querySelector('[data-testid="widget-inspect-mode"]');
      expect(inspectMode).toBeTruthy();
      expect(inspectMode?.textContent).toBe('widget-123');
    });

    it('should default isInspectMode to false', () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeFalsy();
    });
  });

  // ============================================================================
  // 6. HOVER STATE TESTS
  // ============================================================================

  describe('Hover State', () => {
    it('should call changeHoverState on mouse enter', async () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const section = container.querySelector('section')!;

      await act(async () => {
        fireEvent.mouseEnter(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalled();
    });

    it('should call changeHoverState on mouse leave', async () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const section = container.querySelector('section')!;

      await act(async () => {
        fireEvent.mouseLeave(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalled();
    });

    it('should handle multiple hover events', async () => {
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const section = container.querySelector('section')!;

      await act(async () => {
        fireEvent.mouseEnter(section);
        fireEvent.mouseLeave(section);
        fireEvent.mouseEnter(section);
        await Promise.resolve();
      });

      expect(mockChangeHoverState).toHaveBeenCalledTimes(3);
    });
  });

  // ============================================================================
  // 7. PROPS TESTS
  // ============================================================================

  describe('Props', () => {
    it('should extract html from attributes', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockDOMPurify.sanitize).toHaveBeenCalledWith(mockWidget.attributes.html);
    });

    it('should extract css from attributes', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockUseStyleInjection).toHaveBeenCalledWith(
        mockWidget.attributes.css,
        mockWidget.id
      );
    });

    it('should extract javascript from attributes', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      expect(mockUseScriptExecution).toHaveBeenCalledWith(
        mockWidget.attributes.javascript,
        mockWidget.id
      );
    });

    it('should handle missing attributes object', () => {
      const widgetWithoutAttributes = {
        id: 'widget-123',
        widgetRef: 'HTML_WIDGET',
      };

      expect(() => render(<ALMHtmlWidget widget={widgetWithoutAttributes as any} />)).not.toThrow();
      expect(mockDOMPurify.sanitize).toHaveBeenCalledWith('');
      expect(mockUseStyleInjection).toHaveBeenCalledWith('', 'widget-123');
      expect(mockUseScriptExecution).toHaveBeenCalledWith('', 'widget-123');
    });
  });

  // ============================================================================
  // 8. DANGEROUSLYSETINNERHTML TESTS
  // ============================================================================

  describe('DangerouslySetInnerHTML', () => {
    it('should use dangerouslySetInnerHTML with sanitized content', () => {
      mockDOMPurify.sanitize.mockReturnValue('<div>Sanitized</div>');
      
      const { container } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      const widgetDiv = container.querySelector(`#${mockWidget.id}`);
      
      expect(widgetDiv?.innerHTML).toBe('<div>Sanitized</div>');
    });

    it('should update innerHTML when HTML changes', () => {
      const { container, rerender } = render(<ALMHtmlWidget widget={mockWidget as any} />);
      
      const newWidget = {
        ...mockWidget,
        attributes: { html: '<p>Updated</p>' },
      };
      
      mockDOMPurify.sanitize.mockReturnValue('<p>Updated</p>');
      
      rerender(<ALMHtmlWidget widget={newWidget as any} />);
      
      const widgetDiv = container.querySelector(`#${mockWidget.id}`);
      expect(widgetDiv?.innerHTML).toBe('<p>Updated</p>');
    });
  });

  // ============================================================================
  // 9. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle widget with only HTML', () => {
      const htmlOnlyWidget = {
        ...mockWidget,
        attributes: { html: '<div>HTML Only</div>' },
      };

      const { container } = render(<ALMHtmlWidget widget={htmlOnlyWidget as any} />);
      expect(container.querySelector(`#${mockWidget.id}`)).toBeTruthy();
    });

    it('should handle widget with only CSS', () => {
      const cssOnlyWidget = {
        ...mockWidget,
        attributes: { css: '.test { color: blue; }' },
      };

      expect(() => render(<ALMHtmlWidget widget={cssOnlyWidget as any} />)).not.toThrow();
    });

    it('should handle widget with only JavaScript', () => {
      const jsOnlyWidget = {
        ...mockWidget,
        attributes: { javascript: 'console.log("test");' },
      };

      expect(() => render(<ALMHtmlWidget widget={jsOnlyWidget as any} />)).not.toThrow();
    });

    it('should handle completely empty attributes', () => {
      const emptyWidget = {
        ...mockWidget,
        attributes: {},
      };

      expect(() => render(<ALMHtmlWidget widget={emptyWidget as any} />)).not.toThrow();
    });

    it('should handle null attributes', () => {
      const nullAttributesWidget = {
        ...mockWidget,
        attributes: null,
      };

      expect(() => render(<ALMHtmlWidget widget={nullAttributesWidget as any} />)).not.toThrow();
    });
  });

  // ============================================================================
  // 10. INTEGRATION TESTS
  // ============================================================================

  describe('Integration', () => {
    it('should integrate all hooks correctly', () => {
      render(<ALMHtmlWidget widget={mockWidget as any} />);
      
      expect(mockDOMPurify.sanitize).toHaveBeenCalled();
      expect(mockUseStyleInjection).toHaveBeenCalled();
      expect(mockUseScriptExecution).toHaveBeenCalled();
      expect(mockUseWidgetInspectMode).toHaveBeenCalled();
    });

    it('should render complete widget with all features', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 1200,
        widgetContainerHeight: 400,
        changeHoverState: mockChangeHoverState,
      });

      const { container } = render(
        <ALMHtmlWidget widget={mockWidget as any} isInspectMode={true} />
      );

      expect(container.querySelector('section')).toBeTruthy();
      expect(container.querySelector(`#${mockWidget.id}`)).toBeTruthy();
      expect(container.querySelector('[data-testid="widget-inspect-mode"]')).toBeTruthy();
    });
  });
});

