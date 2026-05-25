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

// ── Presentation computation (ported from EvcChannelNormalizer.java) ──────────

const PALETTES = [
  { colorBase: '#1473e6', color: '#1473e6', titleBg: '#0d5bca', titleText: '#ffffff' },
  { colorBase: '#e34850', color: '#e34850', titleBg: '#b82025', titleText: '#ffffff' },
  { colorBase: '#2d9d78', color: '#2d9d78', titleBg: '#1a7a5a', titleText: '#ffffff' },
  { colorBase: '#d2691e', color: '#d2691e', titleBg: '#a84f15', titleText: '#ffffff' },
  { colorBase: '#7b61ff', color: '#7b61ff', titleBg: '#5b45d6', titleText: '#ffffff' },
  { colorBase: '#e68619', color: '#e68619', titleBg: '#b86b12', titleText: '#ffffff' },
  { colorBase: '#1da1f2', color: '#1da1f2', titleBg: '#1580c7', titleText: '#ffffff' },
  { colorBase: '#6e6e6e', color: '#6e6e6e', titleBg: '#4a4a4a', titleText: '#ffffff' },
];

function computePaletteIndex(channelId: string | number): number {
  const id = typeof channelId === 'string' ? parseInt(channelId, 10) || 0 : channelId;
  return Math.abs(id % PALETTES.length);
}

// djb2 XOR hash — stable pattern index per recording ID, independent of channel
function patternIndexForId(id: string): number {
  let h = 5381;
  for (let i = 0; i < id.length; i++) h = ((h * 33) ^ id.charCodeAt(i)) >>> 0;
  return h % 8;
}

function computeThumbSvg(color: string, patternIndex: number): string {
  const patterns: ((c: string) => string)[] = [
    // 0 — diagonal stripes
    c =>
      `<rect width="24" height="24" fill="${c}"/><path d="M0 24L24 0M-6 6L6-6M18 30L30 18" stroke="rgba(255,255,255,0.13)" stroke-width="2.5"/>`,
    // 1 — dots
    c =>
      `<rect width="20" height="20" fill="${c}"/><circle cx="10" cy="10" r="3" fill="rgba(255,255,255,0.18)"/>`,
    // 2 — crosshatch
    c =>
      `<rect width="20" height="20" fill="${c}"/><path d="M0 10H20M10 0V20" stroke="rgba(255,255,255,0.14)" stroke-width="1.5"/>`,
    // 3 — chevron (two rows fill the 24x24 tile)
    c =>
      `<rect width="24" height="24" fill="${c}"/><polyline points="0,6 12,0 24,6" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2"/><polyline points="0,18 12,12 24,18" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>`,
    // 4 — diamonds
    c =>
      `<rect width="24" height="24" fill="${c}"/><polygon points="12,2 22,12 12,22 2,12" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="1.5"/>`,
    // 5 — horizontal stripes (two bands fill the 20x20 tile)
    c =>
      `<rect width="20" height="20" fill="${c}"/><rect y="5" width="20" height="4" fill="rgba(255,255,255,0.15)"/><rect y="15" width="20" height="4" fill="rgba(255,255,255,0.15)"/>`,
    // 6 — wavy lines (one half-wave per 20x20 tile, tiles join seamlessly)
    c =>
      `<rect width="20" height="20" fill="${c}"/><path d="M0 10 Q5 5 10 10 Q15 15 20 10" fill="none" stroke="rgba(255,255,255,0.15)" stroke-width="2"/>`,
    // 7 — grid dots
    c =>
      `<rect width="16" height="16" fill="${c}"/><circle cx="0" cy="0" r="1.5" fill="rgba(255,255,255,0.18)"/><circle cx="8" cy="0" r="1.5" fill="rgba(255,255,255,0.18)"/><circle cx="0" cy="8" r="1.5" fill="rgba(255,255,255,0.18)"/><circle cx="8" cy="8" r="1.5" fill="rgba(255,255,255,0.18)"/>`,
  ];

  const tileSizes = [24, 20, 20, 24, 24, 20, 20, 16];
  const idx = ((patternIndex % patterns.length) + patterns.length) % patterns.length;
  const tileSize = tileSizes[idx];
  const inner = patterns[idx](color);

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="220" height="90"><defs><pattern id="p" x="0" y="0" width="${tileSize}" height="${tileSize}" patternUnits="userSpaceOnUse">${inner}</pattern></defs><rect width="100%" height="100%" fill="url(#p)"/></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function epochMsToDateString(ms: number | null | undefined): string {
  if (!ms) return '';
  return new Date(ms).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function secondsToDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  const mm = String(m).padStart(2, '0');
  const ss = String(s).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${m}:${ss}`;
}

function computeSpeakerInitials(speaker: string): string {
  if (!speaker || !speaker.trim()) return 'U';
  const parts = speaker.trim().split(/\s+/);
  return (
    parts
      .map(p => p.charAt(0))
      .join('')
      .substring(0, 2)
      .toUpperCase() || 'U'
  );
}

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
export async function toggleSubscription(channelId: string, subscribe: boolean): Promise<void> {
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
    return new Set<string>((parsed.meta?.likedPostIds || []).map(String));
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
    for (const item of parsed.meta?.viewedPosts || []) {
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
      const channelId: number = attrs.channelId || 0;
      const paletteIndex = computePaletteIndex(channelId);
      const palette = PALETTES[paletteIndex];
      const publishedDateMs: number | null = attrs.publishedDateMs || null;
      const createdDateMs: number | null = attrs.createdDateMs || null;
      const durationSeconds: number | null = attrs.durationSeconds || null;
      const speaker: string = attrs.speaker || '';
      const rec: EVCRecording = {
        id: item.id,
        title: attrs.title || '',
        speaker,
        date: epochMsToDateString(publishedDateMs || createdDateMs),
        tag: attrs.tag || '',
        duration: secondsToDuration(durationSeconds),
        durationSeconds,
        url: attrs.url || '',
        sourceKey: attrs.sourceKey || '',
        postId: attrs.postId || '',
        recordingId: attrs.recordingId || null,
        status: attrs.status || 'ACTIVE',
        isDeleted: attrs.isDeleted || false,
        isNew: attrs.isNew || false,
        publishedDateMs,
        createdDateMs,
        activityType: attrs.activityType || 'ACTIVE',
        channelId,
        channelName: attrs.channelName || '',
        boardId: attrs.boardId || null,
        thumbUrl: computeThumbSvg(palette.color, patternIndexForId(item.id)),
        color: palette.color,
        titleBg: palette.titleBg,
        titleText: palette.titleText,
        dateTxt: '',
        badgeColor: '',
        speakerInitials: computeSpeakerInitials(speaker),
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

    const paletteIndex = computePaletteIndex(chId);
    const palette = PALETTES[paletteIndex];

    channels.push({
      id: chId,
      name: attrs.name || '',
      description: attrs.description || '',
      boardId: attrs.boardId || null,
      isSubscribed: attrs.isSubscribed || false,
      enabled: attrs.enabled || false,
      state: attrs.state || '',
      recordingCount: attrs.recordingCount || 0,
      paletteIndex,
      colorBase: palette.colorBase,
      newCount: attrs.newCount || 0,
      deletedCount: attrs.deletedCount || 0,
      recordings: recordingsByChannelId[chId] || [],
      newRecordings: newRecordingsByChannelId[chId] || [],
      deletedRecordings: deletedRecordingsByChannelId[chId] || [],
    });
  }

  return { channels };
}
