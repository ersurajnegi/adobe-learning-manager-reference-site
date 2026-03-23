/**
 * Unit Tests for useAlert Hook
 * Lean test suite focused on critical functionality
 */

import { useAlert } from '../../../almLib/common/Alert/useAlert';
import { AlertType } from '../../../almLib/common/Alert/AlertDialog';

// Mock react-dom render - only the one used by the hook
let mockRenderCalls: any[] = [];
jest.mock('react-dom', () => {
  const actualReactDOM = jest.requireActual('react-dom');
  return {
    ...actualReactDOM,
    render: (...args: any[]) => {
      mockRenderCalls.push(args);
      return actualReactDOM.render(...args);
    },
  };
});

// Mock AlertDialog component  
jest.mock('../../../almLib/common/Alert/AlertDialog', () => ({
  AlertDialog: () => {
    const React = require('react');
    return React.createElement('div', { 'data-testid': 'alert-dialog' });
  },
  AlertType: {
    success: 'success',
    error: 'error',
  },
}));

describe('useAlert', () => {
  let alertContainer: HTMLElement;
  let hookResult: any;

  // Helper to execute hook in a test component
  const TestComponent = () => {
    hookResult = useAlert();
    return null;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRenderCalls = [];
    
    // Create alert container
    alertContainer = document.createElement('div');
    alertContainer.id = 'alertDialog';
    document.body.appendChild(alertContainer);

    // Render test component
    const container = document.createElement('div');
    document.body.appendChild(container);
    const ReactDOM = require('react-dom');
    const React = require('react');
    ReactDOM.render(React.createElement(TestComponent), container);
  });

  afterEach(() => {
    // Cleanup
    document.body.innerHTML = '';
  });

  describe('Hook Return Value', () => {
    it('should return an array', () => {
      expect(Array.isArray(hookResult)).toBe(true);
    });

    it('should return array with one function', () => {
      expect(hookResult).toHaveLength(1);
      expect(typeof hookResult[0]).toBe('function');
    });
  });

  describe('almAlert Function', () => {
    it('should be callable', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Test', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should trigger render with success type', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      
      almAlert(true, 'Success message', AlertType.success);
      
      // setState is synchronous in this test environment
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should trigger render with error type', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      
      almAlert(true, 'Error message', AlertType.error);
      
      // setState is synchronous in this test environment
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept message parameter', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Custom message', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept default timeout parameter', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Test', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept custom timeout parameter', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Test', AlertType.success, 5000);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept zero timeout parameter', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Test', AlertType.success, 0);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle show=false', () => {
      const [almAlert] = hookResult;
      // Calling with show=false when state is already false doesn't trigger re-render
      expect(() => almAlert(false, 'Test', AlertType.success)).not.toThrow();
    });

    it('should handle empty message', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, '', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle long messages', () => {
      const [almAlert] = hookResult;
      const longMessage = 'A'.repeat(1000);
      const initialCalls = mockRenderCalls.length;
      almAlert(true, longMessage, AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Timer Behavior', () => {
    it('should call almAlert without errors', () => {
      const [almAlert] = hookResult;
      
      // Timer is set internally, we just verify the call doesn't throw
      expect(() => almAlert(true, 'Test', AlertType.success, 1000)).not.toThrow();
    });

    it('should handle multiple alert calls', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'First', AlertType.success);
      almAlert(true, 'Second', AlertType.error);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('DOM Integration', () => {
    it('should render to element with id alertDialog', () => {
      const [almAlert] = hookResult;
      
      almAlert(true, 'Test', AlertType.success);
      jest.advanceTimersByTime(0);
      
      // Check that render was called with the alertDialog element
      const renderCallsWithContainer = mockRenderCalls.filter(
        call => call[1] && call[1].id === 'alertDialog'
      );
      expect(renderCallsWithContainer.length).toBeGreaterThan(0);
    });

    it('should require alertDialog element', () => {
      // Remove the alert container
      const el = document.getElementById('alertDialog');
      if (el) el.remove();
      
      const [almAlert] = hookResult;
      
      // React will throw when trying to render to null element
      expect(() => almAlert(true, 'Test', AlertType.success)).toThrow();
    });
  });

  describe('Multiple Alerts', () => {
    it('should handle consecutive alerts', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'First', AlertType.success);
      almAlert(true, 'Second', AlertType.error);
      almAlert(true, 'Third', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should update message on each call', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Message 1', AlertType.success);
      almAlert(true, 'Message 2', AlertType.error);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls + 1);
    });
  });

  describe('Alert Types', () => {
    it('should work with success type', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Success', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should work with error type', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Error', AlertType.error);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should switch between types', () => {
      const [almAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      almAlert(true, 'Success', AlertType.success);
      almAlert(true, 'Error', AlertType.error);
      almAlert(true, 'Success again', AlertType.success);
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });
});
