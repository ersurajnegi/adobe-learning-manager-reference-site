import { useCallback, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { EVCChannel, EVCRecording } from '../../models/ChannelModels';
import {
  loadChannels,
  setChannelsTab,
  setChannelsSearch,
  setChannelsLoading,
  setChannelsError,
  updateChannelSubscription,
  setFavouriteChannel,
} from '../../store/actions/channels';
import {
  fetchChannels as fetchChannelsApi,
  toggleSubscription as toggleSubscriptionApi,
  fetchFavouritePostIds,
} from './useChannelsApi';

/**
 * Fuzzy match — ported from Ember controller._fuzzyMatch()
 * Case-insensitive substring match, falls back to character-by-character match.
 */
function fuzzyMatch(query: string, text: string): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  const t = (text || '').toLowerCase();
  if (t.indexOf(q) !== -1) return true;
  let qi = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) qi++;
  }
  return qi === q.length;
}

export const useChannels = () => {
  const dispatch = useDispatch();
  const {
    channels,
    recentChannel,
    favouriteChannel,
    selectedTab,
    searchQuery,
    isLoading,
    error,
  } = useSelector((state: any) => state.channels);

  // Fetch channels on mount, then load favourites in parallel
  useEffect(() => {
    refreshChannels();
  }, []);

  const refreshChannels = useCallback(async () => {
    dispatch(setChannelsLoading(true));
    try {
      // Load channels and liked post IDs in parallel
      const [result, likedPostIds] = await Promise.all([
        fetchChannelsApi(),
        fetchFavouritePostIds(),
      ]);
      dispatch(loadChannels(result.channels, result.recentChannel));

      // Build "Favourite Videos" pseudo-channel from all recordings across all channels
      // where recording.postId is in the user's liked set.
      if (likedPostIds.size > 0) {
        const allRecordings: EVCRecording[] = [];
        for (const ch of result.channels) {
          for (const rec of ch.recordings || []) {
            if (rec.postId && likedPostIds.has(String(rec.postId))) {
              allRecordings.push(rec);
            }
          }
        }
        // Also check recentChannel recordings
        if (result.recentChannel) {
          for (const rec of result.recentChannel.recordings || []) {
            if (rec.postId && likedPostIds.has(String(rec.postId))) {
              // Avoid duplicates
              if (!allRecordings.some((r) => r.id === rec.id)) {
                allRecordings.push(rec);
              }
            }
          }
        }

        if (allRecordings.length > 0) {
          const favChannel: EVCChannel = {
            id: 'favourites',
            name: 'Favourites',
            description: 'Videos you have liked',
            boardId: null,
            isSubscribed: false,
            enabled: true,
            state: 'PSEUDO',
            recordingCount: allRecordings.length,
            paletteIndex: 0,
            colorBase: '#D73B3E',
            summaryLabel: `${allRecordings.length} liked video${allRecordings.length !== 1 ? 's' : ''}`,
            newCount: 0,
            deletedCount: 0,
            recordings: allRecordings,
            newRecordings: [],
            deletedRecordings: [],
            isPseudo: true,
          };
          dispatch(setFavouriteChannel(favChannel));
        } else {
          dispatch(setFavouriteChannel(null));
        }
      } else {
        dispatch(setFavouriteChannel(null));
      }
    } catch (e: any) {
      dispatch(setChannelsError(e.message || 'Failed to load channels'));
    }
  }, [dispatch]);

  /**
   * Re-fetches only the liked post IDs and recomputes the Favourites strip
   * from channels already loaded in Redux state. Called after a like/unlike
   * in the hover card so the strip updates without a full page reload.
   */
  const refreshFavourites = useCallback(async () => {
    try {
      const likedPostIds = await fetchFavouritePostIds();
      const allChannels: EVCChannel[] = channels || [];
      const allRecordings: EVCRecording[] = [];
      for (const ch of allChannels) {
        for (const rec of ch.recordings || []) {
          if (rec.postId && likedPostIds.has(String(rec.postId))) {
            allRecordings.push(rec);
          }
        }
      }
      if (recentChannel) {
        for (const rec of recentChannel.recordings || []) {
          if (rec.postId && likedPostIds.has(String(rec.postId))) {
            if (!allRecordings.some((r) => r.id === rec.id)) {
              allRecordings.push(rec);
            }
          }
        }
      }
      if (allRecordings.length > 0) {
        dispatch(
          setFavouriteChannel({
            id: 'favourites',
            name: 'Favourites',
            description: 'Videos you have liked',
            boardId: null,
            isSubscribed: false,
            enabled: true,
            state: 'PSEUDO',
            recordingCount: allRecordings.length,
            paletteIndex: 0,
            colorBase: '#D73B3E',
            summaryLabel: `${allRecordings.length} liked video${allRecordings.length !== 1 ? 's' : ''}`,
            newCount: 0,
            deletedCount: 0,
            recordings: allRecordings,
            newRecordings: [],
            deletedRecordings: [],
            isPseudo: true,
          })
        );
      } else {
        dispatch(setFavouriteChannel(null));
      }
    } catch {
      // non-fatal — strip stays as-is if the refresh fails
    }
  }, [channels, recentChannel, dispatch]);

  // Computed: filtered channels based on tab + search
  // Ported from Ember controller.displayChannels computed property
  const displayChannels: EVCChannel[] = useMemo(() => {
    let filtered = channels || [];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter((ch: EVCChannel) => fuzzyMatch(searchQuery, ch.name || ''));
    }

    // Tab filter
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
    // 'all' tab — show channels that have recordings
    return filtered.filter((ch: EVCChannel) => (ch.recordings || []).length > 0);
  }, [channels, selectedTab, searchQuery]);

  // Computed: subscribed count
  const subscribedCount = useMemo(() => {
    return (channels || []).filter((ch: EVCChannel) => ch.isSubscribed).length;
  }, [channels]);

  // Computed: new count (channels with new/deleted activity)
  const newCount = useMemo(() => {
    return (channels || []).filter(
      (ch: EVCChannel) =>
        ch.isSubscribed &&
        ((ch.newRecordings || []).length > 0 || (ch.deletedRecordings || []).length > 0)
    ).length;
  }, [channels]);

  // Computed: show recently added strip
  const showRecentChannel = useMemo(() => {
    return (
      selectedTab === 'all' &&
      recentChannel &&
      (recentChannel.recordings || []).length > 0
    );
  }, [selectedTab, recentChannel]);

  // Computed: show favourite videos strip (only on "all" tab)
  const showFavouriteChannel = useMemo(() => {
    return (
      selectedTab === 'all' &&
      favouriteChannel &&
      (favouriteChannel.recordings || []).length > 0
    );
  }, [selectedTab, favouriteChannel]);

  // Actions
  const setTab = useCallback(
    (tab: 'all' | 'subscribed' | 'new') => {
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
        console.error('Failed to toggle subscription:', e);
      }
    },
    [dispatch]
  );

  return {
    channels,
    recentChannel,
    favouriteChannel,
    displayChannels,
    subscribedCount,
    newCount,
    showRecentChannel,
    showFavouriteChannel,
    selectedTab,
    searchQuery,
    isLoading,
    error,
    setTab,
    setSearch,
    toggleSubscription,
    refreshChannels,
    refreshFavourites,
  };
};
