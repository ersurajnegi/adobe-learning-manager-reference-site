import { AnyAction } from 'redux';
import { EVCChannel } from '../../models/ChannelModels';

export interface ChannelsState {
  channels: EVCChannel[];
  recentChannel: EVCChannel | null;
  favouriteChannel: EVCChannel | null;
  selectedTab: 'all' | 'subscribed' | 'new' | 'liked';
  searchQuery: string;
  isLoading: boolean;
  error: string | null;
}
import {
  LOAD_CHANNELS,
  SET_CHANNELS_TAB,
  SET_CHANNELS_SEARCH,
  SET_CHANNELS_LOADING,
  SET_CHANNELS_ERROR,
  UPDATE_CHANNEL_SUBSCRIPTION,
  SET_FAVOURITE_CHANNEL,
} from '../actions/channels/actionTypes';

const initialState: ChannelsState = {
  channels: [],
  recentChannel: null,
  favouriteChannel: null,
  selectedTab: 'all',
  searchQuery: '',
  isLoading: false,
  error: null,
};

const channels = (state: ChannelsState = initialState, action: AnyAction): ChannelsState => {
  switch (action.type) {
    case LOAD_CHANNELS:
      return {
        ...state,
        channels: action.channels,
        recentChannel: action.recentChannel,
        isLoading: false,
        error: null,
      };
    case SET_CHANNELS_TAB:
      return { ...state, selectedTab: action.tab };
    case SET_CHANNELS_SEARCH:
      return { ...state, searchQuery: action.query };
    case SET_CHANNELS_LOADING:
      return { ...state, isLoading: action.isLoading };
    case SET_CHANNELS_ERROR:
      return { ...state, error: action.error, isLoading: false };
    case UPDATE_CHANNEL_SUBSCRIPTION:
      return {
        ...state,
        channels: state.channels.map((ch) =>
          ch.id === action.channelId ? { ...ch, isSubscribed: action.isSubscribed } : ch
        ),
      };
    case SET_FAVOURITE_CHANNEL:
      return { ...state, favouriteChannel: action.favouriteChannel };
    default:
      return state;
  }
};

export default channels;
