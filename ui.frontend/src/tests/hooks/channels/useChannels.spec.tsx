/**
Copyright 2026 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { createStore, combineReducers } from 'redux';
import { Provider } from 'react-redux';
import channelsReducer from '@almStore/reducers/channels';
import { useChannels } from '@hooks/channels/useChannels';

jest.mock('@hooks/channels/useChannelsApi', () => ({
  fetchChannels: jest.fn().mockResolvedValue({ channels: [] }),
  toggleSubscription: jest.fn().mockResolvedValue(undefined),
  fetchLikedPostIds: jest.fn().mockResolvedValue(new Set()),
  fetchViewedPosts: jest.fn().mockResolvedValue({}),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
}));

const makeStore = () => createStore(combineReducers({ channels: channelsReducer }));

let capturedHook: ReturnType<typeof useChannels> | null = null;

function TestComponent() {
  capturedHook = useChannels();
  return <div data-testid="root">{capturedHook.isLoading ? 'loading' : 'idle'}</div>;
}

function renderWithStore() {
  const store = makeStore();
  return render(
    <Provider store={store}>
      <TestComponent />
    </Provider>
  );
}

beforeEach(() => {
  capturedHook = null;
});

describe('useChannels', () => {
  it('mounts without throwing', () => {
    expect(() => renderWithStore()).not.toThrow();
  });

  it('initial channels is empty array', () => {
    renderWithStore();
    expect(capturedHook!.channels).toEqual([]);
  });

  it('initial selectedTab is all', () => {
    renderWithStore();
    expect(capturedHook!.selectedTab).toBe('all');
  });

  it('initial error is null', () => {
    renderWithStore();
    expect(capturedHook!.error).toBeNull();
  });

  it('initial likedChannel is null', () => {
    renderWithStore();
    expect(capturedHook!.likedChannel).toBeNull();
  });

  it('exposes setTab, setSearch, toggleSubscription, refreshChannels', () => {
    renderWithStore();
    expect(typeof capturedHook!.setTab).toBe('function');
    expect(typeof capturedHook!.setSearch).toBe('function');
    expect(typeof capturedHook!.toggleSubscription).toBe('function');
    expect(typeof capturedHook!.refreshChannels).toBe('function');
  });

  describe('deep-linked ?tab= on first load', () => {
    afterEach(() => {
      window.history.pushState({}, '', '/');
    });

    it('honors a valid deep-linked tab over the auto-select default', async () => {
      window.history.pushState({}, '', '/?tab=liked');
      renderWithStore();
      await waitFor(() => expect(capturedHook!.selectedTab).toBe('liked'));
    });

    it('falls back to the auto-select default when no ?tab= is present', async () => {
      renderWithStore();
      // No subscribed channels in the mocked feed, so auto-select resolves to 'all'.
      await waitFor(() => expect(capturedHook!.isLoading).toBe(false));
      expect(capturedHook!.selectedTab).toBe('all');
    });

    it('ignores an invalid ?tab= value and uses the auto-select default', async () => {
      window.history.pushState({}, '', '/?tab=bogus');
      renderWithStore();
      await waitFor(() => expect(capturedHook!.isLoading).toBe(false));
      expect(capturedHook!.selectedTab).toBe('all');
    });
  });
});
