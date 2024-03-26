import {
  GetPrimeWindow,
  GetPrimeObj,
  GetPrimeDisableLinks,
  GetPrimeDisableSocialWidgetLink,
  GetPrimeDisableLeaderBoardWidgetLink,
  IsFlexibleWidth,
} from './windowWrapper';
import { ScrollDirectionEnum, EmptyPromise, Attributes, Widget, WidgetType, WIDGET_REF_TO_TYPE, AOI_VIEW_TYPE_INDIVIDUAL, AOI_STRIP, ExternalConfig, IThemeData } from './common';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '../../models/PrimeModels';
import { DEFAULT_MAX_CARDS } from './base/PrimeComponentBase';
import { GetAllCatalogGroupFilterLink, GetCatalogPageLink, GetMyLearningPageLink, GetSkillsPageLink } from './base/EventHandlingBase';
import { getALMAccount, getWidgetConfig } from '../global';
import { RestAdapter } from '../restAdapter';
export const COURSE = 'course';
export const LEARNING_PROGRAM = 'learningProgram';
export const CERTIFICATION = 'certification';
export const SELF_ENROLL = 'Self Enroll';
const MYINTEREST_RECO_WIDGET_REF = 'com.adobe.captivateprime.lostrip.myinterest';
export const MAX_AOI_STRIP_COUNT = 5;
export const BASE_AOI_STRIP_COUNT = 2;

export const WIDGET_REF_MAP = {
  "com.adobe.captivateprime.calendar": "com.adobe.captivateprime.calendar",
  "com.adobe.captivateprime.compliance": "com.adobe.captivateprime.compliance",
  "com.adobe.captivateprime.leaderboard": "com.adobe.captivateprime.leaderboard",
  "com.adobe.captivateprime.social": "com.adobe.captivateprime.social"
}

export const WIDGET_REF_MAP_NAME = {
  CALENDAR: "com.adobe.captivateprime.calendar",
  COMPLAINCE: "com.adobe.captivateprime.compliance",
  LEADERBOARD: "com.adobe.captivateprime.leaderboard",
  SOCIAL: "com.adobe.captivateprime.social",
  MYLEARNING: "com.adobe.captivateprime.lostrip.mylearning",
}

export function interpolateTemplateAndMap(
  template: string,
  params: Record<string, string | number | boolean>
): any {
  const names = Object.keys(params);
  const vals = Object.values(params);
  return new Function(...names, `return \`${template}\`;`)(...vals);
}
export { }
export function interpolateTemplate(
  template: string,
  keys: string[] | IterableIterator<string> | Set<string>,
  values: string[] | IterableIterator<string> | Set<string>
): any {
  return new Function(...keys, `return \`${template}\`;`)(...values);
}

const TEMPLATE_PATTERN = /\$\{(.*?)\}/g;
export function getTemplateVariables(templateString: string): string[] {
  return [...(<any>templateString).matchAll(TEMPLATE_PATTERN)].map(el => {
    return el[1];
  });
}

export function AreSetsEqual<T>(a: Set<T>, b: Set<T>): boolean {
  return a.size === b.size && [...a].every(value => b.has(value));
}

export function ensureSlashAtEnd(str: string): string {
  if (str.substr(-1) != '/') {
    str = str + '/';
  }
  return str;
}

export function randomIdGenerator(): string {
  return (Date.now() + Math.random()).toString(36).replace('.', '');
}

/* bit is from 0 -- so isBitSet(2,1) ==> true */
export function isBitSet(num: number, bit: number): boolean {
  return (num >> bit) % 2 != 0;
}
export function forceNumberIfDefined(num: number | string | undefined): number | undefined {
  if (num !== undefined) {
    const retval = parseInt(<string>num, 10); //this will convert string or number or even decimal to int
    if (!isNaN(retval)) {
      return retval;
    }
  }
  return undefined;
}
export function fixWidgetAttributes(attr?: Attributes): void {
  if (attr) {
    attr.numCards = forceNumberIfDefined(attr.numCards);
    attr.numRows = forceNumberIfDefined(attr.numRows);
    attr.numStrips = forceNumberIfDefined(attr.numStrips);
    if (attr.disableLinks === undefined) {
      attr.disableLinks = GetPrimeDisableLinks();
    }
    if (attr.disableSocialWidgetLink === undefined) {
      attr.disableSocialWidgetLink = GetPrimeDisableSocialWidgetLink();
    }
    if (attr.disableLeaderBoardWidgetLink === undefined) {
      attr.disableLeaderBoardWidgetLink = GetPrimeDisableLeaderBoardWidgetLink();
    }
  }
}
export function addHtmlStrAttributeIfNotEmpty(
  attribute: string,
  valToCheck: string | boolean | number,
  addAttributeAlone?: boolean
): string {
  return valToCheck ? attribute + "='" + valToCheck + "'" : addAttributeAlone ? attribute : '';
}

export function getEpochMillis(): number {
  return Date.now();
}
const MILLIS_IN_HOUR = 60 * 60 * 1000; // milliseconds in an hour
export function getRoundedHourMillis(): number {
  return Math.ceil(Date.now() / MILLIS_IN_HOUR) * MILLIS_IN_HOUR;
}

