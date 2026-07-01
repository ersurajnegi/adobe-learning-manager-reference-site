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
import { render, fireEvent } from '@testing-library/react';
import RecordingDetailView from '@components/Channels/RecordingDetailView/RecordingDetailView';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';

// jsdom (used in CI) does not implement CSS.escape, which @react-aria/selection
// calls when the collapsed Breadcrumbs overflow menu opens. Provide a polyfill so
// the back-breadcrumb interaction test runs across all jsdom versions.
if (typeof (globalThis as any).CSS === 'undefined') {
  (globalThis as any).CSS = {};
}
(globalThis as any).CSS.escape = (value: string): string =>
  String(value).replace(/[^a-zA-Z0-9_-]/g, ch => '\\' + ch);

jest.mock('@hooks/channels/useRecordingSocial', () => ({
  useRecordingSocial: () => ({
    stats: { likeCount: 3, viewCount: 10, commentCount: 1, isLiked: false, postId: 'p1' },
    isLiking: false,
    toggleLike: jest.fn(),
    refetchStats: jest.fn(),
    canLike: true,
  }),
}));

jest.mock('@hooks/channels/useRecordingComments', () => ({
  useRecordingComments: () => ({
    comments: [],
    isLoading: false,
    commentError: null,
    commentText: '',
    setCommentText: jest.fn(),
    submitComment: jest.fn(),
    fetchComments: jest.fn(),
    isPosting: false,
  }),
}));

jest.mock('@hooks/channels/useRecordingView', () => ({
  useRecordingView: () => ({ trackView: jest.fn() }),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
}));

jest.mock('@utils/restAdapter', () => ({
  RestAdapter: { get: jest.fn(), ajax: jest.fn().mockResolvedValue(undefined) },
}));

const mockRecording: EVCRecording = {
  id: 'rec-1',
  title: 'Deep Dive into React',
  speaker: 'Alice Smith',
  speakerInitials: 'AS',
  date: 'Apr 30, 2025',
  tag: 'Engineering',
  duration: '45 min',
  url: 'https://example.com/video',
  thumbUrl: '',
  sourceKey: 'sk-1',
  postId: 'p1',
  recordingId: 'rid-1',
  status: 'ACTIVE',
  isDeleted: false,
  isNew: false,
  durationSeconds: null,
  publishedDateMs: null,
  createdDateMs: null,
  activityType: 'ACTIVE',
  channelId: 1,
  channelName: 'Tech Talks',
  boardId: 100,
  color: '',
  titleBg: '',
  titleText: '',
  dateTxt: '',
  badgeColor: '',
};

const mockChannel: EVCChannel = {
  id: 'ch-1',
  name: 'Tech Talks',
  description: '',
  boardId: 100,
  isSubscribed: false,
  enabled: true,
  state: 'ACTIVE',
  recordingCount: 1,
  paletteIndex: 0,
  colorBase: '#5a4fcf',
  newCount: 0,
  deletedCount: 0,
  recordings: [],
  newRecordings: [],
  deletedRecordings: [],
};

const onBack = jest.fn();

function renderDetailView(overrides?: Partial<EVCRecording>) {
  return render(
    <RecordingDetailView
      recording={{ ...mockRecording, ...overrides }}
      channel={mockChannel}
      onBack={onBack}
    />
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('RecordingDetailView', () => {
  it('renders without throwing', () => {
    expect(() => renderDetailView()).not.toThrow();
  });

  it('renders the recording title', () => {
    const { getByText } = renderDetailView();
    expect(getByText('Deep Dive into React')).toBeTruthy();
  });

  it('renders the speaker name', () => {
    const { getByText } = renderDetailView();
    expect(getByText('Alice Smith')).toBeTruthy();
  });

  it('calls onBack when the back breadcrumb is selected', async () => {
    const { container, findByText } = renderDetailView();
    // Spectrum Breadcrumbs collapses leading items into an overflow menu in jsdom.
    fireEvent.click(container.querySelector('button[aria-haspopup="true"]')!);
    fireEvent.click(await findByText('evc.learner.btn.back'));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('opens watch video in a new tab with a safe URL', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    const { getByText } = renderDetailView();
    fireEvent.click(getByText('evc.learner.btn.watchVideo').closest('button')!);
    expect(openSpy).toHaveBeenCalledWith(
      'https://example.com/video',
      '_blank',
      'noopener,noreferrer'
    );
    openSpy.mockRestore();
  });

  it('does not open watch video for a non-http URL', () => {
    const openSpy = jest.spyOn(window, 'open').mockImplementation(() => null);
    const { getByText } = renderDetailView({ url: 'javascript:alert(1)' });
    fireEvent.click(getByText('evc.learner.btn.watchVideo').closest('button')!);
    expect(openSpy).not.toHaveBeenCalled();
    openSpy.mockRestore();
  });

  it('shows unavailable button when recording is deleted', () => {
    const { getByText } = renderDetailView({ isDeleted: true });
    expect(getByText('evc.learner.btn.unavailable')).toBeTruthy();
  });
});
