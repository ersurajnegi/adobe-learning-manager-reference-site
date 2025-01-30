import {
  BooleanAsStrings,
  DownloadStatus,
  FLUTTER_BRIDGE,
  NativeAppEvents,
  NATIVEAPPEVENTS,
  NetworkStatus,
} from './appConstants';
import {getALMConfig, getALMObject, getQueryParamsFromUrl, getWindowObject} from '../global';
import store from '../../../store/APIStore';
import {AppMode, APPEVENT} from './appConstants';
import {AppEvents, changeNetworkStatus, setAppMode} from '../../store/actions/appBridge';
import {fetchLoWithSubLos, getDownloadLinks, sendUpdateContentEvent} from './downloadUtils';
import {ContentToBeUpdated, DownloadProgress, PrimeLearningObject, PrimeUser} from '../../models';
import {getPreferredLocalizedMetadata} from '../translationService';
import {ENGLISH_LOCALE} from '../constants';

export interface OfflineResource {
  id: string;
  resourceLink: string;
  contentType: string;
  contentZipUrl?: string;
  contentStructureInfoUrl?: string;
}
export interface OfflineLink {
  id: string;
  overviewLink?: string;
  playerLinks?: Array<string>;
  loLinks?: Array<string>;
  resources?: Array<OfflineResource>;
  imageLinks?: Array<string>;
}

