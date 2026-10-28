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
    '../../../../ui.apps/src/main/content/jcr_root/apps/learning/clientlibs/clientlib-site/js/site-base.js'
  ),
  'utf8'
);

const baseConfig = {
  almBaseURL: 'https://learningmanagerstage1.adobe.com',
  almCdnBaseUrl:
    'https://cpcontentsdev.adobe.com/public/guest/stage1/api/uuid/70496',
  accountId: '70496',
  trainingOverviewPath: '/content/learning/en/overview.html',
};

function createHost(overrides: Record<string, unknown> = {}) {
  const replace = jest.fn();
  const host = {
    ALM: {} as Record<string, any>,
    fetch: jest.fn(),
    AbortController,
    setTimeout,
    clearTimeout,
    location: {
      href: 'http://localhost:4503/content/learning/en/overview.html/trainingId/course:123/moduleId/99',
      pathname: '/content/learning/en/overview.html/trainingId/course:123/moduleId/99',
      search: '',
      replace,
    },
    history: { replaceState: jest.fn(), state: null },
  };
  const logger = { error: jest.fn() };
  runInNewContext(script, {
    window: host,
    document: {
      querySelector: () => ({ content: JSON.stringify({ ...baseConfig, ...overrides }) }),
    },
    Granite: {},
    jQuery: jest.fn(),
    URL,
    console: logger,
  });
  return { host, logger, replace };
}

