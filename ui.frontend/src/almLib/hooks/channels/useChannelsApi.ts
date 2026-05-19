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
// Channels is an EVC feature exclusive to the Prime ('aem-sites') backend.
// The /primeapi/v2/channels* endpoints do not exist in Commerce ('aem-commerce')
// or ES ('aem-es') deployments, so this module intentionally calls RestAdapter
// directly rather than routing through the three-adapter APIService pattern.
//
// All exported functions guard on usageType and return safe empty values for
// non-Prime modes, preventing silent failures if the component tree ever mounts
// in the wrong context.
import { RestAdapter } from '@utils/restAdapter';
import { getALMConfig } from '@utils/global';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';

const getPrimeApiURL = () => getALMConfig().primeApiURL;
const isPrimeDeployment = () => getALMConfig().usageType === 'aem-sites';

export interface ChannelsApiResponse {
  channels: EVCChannel[];
}

/**
 * Fetch all channels with recordings from /primeapi/v2/channels.
 * The backend aggregates EVC channels + activity + recordings and returns JSON:API.
 */
export async function fetchChannels(): Promise<ChannelsApiResponse> {
  if (!isPrimeDeployment()) return { channels: [] };
  const response = await RestAdapter.get({
    url: `${getPrimeApiURL()}channels`,
  });

  const parsed = typeof response === 'string' ? JSON.parse(response) : response;
  return buildChannelViewModel(parsed);
}

/**
 * Subscribe or unsubscribe from a channel.
 */
export async function toggleSubscription(
  channelId: string,
  subscribe: boolean
): Promise<void> {
  if (!isPrimeDeployment()) return;
  await RestAdapter.ajax({
    url: `${getPrimeApiURL()}channels/${channelId}/subscription`,
    method: subscribe ? 'POST' : 'DELETE',
  });
}

/**
 * Fetch the set of social post IDs the current user has liked (upvoted).
 * Queries entity_action table — same data as the ❤ like button.
 * Used to build the "Liked Videos" pseudo-strip.
 */
export async function fetchLikedPostIds(): Promise<Set<string>> {
  if (!isPrimeDeployment()) return new Set<string>();
  try {
    const response = await RestAdapter.get({
      url: `${getPrimeApiURL()}channels/liked`,
    });
    const parsed = typeof response === 'string' ? JSON.parse(response) : response;
    return new Set<string>((parsed.likedPostIds || []).map(String));
  } catch {
    return new Set<string>();
  }
}

/**
 * Fetch a map of postId → viewedAt epoch ms for recordings the user has watched.
 * Queries entity_action table for VIEW actions.
 * Used to render "Watched N days ago" badges on recording cards.
 */
export async function fetchViewedPosts(): Promise<Record<string, number>> {
  if (!isPrimeDeployment()) return {};
  try {
    const response = await RestAdapter.get({
      url: `${getPrimeApiURL()}channels/viewed`,
    });
    const parsed = typeof response === 'string' ? JSON.parse(response) : response;
    const result: Record<string, number> = {};
    for (const item of parsed.viewedPosts || []) {
      if (item && item.postId != null && item.viewedAtMs != null) {
        result[String(item.postId)] = Number(item.viewedAtMs);
      }
    }
    return result;
  } catch {
    return {};
  }
}


// ── Transform JSON:API response to channel view model ────────────────────────

function buildChannelViewModel(jsonApiResponse: any): ChannelsApiResponse {
  const dataItems = jsonApiResponse.data || [];
  const includedItems = jsonApiResponse.included || [];

  // Separate buckets per channel
  const recordingsByChannelId: Record<string, EVCRecording[]> = {};
  const newRecordingsByChannelId: Record<string, EVCRecording[]> = {};
  const deletedRecordingsByChannelId: Record<string, EVCRecording[]> = {};

  for (const item of includedItems) {
    if (item.type === 'channelRecording') {
      const attrs = item.attributes || {};
      const rec: EVCRecording = {
        id: item.id,
        title: attrs.title || '',
        speaker: attrs.speaker || '',
        date: attrs.date || '',
        tag: attrs.tag || '',
        duration: attrs.duration || '',
        url: attrs.url || '',
        sourceKey: attrs.sourceKey || '',
        postId: attrs.postId || '',
        recordingId: attrs.recordingId || null,
        status: attrs.status || 'ACTIVE',
        isDeleted: attrs.isDeleted || false,
        isNew: attrs.isNew || false,
        publishedDateMs: attrs.publishedDateMs || null,
        createdDateMs: attrs.createdDateMs || null,
        activityType: attrs.activityType || 'ACTIVE',
        channelId: attrs.channelId || 0,
        channelName: attrs.channelName || '',
        boardId: attrs.boardId || null,
        thumbUrl: attrs.thumbUrl || '',
        color: attrs.color || '',
        titleBg: attrs.titleBg || '',
        titleText: attrs.titleText || '',
        dateTxt: attrs.dateTxt || '',
        badgeColor: attrs.badgeColor || '',
        speakerInitials: attrs.speakerInitials || '',
      };

      const chId = String(rec.channelId);
      const actType = rec.activityType;

      // Skip RECENTLY_ADDED items — the "Recently Added" strip was removed.
      // Newness is now computed client-side from createdDateMs.
      if (actType === 'RECENTLY_ADDED') {
        continue;
      }

      if (actType === 'DELETED') {
        if (!deletedRecordingsByChannelId[chId]) deletedRecordingsByChannelId[chId] = [];
        deletedRecordingsByChannelId[chId].push(rec);
      } else if (actType === 'NEW') {
        if (!newRecordingsByChannelId[chId]) newRecordingsByChannelId[chId] = [];
        newRecordingsByChannelId[chId].push(rec);
      } else {
        if (!recordingsByChannelId[chId]) recordingsByChannelId[chId] = [];
        recordingsByChannelId[chId].push(rec);
      }
    }
  }

  const channels: EVCChannel[] = [];

  for (const item of dataItems) {
    const attrs = item.attributes || {};
    const chId = item.id;

    // Ignore PSEUDO (Recently Added) channels — feature removed
    if (attrs.state === 'PSEUDO') continue;

    channels.push({
      id: chId,
      name: attrs.name || '',
      description: attrs.description || '',
      boardId: attrs.boardId || null,
      isSubscribed: attrs.isSubscribed || false,
      enabled: attrs.enabled || false,
      state: attrs.state || '',
      recordingCount: attrs.recordingCount || 0,
      paletteIndex: attrs.paletteIndex || 0,
      colorBase: attrs.colorBase || '',
      summaryLabel: attrs.summaryLabel || '',
      newCount: attrs.newCount || 0,
      deletedCount: attrs.deletedCount || 0,
      recordings: recordingsByChannelId[chId] || [],
      newRecordings: newRecordingsByChannelId[chId] || [],
      deletedRecordings: deletedRecordingsByChannelId[chId] || [],
    });
  }

  return { channels };
}
