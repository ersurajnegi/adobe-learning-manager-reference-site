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
import { useState } from 'react';
import { GetTranslation } from '../../../utils/translationService';
import { SESSION_ANALYSIS_ARROW_ICON } from '../../../utils/icons/SessionAnalysisArrowIcon';
import { ALMViewAnalysisPopup } from '../ALMViewAnalysisPopup';
import styles from './ALMSessionAnalysisLink.module.css';

const ALMSessionAnalysisLink: React.FC<{
  analysisLaunchUrl: string;
  heading: string;
  className?: string;
}> = ({ analysisLaunchUrl, heading, className }) => {
  const [isPopupOpen, setIsPopupOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={`${styles.sessionAnalysisLink} ${className ?? ''}`}
        aria-haspopup="dialog"
        onClick={event => {
          // Prevents this click from bubbling to an ancestor's own click handler
          // (e.g. PrimeModuleItem's resourceClickHandler, which would otherwise
          // launch the player instead of opening this popup).
          event.stopPropagation();
          setIsPopupOpen(true);
        }}
        onKeyDown={event => event.stopPropagation()}
      >
        {GetTranslation('alm.session.analysis', true)}
        <SESSION_ANALYSIS_ARROW_ICON className={styles.sessionAnalysisIcon} aria-hidden="true" />
      </button>
      <ALMViewAnalysisPopup
        isOpen={isPopupOpen}
        onClose={() => setIsPopupOpen(false)}
        url={analysisLaunchUrl}
        heading={heading}
      />
    </>
  );
};

export default ALMSessionAnalysisLink;
