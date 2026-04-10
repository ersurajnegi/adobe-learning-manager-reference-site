import React from 'react';
import ReactDOM from 'react-dom';
import { act } from '@testing-library/react';
import { useStyleInjection } from '@hooks/widgets/useStyleInjection';

function renderHook(css: string, elementId: string) {
  const container = document.createElement('div');
  document.body.appendChild(container);

  act(() => {
    ReactDOM.render(
      React.createElement(() => {
        useStyleInjection(css, elementId);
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

describe('useStyleInjection', () => {
  afterEach(() => {
    // Clean up any injected style tags
    document.querySelectorAll('style[id]').forEach(el => el.remove());
  });

  it('useStyleInjection_withCss_injectsStyleTagIntoDocumentHead', () => {
    renderHook('.my-class { color: red; }', 'widget-5');

    const styleTag = document.getElementById('widget-5-style');
    expect(styleTag).not.toBeNull();
    expect(styleTag?.tagName).toBe('STYLE');
  });

  it('useStyleInjection_withCss_setsCorrectCssContent', () => {
    const css = '.test { font-size: 16px; margin: 0; }';
    renderHook(css, 'widget-6');

    const styleTag = document.getElementById('widget-6-style');
    expect(styleTag?.textContent).toBe(css);
  });

  it('useStyleInjection_emptyCss_logsWarning', () => {
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    renderHook('', 'widget-7');

    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('widget-7'));
    warnSpy.mockRestore();
  });

  it('useStyleInjection_onUnmount_removesInjectedStyleTag', () => {
    const { unmount } = renderHook('.remove-me { display: none; }', 'widget-8');

    expect(document.getElementById('widget-8-style')).not.toBeNull();

    unmount();

    expect(document.getElementById('widget-8-style')).toBeNull();
  });
});
