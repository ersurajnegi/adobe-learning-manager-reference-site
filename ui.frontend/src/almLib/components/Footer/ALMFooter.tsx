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
import { useIntl } from 'react-intl';
import { isUrl } from '../../utils/global';
import { getPreferredLocalizedMetadata } from '../../utils/translationService';
import styles from './ALMFooter.module.css';
import { PrimeExtension } from '../../models';
import {
  EXTENSION_LAUNCH_TYPE,
  InvocationType,
  openExtensionInNewTab,
  openExtensionInSameTab,
  openLink,
} from '../../utils/native-extensibility';
import { Fragment, useState, useEffect, useMemo } from 'react';
import { ALMExtensionIframeDialog } from '../Common/ALMExtensionIframeDialog';
import { useFooter } from '../../hooks/footer';
import { injectCss } from '../../utils/widgets/utils';
// @ts-ignore
import DOMPurify from 'dompurify';

const ALMFooter = (props: any) => {
  const { locale } = useIntl();
  const [activeExtension, setActiveExtension] = useState<PrimeExtension>();
  const [extensionAppIframeUrl, setExtensionAppIframeUrl] = useState('');
  const { isFooterStylingEnabled, html } = useFooter();
  const [cssInjected, setCssInjected] = useState(false);

  const propsHtml = props.footerConfig?.htmlCode;
  const propsCss = props.footerConfig?.cssCode;

  const effectiveStylingEnabled = !!(propsHtml && propsCss) || isFooterStylingEnabled;
  const effectiveHtml = useMemo(() => {
    const htmlToSanitize = propsHtml || html;
    return DOMPurify.sanitize(htmlToSanitize || '');
  }, [propsHtml, html]);

  useEffect(() => {
    if (propsHtml && !cssInjected) {
      injectCss(propsCss);
      setCssInjected(true);
    }
  }, [propsCss, cssInjected]);

  const linkClickHandler = (footerData: any) => {
    let link = (getPreferredLocalizedMetadata(footerData, locale) as any).link;
    link = isUrl(link) ? link : 'mailto:' + link;
    openLink(link, '_blank');
  };

  const extensionClickHandler = (extension: PrimeExtension) => {
    const launchType = extension.launchType;
    const url = extension.url;
    if (launchType === EXTENSION_LAUNCH_TYPE.IN_APP) {
      setExtensionAppIframeUrl(url);
    } else if (launchType === EXTENSION_LAUNCH_TYPE.SAME_TAB) {
      openExtensionInSameTab(url);
    } else if (launchType === EXTENSION_LAUNCH_TYPE.NEW_TAB) {
      openExtensionInNewTab(url);
      setActiveExtension(undefined);
    }
  };

  const iframeCloseHandler = () => {
    setExtensionAppIframeUrl('');
    setActiveExtension(undefined);
  };

  const accountData = props.accountJson?.accountData;
  const learnerHelpLinks = accountData
    ? JSON.parse(accountData).data.attributes.learnerHelpLinks
    : props.learnerHelpLinks;

  const extensions = props.nativeExtensions as PrimeExtension[];
  let footerDataRows = [];

  if (learnerHelpLinks) {
    for (let i = 0; i < learnerHelpLinks.length; i++) {
      footerDataRows.push(learnerHelpLinks[i].localizedHelpLink);
    }
  }
  if (extensions && !activeExtension) {
    for (let i = 0; i < extensions.length; i++) {
      if (extensions[i].invocationType === InvocationType.LEARNER_FOOTER) {
        setActiveExtension(extensions[i]);
        break;
      }
    }
  }

  const getSeparator = () => {
    return (
      <span className={props.learnerHelpLinks ? styles.marginOnly : styles.footerSeparator}></span>
    );
  };

  const getFooterLabel = (footerData: any) => {
    return (getPreferredLocalizedMetadata(footerData, locale) as any).name;
  };

  const getButtonStyle = () => {
    return props.disableLinks ? styles.helpButtonDisabled : styles.helpButton;
  };

  return (
    <>
      {effectiveStylingEnabled ? (
        <div className="custom-footer" dangerouslySetInnerHTML={{ __html: effectiveHtml }} />
      ) : (
        <div className={styles.header}>
          <div className={styles.footer}>
            <div className={styles.footerMenu}>
              {footerDataRows?.map((footerData, index) => (
                <Fragment key={`footer-item-${index}`}>
                  <button
                    className={getButtonStyle()}
                    onClick={() => {
                      linkClickHandler(footerData);
                    }}
                    disabled={props.disableLinks}
                  >
                    {getFooterLabel(footerData)}
                  </button>
                  {getSeparator()}
                </Fragment>
              ))}
              {activeExtension && (
                <button
                  className={getButtonStyle()}
                  onClick={() => {
                    extensionClickHandler(activeExtension);
                  }}
                  disabled={props.disableLinks}
                >
                  {getFooterLabel(activeExtension.localizedMetadata)}
                </button>
              )}
            </div>
          </div>
          {activeExtension && extensionAppIframeUrl?.length ? (
            <ALMExtensionIframeDialog
              href={extensionAppIframeUrl}
              classes="extensionDialog"
              onClose={iframeCloseHandler}
              onProceed={iframeCloseHandler}
              action={InvocationType.LEARNER_FOOTER}
              width={`${activeExtension.width}`}
              height={`${activeExtension.height}`}
              extension={activeExtension}
            ></ALMExtensionIframeDialog>
          ) : (
            ''
          )}
        </div>
      )}
    </>
  );
};

export default ALMFooter;
