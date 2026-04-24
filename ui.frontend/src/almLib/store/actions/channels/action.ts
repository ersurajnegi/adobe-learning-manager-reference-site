import { EVCChannel } from '../../../models/ChannelModels';
import {
  LOAD_CHANNELS,
  SET_CHANNELS_TAB,
  SET_CHANNELS_SEARCH,
  SET_CHANNELS_LOADING,
  SET_CHANNELS_ERROR,
  UPDATE_CHANNEL_SUBSCRIPTION,
  SET_LIKED_CHANNEL,
  SET_VIEWED_POSTS,
} from './actionTypes';

export const loadChannels = (channels: EVCChannel[]) => ({
  type: LOAD_CHANNELS,
  channels,
});

export const setChannelsTab = (tab: 'all' | 'subscribed' | 'new' | 'liked') => ({
  type: SET_CHANNELS_TAB,
  tab,
});

export const setChannelsSearch = (query: string) => ({
  type: SET_CHANNELS_SEARCH,
  query,
});

export const setChannelsLoading = (isLoading: boolean) => ({
  type: SET_CHANNELS_LOADING,
  isLoading,
});

export const setChannelsError = (error: string | null) => ({
  type: SET_CHANNELS_ERROR,
  error,
});

export const updateChannelSubscription = (channelId: string, isSubscribed: boolean) => ({
  type: UPDATE_CHANNEL_SUBSCRIPTION,
  channelId,
  isSubscribed,
});

export const setLikedChannel = (likedChannel: EVCChannel | null) => ({
  type: SET_LIKED_CHANNEL,
  likedChannel,
});

export const setViewedPosts = (viewedByPostId: Record<string, number>) => ({
  type: SET_VIEWED_POSTS,
  viewedByPostId,
});
