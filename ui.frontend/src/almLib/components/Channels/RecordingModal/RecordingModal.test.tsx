/**
Copyright 2021 Adobe. All rights reserved.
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
import RecordingModal from './RecordingModal';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';

jest.mock('@hooks/channels/useRecordingSocial', () => ({
  useRecordingSocial: () => ({
    stats: { likeCount: 0, viewCount: 0, commentCount: 0, isLiked: false, postId: 'p1' },
    isLiking: false,
    toggleLike: jest.fn(),
    canLike: true,
  }),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
}));

const mockRecording: EVCRecording = {
  id: 'rec-1',
  title: 'Test Recording',
  speaker: 'Jane Doe',
  speakerInitials: 'JD',
  date: 'Jan 1, 2025',
  tag: 'Tech',
  duration: '30 min',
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
  channelName: 'Test Channel',
  boardId: 100,
  color: '',
  titleBg: '',
  titleText: '',
  dateTxt: '',
  badgeColor: '',
};

const mockChannel: EVCChannel = {
  id: 'ch-1',
  name: 'Test Channel',
  description: '',
  boardId: 100,
  isSubscribed: false,
  enabled: true,
  state: 'ACTIVE',
  recordingCount: 1,
  paletteIndex: 0,
  colorBase: '#5a4fcf',
  summaryLabel: '1 video',
  newCount: 0,
  deletedCount: 0,
  recordings: [],
  newRecordings: [],
  deletedRecordings: [],
};

const onClose = jest.fn();
const onSubscribeToggle = jest.fn().mockResolvedValue(undefined);

function renderModal() {
  return render(
    <RecordingModal
      recording={mockRecording}
      channel={mockChannel}
      onClose={onClose}
      onSubscribeToggle={onSubscribeToggle}
    />
  );
}

beforeEach(() => {
  jest.clearAllMocks();
});

describe('RecordingModal', () => {
  it('renders without throwing', () => {
    expect(() => renderModal()).not.toThrow();
  });

  it('renders the recording title', () => {
    const { getByText } = renderModal();
    expect(getByText('Test Recording')).toBeTruthy();
  });

  it('renders the channel name badge', () => {
    const { getByText } = renderModal();
    expect(getByText('Test Channel')).toBeTruthy();
  });

  it('calls onClose when close button is clicked', () => {
    const { getByLabelText } = renderModal();
    fireEvent.click(getByLabelText('evc.learner.btn.close'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('calls onClose when overlay is clicked', () => {
    const { container } = renderModal();
    const overlay = container.firstChild as HTMLElement;
    fireEvent.click(overlay);
    expect(onClose).toHaveBeenCalled();
  });

  it('calls onClose on Escape key', () => {
    renderModal();
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalled();
  });

  it('watch button is enabled when url is set', () => {
    const { getByText } = renderModal();
    const btn = getByText(/evc\.learner\.btn\.watchVideo/).closest('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(false);
  });

  it('watch button is disabled when url is empty', () => {
    const { getByText } = render(
      <RecordingModal
        recording={{ ...mockRecording, url: '' }}
        channel={mockChannel}
        onClose={onClose}
        onSubscribeToggle={onSubscribeToggle}
      />
    );
    const btn = getByText(/evc\.learner\.btn\.watchVideo/).closest('button') as HTMLButtonElement;
    expect(btn.disabled).toBe(true);
  });
});
