/*
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { ENGLISH_LOCALE } from './constants';
import { getALMConfig } from './global';
import { getBrowserLocale } from './translationService';

const BASE_GO_URL = 'https://www.adobe.com/go';

// adobe.com/go/<key>_<suffix> only has locale variants for this fixed set of suffixes —
// an external contract of Adobe's go-link redirect service, not something either app owns.
// Any locale not listed here falls back to the English variant. fr-CA has no separate go page,
// so Canadian French points at the French (_fr) doc rather than dropping to English.
const GO_URL_LOCALE_SUFFIX_MAP: Record<string, string> = {
  'en-US': 'en',
  'fr-FR': 'fr',
  'fr-CA': 'fr',
  'de-DE': 'de',
  'zh-CN': 'cn',
  'zh-TW': 'tw',
  'es-ES': 'es',
  'it-IT': 'it',
  'pt-BR': 'pt',
  'ja-JP': 'jp',
  'ru-RU': 'ru',
  'ko-KR': 'kr',
  'nl-NL': 'nl',
  'tr-TR': 'tr',
  'pl-PL': 'pl',
  'nb-NO': 'no',
  'sv-SE': 'se',
};

// The app's locale pipeline (getLocale/langMap) collapses every Chinese tag to zh-CN, so a
// Traditional-Chinese signal (zh-Hant / zh-TW / zh-HK / zh-MO) survives only in the raw locale
// tags. Detect it there so the go link reaches the Traditional (_tw) doc instead of Simplified.
const TRADITIONAL_CHINESE = /^zh-(hant|tw|hk|mo)\b/i;
const isTraditionalChinese = (tag?: string | null): boolean =>
  !!tag && TRADITIONAL_CHINESE.test(tag.replace('_', '-'));

const rawBrowserLanguages = (): readonly string[] =>
  (typeof window !== 'undefined' && window.navigator?.languages) || [];

// Resolve the locale key for the suffix map, mirroring how the UI text resolves its locale
// (computeUserLocale in i18n/i18n.ts): config locale, then browser locale, then English — so the
// link follows the same locale as the text in embedded/widget hosts that ship without a config
// locale.
function resolveGoLocale(): string {
  const configLocale = getALMConfig()?.locale;
  // A raw config tag can carry the Chinese script directly (zh-TW / zh-Hant) before the pipeline
  // collapses it.
  if (isTraditionalChinese(configLocale)) {
    return 'zh-TW';
  }
  const baseLocale = configLocale
    ? configLocale.replace('_', '-')
    : getBrowserLocale() || ENGLISH_LOCALE;
  // getLocale/langMap collapse every Chinese tag to zh-CN, so only for a Chinese user do we consult
  // the raw navigator tags to tell Traditional (-> _tw) from Simplified (-> _cn). This never
  // overrides a non-Chinese locale.
  if (baseLocale === 'zh-CN' && Array.from(rawBrowserLanguages()).some(isTraditionalChinese)) {
    return 'zh-TW';
  }
  return baseLocale;
}

export const getGoUrl = (key: string): string => {
  const suffix = GO_URL_LOCALE_SUFFIX_MAP[resolveGoLocale()] || 'en';
  return `${BASE_GO_URL}/${key}_${suffix}`;
};
