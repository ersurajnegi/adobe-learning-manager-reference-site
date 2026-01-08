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
import { PrimeLearningObject, PrimeEnrollment } from '../../../models';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import { getFormattedPrice } from '../../../utils/price';
import styles from './PrimeTrainingCardV2.module.css';

export interface TrainingCardThumbnailProps {
  training: PrimeLearningObject;
  cardBgStyle: React.CSSProperties;
  formatLabel: string;
  duration: string | null;
  enrollment: PrimeEnrollment | null;
  showFormatInfo: boolean;
  showPrice: boolean;
  showDurationInfo: boolean;
  showProgressBar: boolean;
  showEnrollAction: boolean;
  name: string;
  isJobAid: boolean;
}

export const TrainingCardThumbnail: React.FC<TrainingCardThumbnailProps> = ({
  training,
  cardBgStyle,
  formatLabel,
  duration,
  enrollment,
  showFormatInfo,
  showPrice,
  showDurationInfo,
  showProgressBar,
  showEnrollAction,
  name,
  isJobAid,
}) => {
  const progressBarClass = showProgressBar && !isJobAid ? styles.enrolled : '';

  return (
    <div
      className={styles.imageContainer}
      style={{ ...cardBgStyle }}
      data-automationid={`${name}-imageContainer`}
    >
      {/* Enrolled Tag */}
      {enrollment && !showEnrollAction && (
        <div
          className={styles.enrolledTag}
          aria-label={GetTranslation('alm.catalog.filter.enrolled')}
          data-automationid={`${name}-enrolledTag`}
        >
          {GetTranslation('alm.catalog.filter.enrolled')}
        </div>
      )}

      {/* Format Label */}
      {showFormatInfo && formatLabel && (
        <div className={styles.loFormat} data-automationid={`${name}-format`}>
          {formatLabel}
        </div>
      )}

      {/* Price */}
      {showPrice && (
        <div
          className={`${styles.loFormat} ${showFormatInfo && formatLabel ? styles.price : ''}`}
          data-automationid={`${name}-price`}
        >
          {getFormattedPrice(training.price)}
        </div>
      )}

      {/* Duration */}
      {showDurationInfo && duration ? (
        <div
          className={`${styles.duration} ${progressBarClass}`}
          data-automationid={`${name}-duration`}
          aria-label={`${GetTranslation('alm.catalog.filter.duration.label')}: ${duration}`}
        >
          {duration}
        </div>
      ) : null}

      {/* Progress Bar */}
      {!isJobAid && showProgressBar && enrollment && (
        <ProgressBar
          showValueLabel={false}
          value={enrollment.progressPercent}
          UNSAFE_className={styles.progressBar}
          data-automationid={`${name}-progressBar`}
          aria-label={`${GetTranslationsReplaced('alm.catalog.card.lo.progressBar', {
            name: name,
          })}`}
        />
      )}
    </div>
  );
};

export default TrainingCardThumbnail;

