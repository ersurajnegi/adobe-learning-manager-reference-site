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
import { GetTranslation } from '../../../../utils/translationService';
import { ADD_ICON, DOWNLOAD_ICON_WITHOUT_CIRCLE, REMOVE_ICON } from '../../../../utils/inline_svg';
import styles from '../PrimeTrainingList.module.css';

interface JobAidActionsProps {
  isEnrolled: boolean;
  showDownloadButton: boolean;
  onAddToList: () => void;
  onRemoveFromList: () => void;
  onDownload: () => void;
}

export const JobAidActions: React.FC<JobAidActionsProps> = ({
  isEnrolled,
  showDownloadButton,
  onAddToList,
  onRemoveFromList,
  onDownload,
}) => {
  const addLabel = GetTranslation('alm.overview.job.aid.add.from.list');
  const removeLabel = GetTranslation('alm.overview.job.aid.remove.from.list');
  const downloadLabel = GetTranslation('alm.text.download');

  return (
    <>
      {/* Add/Remove my learning starts */}
      {isEnrolled ? (
        <div className={styles.dueDateContainer}>
          <button className={styles.iconActionButton} onClick={onRemoveFromList}>
            {REMOVE_ICON()}
            <span className={styles.iconActionButtonLabel}>{removeLabel}</span>
          </button>
        </div>
      ) : (
        <div className={styles.dueDateContainer}>
          <button className={styles.iconActionButton} onClick={onAddToList}>
            {ADD_ICON()}
            <span className={styles.iconActionButtonLabel}>{addLabel}</span>
          </button>
        </div>
      )}
      {/* Add/Remove my learning ends */}
      {/* Download starts */}
      {showDownloadButton && (
        <div className={`${styles.progressContainer} ${styles.block}`}>
          <button className={styles.iconActionButton} onClick={onDownload}>
            {DOWNLOAD_ICON_WITHOUT_CIRCLE()}
            <span className={styles.iconActionButtonLabel}>{downloadLabel}</span>
          </button>
        </div>
      )}
      {/* Download ends */}
    </>
  );
};