describe('AEM anonymous overview host bridge', () => {
  it('loads account consumption settings before rendering without sending credentials', async () => {
    const { host } = createHost();
    host.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        nlPublicContentConfig: { nlContentConsumption: true },
        customDomain: 'learning.example.com',
      }),
    });
    await Promise.all([
      host.ALM.initializePublicContentConfig(),
      host.ALM.initializePublicContentConfig(),
    ]);
    expect(host.fetch).toHaveBeenCalledTimes(1);
    expect(host.fetch).toHaveBeenCalledWith(
      'https://cpcontentsdev.adobe.com/public/nl/70496/account.json',
      { credentials: 'omit', signal: expect.anything() }
    );
    expect(host.ALM.getALMConfig().nlPublicContentConfig.nlContentConsumption).toBe(true);
    expect(host.ALM.getALMConfig().customDomain).toBe('learning.example.com');
  });

  it('preserves regional CDN prefixes and respects disabled consumption', async () => {
    const { host } = createHost({
      almCdnBaseUrl: 'https://cpcontents.adobe.com/eu/public/guest/prod/api/uuid/70496',
    });
    host.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ nlPublicContentConfig: { nlContentConsumption: false } }),
    });
    await host.ALM.initializePublicContentConfig();
    expect(host.fetch.mock.calls[0][0]).toBe(
      'https://cpcontents.adobe.com/eu/public/nl/70496/account.json'
    );
    expect(host.ALM.getALMConfig().nlPublicContentConfig.nlContentConsumption).toBe(false);
  });

  it.each([
    { enabled: true, roles: { enabled: true, levelsEnabled: true } },
    { enabled: false, roles: { enabled: false } },
    undefined,
  ])('uses fetched public PRL settings instead of the saved snapshot: %j', async prlCriteria => {
    const savedAccount = {
      data: {
        id: '70496',
        attributes: {
          name: 'Saved account',
          prlCriteria: {
            enabled: !prlCriteria?.enabled,
            roles: { enabled: !prlCriteria?.roles?.enabled },
          },
        },
      },
    };
    const { host } = createHost({ accountData: JSON.stringify(savedAccount) });
    host.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        nlPublicContentConfig: { nlContentConsumption: true },
        prlCriteria,
      }),
    });

    await host.ALM.initializePublicContentConfig();

    const account = JSON.parse(host.ALM.getALMConfig().accountData);
    expect(account.data.attributes.prlCriteria).toEqual(prlCriteria || {});
    expect(account.data.id).toBe('70496');
    expect(account.data.attributes.name).toBe('Saved account');
  });

  it('does not refetch settings already supplied by the host', async () => {
    const { host } = createHost({
      nlPublicContentConfig: { nlContentConsumption: false },
    });
    await host.ALM.initializePublicContentConfig();
    expect(host.fetch).not.toHaveBeenCalled();
  });

  it.each([
    { ok: false, status: 503 },
    { ok: true, json: async () => ({}) },
  ])('surfaces unsuccessful or incomplete public configuration', async response => {
    const { host, logger } = createHost();
    host.fetch.mockResolvedValue(response);
    await expect(host.ALM.initializePublicContentConfig()).rejects.toThrow();
    expect(logger.error).not.toHaveBeenCalled();
    expect(host.ALM.getALMConfig().nlPublicContentConfig).toBeUndefined();
  });

  it('surfaces network failures', async () => {
    const { host, logger } = createHost();
    host.fetch.mockRejectedValue(new Error('Network unavailable'));
    await expect(host.ALM.initializePublicContentConfig()).rejects.toThrow('Network unavailable');
    expect(logger.error).not.toHaveBeenCalled();
  });

  it('retries public settings after a failed initialization instead of caching the rejection', async () => {
    const { host } = createHost();
    host.fetch
      .mockRejectedValueOnce(new Error('Network unavailable'))
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ nlPublicContentConfig: { nlContentConsumption: true } }),
      });
    await expect(host.ALM.initializePublicContentConfig()).rejects.toThrow('Network unavailable');
    await host.ALM.initializePublicContentConfig();
    expect(host.fetch).toHaveBeenCalledTimes(2);
    expect(host.ALM.getALMConfig().nlPublicContentConfig.nlContentConsumption).toBe(true);
  });

  it('rejects unsupported CDN paths instead of guessing an account endpoint', async () => {
    const { host } = createHost({ almCdnBaseUrl: 'https://cdn.example.com/content' });
    await expect(host.ALM.initializePublicContentConfig()).rejects.toThrow(
      'Public account configuration requires a guest CDN URL and account ID'
    );
    expect(host.fetch).not.toHaveBeenCalled();
  });

  it('navigates a standalone module using AEM suffix parameters', () => {
    const { host } = createHost();
    host.location.search = '?wcmmode=disabled';
    host.ALM.navigateToModulePage('course:123', 'course:123_456_99_0', 'course:123_456');
    expect(host.location).toBe(
      '/content/learning/en/overview.html/trainingId/course:123/trainingInstanceId/course:123_456/moduleId/99?wcmmode=disabled'
    );
  });

  it.each(['learningProgram:10', 'certification:10'])(
    'preserves parent and child instance context for %s',
    parentId => {
      const { host } = createHost();
      host.location.pathname =
        '/content/learning/en/overview.html/trainingId/' +
        parentId +
        '/trainingInstanceId/parent_7';
      host.ALM.navigateToModulePage('course:123', 'course:123_456_99_0', 'course:123_456', parentId);
      expect(host.location).toBe(
        '/content/learning/en/overview.html/trainingId/' +
          parentId +
          '/trainingInstanceId/parent_7/childCourseId/123/childCourseInstanceId/course:123_456/moduleId/99'
      );
    }
  );

  it('updates the module URL without reloading or losing query parameters', () => {
    const { host } = createHost();
    host.location.href += '?wcmmode=disabled';
    host.ALM.updateModuleIdInUrl('course:123_456_100_0');
    expect(host.history.replaceState).toHaveBeenCalledWith(
      null,
      '',
      'http://localhost:4503/content/learning/en/overview.html/trainingId/course:123/moduleId/100?wcmmode=disabled'
    );
  });

  it('replaces the module route with its overview on player close', () => {
    const { host, replace } = createHost();
    host.ALM.navigateToTrainingOverviewPage('course:123', 'course:123_456', 'view=details', { replace: true });
    expect(replace).toHaveBeenCalledWith(
      '/content/learning/en/overview.html/trainingId/course:123/trainingInstanceId/course:123_456?view=details'
    );
  });

  it('preserves an existing custom domain when the public account omits it', async () => {
    const { host } = createHost({ customDomain: 'learning.example.com' });
    host.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ nlPublicContentConfig: { nlContentConsumption: true } }),
    });
    await host.ALM.initializePublicContentConfig();
    expect(host.ALM.getALMConfig().customDomain).toBe('learning.example.com');
  });

  it.each([400, 404, 408, 429, 503])('classifies HTTP %s failures', async status => {
    const { host } = createHost();
    host.fetch.mockResolvedValue({ ok: false, status });
    await expect(host.ALM.initializePublicContentConfig()).rejects.toMatchObject({
      retryable: status >= 500 || status === 408 || status === 429,
    });
  });

  it('times out a hung request, aborts it, and permits retry', async () => {
    jest.useFakeTimers();
    try {
      const { host } = createHost();
      host.fetch.mockImplementationOnce(() => new Promise(() => {}));
      const request = host.ALM.initializePublicContentConfig();
      const assertion = expect(request).rejects.toThrow('timed out');
      jest.advanceTimersByTime(5000);
      await assertion;
      expect(host.fetch.mock.calls[0][1].signal.aborted).toBe(true);
      expect(host.ALM.getALMConfig().nlPublicContentConfig).toBeUndefined();
      host.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ nlPublicContentConfig: { nlContentConsumption: false } }),
      });
      await host.ALM.initializePublicContentConfig();
      expect(host.fetch).toHaveBeenCalledTimes(2);
    } finally {
      jest.useRealTimers();
    }
  });
});
