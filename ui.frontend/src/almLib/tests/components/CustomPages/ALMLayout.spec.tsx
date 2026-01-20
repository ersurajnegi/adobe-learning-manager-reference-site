import { render } from '@testing-library/react';
import ALMLayout from '../../../components/CustomPages/ALMLayout/ALMLayout';
import { useCustomPageContextProvider } from '../../../contextProviders/ALMCustomPageProvider';

// Mock dependencies
jest.mock('../../../contextProviders/ALMCustomPageProvider');

// Mock CSS module
jest.mock('../../../components/CustomPages/ALMLayout/ALMLayout.module.css', () => ({
  almLayoutContainer: 'almLayoutContainer',
  almLayoutRow: 'almLayoutRow',
  almLayoutRowFullWidth: 'almLayoutRowFullWidth',
  almLayoutColumn: 'almLayoutColumn',
  almLayoutColumn1: 'almLayoutColumn1',
  almLayoutColumn2: 'almLayoutColumn2',
  almLayoutColumn3: 'almLayoutColumn3',
  almLayoutColumn4: 'almLayoutColumn4',
  almLayoutColumn5: 'almLayoutColumn5',
  almLayoutColumn6: 'almLayoutColumn6',
  almLayoutColumn7: 'almLayoutColumn7',
  almLayoutColumn8: 'almLayoutColumn8',
  almLayoutColumn9: 'almLayoutColumn9',
  almLayoutColumn10: 'almLayoutColumn10',
  almLayoutColumn11: 'almLayoutColumn11',
  almLayoutColumn12: 'almLayoutColumn12',
  widgetContainer: 'widgetContainer',
}));

const mockUseCustomPageContextProvider = useCustomPageContextProvider as jest.MockedFunction<
  typeof useCustomPageContextProvider
>;

