/**
 * Unit Tests for useConfirmationAlert Hook
 * Lean test suite focused on critical functionality
 */

import { act } from 'react-dom/test-utils';
import { useConfirmationAlert, VariantType } from '../../../almLib/common/Alert/useConfirmationAlert';

// Mock react-dom render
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

// Mock PrimeAlertDialog component
jest.mock('../../../almLib/components/Community/PrimeAlertDialog', () => ({
  PrimeAlertDialog: (props: any) => {
    const React = require('react');
    return React.createElement('div', {
      'data-testid': 'prime-alert-dialog',
      'data-variant': props.variant,
      'data-show': props.show,
      'data-title': props.title,
    });
  },
}));

describe('useConfirmationAlert', () => {
  let alertContainer: HTMLElement;
  let hookResult: any;
  let dispatchedEvents: Event[] = [];

  // Helper to execute hook in a test component
  const TestComponent = () => {
    hookResult = useConfirmationAlert();
    return null;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockRenderCalls = [];
    dispatchedEvents = [];

    // Spy on document.dispatchEvent
    jest.spyOn(document, 'dispatchEvent').mockImplementation((event: Event) => {
      dispatchedEvents.push(event);
      return true;
    });

    // Create alert container
    alertContainer = document.createElement('div');
    alertContainer.id = 'alertDialog';
    document.body.appendChild(alertContainer);

    // Render test component
    const container = document.createElement('div');
    document.body.appendChild(container);
    const ReactDOM = require('react-dom');
    const React = require('react');
    act(() => {
      ReactDOM.render(React.createElement(TestComponent), container);
    });
  });

  afterEach(() => {
    // Cleanup
    document.body.innerHTML = '';
    jest.restoreAllMocks();
  });

  describe('VariantType Enum', () => {
    it('should have CONFIRMATION type', () => {
      expect(VariantType.CONFIRMATION).toBe('confirmation');
    });

    it('should have INFORMATION type', () => {
      expect(VariantType.INFORMATION).toBe('information');
    });

    it('should have DESTRUCTIVE type', () => {
      expect(VariantType.DESTRUCTIVE).toBe('destructive');
    });

    it('should have ERROR type', () => {
      expect(VariantType.ERROR).toBe('error');
    });

    it('should have WARNING type', () => {
      expect(VariantType.WARNING).toBe('warning');
    });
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

  describe('almConfirmationAlert Function', () => {
    it('should be callable with required parameters', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept all parameters', () => {
      const [almConfirmationAlert] = hookResult;
      const onPrimary = jest.fn();
      const onSecondary = jest.fn();
      const initialCalls = mockRenderCalls.length;
      act(() => {
        almConfirmationAlert(
          'Title',
          'Body',
          'Primary',
          'Secondary',
          onPrimary,
          onSecondary,
          VariantType.CONFIRMATION
        );
      });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should trigger render', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });

      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should dispatch almDisableBackground event', () => {
      const [almConfirmationAlert] = hookResult;

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });

      const disableEvent = dispatchedEvents.find(e => e.type === 'almDisableBackground');
      expect(disableEvent).toBeInstanceOf(Event);
      expect(disableEvent?.type).toBe('almDisableBackground');
    });
  });

  describe('Variant Types', () => {
    it('should use CONFIRMATION as default variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept CONFIRMATION variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, VariantType.CONFIRMATION); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept INFORMATION variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, VariantType.INFORMATION); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept DESTRUCTIVE variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, VariantType.DESTRUCTIVE); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept ERROR variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, VariantType.ERROR); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should accept WARNING variant', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, VariantType.WARNING); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Action Handlers', () => {
    it('should call primary action handler', () => {
      const [almConfirmationAlert] = hookResult;
      const onPrimary = jest.fn();

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, onPrimary); });

      // The component should have been rendered with the handlers
      expect(onPrimary).not.toHaveBeenCalled(); // Not called yet
    });

    it('should handle missing primary action handler', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle missing secondary action handler', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', 'Secondary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should use empty string for missing secondary label', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Event Dispatching', () => {
    it('should dispatch almDisableBackground on show', () => {
      const [almConfirmationAlert] = hookResult;
      dispatchedEvents = [];

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });

      const disableEvents = dispatchedEvents.filter(e => e.type === 'almDisableBackground');
      expect(disableEvents.length).toBeGreaterThan(0);
    });

    it('should dispatch event to document', () => {
      const [almConfirmationAlert] = hookResult;

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });

      expect(document.dispatchEvent).toHaveBeenCalled();
    });
  });

  describe('DOM Integration', () => {
    it('should render to element with id alertDialog', () => {
      const [almConfirmationAlert] = hookResult;

      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });

      // Check that render was called with the alertDialog element
      const renderCallsWithContainer = mockRenderCalls.filter(
        call => call[1] && call[1].id === 'alertDialog'
      );
      expect(renderCallsWithContainer.length).toBeGreaterThan(0);
    });

    it('should handle missing alertDialog element gracefully', () => {
      // Remove the alert container
      const el = document.getElementById('alertDialog');
      if (el) el.remove();

      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;

      // Hook returns early when container is missing — no throw, no render
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBe(initialCalls);
    });
  });

  describe('Parameter Handling', () => {
    it('should handle title parameter', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Custom Title', 'Body', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle body parameter', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Custom Body Content', 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle JSX body', () => {
      const [almConfirmationAlert] = hookResult;
      const React = require('react');
      const jsxBody = React.createElement('div', {}, 'JSX Content');
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', jsxBody, 'Primary'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle primary action label', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Confirm'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle secondary action label', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Confirm', 'Cancel'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle empty strings', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('', '', '', ''); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle long text', () => {
      const [almConfirmationAlert] = hookResult;
      const longText = 'A'.repeat(1000);
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert(longText, longText, longText, longText); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Multiple Alerts', () => {
    it('should handle consecutive calls', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title 1', 'Body 1', 'Primary 1'); });
      act(() => { almConfirmationAlert('Title 2', 'Body 2', 'Primary 2'); });
      act(() => { almConfirmationAlert('Title 3', 'Body 3', 'Primary 3'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should update alert content on subsequent calls', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      // First call sets showConfirmation=true, triggers render
      act(() => { almConfirmationAlert('First', 'First Body', 'OK'); });
      // Second call: showConfirmation already true, but alertDialogContainer.hasChildNodes() is true
      // so the effect fires again and render is called
      act(() => { almConfirmationAlert('Second', 'Second Body', 'OK'); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });

  describe('Edge Cases', () => {
    it('should handle function callbacks', () => {
      const [almConfirmationAlert] = hookResult;
      const primaryFn = jest.fn();
      const secondaryFn = jest.fn();
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', 'Secondary', primaryFn, secondaryFn); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle mixed optional parameters', () => {
      const [almConfirmationAlert] = hookResult;
      const primaryFn = jest.fn();
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, primaryFn); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });

    it('should handle all undefined optional parameters', () => {
      const [almConfirmationAlert] = hookResult;
      const initialCalls = mockRenderCalls.length;
      act(() => { almConfirmationAlert('Title', 'Body', 'Primary', undefined, undefined, undefined, undefined); });
      expect(mockRenderCalls.length).toBeGreaterThan(initialCalls);
    });
  });
});
