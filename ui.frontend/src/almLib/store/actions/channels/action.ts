import { EVCChannel } from '../../../models/ChannelModels';
import {
  LOAD_CHANNELS,
  SET_CHANNELS_TAB,
  SET_CHANNELS_SEARCH,
  SET_CHANNELS_LOADING,
  SET_CHANNELS_ERROR,
  UPDATE_CHANNEL_SUBSCRIPTION,
  SET_FAVOURITE_CHANNEL,
} from './actionTypes';

export const loadChannels = (channels: EVCChannel[], recentChannel: EVCChannel | null) => ({
  type: LOAD_CHANNELS,
  channels,
  recentChannel,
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

export const setFavouriteChannel = (favouriteChannel: EVCChannel | null) => ({
  type: SET_FAVOURITE_CHANNEL,
  favouriteChannel,
});
