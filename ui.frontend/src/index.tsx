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
import { getALMConfig, getALMObject, init } from './almLib/utils/global';
import PublicConfigErrorBanner from './almLib/components/Common/PublicConfigErrorBanner';

window.onload = async () => {
  const alm = getALMObject();
  const config = getALMConfig();
  const needsPublicConfig =
    !alm.isPrimeUserLoggedIn() &&
    !config.authorMode &&
    (config.usageType === 'aem-es' || config.usageType === 'aem-commerce');
  const [publicContentConfigFailed, { locale, messages }] = await Promise.all([
    needsPublicConfig
      ? Promise.resolve()
          .then(() => alm.initializePublicContentConfig?.())
          .then(
            () => false,
            (error: Error & { retryable?: boolean }) => {
              const retryable = error.retryable !== false;
              const log = retryable ? console.error : console.warn;
              log('Anonymous playback settings failed to load; browsing remains available', error);
              return retryable;
            }
          )
      : Promise.resolve(false),
    loadLocaleData(),
  ]);
  await init();
  const root = document.createElement('div');
  root.id = 'root';
  document.body.appendChild(root);

  ReactDOM.render(
    <>
      {publicContentConfigFailed && <PublicConfigErrorBanner />}
      <App locale={locale} messages={messages} />
    </>,
    root
  );
};