export function ShuffleArray<T>(arr: T[], seed: number): T[] {
  let currentIndex = arr.length,
    temporaryValue,
    randomIndex;
  seed = seed || 1;
  const random = function () {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x);
  };
  // While there remain elements to shuffle...
  while (0 !== currentIndex) {
    // Pick a remaining element...
    randomIndex = Math.floor(random() * currentIndex);
    currentIndex -= 1;
    // And swap it with the current element.
    temporaryValue = arr[currentIndex];
    arr[currentIndex] = arr[randomIndex];
    arr[randomIndex] = temporaryValue;
  }
  return arr;
}

export function SpliceArrayIntoChunks<T>(arr: T[], chunk: number): T[][] {
  const retval: T[][] = [];
  for (let ii = 0, jj = arr.length; ii < jj; ii += chunk) {
    const temparray = arr.slice(ii, ii + chunk);
    if (temparray.length > 0) {
      retval.push(temparray);
    }
  }
  return retval;
}

export function JoinArrayChunks<T>(arr: T[][]): T[] {
  const retval: T[] = [];
  for (let ii = 0; ii < arr.length; ++ii) {
    retval.push(...arr[ii]);
  }
  return retval;
}

export function GetFormattedDate(dateStr: string, getUserLocale: string) {
  const date = new Date(dateStr);
  const dateTimeFormat = new Intl.DateTimeFormat(getUserLocale, { month: 'short', day: '2-digit' });
  let month, day;
  dateTimeFormat.formatToParts(date).forEach(elem => {
    if (elem.type === 'month') {
      month = elem.value;
    } else if (elem.type === 'day') {
      day = elem.value;
    }
  });
  //chinese needs space in between the characters
  if (getUserLocale == 'zh-CN') {
    return `${month} 月 ${day} 日`;
  } else if (getUserLocale == 'ja-JP') {
    return `${month}月${day}日`;
  }
  return `${day} ${month}`;
}

