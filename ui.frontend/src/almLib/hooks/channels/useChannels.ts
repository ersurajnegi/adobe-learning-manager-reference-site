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
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { GetTranslation, GetTranslationsReplaced } from '@utils/translationService';
import { EVCChannel, EVCRecording } from '@models/ChannelModels';
import {
  loadChannels,
  setChannelsTab,
  setChannelsSearch,
  setChannelsLoading,
  setChannelsError,
  updateChannelSubscription,
  setLikedChannel,
  setViewedPosts,
} from '@almStore/actions/channels';
import { State } from '@almStore/state';
import {
  fetchChannels as fetchChannelsApi,
  toggleSubscription as toggleSubscriptionApi,
  fetchLikedPostIds,
  fetchViewedPosts,
} from './useChannelsApi';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

// Sort date: prefer original publish date; fall back to crawl-into-channel
// date only when publish date is unknown. This keeps within-channel ordering
// consistent with how the video was authored, not when we happened to index it.
function effectiveDateMs(r: EVCRecording): number {
  return r.publishedDateMs || r.createdDateMs || 0;
}

// Sort recordings by effective date desc; recordings without any date go last.
function sortByDateDesc(recs: EVCRecording[]): EVCRecording[] {
  return [...recs].sort((a, b) => effectiveDateMs(b) - effectiveDateMs(a));
}

// "Recently added" = discovered for this channel within the last 7 days.
// Uses createdDateMs (crawl-add time) — NOT publishedDateMs — so an Aug-2025
// video discovered today in a newly-added channel correctly flags as fresh
// to the learner.
function applyNewnessAndSort(recs: EVCRecording[]): EVCRecording[] {
  const now = Date.now();
  const sorted = sortByDateDesc(recs);
  return sorted.map((r) => ({
    ...r,
    isNew: !!r.createdDateMs && now - r.createdDateMs < SEVEN_DAYS_MS,
  }));
}

function reshapeChannels(list: EVCChannel[]): EVCChannel[] {
  return (list || []).map((ch) => ({
    ...ch,
    recordings: applyNewnessAndSort(ch.recordings || []),
    newRecordings: applyNewnessAndSort(ch.newRecordings || []),
    deletedRecordings: applyNewnessAndSort(ch.deletedRecordings || []),
  }));
}

function fuzzyMatch(query: string, text: string): boolean {
  if (!query) return true;
  const normalizedQuery = query.toLowerCase();
  const normalizedText = (text || '').toLowerCase();
  if (normalizedText.indexOf(normalizedQuery) !== -1) return true;
  let queryIdx = 0;
  for (let textIdx = 0; textIdx < normalizedText.length && queryIdx < normalizedQuery.length; textIdx++) {
    if (normalizedText[textIdx] === normalizedQuery[queryIdx]) queryIdx++;
  }
  return queryIdx === normalizedQuery.length;
}

