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
import { useEffect, useRef } from 'react';
import { ActionButton, Button } from '@react-spectrum/button';
import { ButtonGroup } from '@react-spectrum/buttongroup';
import { Dialog, DialogTrigger } from '@react-spectrum/dialog';
import { Provider } from '@react-spectrum/provider';
import { Heading } from '@react-spectrum/text';
import { Content } from '@react-spectrum/view';
import { getALMConfig, getModalColorScheme, getModalTheme } from '../../../utils/global';
import { getAnalysisIframeUrl } from '../../../utils/lo-utils';
import {
  GetTranslation,
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from '../../../utils/translationService';
import { GEN_AI_USER_GUIDELINES_URL } from '../../../utils/constants';
import { GEN_AI_DISCLAIMER_ICON } from '../../../utils/icons/GenAiDisclaimerIcon';
import styles from './ALMViewAnalysisPopup.module.css';

const ALMViewAnalysisPopup: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  url: string;
  heading: string;
}> = ({ isOpen, onClose, url, heading }) => {
  const showDialog = useRef(false);
  const themeName = getALMConfig().themeData?.name;
  const iframeSrc = getAnalysisIframeUrl(url);
  const popupHeading = GetTranslationReplaced(
    'alm.overview.sessionAnalysis.heading',
    heading,
    true
  );

  useEffect(() => {
    if (isOpen && !showDialog.current) {
      document.getElementById('sessionAnalysisTrigger')?.click();
      showDialog.current = true;
    } else if (!isOpen) {
      showDialog.current = false;
    }
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    // The hidden trigger button below is dispatched a real .click() from the effect above,
    // and the Dialog content (e.g. the plain-text Heading) can also be clicked directly —
    // both are real DOM elements inside this same React subtree, so without this they'd
    // otherwise bubble to an ancestor's own click handler (e.g. PrimeModuleItem's
    // resourceClickHandler), launching the player behind/after this popup.
    <div
      style={{ display: 'contents' }}
      onClick={event => event.stopPropagation()}
      onKeyDown={event => event.stopPropagation()}
    >
      <Provider theme={getModalTheme(themeName)} colorScheme={getModalColorScheme(themeName)}>
        <DialogTrigger
          type="fullscreen"
          onOpenChange={(open: boolean) => {
            if (!open) {
              onClose();
            }
          }}
        >
          <ActionButton
            id="sessionAnalysisTrigger"
            UNSAFE_className={styles.hiddenTrigger}
            excludeFromTabOrder
            aria-hidden="true"
          />
          {(close: () => void) => (
            <Dialog>
              <Heading>{popupHeading}</Heading>
              <Content>
                <p className={styles.aiDisclaimer}>
                  <span className={styles.aiDisclaimerIcon} aria-hidden="true">
                    <GEN_AI_DISCLAIMER_ICON />
                  </span>
                  <span
                    dangerouslySetInnerHTML={{
                      __html: GetTranslationsReplaced(
                        'alm.overview.sessionAnalysis.aiDisclaimerWithLink',
                        {
                          url: GEN_AI_USER_GUIDELINES_URL,
                          linkClass: styles.aiDisclaimerLink,
                        },
                        true
                      ),
                    }}
                  />
                </p>
                <div className={styles.separator} role="separator" />
                <div className={styles.modalBody}>
                  <iframe className={styles.iframe} src={iframeSrc} title={heading} />
                </div>
              </Content>
              <ButtonGroup>
                <Button variant="secondary" onPress={close} autoFocus>
                  {GetTranslation('text.close', true)}
                </Button>
              </ButtonGroup>
            </Dialog>
          )}
        </DialogTrigger>
      </Provider>
    </div>
  );
};

export default ALMViewAnalysisPopup;
