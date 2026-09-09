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

import { ENGLISH_LOCALE } from './constants';
import { getALMConfig } from './global';
import { getBrowserLocale } from './translationService';

const ADOBE_GO_URL_BASE = 'https://www.adobe.com/go';

// Add all of the go URL slugs here only (leading slash), e.g. '/alm_learner_gradebook'.
export const goUrlLinks = ['/alm_learner_gradebook'];

/**
 * UI locale -> adobe.com/go short code. Mirrors AdminInterface/clientCommon helplinks.ts
 * (`localeShortForm`) — note several codes differ from the ISO language code (ja->jp, ko->kr,
 * zh-CN->cn, zh-TW->tw, nb->no, sv->se, fr-CA->ca).
 */
const GO_URL_LOCALE_SHORT_FORM: Record<string, string> = {
  'en-US': 'en',
  'fr-FR': 'fr',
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
  'id-ID': 'id',
  'sv-SE': 'se',
  'hi-IN': 'hi',
  'fr-CA': 'ca',
};

/**
 * Short codes that have a published adobe.com/go page — mirrors AdminInterface/clientCommon
 * helplinks.ts `HELPX_LOCALES`. Any code not in this allowlist (including en, hi, id, ca, zz)
 * falls back to `en`, exactly as `getGoUrlFromLocale` does there.
 */
const GO_URL_HELPX_LOCALES = new Set([
  'fr',
  'de',
  'es',
  'cn',
  'tw',
  'it',
  'pt',
  'jp',
  'ru',
  'kr',
  'nl',
  'tr',
  'pl',
  'no',
  'se',
]);

/**
 * Maps a UI locale to the `<goUrl>_<code>` suffix, falling back to `en` when the locale's short
 * code has no published adobe.com/go page. `goUrl` is the goUrlLinks slug including its leading
 * slash, e.g. `'/alm_learner_gradebook'`.
 */
function getGoUrlFromLocale(goUrl: string, locale: string): string {
  const shortLocale = GO_URL_LOCALE_SHORT_FORM[locale];
  const resolved = shortLocale && GO_URL_HELPX_LOCALES.has(shortLocale) ? shortLocale : 'en';
  return `${goUrl}_${resolved}`;
}

/**
 * Builds a locale-aware `adobe.com/go/<goUrl>_<code>` short link for the current UI locale,
 * matching AdminInterface/clientCommon helplinks.ts `getGoUrlFromLocale` (`baseGoURL + goUrl +
 * '_' + shortLocale`): map the locale to a short code, and fall back to `en` when that code has
 * no published page. The adobe.com/go redirect (locale short code -> live doc) is maintained
 * server-side by the docs team, so URL upkeep stays out of the client. `goUrl` is the goUrlLinks
 * slug including its leading slash, e.g. `'/alm_learner_gradebook'`.
 */
export function getGoUrl(goUrl: string): string {
  // Mirror how the UI text resolves its locale (computeUserLocale in i18n/i18n.ts): config
  // locale, then browser locale, then English — so the link follows the same locale as the text
  // in embedded/widget hosts that ship without a config locale.
  const locale = (getALMConfig().locale || getBrowserLocale() || ENGLISH_LOCALE).replace('_', '-');
  return `${ADOBE_GO_URL_BASE}${getGoUrlFromLocale(goUrl, locale)}`;
}
