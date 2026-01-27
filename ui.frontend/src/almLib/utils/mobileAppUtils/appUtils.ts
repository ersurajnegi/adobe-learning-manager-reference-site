import { FLUTTER_BRIDGE, NATIVEAPPEVENTS, NetworkStatus } from './appConstants';
import { getQueryParamsFromUrl, getWindowObject } from '../global';
import { AppMode } from './appConstants';
import { NativeAppEventBody } from '../../models/custom';
import store from '../../../store/APIStore';

export interface OfflinePlayerParams {
  offlinePlayerUrl: string;
  offlineSyncLinks?: string[];
  loOverviewLink?: string;
  subLoOverviewLinks?: Record<string, any>;
}

export function sendEventsToApp(action: string, params: NativeAppEventBody): void {
  console.log(`Sending event : [${action}] with params : ${JSON.stringify(params)}`);
  const windowObject = getWindowObject();
  windowObject.flutter_inappwebview &&
    typeof windowObject.flutter_inappwebview.callHandler === 'function' &&
    windowObject.flutter_inappwebview.callHandler(FLUTTER_BRIDGE, {
      action,
      params,
    });
}

export function isLoadedInsideApp(appMode?: string): boolean {
  if (!appMode) {
    const state = store.getState();
    appMode = state.appState.appMode;
  }
  return appMode === AppMode.INSIDEAPP;
}

export function isOfflineModeInApp(): boolean {
  const state = store.getState();
  const isInsideApp = state.appState?.appMode === AppMode.INSIDEAPP;
  if (!isInsideApp) {
    return false;
  }
  const isOnline = state.appState?.isOnline;
  const { networkStatus } = getQueryParamsFromUrl();
  return !isOnline && networkStatus === NetworkStatus.OFFLINE;
}

export function launchOfflinePlayer(params: OfflinePlayerParams): void {
  sendEventsToApp(NATIVEAPPEVENTS.LAUNCH_OFFLINE_PLAYER, params as NativeAppEventBody);
}
