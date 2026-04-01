jest.mock('react-intl', () => ({
  useIntl: jest.fn(),
}));

import React from 'react';
import ReactDOM from 'react-dom';
import { act } from '@testing-library/react';
import { useIntl } from 'react-intl';
import { useALMPrimeWidgets } from '@hooks/widgets/useALMPrimeWidgets';

const mockUseIntl = useIntl as jest.MockedFunction<typeof useIntl>;

function renderHook<T>(hookCallback: () => T) {
  const result: any = { current: null };
  const container = document.createElement('div');
  document.body.appendChild(container);

  act(() => {
    ReactDOM.render(
      React.createElement(() => {
        result.current = hookCallback();
        return null;
      }),
      container
    );
  });

  return {
    result,
    unmount: () => {
      act(() => { ReactDOM.unmountComponentAtNode(container); });
      container.parentNode?.removeChild(container);
    },
  };
}

describe('useALMPrimeWidgets', () => {
  beforeEach(() => {
    mockUseIntl.mockReturnValue({ formatMessage: jest.fn() } as any);
  });

  it('returns an empty object', () => {
    const { result } = renderHook(() => useALMPrimeWidgets());
    expect(result.current).toEqual({});
  });
});
