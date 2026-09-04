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

describe('goUrls', () => {
  beforeEach(() => {
    (getALMConfig as jest.Mock).mockClear();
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

  it('getGoUrl_unsupportedOrMissingLocale_fallsBackToEnSuffix', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'hi-IN' });
    expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_en');

    (getALMConfig as jest.Mock).mockReturnValue({ locale: undefined });
    expect(getGoUrl('alm_tms')).toBe('https://www.adobe.com/go/alm_tms_en');
  });

  it('getGoUrl_differentKeys_buildDistinctUrls', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ locale: 'en-US' });
    expect(getGoUrl('alm_lti')).toBe('https://www.adobe.com/go/alm_lti_en');
    expect(getGoUrl('cp_prime_classroom')).toBe('https://www.adobe.com/go/cp_prime_classroom_en');
  });
});
