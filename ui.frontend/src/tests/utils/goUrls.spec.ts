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
jest.mock('@almLib/utils/global', () => ({
  getALMConfig: jest.fn(),
}));

import { getGoUrl } from '@almLib/utils/goUrls';
import { getALMConfig } from '@almLib/utils/global';

// getBrowserLocale (real) reads window.navigator.languages; these helpers let the embedded-host
// tests drive that raw signal and always restore the original navigator.
function withNavigatorLanguages(languages: string[], run: () => void) {
  const originalNavigator = window.navigator;
  Object.defineProperty(window, 'navigator', {
    value: { languages },
    writable: true,
    configurable: true,
  });
  try {
    run();
  } finally {
    Object.defineProperty(window, 'navigator', {
      value: originalNavigator,
      writable: true,
      configurable: true,
    });
  }
}

describe('goUrls', () => {
  beforeEach(() => {
    (getALMConfig as jest.Mock).mockReset();
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'en-US' });
  });

  it('getGoUrl_supportedLocale_appendsMappedSuffix', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'de-DE' });
    expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_de');
  });

  it('getGoUrl_japaneseLocale_usesJpSuffixNotJa', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'ja-JP' });
    expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_jp');
  });

  it('getGoUrl_englishLocale_appendsEnSuffix', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'en-US' });
    expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_en');
  });

  it('getGoUrl_differentKeys_buildDistinctUrls', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'en-US' });
    expect(getGoUrl('alm_lti')).toBe('https://www.adobe.com/go/alm_lti_en');
    expect(getGoUrl('cp_prime_classroom')).toBe('https://www.adobe.com/go/cp_prime_classroom_en');
  });

  // Config locale -> adobe.com/go suffix for the locales with a published page. Several codes
  // differ from the ISO language code (ja->jp, ko->kr, zh->cn).
  it.each([
    ['fr-FR', 'fr'],
    ['de-DE', 'de'],
    ['es-ES', 'es'],
    ['it-IT', 'it'],
    ['pt-BR', 'pt'],
    ['ja-JP', 'jp'],
    ['ko-KR', 'kr'],
    ['zh-CN', 'cn'],
  ])('maps config locale %s to the adobe.com/go suffix %s', (locale, code) => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale });
    expect(getGoUrl('alm_learner_gradebook')).toBe(
      `https://www.adobe.com/go/alm_learner_gradebook_${code}`
    );
  });

  // fr-CA has no separate go page; Canadian French points at the French (_fr) doc rather than
  // dropping to English (the fr-FR text and this link then stay in the same language).
  it('maps fr-CA to the French (_fr) doc, not English', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'fr-CA' });
    expect(getGoUrl('alm_learner_gradebook')).toBe(
      'https://www.adobe.com/go/alm_learner_gradebook_fr'
    );
  });

  it('handles underscore-delimited locales (e.g. fr_FR)', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'fr_FR' });
    expect(getGoUrl('alm_learner_gradebook')).toBe(
      'https://www.adobe.com/go/alm_learner_gradebook_fr'
    );
  });

  // The app's locale pipeline collapses every Chinese tag to zh-CN, so Traditional Chinese is
  // detected from the raw config tag (zh-TW / zh-Hant / zh-HK / zh-MO) and routed to the _tw doc,
  // while Simplified (zh-CN) stays on _cn.
  it.each(['zh-TW', 'zh-Hant', 'zh-Hant-TW', 'zh-HK', 'zh-MO', 'zh_TW'])(
    'routes Traditional-Chinese config locale %s to the _tw doc',
    locale => {
      (getALMConfig as jest.Mock).mockReturnValue({ locale });
      expect(getGoUrl('alm_learner_gradebook')).toBe(
        'https://www.adobe.com/go/alm_learner_gradebook_tw'
      );
    }
  );

  it('keeps Simplified Chinese (zh-CN) on the _cn doc', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'zh-CN' });
    expect(getGoUrl('alm_learner_gradebook')).toBe(
      'https://www.adobe.com/go/alm_learner_gradebook_cn'
    );
  });

  it('does not let a Traditional-Chinese browser tag override a non-Chinese config locale', () => {
    // A de-DE user who merely lists zh-TW among their browser languages must still get the German
    // doc — the raw-tag disambiguation only applies when the resolved locale is Chinese.
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'de-DE' });
    withNavigatorLanguages(['de-DE', 'zh-TW'], () => {
      expect(getGoUrl('alm_learner_gradebook')).toBe(
        'https://www.adobe.com/go/alm_learner_gradebook_de'
      );
    });
  });

  // Locales with no published go page are uncovered and fall back to _en: en-US itself, the
  // unmapped tags (hi-IN, id-ID, zz-ZZ, unknown), and ru/nl/tr/pl/no/se — whose pages are not
  // confirmed published, so they are intentionally left out of the suffix map. fr-CA is NOT here —
  // it resolves to _fr above.
  it.each([
    'en-US',
    'hi-IN',
    'id-ID',
    'zz-ZZ',
    'xx-XX',
    'ru-RU',
    'nl-NL',
    'tr-TR',
    'pl-PL',
    'nb-NO',
    'sv-SE',
  ])('falls back to English (_en) for %s', locale => {
      (getALMConfig as jest.Mock).mockReturnValue({ locale });
      expect(getGoUrl('alm_learner_gradebook')).toBe(
        'https://www.adobe.com/go/alm_learner_gradebook_en'
      );
    }
  );

  describe('embedded/widget hosts with no config locale', () => {
    it('falls back to the browser locale when no config locale is set', () => {
      // The config locale is legitimately absent in embedded/widget hosts; there the UI text
      // renders in the browser locale, so the link must follow it rather than dropping to _en.
      (getALMConfig as jest.Mock).mockReturnValue({ locale: '' });
      withNavigatorLanguages(['de-DE'], () => {
        expect(getGoUrl('alm_learner_gradebook')).toBe(
          'https://www.adobe.com/go/alm_learner_gradebook_de'
        );
      });
    });

    it('routes a Traditional-Chinese browser locale to the _tw doc', () => {
      // getBrowserLocale would collapse zh-TW to zh-CN, so the raw navigator tag is read first.
      (getALMConfig as jest.Mock).mockReturnValue({ locale: '' });
      withNavigatorLanguages(['zh-TW', 'en-US'], () => {
        expect(getGoUrl('alm_learner_gradebook')).toBe(
          'https://www.adobe.com/go/alm_learner_gradebook_tw'
        );
      });
    });

    it('falls back to English when neither config nor browser locale is available', () => {
      (getALMConfig as jest.Mock).mockReturnValue({ locale: '' });
      withNavigatorLanguages([], () => {
        expect(getGoUrl('alm_learner_gradebook')).toBe(
          'https://www.adobe.com/go/alm_learner_gradebook_en'
        );
      });
    });

    it('falls back to English (_en) when the config locale is missing entirely', () => {
      (getALMConfig as jest.Mock).mockReturnValue({ locale: undefined });
      withNavigatorLanguages(['en-US'], () => {
        expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_en');
      });
    });
  });
});
