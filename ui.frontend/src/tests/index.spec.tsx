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
jest.mock('../App', () => ({
  __esModule: true,
  default: () => <div data-testid="application">Browsing</div>,
}));
jest.mock('../i18n/i18n', () => ({ __esModule: true, default: jest.fn() }));
jest.mock('@utils/global', () => ({
  getALMConfig: jest.fn(),
  getALMObject: jest.fn(),
  init: jest.fn(),
}));
jest.mock('@utils/widgetHelperALM', () => ({ initWidgetHelperALM: jest.fn() }));
jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: Record<string, string> = {
      'prl.error.text': 'Something went wrong',
      'alm.retry': 'Retry',
    };
    return translations[key];
  },
}));

import ReactDOM from 'react-dom';
import { act } from 'react-dom/test-utils';
import loadLocaleData from '../i18n/i18n';
import { getALMConfig, getALMObject, init, PrimeConfig } from '@utils/global';
import '../index';

const initializeFrontend = window.onload!;
window.onload = null;
const mockGetALMConfig = getALMConfig as jest.Mock;
const mockGetALMObject = getALMObject as jest.Mock;
const mockLoadLocaleData = loadLocaleData as jest.Mock;
const runOnLoad = async () => {
  await act(async () => {
    await initializeFrontend.call(window, new Event('load'));
  });
};

describe('AEM frontend initialization', () => {
  let config: Partial<PrimeConfig>;

  beforeEach(() => {
    document.body.innerHTML = '';
    jest.spyOn(ReactDOM, 'render');
    jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(console, 'warn').mockImplementation(() => {});
    config = { usageType: 'aem-es' };
    mockGetALMConfig.mockReturnValue(config);
    mockLoadLocaleData.mockResolvedValue({ locale: 'en-US', messages: {} });
  });

  afterEach(() => {
    const root = document.getElementById('root');
    if (root) {
      ReactDOM.unmountComponentAtNode(root);
    }
    jest.restoreAllMocks();
  });

  it('waits for anonymous account permissions before rendering the overview', async () => {
    let resolvePermissions: () => void = () => {};
    const permissions = new Promise<void>(resolve => {
      resolvePermissions = resolve;
    });
    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: () => false,
      initializePublicContentConfig: () => permissions,
    });
    const initialization = runOnLoad();
    expect(ReactDOM.render).not.toHaveBeenCalled();
    expect(init).not.toHaveBeenCalled();
    expect(loadLocaleData).toHaveBeenCalledTimes(1);
    resolvePermissions();
    await initialization;
    expect(init).toHaveBeenCalledTimes(1);
    expect(ReactDOM.render).toHaveBeenCalledTimes(1);
  });

  it('does not initialize anonymous permissions for logged-in learners', async () => {
    const initializePublicContentConfig = jest.fn();
    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: () => true,
      initializePublicContentConfig,
    });
    await runOnLoad();
    expect(initializePublicContentConfig).not.toHaveBeenCalled();
    expect(ReactDOM.render).toHaveBeenCalledTimes(1);
  });

  it('keeps ordinary aem-sites login and browsing independent of guest CDN settings', async () => {
    config.usageType = 'aem-sites';
    const initializePublicContentConfig = jest.fn();
    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: () => false,
      initializePublicContentConfig,
    });
    await runOnLoad();
    expect(initializePublicContentConfig).not.toHaveBeenCalled();
    expect(init).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[data-testid="application"]')).not.toBeNull();
    expect(document.querySelector('[role="alert"]')).toBeNull();
  });

  it('does not fetch anonymous permissions in author mode', async () => {
    config.authorMode = true;
    const initializePublicContentConfig = jest.fn();
    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: () => false,
      initializePublicContentConfig,
    });
    await runOnLoad();
    expect(initializePublicContentConfig).not.toHaveBeenCalled();
    expect(ReactDOM.render).toHaveBeenCalledTimes(1);
  });

  const publicModes: PrimeConfig['usageType'][] = ['aem-es', 'aem-commerce'];
  it.each(publicModes)(
    'keeps %s browsing available and disables anonymous playback after initialization fails',
    async usageType => {
      config.usageType = usageType;
      mockGetALMObject.mockReturnValue({
        isPrimeUserLoggedIn: () => false,
        initializePublicContentConfig: () => Promise.reject(new Error('Configuration unavailable')),
      });
      await runOnLoad();
      expect(console.error).toHaveBeenCalledWith(
        'Anonymous playback settings failed to load; browsing remains available',
        expect.any(Error)
      );
      expect(config.nlPublicContentConfig).toBeUndefined();
      expect(init).toHaveBeenCalledTimes(1);
      expect(document.querySelector('[data-testid="application"]')).not.toBeNull();
      expect(document.querySelector('[role="alert"]')).toHaveTextContent('Something went wrong');
      expect(document.querySelector('[role="alert"] button')).toHaveTextContent('Retry');
      expect(document.body.firstElementChild?.id).toBe('root');
    }
  );

  it('keeps permanent configuration failures quiet and appends the root consistently', async () => {
    const existing = document.createElement('main');
    document.body.appendChild(existing);
    mockGetALMObject.mockReturnValue({
      isPrimeUserLoggedIn: () => false,
      initializePublicContentConfig: () =>
        Promise.reject(Object.assign(new Error('Invalid URL'), { retryable: false })),
    });
    await runOnLoad();
    expect(document.querySelector('[data-testid="application"]')).not.toBeNull();
    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(console.warn).toHaveBeenCalledTimes(1);
    expect(console.error).not.toHaveBeenCalled();
    expect(document.body.firstElementChild).toBe(existing);
    expect(document.body.lastElementChild?.id).toBe('root');
    expect(config.nlPublicContentConfig).toBeUndefined();
  });
});