describe('ALMLayout Component', () => {
  const mockRenderWidget = jest.fn((column: any, widgets: any) => (
    <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
  ));

  const mockContext = {
    pageConfig: {
      widgets: {
        'widget-1': { id: 'widget-1', widgetRef: 'HTML_WIDGET' },
        'widget-2': { id: 'widget-2', widgetRef: 'CATEGORY' },
      },
    },
    renderWidget: mockRenderWidget,
    disableLinks: false,
    isInspectMode: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});
    mockUseCustomPageContextProvider.mockReturnValue(mockContext as any);
  });

  afterEach(() => {
    (console.error as jest.Mock).mockRestore();
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should render with almLayoutContainer class', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const section = container.querySelector('section');
      expect(section?.className).toContain('almLayoutContainer');
    });

    it('should return null for empty layout', () => {
      const { container } = render(<ALMLayout layout={null as any} />);
      expect(container.firstChild).toBeFalsy();
    });

    it('should return null for undefined layout', () => {
      const { container } = render(<ALMLayout layout={undefined as any} />);
      expect(container.firstChild).toBeFalsy();
    });
  });

  // ============================================================================
  // 2. ROW RENDERING TESTS
  // ============================================================================

  describe('Row Rendering', () => {
    it('should render single row', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const rows = container.querySelectorAll('.almLayoutRow');
      expect(rows.length).toBe(1);
    });

    it('should render multiple rows', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
        {
          id: 'row-2',
          columns: [{ id: 'col-2', colSpan: 12, widgetId: 'widget-2' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const rows = container.querySelectorAll('.almLayoutRow');
      expect(rows.length).toBe(2);
    });

    it('should add row id with index', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      expect(container.querySelector('#row-0')).toBeTruthy();
    });

    it('should apply full-stretch class when isFullStretchRow is true', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
          isFullStretchRow: true,
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const row = container.querySelector('.almLayoutRow');
      expect(row?.className).toContain('almLayoutRowFullWidth');
    });

    it('should not apply full-stretch class when isFullStretchRow is false', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
          isFullStretchRow: false,
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const row = container.querySelector('.almLayoutRow');
      expect(row?.className).not.toContain('almLayoutRowFullWidth');
    });
  });

  // ============================================================================
  // 3. COLUMN RENDERING TESTS
  // ============================================================================

  describe('Column Rendering', () => {
    it('should render single column', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const columns = container.querySelectorAll('.almLayoutColumn');
      expect(columns.length).toBe(1);
    });

    it('should render multiple columns in a row', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [
            { id: 'col-1', colSpan: 6, widgetId: 'widget-1' },
            { id: 'col-2', colSpan: 6, widgetId: 'widget-2' },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const columns = container.querySelectorAll('.almLayoutColumn');
      expect(columns.length).toBe(2);
    });

    it('should apply correct colSpan class', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 6, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const column = container.querySelector('.almLayoutColumn');
      expect(column?.className).toContain('almLayoutColumn6');
    });

    it('should handle different colSpan values', () => {
      const spans = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

      spans.forEach(span => {
        const layout = [
          {
            id: 'row-1',
            columns: [{ id: 'col-1', colSpan: span, widgetId: 'widget-1' }],
          },
        ];

        const { container } = render(<ALMLayout layout={layout as any} />);
        const column = container.querySelector('.almLayoutColumn');
        expect(column?.className).toContain(`almLayoutColumn${span}`);
      });
    });
  });

  // ============================================================================
  // 4. WIDGET RENDERING TESTS
  // ============================================================================

  describe('Widget Rendering', () => {
    it('should call renderWidget for column with widgetId', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(mockRenderWidget).toHaveBeenCalled();
    });

    it('should pass correct column and widgets to renderWidget', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(mockRenderWidget).toHaveBeenCalledWith(
        layout[0].columns[0],
        mockContext.pageConfig.widgets
      );
    });

    it('should render widget in widgetContainer', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const widgetContainer = container.querySelector('.widgetContainer');
      expect(widgetContainer).toBeTruthy();
    });

    it('should render widget content', () => {
      // Reset mock for this test
      mockRenderWidget.mockClear();
      mockRenderWidget.mockImplementation((column: any, widgets: any) => (
        <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
      ));

      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      // Verify renderWidget was called with correct widgetId
      expect(mockRenderWidget).toHaveBeenCalledWith(
        expect.objectContaining({ widgetId: 'widget-1' }),
        expect.anything()
      );
    });
  });

  // ============================================================================
  // 5. NESTED ROWS TESTS
  // ============================================================================

  describe('Nested Rows', () => {
    it('should render nested rows within column', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [
            {
              id: 'col-1',
              colSpan: 12,
              rows: [
                {
                  id: 'row-1-1',
                  columns: [{ id: 'col-1-1', colSpan: 6, widgetId: 'widget-1' }],
                },
              ],
            },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const rows = container.querySelectorAll('.almLayoutRow');
      // 2 rows: parent + nested
      expect(rows.length).toBe(2);
    });

    it('should render multiple nested rows', () => {
      // Reset mock before this test
      mockRenderWidget.mockClear();
      mockRenderWidget.mockImplementation((column: any, widgets: any) => (
        <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
      ));

      const layout = [
        {
          id: 'row-1',
          columns: [
            {
              id: 'col-1',
              colSpan: 12,
              rows: [
                {
                  id: 'row-1-1',
                  columns: [{ id: 'col-1-1', colSpan: 6, widgetId: 'widget-1' }],
                },
                {
                  id: 'row-1-2',
                  columns: [{ id: 'col-1-2', colSpan: 6, widgetId: 'widget-2' }],
                },
              ],
            },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const rows = container.querySelectorAll('.almLayoutRow');
      // 3 rows: parent + 2 nested
      expect(rows.length).toBe(3);
      
      // Verify both widgets were rendered
      expect(mockRenderWidget).toHaveBeenCalledTimes(2);
    });

    it('should not render widget when column has nested rows', () => {
      // Reset mock before this test
      mockRenderWidget.mockClear();
      mockRenderWidget.mockImplementation((column: any, widgets: any) => (
        <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
      ));

      const layout = [
        {
          id: 'row-1',
          columns: [
            {
              id: 'col-1',
              colSpan: 12,
              widgetId: 'widget-1',
              rows: [
                {
                  id: 'row-1-1',
                  columns: [{ id: 'col-1-1', colSpan: 6, widgetId: 'widget-2' }],
                },
              ],
            },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      // When a column has nested rows, only nested widgets are rendered
      // widget-1 should not be rendered because col-1 has nested rows
      // Only widget-2 from the nested row should be rendered
      expect(mockRenderWidget).toHaveBeenCalledTimes(1);
      // Verify widget-2 was called (from nested row)
      expect(mockRenderWidget).toHaveBeenCalledWith(
        expect.objectContaining({ widgetId: 'widget-2' }),
        expect.anything()
      );
    });
  });

  // ============================================================================
  // 6. ERROR HANDLING TESTS
  // ============================================================================

  describe('Error Handling', () => {
    it('should handle renderWidget error gracefully', () => {
      mockRenderWidget.mockImplementation(() => {
        throw new Error('Widget render error');
      });

      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      expect(() => render(<ALMLayout layout={layout as any} />)).not.toThrow();
      expect(console.error).toHaveBeenCalled();
    });

    it('should log error message with column id', () => {
      mockRenderWidget.mockImplementation(() => {
        throw new Error('Widget render error');
      });

      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Error rendering widget for column col-1'),
        expect.any(Error)
      );
    });

    it('should return null for failed widget render', () => {
      mockRenderWidget.mockImplementation(() => {
        throw new Error('Widget render error');
      });

      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const widgetContainer = container.querySelector('.widgetContainer');
      expect(widgetContainer).toBeFalsy();
    });
  });

  // ============================================================================
  // 7. CONTEXT INTEGRATION TESTS
  // ============================================================================

  describe('Context Integration', () => {
    it('should call useCustomPageContextProvider', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(mockUseCustomPageContextProvider).toHaveBeenCalled();
    });

    it('should use widgets from context', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(mockRenderWidget).toHaveBeenCalledWith(
        expect.anything(),
        mockContext.pageConfig.widgets
      );
    });

    it('should use renderWidget from context', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      render(<ALMLayout layout={layout as any} />);
      expect(mockRenderWidget).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 8. REACT.MEMO OPTIMIZATION TESTS
  // ============================================================================

  describe('Memoization', () => {
    it('should not re-render with same layout', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const { rerender } = render(<ALMLayout layout={layout as any} />);
      mockRenderWidget.mockClear();

      rerender(<ALMLayout layout={layout as any} />);
      // React.memo should prevent re-render
      expect(mockRenderWidget).not.toHaveBeenCalled();
    });

    it('should re-render with different layout', () => {
      const layout1 = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
      ];

      const layout2 = [
        {
          id: 'row-2',
          columns: [{ id: 'col-2', colSpan: 12, widgetId: 'widget-2' }],
        },
      ];

      const { rerender } = render(<ALMLayout layout={layout1 as any} />);
      mockRenderWidget.mockClear();

      rerender(<ALMLayout layout={layout2 as any} />);
      expect(mockRenderWidget).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 9. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle empty columns array', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [],
        },
      ];

      expect(() => render(<ALMLayout layout={layout as any} />)).not.toThrow();
    });

    it('should handle empty layout array', () => {
      const layout: any[] = [];

      const { container } = render(<ALMLayout layout={layout as any} />);
      expect(container.querySelector('section')).toBeTruthy();
    });

    it('should handle column without widgetId or rows', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12 }],
        },
      ];

      expect(() => render(<ALMLayout layout={layout as any} />)).not.toThrow();
    });

    it('should handle missing colSpan', () => {
      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', widgetId: 'widget-1' }],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const column = container.querySelector('.almLayoutColumn');
      // Missing colSpan becomes "almLayoutColumnundefined" which is expected behavior
      expect(column).toBeTruthy();
    });
  });

  // ============================================================================
  // 10. COMPLEX LAYOUT TESTS
  // ============================================================================

  describe('Complex Layouts', () => {
    it('should render complex nested structure', () => {
      // Reset mock before this test
      mockRenderWidget.mockClear();
      mockRenderWidget.mockImplementation((column: any, widgets: any) => (
        <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
      ));

      const layout = [
        {
          id: 'row-1',
          columns: [
            { id: 'col-1-1', colSpan: 6, widgetId: 'widget-1' },
            {
              id: 'col-1-2',
              colSpan: 6,
              rows: [
                {
                  id: 'row-2',
                  columns: [
                    { id: 'col-2-1', colSpan: 6, widgetId: 'widget-2' },
                    { id: 'col-2-2', colSpan: 6, widgetId: 'widget-3' },
                  ],
                },
              ],
            },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      // Should render all widgets in the nested structure
      expect(mockRenderWidget).toHaveBeenCalledTimes(3);
    });

    it('should render multiple rows with various column configurations', () => {
      // Reset mock before this test
      mockRenderWidget.mockClear();
      mockRenderWidget.mockImplementation((column: any, widgets: any) => (
        <div data-testid={`widget-${column.widgetId}`}>Widget: {column.widgetId}</div>
      ));

      const layout = [
        {
          id: 'row-1',
          columns: [{ id: 'col-1', colSpan: 12, widgetId: 'widget-1' }],
        },
        {
          id: 'row-2',
          columns: [
            { id: 'col-2-1', colSpan: 6, widgetId: 'widget-2' },
            { id: 'col-2-2', colSpan: 6, widgetId: 'widget-3' },
          ],
        },
        {
          id: 'row-3',
          columns: [
            { id: 'col-3-1', colSpan: 4, widgetId: 'widget-4' },
            { id: 'col-3-2', colSpan: 4, widgetId: 'widget-5' },
            { id: 'col-3-3', colSpan: 4, widgetId: 'widget-6' },
          ],
        },
      ];

      const { container } = render(<ALMLayout layout={layout as any} />);
      const rows = container.querySelectorAll('.almLayoutRow');
      expect(rows.length).toBe(3);

      const columns = container.querySelectorAll('.almLayoutColumn');
      expect(columns.length).toBe(6); // 1 + 2 + 3

      // Verify all widgets were rendered
      expect(mockRenderWidget).toHaveBeenCalledTimes(6);
    });
  });
});

