import { useCallback, useEffect, useMemo, useState } from 'react';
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
  fetchViewedPostIds,
} from './useChannelsApi';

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
  const { channels, favouriteChannel, selectedTab, searchQuery, isLoading, error } = useSelector(
    (state: any) => state.channels
  );

  const [viewedByPostId, setViewedByPostId] = useState<Record<string, number>>({});

  useEffect(() => {
    refreshChannels();
    refreshViewed();
  }, []);

  const refreshChannels = useCallback(async () => {
    dispatch(setChannelsLoading(true));
    try {
      const [result, likedPostIds] = await Promise.all([
        fetchChannelsApi(),
        fetchFavouritePostIds(),
      ]);
      dispatch(loadChannels(result.channels, result.recentChannel));

      if (likedPostIds.size > 0) {
        const allRecordings: EVCRecording[] = [];
        for (const ch of result.channels) {
          for (const rec of ch.recordings || []) {
            if (rec.postId && likedPostIds.has(String(rec.postId))) {
              allRecordings.push(rec);
            }
          }
        }

        if (allRecordings.length > 0) {
          const likedCh: EVCChannel = {
            id: 'liked',
            name: 'Liked Videos',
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
          dispatch(setFavouriteChannel(likedCh));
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

  const refreshLiked = useCallback(async () => {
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
      if (allRecordings.length > 0) {
        dispatch(
          setFavouriteChannel({
            id: 'liked',
            name: 'Liked Videos',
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
      // non-fatal — strip stays as-is
    }
  }, [channels, dispatch]);

  const refreshViewed = useCallback(async () => {
    try {
      const viewed = await fetchViewedPostIds();
      setViewedByPostId(viewed);
    } catch {
      // non-fatal
    }
  }, []);

  const displayChannels: EVCChannel[] = useMemo(() => {
    let filtered = channels || [];

    if (searchQuery) {
      filtered = filtered.filter((ch: EVCChannel) => fuzzyMatch(searchQuery, ch.name || ''));
    }

    if (selectedTab === 'subscribed') {
      return filtered.filter((ch: EVCChannel) => ch.isSubscribed);
    }
    // 'liked' tab handled in UI — still compute for search
    return filtered.filter((ch: EVCChannel) => (ch.recordings || []).length > 0);
  }, [channels, selectedTab, searchQuery]);

  const subscribedCount = useMemo(() => {
    return (channels || []).filter((ch: EVCChannel) => ch.isSubscribed).length;
  }, [channels]);

  const setTab = useCallback(
    (tab: 'all' | 'subscribed' | 'liked') => {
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
    likedChannel: favouriteChannel as EVCChannel | null,
    displayChannels,
    subscribedCount,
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
