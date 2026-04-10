import React from 'react';
import ReactDOM from 'react-dom';
import { act } from '@testing-library/react';
import { useScriptExecution } from '@hooks/widgets/useScriptExecution';

function renderHook(javascript: string, elementid: string) {
  const container = document.createElement('div');
  document.body.appendChild(container);

  act(() => {
    ReactDOM.render(
      React.createElement(() => {
        useScriptExecution(javascript, elementid);
        return null;
      }),
      container
    );
  });

  return {
    unmount: () => {
      act(() => { ReactDOM.unmountComponentAtNode(container); });
      container.parentNode?.removeChild(container);
    },
  };
}

describe('useScriptExecution', () => {
  it('useScriptExecution_emptyJs_logsWarning', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    renderHook('', 'widget-1');

    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('widget-1')
    );
    warnSpy.mockRestore();
  });

  it('useScriptExecution_validJs_executesCodeWithDocumentAndWindow', () => {
    const sideEffect = jest.fn();
    (window as any).__testCallback = sideEffect;

    renderHook('window.__testCallback();', 'widget-2');

    expect(sideEffect).toHaveBeenCalledTimes(1);
    delete (window as any).__testCallback;
  });

  it('useScriptExecution_jsWithSyntaxError_logsErrorWithoutThrowing', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook('{{{{invalid syntax}}}}', 'widget-3')).not.toThrow();

    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('useScriptExecution_jsThrowsAtRuntime_logsErrorWithoutThrowing', () => {
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook('throw new Error("runtime error");', 'widget-4')).not.toThrow();

    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});
