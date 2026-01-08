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
import MoreVertical from '@spectrum-icons/workflow/MoreVertical';
import { GetTranslation } from '../../../utils/translationService';
import { JOBAID_ICON_REMOVE, DOWNLOAD_ICON_ROUNDED } from '../../../utils/inline_svg';
import { WidgetTypeNew, Widget } from '../../../utils/widgets/common';
import styles from './PrimeTrainingCardV2.module.css';

export interface TrainingCardActionsProps {
  showEnrollAction: boolean;
  showExtraActions: boolean;
  isJobAid: boolean;
  actionText: string;
  actionButtonId: string;
  trainingTypeLabel: string;
  name: string;
  isTrainingDownloadable: boolean;
  showDontRecommend: boolean;
  downloadLabel: string;
  widget?: Widget;
  extraActionsContainerRef: React.RefObject<HTMLDivElement>;
  onActionClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onJobAidActionClick: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onToggleExtraActions: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onBlockRecommendation: (event: React.MouseEvent<HTMLButtonElement>) => void;
  onDownload: (event: React.MouseEvent<HTMLButtonElement>) => void;
}

const CONTINUE = 'continue';
const VIEW = 'view';

export const TrainingCardActions: React.FC<TrainingCardActionsProps> = ({
  showEnrollAction,
  showExtraActions,
  isJobAid,
  actionText,
  actionButtonId,
  trainingTypeLabel,
  name,
  isTrainingDownloadable,
  showDontRecommend,
  downloadLabel,
  widget,
  extraActionsContainerRef,
  onActionClick,
  onJobAidActionClick,
  onToggleExtraActions,
  onBlockRecommendation,
  onDownload,
}) => {
  if (!showEnrollAction) {
    return null;
  }

  return (
    <>
      {/* Primary Action Container */}
      <div
        className={`${styles.actionContainer} ${styles.justifyContentEnd}`}
        data-automationid={`${name}-actionContainer`}
      >
        {!isJobAid && actionText && (
          <button
            className={styles.actionButton}
            onClick={onActionClick}
            data-automationid={
              widget?.type === WidgetTypeNew.MYLEARNING
                ? `${name}-${CONTINUE}`
                : `${name}-${VIEW}`
            }
            id={actionButtonId}
            aria-label={`${actionText} ${trainingTypeLabel} ${name}`}
            disabled={showExtraActions}
          >
            {actionText}
          </button>
        )}
        {isJobAid && (
          <button
            className={styles.actionButton}
            onClick={onJobAidActionClick}
            data-automationid={`jobAid- ${name}`}
            id={actionButtonId}
            disabled={showExtraActions}
          >
            {GetTranslation('alm.jobAid.view.button')}
          </button>
        )}
        {(isTrainingDownloadable || showDontRecommend) && (
          <button
            className={styles.showExtraOptions}
            onClick={onToggleExtraActions}
            data-automationid={`${name}-extraOptions`}
            disabled={showExtraActions}
          >
            {<MoreVertical />}
          </button>
        )}
      </div>

      {/* Extra Actions Container */}
      {showExtraActions && (
        <div
          className={styles.extraActionsDummyContainer}
          data-automationid={`${name}-extraActionsDummyContainer`}
        >
          <div className={styles.blurContainer}></div>
          <div className={styles.extraActionsContainer} ref={extraActionsContainerRef}>
            {showDontRecommend && (
              <button
                onClick={onBlockRecommendation}
                data-automationid={`${name}-dontRecommend`}
                className={styles.extraActions}
              >
                {JOBAID_ICON_REMOVE('--prime-color-link')}
                <span className={styles.extraActionsText}>
                  {GetTranslation('text.dontRecommendThis')}
                </span>
              </button>
            )}
            {isTrainingDownloadable && (
              <button
                title={downloadLabel}
                onClick={onDownload}
                className={styles.extraActions}
              >
                {DOWNLOAD_ICON_ROUNDED()}
                <span className={styles.extraActionsText}>
                  {GetTranslation('alm.text.download')}
                </span>
              </button>
            )}
          </div>
          <button
            className={styles.showExtraOptions}
            onClick={onToggleExtraActions}
            data-automationid={`${name}-extraOptions`}
          >
            {<MoreVertical />}
          </button>
        </div>
      )}
    </>
  );
};

export default TrainingCardActions;

