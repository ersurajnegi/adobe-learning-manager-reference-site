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

import React from 'react';
import ReactDOM from 'react-dom';
import './index.css';
import App from './App';
import loadLocaleData from './i18n/i18n';
import { getALMConfig, getALMObject, getALMUser, init } from './almLib/utils/global';
import { initWidgetHelperALM } from './almLib/utils/widgetHelperALM';
import { GetTranslation } from './almLib/utils/translationService';

window.onload = async () => {
  const alm = getALMObject();
  const config = getALMConfig();
  let publicContentConfigFailed = false;
  if (
    !alm.isPrimeUserLoggedIn() &&
    !config.authorMode &&
    (config.usageType === 'aem-es' || config.usageType === 'aem-commerce')
  ) {
    try {
      await alm.initializePublicContentConfig?.();
    } catch (error) {
      delete config.nlPublicContentConfig;
      publicContentConfigFailed = true;
      console.error(
        'Anonymous playback settings failed to load; browsing remains available',
        error
      );
    }
  }
  const { locale, messages } = await loadLocaleData();
  await init();
  const root = document.createElement('div');
  root.id = 'root';
  if (publicContentConfigFailed) {
    document.body.prepend(root);
  } else {
    document.body.appendChild(root);
  }

  ReactDOM.render(
    <>
      {publicContentConfigFailed && (
        <div role="alert">
          <span>{GetTranslation('prl.error.text')}</span>{' '}
          <button type="button" onClick={() => window.location.reload()}>
            {GetTranslation('alm.retry')}
          </button>
        </div>
      )}
      <App locale={locale} messages={messages} />
    </>,
    root
  );
};