export const useChannels = () => {
  const dispatch = useDispatch();
  const {
    channels,
    likedChannel,
    selectedTab,
    searchQuery,
    isLoading,
    error,
    viewedByPostId,
  } = useSelector((state: State) => state.channels);

  const initializedRef = useRef(false);

  useEffect(() => {
    refreshChannels();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Build liked pseudo-channel from likedPostIds ────────────────────────────
  const buildLikedChannel = useCallback(
    (allChannels: EVCChannel[], likedPostIds: Set<string>) => {
      if (likedPostIds.size === 0) {
        dispatch(setLikedChannel(null));
        return;
      }
      const seenPostIds = new Set<string>();
      const likedRecs: EVCRecording[] = [];
      for (const ch of allChannels) {
        for (const rec of ch.recordings || []) {
          const pid = String(rec.postId);
          if (rec.postId && likedPostIds.has(pid) && !seenPostIds.has(pid)) {
            seenPostIds.add(pid);
            likedRecs.push(rec);
          }
        }
      }
      dispatch(
        setLikedChannel(
          likedRecs.length > 0
            ? {
                id: 'liked',
                name: GetTranslation('evc.learner.liked.channel.name'),
                description: GetTranslation('evc.learner.strip.liked'),
                boardId: null,
                isSubscribed: false,
                enabled: true,
                state: 'PSEUDO',
                recordingCount: likedRecs.length,
                paletteIndex: 0,
                colorBase: 'var(--prime-channels-liked-color)',
                summaryLabel:
                  likedRecs.length === 1
                    ? GetTranslation('evc.learner.liked.channel.summary.singular')
                    : GetTranslationsReplaced('evc.learner.liked.channel.summary.plural', { count: likedRecs.length }),
                newCount: 0,
                deletedCount: 0,
                recordings: sortByDateDesc(likedRecs),
                newRecordings: [],
                deletedRecordings: [],
                isPseudo: true,
              }
            : null
        )
      );
    },
    [dispatch]
  );

  const refreshChannels = useCallback(async () => {
    dispatch(setChannelsLoading(true));
    try {
      const [result, likedPostIds, viewed] = await Promise.all([
        fetchChannelsApi(),
        fetchLikedPostIds(),
        fetchViewedPosts(),
      ]);
      const reshaped = reshapeChannels(result.channels);
      dispatch(loadChannels(reshaped));
      dispatch(setViewedPosts(viewed));
      buildLikedChannel(reshaped, likedPostIds);
      // Auto-select tab only on first load; subsequent refreshes preserve user's choice
      if (!initializedRef.current) {
        initializedRef.current = true;
        const hasSubscribed = reshaped.some((ch: EVCChannel) => ch.isSubscribed);
        dispatch(setChannelsTab(hasSubscribed ? 'subscribed' : 'all'));
      }
    } catch (e: any) {
      dispatch(setChannelsError(e.message || 'Failed to load channels'));
    }
  }, [dispatch, buildLikedChannel]);

  // Re-fetch liked post IDs and rebuild the Liked strip (called after like/unlike)
  const refreshLiked = useCallback(async () => {
    try {
      const likedPostIds = await fetchLikedPostIds();
      buildLikedChannel(channels || [], likedPostIds);
    } catch {
      // non-fatal
    }
  }, [channels, buildLikedChannel]);

  // Re-fetch viewed timestamps (called after a view is tracked)
  const refreshViewed = useCallback(async () => {
    try {
      const viewed = await fetchViewedPosts();
      dispatch(setViewedPosts(viewed));
    } catch {
      // non-fatal
    }
  }, [dispatch]);

  // ── Computed ────────────────────────────────────────────────────────────────

  const displayChannels: EVCChannel[] = useMemo(() => {
    let filtered = channels || [];
    if (searchQuery) {
      filtered = filtered.filter((ch: EVCChannel) => fuzzyMatch(searchQuery, ch.name || ''));
    }
    if (selectedTab === 'subscribed') {
      return filtered.filter((ch: EVCChannel) => ch.isSubscribed);
    }
    if (selectedTab === 'new') {
      return filtered.filter(
        (ch: EVCChannel) =>
          ch.isSubscribed &&
          ((ch.newRecordings || []).length > 0 || (ch.deletedRecordings || []).length > 0)
      );
    }
    if (selectedTab === 'liked') {
      // likedChannel is a pseudo-channel rendered separately from state;
      // the regular channel grid is intentionally empty on this tab.
      return [];
    }
    return filtered.filter((ch: EVCChannel) => (ch.recordings || []).length > 0);
  }, [channels, selectedTab, searchQuery]);

  const subscribedCount = useMemo(
    () => (channels || []).filter((ch: EVCChannel) => ch.isSubscribed).length,
    [channels]
  );

  const newCount = useMemo(
    () =>
      (channels || []).filter(
        (ch: EVCChannel) =>
          ch.isSubscribed &&
          ((ch.newRecordings || []).length > 0 || (ch.deletedRecordings || []).length > 0)
      ).length,
    [channels]
  );

  // ── Actions ─────────────────────────────────────────────────────────────────

  const setTab = useCallback(
    (tab: 'all' | 'subscribed' | 'new' | 'liked') => {
      dispatch(setChannelsTab(tab));
    },
    [dispatch]
  );

  const setSearch = useCallback(
    (query: string) => {
      dispatch(setChannelsSearch(query));
    },
    [dispatch]
  );

  const toggleSubscription = useCallback(
    async (channelId: string, subscribe: boolean) => {
      try {
        await toggleSubscriptionApi(channelId, subscribe);
        dispatch(updateChannelSubscription(channelId, subscribe));
      } catch (e: any) {
        throw e;
      }
    },
    [dispatch]
  );

  return {
    channels,
    likedChannel,
    displayChannels,
    subscribedCount,
    newCount,
    selectedTab,
    searchQuery,
    isLoading,
    error,
    viewedByPostId,
    setTab,
    setSearch,
    toggleSubscription,
    refreshChannels,
    refreshLiked,
    refreshViewed,
  };
};