export interface NativeAppEventBody {
  url?: string;
  progressText?: string;
  completedText?: string;
  extraText?: string;
  userLocales?: {
    uiLocale: string;
    contentLocale: string;
    accountLocale: string;
  };
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  downloadLinks?: any;
  offlineLinks?: Array<OfflineLink>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  offlinePlayerUrl?: any;
  loadDownloadsPage?: boolean;
  networkStatus?: string;
  offlineSyncLinks?: Array<string>;
  resourcesWithAuth?: Array<string>;
  resourcesWithoutAuth?: Array<string>;
  urlsWithAuth?: Array<string>;
  urlsWithoutAuth?: Array<string>;
  loOverviewLink?: string;
  subLoOverviewLinks?: Array<string>;
  // TODO: appRating
  //   appRatingInfo?: AppRatingInfo;
  currentUrl?: string;
  playerUrl?: string;
  initialHeight?: number;
  initialWidth?: number;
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

export async function appEventHandler(event: any) {
  console.log(`Received event from [APP] : ${JSON.stringify(event.detail)}`);

  if (!event || !event.detail) {
    return;
  }
  const detail = event.detail;

  // TODO: if user is not there, then don't handle the deeplink
  // if (!state.user?.id && state.isOnline) {
  //   if (detail.action === Constants.BACK_PRESSED_ON_APP) {
  //     return backEventHandleForNonLoggedIn(state.screen);
  //   }
  //   if (detail.action === Constants.ONLINE_TO_OFFLINE) {
  //     const networkStatus = detail.networkStatus;
  //     const isOnline = !networkStatus || networkStatus === NetworkStatus.ONLINE ? true : false;
  //     store.dispatch({
  //       type: AppEvents.CHANGE_NETWORK_STATUS,
  //       value: isOnline,
  //     });
  //   }
  //   return;
  // }

  switch (detail.action) {
    case NativeAppEvents.DEEPLINK:
    case NativeAppEvents.PUSH_NOTIFICATIONS:
    case NativeAppEvents.QRCODE:
    case NativeAppEvents.BACK_PRESSED_ON_APP:
    case NativeAppEvents.INVALID_QR_CODE:
      // console.log(detail);
      break;
    case NativeAppEvents.OFFLINE_INITIALIZE:
      // console.log(detail);
      // (window as any).ALM.ALMConfig.locale = getUserLocale() || account.locale;

      const res = Object.assign({}, JSON.parse(JSON.stringify(detail.accountAPIResponse)));
      if (res.included && res.included.length) {
        for (const inc of res.included) {
          if (inc.type === 'account') {
            if (typeof inc.attributes.themeData === 'string') {
              inc.attributes.themeData = JSON.parse(inc.attributes.themeData);
            }
            res.data.account = inc;
          }
          if (inc.type === 'user') {
            res.data.manager = inc;
          }
        }
      }
      const locale = getALMConfig().locale || ENGLISH_LOCALE;
      const resLocale =
        res.data.attributes.uiLocale ||
        res.data.account.attributes.locale ||
        locale ||
        ENGLISH_LOCALE;
      const userdata = res.data;
      const accountdata = userdata.account;
      const currentUser: PrimeUser = {
        id: userdata.id,
        name: userdata.attributes.name,
        avatarUrl: userdata.attributes.avatarUrl,
        bio: userdata.attributes.bio || '',
        uiLocale: userdata.attributes.uiLocale || '',
        contentLocale: userdata.attributes.contentLocale || '',
        timeZoneCode: userdata.attributes.timeZoneCode || '',
        email: userdata.attributes.email,
        enrollOnClick: userdata.attributes.enrollOnClick || false,
        roles: userdata.attributes.roles || [],
        _transient: undefined,
        binUserId: '',
        fields: {},
        gamificationEnabled: false,
        lastLoginDate: '',
        metadata: {},
        pointsEarned: 0,
        pointsRedeemed: 0,
        profile: '',
        state: '',
        type: '',
        userType: '',
        userUniqueId: '',
        account: accountdata,
        manager: {} as PrimeUser,
        points: 0,
        rank: 0,
      };
      store.dispatch({
        type: AppEvents.COMMON_DATA_LOADED_FOR_OFFLINE,
        account: accountdata,
        user: currentUser,
        resLocale,
      });
      break;
    case NativeAppEvents.DOWNLOADED_LO_ITEMS:
      const catalogAPIResponse = detail.catalogAPIResponse;
      store.dispatch({type: AppEvents.LOAD_OFFLINE_CATALOGS, data: catalogAPIResponse});
      break;
    case NativeAppEvents.ONLINE_TO_OFFLINE:
      // TODO: Load Offline Page
      const networkStatus = detail.networkStatus;
      const isOnline = !networkStatus || networkStatus === NetworkStatus.ONLINE ? true : false;
      store.dispatch(changeNetworkStatus(isOnline));
      getALMObject().navigateToOfflinePage?.();
      break;

    case NativeAppEvents.OFFLINE_TO_ONLINE:
      // TODO: if network status is offline, confirmation dialog
      // if (networkStatus === NetworkStatus.OFFLINE) {

      // store.dispatch({
      //   type: ActionTypes.SHOW_CONFIRMATION_DIALOG,
      //   elementName: ElementAccessibility.DIALOG,
      //   confirmationType: ConfirmationDialogType.OFFLINE_TO_ONLINE,
      //   title: i18n(state.locale).NATIVE_APP_NETWORK_AVAILABLE,
      //   message1: i18n(state.locale).NATIVE_APP_GO_BACK_ONLINE_MESSAGE,
      //   primaryButtonLabel: i18n(state.locale).OK,
      //   secondaryButtonLabel: i18n(state.locale).CANCEL,
      // });
      // } else {
      const state = store.getState();
      if (!state.appBridge.isOnline) {
        store.dispatch(changeNetworkStatus(true));
      }
      // }
      break;

    case NativeAppEvents.DOWNLOAD_PROGRESS:
      updateDownloadProgress(detail.loId, detail.data);
      break;

    case NativeAppEvents.DOWNLOAD_STATUS:
      await updateDownloadStatus(detail.loId, detail.data);
      break;

    case NativeAppEvents.DOWNLOADED_LOS:
      await updateDownloadedLos(detail.data);
      break;

    case NativeAppEvents.ORIENTATION_CHANGE:
    case NativeAppEvents.SET_DEVICE_INFO:
    case NativeAppEvents.SET_APP_RATING_INFO:
    case NativeAppEvents.OPEN_APP_RATING_PANEL:
      // console.log(detail);
      break;

    default:
    // console.log(detail);
  }
}

export function isLoadedInsideApp(appMode: string): boolean {
  return appMode === AppMode.INSIDEAPP;
}

export function mobileAppInit() {
  console.log('mobileAppInit');
  const windowObject = getWindowObject();
  windowObject.addEventListener(APPEVENT, appEventHandler);

  const {networkStatus, loadDownloadsPage} = getQueryParamsFromUrl();

  const isOnline = !networkStatus || networkStatus === NetworkStatus.ONLINE;

  store.dispatch(changeNetworkStatus(isOnline));
  store.dispatch(setAppMode(AppMode.INSIDEAPP));

  if (!isOnline && loadDownloadsPage === BooleanAsStrings.TRUE) {
    return store.dispatch({
      type: AppEvents.LOAD_DOWNLOADS,
    });
  } else if (!isOnline) {
    return store.dispatch({
      type: AppEvents.LOAD_OFFLINE_PAGE,
    });
  }

  sendOfflineFetchEvents(networkStatus);
}

const sendOfflineFetchEvents = (networkStatus: string) => {
  sendEventsToApp(NATIVEAPPEVENTS.IMMERSIVE_LOADED, {
    networkStatus,
  });
  // Need to fetch downloaded catalogs both in case of online and offline
  sendEventsToApp(NATIVEAPPEVENTS.FETCH_OFFLINE_CATALOGS, {});
  // if (networkStatus === NetworkStatus.ONLINE && isLoggedIn(state)) {
  //   sendEventsToApp(NATIVEAPPEVENTS.STATIC_CONTENT_WITH_AUTH_FOR_OFFLINE, {
  //     resourcesWithAuth: [state.user.icon, state.account.attributes?.logoUrl],
  //     urlsWithAuth: [
  //       `${hostName}${STATIC_API_CONSTS.ACCOUNT_INFO}`,
  //       `${hostName}${STATIC_API_CONSTS.ADDITIONAL_ACCOUNT_INFO}`,
  //       `${hostName}${STATIC_API_CONSTS.USER_INFO}`,
  //       `${hostName}${STATIC_API_CONSTS.USER_INFO_WITH_ACCOUNT}`,
  //     ],
  //   });
  // } else if (networkStatus === NetworkStatus.ONLINE && !isLoggedIn(state)) {
  //   sendEventsToApp(NATIVEAPPEVENTS.STATIC_CONTENT_WITHOUT_AUTH_FOR_OFFLINE, {
  //     resourcesWithoutAuth: [ADOBE_LOGO_URL],
  //     urlsWithoutAuth: [],
  //   });
  // }
  // state.user?.id &&
  //   sendEventsToApp(NATIVEAPPEVENTS.USER_LOCALES_INFO, {
  //     userLocales: {
  //       uiLocale: state.user.uiLocale,
  //       contentLocale: state.user.contentLocale,
  //       accountLocale: state.account.attributes.locale,
  //     },
  //   });
};

const updateDownloadProgress = (loId: string, data: number) => {
  const state = store.getState();
  const downloadProgressArr = [...state.appBridge.downloadProgress];
  const downloadedLO = downloadProgressArr?.find(item => item.loId === loId);
  if (!downloadedLO) {
    downloadProgressArr.push({loId: loId, downloadProgressValue: data});
  } else {
    // In case of download failed reset the download progress value (Very Important)
    // Download Progress and Download Status comes independently
    if (downloadedLO.downloadStatus === DownloadStatus.FAILED) {
      downloadedLO.downloadProgressValue = 0;
    } else {
      downloadedLO.downloadProgressValue = data;
    }
  }
  store.dispatch({
    type: AppEvents.UPDATE_DOWNLOAD_PROGRESS,
    value: [...downloadProgressArr],
  });
};

const updateDownloadStatus = async (loId: string, data: DownloadStatus) => {
  const state = store.getState();
  const downloadProgressArr = [...state.appBridge.downloadProgress];
  const downloadedLO = downloadProgressArr?.find(item => item.loId === loId);
  if (!downloadedLO) {
    downloadProgressArr.push({loId: loId, downloadStatus: data});
  } else {
    downloadedLO.downloadStatus = data;
  }
  if (data === DownloadStatus.COMPLETED) {
    // TODO: show message box
    // showMessageBox(i18n(state.locale).DOWNLOAD_COMPLETED_TEXT, FeedbackType.SUCCESS, store, 4000);
    if (downloadedLO) {
      downloadedLO.downloadProgressValue = 100;
    }
    // Added the downloaded LP to the offline catalog
    const lo = await fetchLoWithSubLos(loId);
    store.dispatch({
      type: AppEvents.UPDATE_OFFLINE_CATALOGS,
      data: {
        loOverviewAPIResponse: lo,
        id: loId,
      },
    });
  } else if (data === DownloadStatus.FAILED) {
    // TODO: show message box
    // showMessageBox(i18n(state.locale).DOWNLOAD_FAILED_TEXT, FeedbackType.ERROR, store, 4000);
    // reset download progress
    if (downloadedLO) {
      downloadedLO.downloadProgressValue = 0;
    }
  }
  store.dispatch({
    type: AppEvents.UPDATE_DOWNLOAD_STATUS,
    value: [...downloadProgressArr],
  });
};

const getEnrolledInstanceId = (lo: PrimeLearningObject) => {
  const enrollmentInstanceId = lo.enrollment?.loInstance?.id;
  if (enrollmentInstanceId) {
    return Number(enrollmentInstanceId);
  }
  return null;
};

const updateDownloadedLos = async (data: string[]) => {
  const state = store.getState();
  const downloadedLOs: string[] = data;
  let downloadProgress: DownloadProgress[] = downloadedLOs.map((item: any) => {
    return {loId: item, downloadStatus: DownloadStatus.COMPLETED, downloadProgressValue: 100};
  });
  downloadProgress = [...downloadProgress, ...state.appBridge.downloadProgress];
  store.dispatch({
    type: AppEvents.UPDATE_DOWNLOAD_STATUS,
    value: [...downloadProgress],
  });

  if (state.appBridge.isOnline) {
    // Send update content event for all downloaded LOs )in Online Mode
    downloadedLOs?.forEach(async (loId: string) => {
      // Look for lo in catalog.offlineTrainings
      const lo = state.catalog.offlineTrainings?.find(item => item.id === loId);
      if (lo) {
        // TODO:
        const instanceIdx = getEnrolledInstanceId(lo) || 0;
        const instanceId = lo?.instances && lo.instances[instanceIdx]?.id;
        const offlineLinks = await getDownloadLinks(lo, instanceId || '');
        sendUpdateContentEvent(offlineLinks);
      }
    });

    // Code for finding date updated diff to show content update dialog
    const onlineItems: {[key: string]: PrimeLearningObject} = {};
    for (const loId of downloadedLOs) {
      const lo = await fetchLoWithSubLos(loId);
      onlineItems[loId] = lo;
    }
    const offlineItems = state.catalog.offlineTrainings;

    if (!offlineItems) {
      return;
    }

    const contentToBeUpdated: ContentToBeUpdated[] = [];
    for (const loId of downloadedLOs) {
      const offlineItem = offlineItems.find(item => item.id === loId);
      const onlineItem = onlineItems[loId];
      if (offlineItem && offlineItem.dateUpdated !== onlineItem.dateUpdated) {
        const loName = getPreferredLocalizedMetadata(
          offlineItem.localizedMetadata,
          getALMConfig().locale
        ).name;
        contentToBeUpdated.push({loId: loId, loName: loName, update: true});
      }
    }
    if (contentToBeUpdated.length) {
      store.dispatch({
        type: AppEvents.SET_CONTENT_TO_BE_UPDATED,
        value: [...contentToBeUpdated],
      });
      // TODO
      // checkToDisplayContentUpdateDialog();
    }
  }
};

// const startApiInterceptForNativeApp = (networkStatus) => {
//   const { fetch: originalFetch } = window;
//   // const { networkStatus } = getAllQueryParamsFromUrl(window.location.search);
//   window.fetch = async (...args) => {
//     const [resource, config] = args;
//     const isOnlineFromQueryParams =
//       !networkStatus || networkStatus === NetworkStatus.ONLINE ? true : false;
//     if (!store.getState().isOnline && isOnlineFromQueryParams) {
//       store.dispatch({
//         type: ActionTypes.LOAD_OFFLINE_PAGE,
//       });
//       // Check if there is loader Element
//       const loaderElement = document.getElementById("blockPageLoader") as HTMLDivElement;
//       hideElement(loaderElement);
//       // Cancel the original fetch request
//       return new Promise(() => {
//         console.log("API Intercepted to Load Offline Page");
//         console.log("No Network... Redirecting to Offline Page");
//         // Load Offline Page
//         return {
//           type: ActionTypes.LOAD_OFFLINE_PAGE,
//         };
//       });
//     }
//     const response = await originalFetch(resource, config);
//     return response;
//   };
// };