export function GetFormattedDateForCompliance(dateStr: string, getUserLocale: string) {
  const date = new Date(dateStr);
  const dateTimeFormat = new Intl.DateTimeFormat(getUserLocale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  let month, day, year;
  dateTimeFormat.formatToParts(date).forEach(elem => {
    if (elem.type === 'month') {
      month = elem.value;
    } else if (elem.type === 'day') {
      day = elem.value;
    } else if (elem.type === 'year') {
      year = elem.value;
    }
  });

  //chinese needs space in between the characters
  if (getUserLocale == 'zh-CN') {
    return `${month} 月 ${day} 日 ${year}`;
  } else if (getUserLocale == 'ja-JP') {
    return `${month}月${day}日 ${year}`;
  }
  return `${day} ${month} ${year}`;
}

export function GetFormattedSessionTimeForCalendar(
  sDate: string,
  eDate: string,
  getUserLocale: string
) {
  const locale = getUserLocale;

  if (locale === 'zh-CN') {
    const startDate = new Date(sDate);
    const startDateTimeFormat = startDate.toLocaleTimeString(locale ? locale : [], {
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });

    const endDate = new Date(eDate);
    const endDateTimeFormat = endDate.toLocaleTimeString(locale ? locale : [], {
      hour: 'numeric',
      minute: 'numeric',
      hour12: false,
    });
    return `${startDateTimeFormat} - ${endDateTimeFormat}`;
  }

  const startDate = new Date(sDate);
  const startDateTimeFormat = startDate.toLocaleTimeString(locale ? locale : [], {
    hour: 'numeric',
    minute: 'numeric',
  });

  const endDate = new Date(eDate);
  const endDateTimeFormat = endDate.toLocaleTimeString(locale ? locale : [], {
    hour: 'numeric',
    minute: 'numeric',
  });

  if (locale === 'ja-JP' || locale === 'ko-KR') {
    return `${startDateTimeFormat} ~ ${endDateTimeFormat}`;
  } else if (locale === 'de-DE') {
    return `${startDateTimeFormat}-${endDateTimeFormat} Uhr`;
  } else if (locale === 'fr-FR') {
    return (startDateTimeFormat + ' - ' + endDateTimeFormat).replace(/\b(?::00|:)\b/gi, 'h');
  } else if (locale === 'nl-NL') {
    return (startDateTimeFormat + ' - ' + endDateTimeFormat).replace(/\b(?::)\b/gi, '.');
  } else if (locale === 'pt-BR') {
    let time = (startDateTimeFormat + ' às ' + endDateTimeFormat).replace(/\b(?::00|:)\b/gi, 'h');
    time = startDate.getHours() >= 12 ? 'Das ' + time : 'Da ' + time;
    return time;
  } else if (locale === 'nb-NO') {
    return `${startDateTimeFormat} til ${endDateTimeFormat}`;
  }
  return `${startDateTimeFormat} - ${endDateTimeFormat}`;
}

function getPerfNow() {
  return window.performance.now();
}
export function ShallowClone<T>(arr: Array<T>): Array<T> {
  return arr.slice(0);
}
export function TransformToUpperCase(str: string, getUserLocale: string): string {
  return str.toLocaleUpperCase(getUserLocale ? getUserLocale : '');
}

export async function SleepPromise(sleepMs: number): Promise<unknown> {
  return new Promise(function (resolve) {
    setTimeout(function () {
      resolve(undefined);
    }, sleepMs);
  });
}

export function sliceArrayIntoChunks(arr: any[], chunkSize: number): any[][] {
  const retval: any[][] = [];
  for (let ii = 0; ii < arr.length; ii += chunkSize) {
    const arrChunk = arr.slice(ii, ii + chunkSize);
    if (arrChunk.length > 0) {
      retval.push(arrChunk);
    }
  }
  return retval;
}

export function GetJsonParsedIfNeeded<T>(jsonOrjsonStr: T | string): T {
  if (typeof jsonOrjsonStr === 'string') {
    return JSON.parse(jsonOrjsonStr);
  }
  return jsonOrjsonStr;
}

export function AddToArrIfDefined<T>(arr: T[], el: any, transformFunc?: (anyEl: any) => T) {
  if (el !== undefined) {
    if (transformFunc) {
      arr.push(transformFunc(el));
    } else {
      arr.push(el);
    }
  }
}

export function IsAnyUrl(url: string | undefined): boolean {
  return url ? url.includes('://') : false;
}

export function GetWinLocation(wnd: Window): string | null {
  try {
    return wnd.location.href;
  } catch (ex) {
    console.log(ex);
  }
  return null;
}

export function GetQueryParam(urlStr: string | null, queryParam: string): string | null {
  try {
    if (urlStr) {
      const url: URL = new URL(urlStr);
      return url.searchParams.get(queryParam);
    }
  } catch (ex) {
    console.log(ex);
  }
  return null;
}

export function URLDecodeString(encodedStr: string | null): string | null {
  if (encodedStr) {
    return decodeURIComponent(encodedStr);
  }
  return null;
}

/////Empty Promise///////////////
export function GetEmptyPromise(): EmptyPromise<unknown> {
  let resolveFunc: (val?: unknown) => void;
  let rejectFunc: (val?: unknown) => void;
  const retval: EmptyPromise<unknown> = <any>new Promise((resolve, reject) => {
    resolveFunc = resolve;
    rejectFunc = reject;
  });
  retval.resolve = (val?: any) => {
    resolveFunc(val);
    return retval;
  };
  retval.reject = (val?: any) => {
    rejectFunc(val);
    return retval;
  };
  return retval;
}
/////Empty Promise///////////////

/////////////DOM Utils////////////////////
export interface IPulseEventsImplementer {
  onPulseEvent(pulseEvent: PulseEventEnum): void;
}

//can be made better
export const enum PulseEventEnum {
  ON_START = 1,
  ON_TIMER = 2,
  ON_END = 4,
  ON_LONG_TIMER = 8,
}
export class PulseEmitter {
  private idx_lxpv: number;
  private impl_lxpv: IPulseEventsImplementer | undefined;
  private pulseEvents_lxpv: PulseEventEnum;
  private suppressEndTillAnotherPulse_lxpv!: boolean;
  private longTimerCount_lxpv = 0;
  private transientInfo_lxpv: any;
  private startSent_lxpv = false;

  constructor(
    // impl: IPulseEventsImplementer,
    pulseEvents: PulseEventEnum,
    transientInfo: any,
    pulseIntervalMs = 1000
  ) {
    this.idx_lxpv = GetPrimeWindow().setInterval(() => {
      this.onTimer_lxpv();
    }, pulseIntervalMs);
    // this.impl_lxpv = impl;
    this.pulseEvents_lxpv = pulseEvents;
    this.suppressEnd();
    this.transientInfo_lxpv = transientInfo;
  }
  public destroy(): void {
    clearInterval(this.idx_lxpv);
    this.idx_lxpv = -1;
    this.impl_lxpv = <any>null;
  }
  /** suppressEndTillAnotherPulse */
  public suppressEnd(): void {
    this.suppressEndTillAnotherPulse_lxpv = true;
  }
  public transientInfo(): any {
    return this.transientInfo_lxpv;
  }
  private onTimer_lxpv(): void {
    if (!this.startSent_lxpv) {
      this.startSent_lxpv = true;
      this.impl_lxpv?.onPulseEvent(PulseEventEnum.ON_START);
    }
    // console.log("onTimer");
    if (this.pulseEvents_lxpv | PulseEventEnum.ON_END) {
      if (!this.suppressEndTillAnotherPulse_lxpv) {
        this.impl_lxpv?.onPulseEvent(PulseEventEnum.ON_END);
        this.destroy();
        return;
      }
      this.suppressEndTillAnotherPulse_lxpv = false;
    }

    this.longTimerCount_lxpv++;
    if (this.pulseEvents_lxpv | PulseEventEnum.ON_TIMER) {
      this.impl_lxpv?.onPulseEvent(PulseEventEnum.ON_TIMER);
    }

    if (this.longTimerCount_lxpv == 10) {
      if (this.pulseEvents_lxpv | PulseEventEnum.ON_LONG_TIMER) {
        this.impl_lxpv?.onPulseEvent(PulseEventEnum.ON_LONG_TIMER);
      }
    }
  }
}

export class SmoothScroller {
  private timeStart_lxpv!: number;
  private startPosition_lxpv!: number;
  private endPosition_lxpv!: number;
  private timeToScrollMs_lxpv!: number;
  private propToUse_lxpv!: string;
  private resolveFunc_lxpv: any;
  private ticking_lxpv = false;
  private timeEnd_lxpv!: number;
  private deltaChange_lxpv!: number;
  private scrollingFunc_lxpv!: (
    current: number,
    duration: number,
    posDelta: number,
    posStart: number
  ) => number;

  constructor(private el_lxpv: any) { }

  public scroll(
    scrollDirection: ScrollDirectionEnum,
    endPosition: number,
    timeToScrollMs: number,
    linearScrolling: boolean
  ): Promise<unknown> {
    this.abort();
    this.endPosition_lxpv = endPosition;
    this.timeToScrollMs_lxpv = timeToScrollMs;
    this.timeStart_lxpv = getPerfNow();
    this.timeEnd_lxpv = this.timeStart_lxpv + timeToScrollMs;
    switch (scrollDirection) {
      case ScrollDirectionEnum.LEFT:
      case ScrollDirectionEnum.RIGHT:
        this.propToUse_lxpv = 'scrollLeft';
        break;
      case ScrollDirectionEnum.TOP:
      case ScrollDirectionEnum.BOTTOM:
        this.propToUse_lxpv = 'scrollTop';
        break;
    }
    this.startPosition_lxpv = this.el_lxpv[this.propToUse_lxpv];
    this.deltaChange_lxpv = endPosition - this.startPosition_lxpv;
    this.scrollingFunc_lxpv = linearScrolling
      ? SmoothScroller.linear_lxpv
      : SmoothScroller.quadratic_lxpv;

    const that = this;
    this.ticking_lxpv = true;
    this.scrollIt_lxpv();
    return new Promise(function (resolve) {
      that.resolveFunc_lxpv = resolve;
    });
  }

  private static linear_lxpv(
    current: number,
    duration: number,
    posDelta: number,
    posStart: number
  ) {
    return (current / duration) * posDelta + posStart;
  }
  private static quadratic_lxpv(
    current: number,
    duration: number,
    posDelta: number,
    posStart: number
  ) {
    let r = current / (duration / 2);
    if (r < 1) {
      return (posDelta / 2) * r * r + posStart;
    }
    r--;
    return (-posDelta / 2) * (r * (r - 2) - 1) + posStart;
  }
  public abort(): void {
    this.ticking_lxpv = false;
  }
  private scrollIt_lxpv() {
    window.requestAnimationFrame(() => {
      if (this.ticking_lxpv) {
        const ticker = getPerfNow();
        if (this.timeEnd_lxpv > ticker) {
          const current = ticker - this.timeStart_lxpv;
          this.el_lxpv[this.propToUse_lxpv] = this.scrollingFunc_lxpv(
            current,
            this.timeToScrollMs_lxpv,
            this.deltaChange_lxpv,
            this.startPosition_lxpv
          );
          //console.log(this.el[this._propToUse], this.endPosition);
        } else {
          this.el_lxpv[this.propToUse_lxpv] = this.endPosition_lxpv;
          this.ticking_lxpv = false;
          //console.log("done",this.el[this._propToUse], this.endPosition);
          this.resolveFunc_lxpv();
        }
        this.scrollIt_lxpv();
      }
    });
  }
}

export function LoadScript(
  parentEl: HTMLElement,
  scriptSrc: string,
  async: boolean
): EmptyPromise<unknown> {
  const scriptToInclude = document.createElement('script');
  scriptToInclude.src = scriptSrc;
  const loadedPromise = GetEmptyPromise();
  scriptToInclude.onload = function () {
    loadedPromise.resolve();
  };
  scriptToInclude.onerror = function () {
    loadedPromise.reject();
  };
  scriptToInclude.async = async;
  parentEl.append(scriptToInclude);
  return loadedPromise;
}
/////////////DOM Utils////////////////////

////Storage Utils///
const ENABLE_BASIC_OFFLINE = false;
const CACHE_PURGE_TIME_MS = 15 * 60 * 1000;
const PRIME_STORAGE_KEY = '_prime';
const PRIME_STORAGE_DATA_KEY = '_prime_data';
function getDataFromStorageObj(
  sessionUid: string,
  createIfNotExist: boolean
): Record<string, any> | null {
  try {
    const storageKey = localStorage.getItem(PRIME_STORAGE_KEY);
    let storageKeyObj = undefined;
    if (storageKey) {
      storageKeyObj = JSON.parse(storageKey);
    }
    const currentEpoch = getEpochMillis();
    if (
      storageKeyObj &&
      sessionUid === storageKeyObj['uid'] &&
      currentEpoch - storageKeyObj['tstamp'] < CACHE_PURGE_TIME_MS
    ) {
      const storageData = localStorage.getItem(PRIME_STORAGE_DATA_KEY);
      if (storageData) {
        return JSON.parse(storageData);
      }
    }

    {
      if (createIfNotExist) {
        const storageKeyObj: Record<string, string | number> = {};
        storageKeyObj['uid'] = sessionUid;
        storageKeyObj['tstamp'] = getEpochMillis();
        localStorage.setItem(PRIME_STORAGE_KEY, JSON.stringify(storageKeyObj));
        return {};
      } else {
        console.log('deleting cache', sessionUid, storageKeyObj, currentEpoch);
        localStorage.removeItem(PRIME_STORAGE_KEY);
        localStorage.removeItem(PRIME_STORAGE_DATA_KEY);
      }
    }
    console.log('cache not found');
  } catch (ex) {
    console.log('cache threw not found', ex);
  }
  return null;
}
export function getCachedData(sessionUid: string | undefined, key: string): string | null {
  if (ENABLE_BASIC_OFFLINE && sessionUid != undefined) {
    const storageDataObj = getDataFromStorageObj(sessionUid, false);
    if (storageDataObj) {
      return storageDataObj[key];
    }
  }
  return null;
}
export function setCachedData(sessionUid: string | undefined, key: string, val: any): void {
  try {
    if (ENABLE_BASIC_OFFLINE && sessionUid != undefined) {
      let storageDataObj = getDataFromStorageObj(sessionUid, true);
      storageDataObj = storageDataObj || {};
      storageDataObj[key] = val;
      localStorage.setItem(PRIME_STORAGE_DATA_KEY, JSON.stringify(storageDataObj));
    }
  } catch (ex) {
    console.log('storeCache------ failed');
  }
}
////Storage Utils///

function isMobile() {
  let isMobile = false;
  try {
    isMobile = window.matchMedia('only screen and (max-width: 760px)').matches;
  } catch (ex) {
    console.log(ex);
  }
  return isMobile;
}
export function CalculateIfTablet(): boolean {
  let isTab = false;
  try {
    isTab = window.matchMedia('only screen and (min-width: 768px) and (max-width: 1024px)').matches;
  } catch (ex) {
    console.log(ex);
  }
  return isTab;
}
export function CalcualteIfMobile(): void {
  GetPrimeObj().commonConfig.isMobile = isMobile();
}

export function GetTrimmedValues(elements: string) {
  const trimmedValues: string[] = [];
  elements.split(',').forEach(element => {
    trimmedValues.push(element.trim());
  });
  return trimmedValues.toString();
}

export async function setNativeExtensionToken(configObj: any) {
  if (configObj?.auth?.csrfToken && configObj?.auth?.nativeExtensionToken) {
    GetPrimeWindow().nativeExtensionToken = configObj.auth.nativeExtensionToken;
    console.log('Native Extension Token Set : ', GetPrimeWindow().nativeExtensionToken);
  }
}

export function isExtensionAllowed(
  lo: PrimeLearningObject,
  loInstance: PrimeLearningObjectInstance
): boolean {
  if (
    (lo.loType === COURSE && lo.enrollmentType !== SELF_ENROLL) ||
    (lo.loType === CERTIFICATION && loInstance?.validity) ||
    (lo.loType === LEARNING_PROGRAM && lo.enrollmentType !== SELF_ENROLL)
  ) {
    return false;
  }

  return true;
}


export function getMaxCards(widgetRef: string): number {
  if (widgetRef === WIDGET_REF_MAP["com.adobe.captivateprime.calendar"]
    || widgetRef === WIDGET_REF_MAP["com.adobe.captivateprime.compliance"]) {
    if (GetPrimeObj().commonConfig.isMobile && IsFlexibleWidth()) return 1;
    return 2;
  }

  if (widgetRef === WIDGET_REF_MAP["com.adobe.captivateprime.leaderboard"]
    || widgetRef === WIDGET_REF_MAP["com.adobe.captivateprime.social"]) {
    return 1;
  }

  return -1
}

export function getMinCards(widgetRef: string): number {

  return 1
}

export interface IPrimeStripHeading {
  name: string;
  link?: string;
  needPaddedHeading?: boolean;
  automationid: string;
  headingClass?: string;
  seeAllLink?: string;
  headerAriaLabel?: string;
  showAOIExploreLinks?: boolean;

}
export async function getHeading(widget: Widget, query?: string, extraDetails?: any): Promise<IPrimeStripHeading> {
  const account = await getALMAccount();
  const orgName = account?.name;
  let name = '';
  let link: string | undefined;
  let seeAllLink: string | undefined;
  let needPaddedHeading = false;
  let automationid = '';
  let headingClass: string | undefined = '';
  let headerAriaLabel: string | undefined = '';
  let showAOIExploreLinks: boolean = false;
  switch (widget.widgetRef) {
    case WidgetType.ADMIN_RECO:
      //Negi
      // name = GetTranslationReplaced('adminReco', orgName);
      name = `Recommended by ${orgName}`;
      automationid = 'primelxp-adminreco';
      link = GetAllCatalogGroupFilterLink();
      if (
        widget.attributes!.enableAnnouncementRecoUGWLink &&
        account?.filterPanelSetting!.groups
      ) {
        seeAllLink = GetAllCatalogGroupFilterLink();
      }
      break;
    case WidgetType.MYLEARNING:
      //NEGI
      // name = GetTranslation('myLearning', true);
      name = "||MY_LEARNING|| List";
      link = `${GetMyLearningPageLink()}?myLearning=true&selectedSortOption=dueDate`;
      automationid = 'primelxp-mylearning';
      break;
    case WidgetType.BOOKMARKS:
      //NEGI
      // name = GetTranslation('myBookmarks', true);
      name = "Saved By Me";
      link = `${GetMyLearningPageLink()}?myLearning=true&selectedSortOption=dueDate`;
      automationid = 'primelxp-myBookmarks';
      break;
    //Negi
    // case WidgetType.SEARCH:
    //   name = query
    //     ? this.numberOfResults_lxpv
    //       ? GetTranslationsReplaced('numSearchResultMessage', {
    //         num: this.numberOfResults_lxpv,
    //         query: query,
    //       })
    //       : GetTranslation('noSearchResultsMessage')
    //     : GetTranslation('text.catalog', true);
    //   automationid = 'primelxp-search';
    //   break;
    case WidgetType.TRENDING_RECO:
      // name = GetTranslation('trending');
      name = "Recommended based on peer activity";
      link = `${GetCatalogPageLink()}?selectedSortOption=-date`;
      automationid = 'primelxp-trending';
      break;
      // case WidgetType.DISCOVERY_RECO:
      //   name = GetTranslation('text.trending.in.your.network');
      //   link = `${GetCatalogPageLink()}?selectedSortOption=-date`;
      //   automationid = `primelxp-discovery-strip-${name}`;
      //   break;
    case WidgetType.AOI_RECO:
      //Negi
      // name = GetTranslation('yourInterest');
      name = "Recommended based on your areas of interest";

      const stripNum = widget.attributes?.stripNum;
      if (widget.attributes?.view == AOI_VIEW_TYPE_INDIVIDUAL && extraDetails && extraDetails.skillName) {
        name += ' - ' + extraDetails.skillName;
      }
      link = `${GetSkillsPageLink()}?mode=view`;
      needPaddedHeading = true;
      const forceHideExploreSkills = widget.attributes!.hideExploreSkills === true;
      // NEGI
      showAOIExploreLinks = account.exploreSkills && !forceHideExploreSkills;
      if (widget.attributes!.disableLinks) {
        showAOIExploreLinks = false;
      }
      automationid = stripNum ? AOI_STRIP + '-' + stripNum : AOI_STRIP;
      break;
      // case WidgetType.CATALOG:
      //   name = this.widget_lxpv.attributes!.heading || '';
      //   const sortToUse = this.widget_lxpv.attributes?.sort || 'name';
      //   if (sortToUse == 'progress') {
      //     link = `${GetCatalogPageLink()}`;
      //   } else {
      //     link = `${GetCatalogPageLink()}?selectedSortOption=${sortToUse}`;
      //   }
      //   automationid = 'primelxp-catalog';
      //   break;
    case WidgetType.RECOMMENDATIONS_STRIP:
      name = widget.attributes!.heading || '';
      headerAriaLabel = widget.attributes?.headerAriaLabel || '';
      link = widget.attributes!.link;
      if (
        account.recommendationAccountType === 'CPENEW' &&
        !account.prlCriteria.enabled
      ) {
        seeAllLink = '';
        // widget.attributes?.recommendationConfig.stripType === 'SUPER_RELEVANT_STRIP' &&
        //   !GetPrimeObj().commonConfig.isMobile &&
        //   GetPrimeAccount().exploreSkills
        //   ? (this.showAOIExploreLinks_lxpv = true)
        //   : (this.showAOIExploreLinks_lxpv = false);
      } else {
        seeAllLink = link;
        // this.showAOIExploreLinks_lxpv = false;
      }

      needPaddedHeading = true;
      headingClass = widget.attributes?.headingClass;
      automationid = `primelxp-recommendation-strip-${name}`;
      break;
  }
  // this.widgetName_lxpv = name;
  return {
    name,
    link,
    seeAllLink,
    needPaddedHeading,
    headingClass,
    automationid,
    headerAriaLabel,
    showAOIExploreLinks
  };
}

const MIN_LEFT_RIGHT_BOX_PADDING = 5;
const topRowPadding = 30;

export const TEMP_CARD_WIDTH_INCLUDING_PADDING = 300; //TODO:r 300 is the hack
export const LEFT_RIGHT_PADDING = 5;
export const DEFAULT_WIDGET_PROP = 'widget';
export function getCurrentWindowWidth() {
  let innerWidth = GetPrimeWindow().innerWidth;
  let availableWidth = innerWidth - 2 * MIN_LEFT_RIGHT_BOX_PADDING;
  // const availableWidth = GetPrimeWindow().innerWidth;
  if (availableWidth < TEMP_CARD_WIDTH_INCLUDING_PADDING + 2 * MIN_LEFT_RIGHT_BOX_PADDING) {
    const cardsToShowWhenSizeIsTooSmall = DEFAULT_MAX_CARDS;
    availableWidth = cardsToShowWhenSizeIsTooSmall * TEMP_CARD_WIDTH_INCLUDING_PADDING;
    innerWidth = availableWidth + 2 * MIN_LEFT_RIGHT_BOX_PADDING;
  }

  let maxCardsPossiblePerRow = Math.floor(availableWidth / TEMP_CARD_WIDTH_INCLUDING_PADDING);

  if (maxCardsPossiblePerRow > DEFAULT_MAX_CARDS) {
    maxCardsPossiblePerRow = DEFAULT_MAX_CARDS;
  }

  let parentContainerWidth = '';
  let isMobile = false;

  if (availableWidth < 600) {
    parentContainerWidth = '100%';
    isMobile = true;
  } else if (availableWidth < 900) {
    parentContainerWidth = '600px';
  } else if (availableWidth < 1200) {
    parentContainerWidth = '900px';
  } else if (availableWidth < 1500) {
    parentContainerWidth = '1200px';
  } else if (availableWidth > 1500) {
    parentContainerWidth = '1500px';
  }

  return {
    parentContainerWidth,
    isMobile,
    maxCardsPossiblePerRow,
    innerWidth,
    availableWidth
  }
}

export function generateWidgetsForLayout(layoutConfigObj: any, layoutConfig: any) {
  let { parentContainerWidth, maxCardsPossiblePerRow, isMobile } = getCurrentWindowWidth();


  layoutConfigObj.widgets.forEach((widgets: any,) => {
    let widgetRow: any = { parentContainerWidth, maxCardsPossiblePerRow, id: randomIdGenerator() };
    widgets.forEach((widget: any, index: number) => {
      widget.layoutAttributes.parentContainerWidth = parentContainerWidth;
      widget.type = WIDGET_REF_TO_TYPE[widget.widgetRef as keyof typeof WIDGET_REF_TO_TYPE];
      //if Mobile always show 1 card
      if (isMobile
        // || GetPrimeObj().commonConfig.isMobile
      ) {
        widget.layoutAttributes.cardsToShow = 1;
        //Other widgets will hundred percent width
        if ([WIDGET_REF_MAP_NAME.CALENDAR, WIDGET_REF_MAP_NAME.COMPLAINCE, WIDGET_REF_MAP_NAME.LEADERBOARD, WIDGET_REF_MAP_NAME.SOCIAL].includes(widget.widgetRef)) {
          // widget.layoutAttributes.width = "300px";
          widget.layoutAttributes.width = `${TEMP_CARD_WIDTH_INCLUDING_PADDING}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING;
          widget.layoutAttributes.isFullRow = false;

        } else {
          widget.layoutAttributes.width = "100%";
          widget.layoutAttributes.isFullRow = true;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING;
        }
      } else {

        //This means My learning is not full row and need to accomodate with other flexi wide widgets
        if (widget.widgetRef === WIDGET_REF_MAP_NAME.MYLEARNING && widgets.length > 1) {
          const numberCount = getMyLearningCardsCount(widgets, maxCardsPossiblePerRow, index);
          widget.layoutAttributes.cardsToShow = numberCount || 1;
          // widget.layoutAttributes.width = `${(300 * numberCount)}px`;
          widget.layoutAttributes.width = `${(TEMP_CARD_WIDTH_INCLUDING_PADDING * numberCount)}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING * numberCount;
          widget.layoutAttributes.isFullRow = false;
        }
        else {
          widget.layoutAttributes.cardsToShow = widget.attributes?.numCards || 1;
          // widget.layoutAttributes.width = `${(300 * widget.layoutAttributes.cardsToShow)}px`;
          widget.layoutAttributes.width = `${(TEMP_CARD_WIDTH_INCLUDING_PADDING * widget.layoutAttributes.cardsToShow)}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING * widget.layoutAttributes.cardsToShow;

          //except for calendar, compliance, leaderboard and social, rest all will be full row
          if ([WIDGET_REF_MAP_NAME.CALENDAR, WIDGET_REF_MAP_NAME.COMPLAINCE, WIDGET_REF_MAP_NAME.LEADERBOARD, WIDGET_REF_MAP_NAME.SOCIAL].includes(widget.widgetRef)) {
            widget.layoutAttributes.isFullRow = false;
          }
          else {
            widget.layoutAttributes.cardsToShow = maxCardsPossiblePerRow || 1;
            widget.layoutAttributes.isFullRow = true;
          }

        }

      }
    });
    widgetRow.widgets = widgets;
    layoutConfig.widgets.push(widgetRow);
  });
  layoutConfig.layoutMode = layoutConfigObj.layoutMode;
  // console.log(layoutConfigObj);
}
export function updateWidgetsForLayout(layoutConfig: any) {

  let { parentContainerWidth, isMobile, maxCardsPossiblePerRow } = getCurrentWindowWidth();

  layoutConfig.widgets.forEach((config: any) => {
    config.parentContainerWidth = parentContainerWidth;
    config.maxCardsPossiblePerRow = maxCardsPossiblePerRow;
    config.widgets.forEach((widget: any, index: number) => {
      widget.layoutAttributes.parentContainerWidth = parentContainerWidth;
      //if Mobile always show 1 card
      if (isMobile
        // || GetPrimeObj().commonConfig.isMobile
      ) {
        widget.layoutAttributes.cardsToShow = 1;
        //Other widgets will hundred percent width
        if ([WIDGET_REF_MAP_NAME.CALENDAR, WIDGET_REF_MAP_NAME.COMPLAINCE, WIDGET_REF_MAP_NAME.LEADERBOARD, WIDGET_REF_MAP_NAME.SOCIAL].includes(widget.widgetRef)) {
          // widget.layoutAttributes.width = "300px";
          widget.layoutAttributes.width = `${TEMP_CARD_WIDTH_INCLUDING_PADDING}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING;
          widget.layoutAttributes.isFullRow = false;
        } else {
          widget.layoutAttributes.width = "100%";
          widget.layoutAttributes.isFullRow = true;
          // widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING;
        }

      } else {

        //This means My learning is not full row and need to accomodate with other flexi wide widgets
        if (widget.widgetRef === WIDGET_REF_MAP_NAME.MYLEARNING && config.widgets.length > 1) {
          const numberCount = getMyLearningCardsCount(config.widgets, maxCardsPossiblePerRow, index);
          widget.layoutAttributes.cardsToShow = numberCount || 1;
          // widget.layoutAttributes.width = `${(300 * numberCount)}px`;
          widget.layoutAttributes.width = `${(TEMP_CARD_WIDTH_INCLUDING_PADDING * numberCount)}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING * numberCount;
          widget.layoutAttributes.isFullRow = false;
        }
        else {
          widget.layoutAttributes.cardsToShow = widget.attributes?.numCards || 1;
          // widget.layoutAttributes.width = `${(300 * widget.layoutAttributes.cardsToShow)}px`;
          widget.layoutAttributes.width = `${(TEMP_CARD_WIDTH_INCLUDING_PADDING * widget.layoutAttributes.cardsToShow)}px`;
          widget.layoutAttributes.widthInNumber = TEMP_CARD_WIDTH_INCLUDING_PADDING * widget.layoutAttributes.cardsToShow;
          //except for calendar, compliance, leaderboard and social, rest all will be full row
          if ([WIDGET_REF_MAP_NAME.CALENDAR, WIDGET_REF_MAP_NAME.COMPLAINCE, WIDGET_REF_MAP_NAME.LEADERBOARD, WIDGET_REF_MAP_NAME.SOCIAL].includes(widget.widgetRef)) {

            widget.layoutAttributes.isFullRow = false;
          }
          else {
            widget.layoutAttributes.cardsToShow = maxCardsPossiblePerRow || 1;
            widget.layoutAttributes.isFullRow = true;
          }
        }

      }
    });
  });

  console.log(layoutConfig);
}

export function getMyLearningCardsCount(widgets: any[], maxCardsPossiblePerRow: number, currentWidgetIndex: number): number {
  let totalCards = 0;
  widgets.forEach((widget: any, index: number) => {
    if (index != currentWidgetIndex) {
      totalCards += widget.attributes?.numCards || 1;
    }
  });

  if (totalCards < maxCardsPossiblePerRow) {
    return maxCardsPossiblePerRow - totalCards;
  } else if (totalCards = maxCardsPossiblePerRow) {
    return totalCards;
  }

  return 1;
}


export function isPrimeLearningObject(object: PrimeLearningObject): object is PrimeLearningObject {
  if (object && (object as PrimeLearningObject).id) return true;
  return false;
}


export function isSkillInterestViewUpdate_lxpv(): boolean {
  return !getWidgetConfig()?.hideSkillInterestViewUpdate;
}

export function ApplyWidgetOverrides(widget: Widget, widgetOverride: Attributes | undefined) {
  widget.attributes = widget.attributes || {};
  if (widgetOverride) {
    for (const key in widgetOverride) {
      const widgetAttributes: any = widget.attributes!;
      widgetAttributes[key] = (<any>widgetOverride)[key];
    }
  }
}

export async function ApplyInjectables(
  injectablesUrl: string | undefined,
  currentThemeData: IThemeData
): Promise<IThemeData> {
  currentThemeData = currentThemeData || {};
  const customization = currentThemeData.customization;
  if (customization) {
    try {
      const customizationJson = JSON.parse(currentThemeData.customization);
      currentThemeData = { ...currentThemeData, ...customizationJson };
    } catch (e) {
      console.log(`Error occured while parsing the customization object:: ${e}`);
    }
  }

  if (injectablesUrl && IsAnyUrl(injectablesUrl)) {
    try {
      const response: string = <string>await RestAdapter.get({
        url: injectablesUrl,
      });
      if (response) {
        const parsedInjectables: ExternalConfig = JSON.parse(response);
        if (parsedInjectables) {
          const themeData: IThemeData = parsedInjectables.theme;
          if (themeData) {
            //for now shallow merge is good enough
            return { ...currentThemeData, ...themeData };
            // currentThemeData.tileColors = themeData.tileColors;
            // currentThemeData.globalCssText = themeData.globalCssText;
            // currentThemeData.componentCssText = themeData.componentCssText;
            // currentThemeData.fontNames = themeData.fontNames;
          }
        }
      }
    } catch (ex) {
      console.log('injectablesUrl:', ex);
    }
  }
  return Promise.resolve(currentThemeData);
}
