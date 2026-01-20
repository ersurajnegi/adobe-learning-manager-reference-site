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
import { ProgressBar } from '@adobe/react-spectrum';
import { useIntl } from 'react-intl';
import { PrimeLearningObjectInstanceEnrollment } from '../../../../models/PrimeModels';
import { useDeviceTypeContext } from '../../../../contextProviders/DeviceContextProvider';
import styles from '../PrimeTrainingList.module.css';

interface TrainingMetadataProps {
  enrollment: PrimeLearningObjectInstanceEnrollment;
  dueDate?: {
    translationKey?: string;
    value?: string;
    id?: string;
  };
  name: string;
}

export const TrainingMetadata: React.FC<TrainingMetadataProps> = ({
  enrollment,
  dueDate,
  name,
}) => {
  const { formatMessage } = useIntl();
  const { isMobile, isTablet, isDesktop } = useDeviceTypeContext();

  const progressPercentTitle = formatMessage(
    {
      id: 'alm.catalog.card.progress.percent',
      defaultMessage: `${enrollment?.progressPercent}% complete`,
    },
    { '0': enrollment?.progressPercent }
  );

  return (
    <>
      {/* Due Date starts */}
      {((isMobile && dueDate?.value) || isTablet || isDesktop) && (
        <div className={styles.dueDateContainer}>
          {dueDate?.translationKey && (
            <>
              <span
                className={styles.dueDateLabel}
                id={dueDate.id}
                data-automationid={`${name}-${dueDate.id}`}
              >
                {formatMessage({ id: dueDate.translationKey })}
                <span className={styles.separator} aria-hidden="true">
                  :
                </span>
              </span>
              <span title={dueDate.value}>{dueDate.value}</span>
            </>
          )}
        </div>
      )}
      {/* Due Date ends */}
      {/* Progress Bar starts */}
      <div className={styles.progressContainer}>
        <ProgressBar
          showValueLabel={false}
          value={enrollment.progressPercent}
          UNSAFE_className={styles.progressBar}
        />
        <span className={styles.progressValueText} title={progressPercentTitle}>
          {progressPercentTitle}
        </span>
      </div>
      {/* Progress Bar ends */}
    </>
  );
};

