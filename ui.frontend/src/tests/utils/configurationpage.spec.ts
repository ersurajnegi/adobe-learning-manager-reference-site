/**
Copyright 2026 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { readFileSync } from 'fs';
import { resolve } from 'path';
import { runInNewContext } from 'vm';

const script = readFileSync(
  resolve(
    __dirname,
    '../../../../ui.apps/src/main/content/jcr_root/apps/learning/configuration/page/clientlibs/js/configurationpage.js'
  ),
  'utf8'
);

const usageSelector = "coral-select[name='./usageType'] coral-select-item[selected='']";
const syncSelector = '#fetch-nomenclature-button';
const accountSelector = "input[name='./accountData']";
const tokenResponse = { access_token: 'test-access-token' };
const prlCriteria = { enabled: true, roles: { enabled: true } };

type Outcome = { data?: any; error?: boolean };

function createConfiguration({
  usageType = 'aem-es',
  cdnUrl = 'https://cpcontentsdev.adobe.com/public/guest/stage1/api/key/70496',
  accountAttributes = {},
  publicAccount = { nlPublicContentConfig: { nlContentConsumption: true } } as any,
  publicError = false,
} = {}) {
  const values: Record<string, any> = {
    "input[name='./almBaseURL']": 'https://learningmanagerstage1.adobe.com',
    "input[name='./clientId']": 'test-client',
    "input[name='./clientSecret']": 'test-secret',
    "input[name='./authorRefreshToken']": 'test-author-token',
    "input[name='./adminRefreshToken']": 'test-admin-token',
    "input[name='./almCdnBaseUrl']": cdnUrl,
    [accountSelector]: 'previous-account-data',
  };
  const accountResponse = {
    data: {
      id: '70496',
      attributes: {
        accountTerminologies: { course: 'Training' },
        prlCriteria,
        uiLocales: ['en-US'],
        timeZones: ['UTC'],
        learnerHelpLinks: [],
        ...accountAttributes,
      },
    },
  };
  const outcomes: Outcome[] = [
    { data: tokenResponse },
    { data: accountResponse },
    { data: publicAccount, error: publicError },
  ];
  const handlers = new Map<any, Map<string, Function>>();
  const popups: any[] = [];
  const document = { body: { appendChild: jest.fn() } };
  const jquery: any = (selector: any) => {
    const element: any = {
      val(...args: any[]) {
        if (!args.length) return values[selector];
        values[selector] = args[0];
        return element;
      },
      attr(name: string) {
        return selector === usageSelector && name === 'value' ? usageType : undefined;
      },
      get: () => undefined,
      is: () => false,
      hide: () => element,
      filter: () => element,
      off: () => element,
      on(event: string, handler: Function) {
        if (!handlers.has(selector)) handlers.set(selector, new Map());
        handlers.get(selector)!.set(event, handler);
        return element;
      },
    };
    return element;
  };
  jquery.ajax = jest.fn((options: any) => {
    const outcome = outcomes.shift();
    if (!outcome) throw new Error('Unexpected request: ' + options.url);
    const result = {
      done(callback: Function) {
        if (!outcome.error) callback(outcome.data);
        return result;
      },
      fail(callback: Function) {
        if (outcome.error) callback();
        return result;
      },
    };
    if (outcome.error) {
      options.error?.();
    } else {
      options.success?.(outcome.data, 'success', { status: 200 });
    }
    return result;
  });
  class Dialog {
    set(options: any) {
      popups.push(options);
      return this;
    }
    on() {}
    show() {}
  }
  runInNewContext(script, {
    window: {},
    document,
    jQuery: jquery,
    Coral: { Dialog },
    URL,
  });
  handlers.get(document)!.get('foundation-contentloaded')!();
  return {
    ajax: jquery.ajax as jest.Mock,
    clickSync: () => handlers.get(syncSelector)!.get('click')!(),
    savedAccount: () => JSON.parse(values[accountSelector]),
    popups,
    outcomes,
    accountResponse,
  };
}

describe('Author configuration Sync', () => {
  it('does not request public settings when the configuration page loads', () => {
    const { ajax } = createConfiguration();
    expect(ajax).not.toHaveBeenCalled();
  });

  it.each(['aem-es', 'aem-commerce'])(
    'saves public consumption permissions during %s Sync without replacing account PRL',
    usageType => {
      const { ajax, clickSync, savedAccount, popups } = createConfiguration({
        usageType,
        publicAccount: {
          nlPublicContentConfig: { nlContentConsumption: true },
          prlCriteria: { enabled: false },
        },
      });

      clickSync();

      expect(ajax.mock.calls[1][0].url).toBe(
        'https://learningmanagerstage1.adobe.com/primeapi/v2/account'
      );
      expect(ajax.mock.calls[2][0]).toEqual(expect.objectContaining({
        type: 'GET',
        url: 'https://cpcontentsdev.adobe.com/public/nl/70496/account.json',
        dataType: 'json',
        timeout: 5000,
        cache: false,
        xhrFields: { withCredentials: false },
      }));
      expect(ajax.mock.calls[2][0].headers).toBeUndefined();
      expect(ajax.mock.calls[2][0].data).toBeUndefined();
      const attributes = savedAccount().data.attributes;
      expect(attributes.nlPublicContentConfig).toEqual({ nlContentConsumption: true });
      expect(attributes.prlCriteria).toEqual(prlCriteria);
      expect(attributes.accountTerminologies).toEqual({ course: 'Training' });
      expect(attributes.uiLocales).toBeUndefined();
      expect(attributes.timeZones).toBeUndefined();
      expect(attributes.learnerHelpLinks).toBeUndefined();
      expect(popups[0].variant).toBe('success');
    }
  );

  it.each([true, false])(
    'uses a valid account API permission %s without a public request',
    nlContentConsumption => {
      const { ajax, clickSync, savedAccount } = createConfiguration({
        accountAttributes: { nlPublicContentConfig: { nlContentConsumption } },
      });
      clickSync();
      expect(ajax).toHaveBeenCalledTimes(2);
      expect(savedAccount().data.attributes.nlPublicContentConfig)
        .toEqual({ nlContentConsumption });
    }
  );

  it('preserves an explicitly disabled public consumption permission', () => {
    const { clickSync, savedAccount, popups } = createConfiguration({
      publicAccount: { nlPublicContentConfig: { nlContentConsumption: false } },
    });
    clickSync();
    expect(savedAccount().data.attributes.nlPublicContentConfig)
      .toEqual({ nlContentConsumption: false });
    expect(popups[0].variant).toBe('success');
  });

  it('keeps ordinary AEM Sites nomenclature Sync unchanged', () => {
    const { ajax, clickSync, savedAccount, popups } = createConfiguration({ usageType: 'aem-sites' });
    clickSync();
    expect(ajax).toHaveBeenCalledTimes(2);
    expect(savedAccount().data.attributes.prlCriteria).toEqual(prlCriteria);
    expect(popups[0].variant).toBe('success');
  });

  it('preserves regional CDN prefixes and removes unrelated URL parameters', () => {
    const { ajax, clickSync } = createConfiguration({
      cdnUrl: 'https://cpcontentsqe.adobe.com/eu/beta/public/guest/stage1/api/key/70496?old=1#fragment',
    });
    clickSync();
    expect(ajax.mock.calls[2][0].url).toBe(
      'https://cpcontentsqe.adobe.com/eu/beta/public/nl/70496/account.json'
    );
  });

  it.each([
    { publicError: true },
    { publicAccount: {} },
    { publicAccount: { nlPublicContentConfig: { nlContentConsumption: 'true' } } },
  ])('retains nomenclature but warns and disables playback if public settings are unavailable: %j', options => {
    const { clickSync, savedAccount, popups } = createConfiguration({
      ...options,
      accountAttributes: { nlPublicContentConfig: { nlContentConsumption: 'invalid' } },
    });
    clickSync();
    expect(savedAccount().data.attributes.accountTerminologies).toEqual({ course: 'Training' });
    expect(savedAccount().data.attributes.prlCriteria).toEqual(prlCriteria);
    expect(savedAccount().data.attributes.nlPublicContentConfig).toBeUndefined();
    expect(popups[0].variant).toBe('warning');
    expect(popups[0].content.innerHTML).toContain('playback will remain disabled');
  });

  it.each(['not a URL', 'https://example.com/unrelated-path'])(
    'does not block nomenclature Sync when a public URL cannot be derived: %s',
    cdnUrl => {
      const { ajax, clickSync, savedAccount, popups } = createConfiguration({ cdnUrl });
      clickSync();
      expect(ajax).toHaveBeenCalledTimes(2);
      expect(savedAccount().data.attributes.nlPublicContentConfig).toBeUndefined();
      expect(popups[0].variant).toBe('warning');
    }
  );

  it('allows Sync to retry after a public settings failure', () => {
    const { clickSync, savedAccount, outcomes, accountResponse, popups } = createConfiguration({
      publicError: true,
    });
    clickSync();
    outcomes.push(
      { data: tokenResponse },
      { data: accountResponse },
      { data: { nlPublicContentConfig: { nlContentConsumption: true } } }
    );
    clickSync();
    expect(savedAccount().data.attributes.nlPublicContentConfig)
      .toEqual({ nlContentConsumption: true });
    expect(popups.map(popup => popup.variant)).toEqual(['warning', 'success']);
  });
});
