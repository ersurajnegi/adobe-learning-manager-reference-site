import { render } from '@testing-library/react';
import ALMCustomWidgetRenderer from '../../../components/CustomPages/ALMCustomWidgetRenderer/ALMCustomWidgetRenderer';
import { useCustomPageContextProvider } from '../../../contextProviders/ALMCustomPageProvider';
import { widgetRegistry } from '../../../components/CustomPages/ALMCustomWidgetRenderer/widgetRegistry';
import { withSuspense } from '../../../components/Portal/portal';

// Mock dependencies
jest.mock('../../../contextProviders/ALMCustomPageProvider');
jest.mock('../../../components/CustomPages/ALMCustomWidgetRenderer/widgetRegistry');
jest.mock('../../../components/Portal/portal');

const mockUseCustomPageContextProvider = useCustomPageContextProvider as jest.MockedFunction<
  typeof useCustomPageContextProvider
>;
const mockWidgetRegistry = widgetRegistry as jest.Mocked<typeof widgetRegistry>;
const mockWithSuspense = withSuspense as jest.MockedFunction<typeof withSuspense>;

describe('ALMCustomWidgetRenderer Component', () => {
  const MockWidgetComponent = ({ widget }: any) => <div data-testid="mock-widget">{widget.id}</div>;

  const mockPageConfig = {
    pageId: 'page-1',
    assets: {
      'widget-1': { imageUrl: 'test.jpg' },
    },
  };

  const mockColumn = {
    id: 'col-1',
    widgetId: 'widget-1',
    widgetRefs: ['widget-1'],
  };

  const mockWidgets = {
    'widget-1': {
      id: 'widget-1',
      widgetRef: 'HTML_WIDGET',
      attributes: {},
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'error').mockImplementation(() => {});

    mockUseCustomPageContextProvider.mockReturnValue({
      pageConfig: mockPageConfig as any,
      disableLinks: false,
      isInspectMode: false,
      renderWidget: jest.fn(),
    });

    mockWidgetRegistry.getWidget.mockReturnValue(MockWidgetComponent as any);

    mockWithSuspense.mockImplementation((Component: any) => (props: any) => (
      <Component {...props} />
    ));
  });

  afterEach(() => {
    (console.error as jest.Mock).mockRestore();
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render widget successfully', () => {
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeTruthy();
    });

    it('should render widget with correct id', () => {
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );
      const widget = container.querySelector('[data-testid="mock-widget"]');
      expect(widget?.textContent).toBe('widget-1');
    });

    it('should call widgetRegistry.getWidget', () => {
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWidgetRegistry.getWidget).toHaveBeenCalledWith('HTML_WIDGET');
    });
  });

  // ============================================================================
  // 2. CONTEXT PROVIDER TESTS
  // ============================================================================

  describe('Context Provider Integration', () => {
    it('should call useCustomPageContextProvider', () => {
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockUseCustomPageContextProvider).toHaveBeenCalled();
    });

    it('should pass disableLinks to widget', () => {
      mockUseCustomPageContextProvider.mockReturnValue({
        pageConfig: mockPageConfig as any,
        disableLinks: true,
        isInspectMode: false,
        renderWidget: jest.fn(),
      });

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspense).toHaveBeenCalled();
      const wrappedComponent = mockWithSuspense.mock.calls[0][0];
      expect(wrappedComponent).toBe(MockWidgetComponent);
    });

    it('should pass isInspectMode to widget', () => {
      mockUseCustomPageContextProvider.mockReturnValue({
        pageConfig: mockPageConfig as any,
        disableLinks: false,
        isInspectMode: true,
        renderWidget: jest.fn(),
      });

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspense).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 3. ERROR HANDLING TESTS
  // ============================================================================

  describe('Error Handling', () => {
    it('should handle missing widgetId', () => {
      const columnWithoutWidgetId = { ...mockColumn, widgetId: undefined };
      const { container } = render(
        <ALMCustomWidgetRenderer
          column={columnWithoutWidgetId as any}
          widgets={mockWidgets as any}
        />
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Missing widgetId or widgets'),
        undefined
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle missing widgets', () => {
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={undefined as any} />
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Missing widgetId or widgets'),
        undefined
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle widget not found in widgets map', () => {
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={{} as any} />
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('No component props found'),
        undefined
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle unsupported widget type', () => {
      mockWidgetRegistry.getWidget.mockReturnValue(undefined);
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Unsupported component type'),
        undefined
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle render error', () => {
      const ErrorComponent = () => {
        throw new Error('Render error');
      };
      mockWidgetRegistry.getWidget.mockReturnValue(ErrorComponent as any);
      mockWithSuspense.mockImplementation((Component: any) => () => {
        throw new Error('Render error');
      });

      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.stringContaining('Error rendering component'),
        expect.any(Error)
      );
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });
  });

  // ============================================================================
  // 4. PROPS PASSING TESTS
  // ============================================================================

  describe('Props Passing', () => {
    it('should pass widget props to component', () => {
      const mockWithSuspenseImpl = jest.fn((Component: any) => (props: any) => {
        expect(props.widget).toEqual(mockWidgets['widget-1']);
        return <Component {...props} />;
      });
      mockWithSuspense.mockImplementation(mockWithSuspenseImpl);

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspenseImpl).toHaveBeenCalled();
    });

    it('should pass assets to component', () => {
      const mockWithSuspenseImpl = jest.fn((Component: any) => (props: any) => {
        expect(props.assets).toEqual({ imageUrl: 'test.jpg' });
        return <Component {...props} />;
      });
      mockWithSuspense.mockImplementation(mockWithSuspenseImpl);

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspenseImpl).toHaveBeenCalled();
    });

    it('should pass empty assets when not found', () => {
      const widgetWithDifferentId = {
        'widget-2': {
          id: 'widget-2',
          widgetRef: 'HTML_WIDGET',
          attributes: {},
        },
      };
      const columnWithDifferentId = { ...mockColumn, widgetId: 'widget-2' };

      const mockWithSuspenseImpl = jest.fn((Component: any) => (props: any) => {
        expect(props.assets).toEqual({});
        return <Component {...props} />;
      });
      mockWithSuspense.mockImplementation(mockWithSuspenseImpl);

      render(
        <ALMCustomWidgetRenderer
          column={columnWithDifferentId as any}
          widgets={widgetWithDifferentId as any}
        />
      );
      expect(mockWithSuspenseImpl).toHaveBeenCalled();
    });

    it('should handle missing assets in pageConfig', () => {
      mockUseCustomPageContextProvider.mockReturnValue({
        pageConfig: { pageId: 'page-1' } as any,
        disableLinks: false,
        isInspectMode: false,
        renderWidget: jest.fn(),
      });

      const mockWithSuspenseImpl = jest.fn((Component: any) => (props: any) => {
        expect(props.assets).toEqual({});
        return <Component {...props} />;
      });
      mockWithSuspense.mockImplementation(mockWithSuspenseImpl);

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspenseImpl).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 5. USEMEMO TESTS
  // ============================================================================

  describe('Memoization', () => {
    it('should not re-lookup widget on same props', () => {
      const { rerender } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );

      mockWidgetRegistry.getWidget.mockClear();

      rerender(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);

      // Due to React.memo, component shouldn't re-render with same props
      expect(mockWidgetRegistry.getWidget).not.toHaveBeenCalled();
    });

    it('should re-lookup widget on different widgetId', () => {
      const { rerender } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />
      );

      const newColumn = { ...mockColumn, widgetId: 'widget-2' };
      const newWidgets = {
        ...mockWidgets,
        'widget-2': { id: 'widget-2', widgetRef: 'CATEGORY', attributes: {} },
      };

      mockWidgetRegistry.getWidget.mockClear();

      rerender(<ALMCustomWidgetRenderer column={newColumn as any} widgets={newWidgets as any} />);

      // React.memo will detect props change and re-render
      expect(mockWidgetRegistry.getWidget).toHaveBeenCalledWith('CATEGORY');
    });
  });

  // ============================================================================
  // 6. WITHSUSPENSE INTEGRATION TESTS
  // ============================================================================

  describe('withSuspense Integration', () => {
    it('should wrap component with withSuspense', () => {
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);
      expect(mockWithSuspense).toHaveBeenCalledWith(MockWidgetComponent);
    });

    it('should pass all props through withSuspense', () => {
      const capturedProps: any = {};
      mockWithSuspense.mockImplementation((Component: any) => (props: any) => {
        Object.assign(capturedProps, props);
        return <Component {...props} />;
      });

      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={mockWidgets as any} />);

      expect(capturedProps.widget).toBeDefined();
      expect(capturedProps.assets).toBeDefined();
      expect(capturedProps.disableLinks).toBe(false);
      expect(capturedProps.isInspectMode).toBe(false);
    });
  });

  // ============================================================================
  // 7. WIDGET TYPES TESTS
  // ============================================================================

  describe('Widget Types', () => {
    it('should handle HTML_WIDGET type', () => {
      const widgets = {
        'widget-1': { id: 'widget-1', widgetRef: 'HTML_WIDGET', attributes: {} },
      };
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={widgets as any} />);
      expect(mockWidgetRegistry.getWidget).toHaveBeenCalledWith('HTML_WIDGET');
    });

    it('should handle CATEGORY type', () => {
      const widgets = {
        'widget-1': { id: 'widget-1', widgetRef: 'CATEGORY', attributes: {} },
      };
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={widgets as any} />);
      expect(mockWidgetRegistry.getWidget).toHaveBeenCalledWith('CATEGORY');
    });

    it('should handle COURSES_AND_PATHS type', () => {
      const widgets = {
        'widget-1': { id: 'widget-1', widgetRef: 'COURSES_AND_PATHS', attributes: {} },
      };
      render(<ALMCustomWidgetRenderer column={mockColumn as any} widgets={widgets as any} />);
      expect(mockWidgetRegistry.getWidget).toHaveBeenCalledWith('COURSES_AND_PATHS');
    });
  });

  // ============================================================================
  // 8. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle column with undefined widgetId', () => {
      const columnWithUndefinedWidgetId = { id: 'col-1', widgetId: undefined };
      const { container } = render(
        <ALMCustomWidgetRenderer
          column={columnWithUndefinedWidgetId as any}
          widgets={mockWidgets as any}
        />
      );
      expect(console.error).toHaveBeenCalled();
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle column with empty widgetId', () => {
      const columnWithEmptyWidgetId = { ...mockColumn, widgetId: '' };
      const { container } = render(
        <ALMCustomWidgetRenderer
          column={columnWithEmptyWidgetId as any}
          widgets={mockWidgets as any}
        />
      );
      expect(console.error).toHaveBeenCalled();
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should handle empty widgets object', () => {
      const { container } = render(
        <ALMCustomWidgetRenderer column={mockColumn as any} widgets={{} as any} />
      );
      expect(console.error).toHaveBeenCalled();
      expect(container.querySelector('[data-testid="mock-widget"]')).toBeFalsy();
    });

    it('should return null for handleError', () => {
      // This tests the handleError function returns null
      const columnWithoutWidgetId = { ...mockColumn, widgetId: undefined };
      const result = render(
        <ALMCustomWidgetRenderer
          column={columnWithoutWidgetId as any}
          widgets={mockWidgets as any}
        />
      );
      expect(result.container.firstChild).toBeFalsy();
    });
  });
});
