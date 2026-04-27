import { RestAdapter } from '../../utils/restAdapter';
import { getALMConfig } from '../../utils/global';
import { EVCChannel, EVCRecording } from '../../models/ChannelModels';

const getPrimeApiURL = () => getALMConfig().primeApiURL;

export interface ChannelsApiResponse {
  channels: EVCChannel[];
}

/**
 * Fetch all channels with recordings from /primeapi/v2/channels.
 * The backend aggregates EVC channels + activity + recordings and returns JSON:API.
 */
export async function fetchChannels(): Promise<ChannelsApiResponse> {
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
  await RestAdapter.ajax({
    url: `${getPrimeApiURL()}channels/${channelId}/subscription`,
    method: subscribe ? 'POST' : 'DELETE',
  });
}

/**
 * Fetch post stats for a recording (views, likes, comments count).
 */
export async function fetchPostStats(channelId: string): Promise<any> {
  const response = await RestAdapter.get({
    url: `${getPrimeApiURL()}channels/${channelId}/postStats`,
  });
  return typeof response === 'string' ? JSON.parse(response) : response;
}

/**
 * Fetch comments for a recording.
 */
export async function fetchComments(channelId: string): Promise<any[]> {
  const response = await RestAdapter.get({
    url: `${getPrimeApiURL()}channels/${channelId}/comments`,
  });
  const parsed = typeof response === 'string' ? JSON.parse(response) : response;
  return parsed.data || [];
}

/**
 * Post a new comment on a recording.
 */
export async function postComment(
  channelId: string,
  text: string
): Promise<void> {
  await RestAdapter.post({
    url: `${getPrimeApiURL()}channels/${channelId}/comments`,
    method: 'POST',
    body: JSON.stringify({ text }),
    headers: { 'Content-Type': 'application/json' },
  });
}

/**
 * Like or unlike a recording.
 */
export async function toggleLike(
  channelId: string,
  isCurrentlyLiked: boolean
): Promise<void> {
  await RestAdapter.ajax({
    url: `${getPrimeApiURL()}channels/${channelId}/upvote`,
    method: isCurrentlyLiked ? 'DELETE' : 'POST',
  });
}

/**
 * Track a view on a recording.
 */
export async function trackView(channelId: string): Promise<void> {
  await RestAdapter.get({
    url: `${getPrimeApiURL()}channels/${channelId}/view`,
  });
}

/**
 * Fetch the set of social post IDs the current user has liked (upvoted).
 * Queries entity_action table — same data as the ❤ like button.
 * Used to build the "Liked Videos" pseudo-strip.
 */
export async function fetchLikedPostIds(): Promise<Set<string>> {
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
