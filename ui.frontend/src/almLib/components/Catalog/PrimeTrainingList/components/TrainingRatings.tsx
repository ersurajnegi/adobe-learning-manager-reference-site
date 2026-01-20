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
import { useIntl } from 'react-intl';
import { PrimeLearningObject } from '../../../../models/PrimeModels';
import {
  GetTranslationReplaced,
  GetTranslationsReplaced,
} from '../../../../utils/translationService';
import { useRatingsTemplate } from '../../../../utils/hooks';
import styles from '../PrimeTrainingList.module.css';

interface TrainingRatingsProps {
  training: PrimeLearningObject;
  showRating?: boolean;
  showEffectivenessIndex?: boolean;
  onEffectivenessClick: () => void;
}

export const TrainingRatings: React.FC<TrainingRatingsProps> = ({
  training,
  showRating,
  showEffectivenessIndex,
  onEffectivenessClick,
}) => {
  const { formatMessage } = useIntl();
  const ratingTemplate = useRatingsTemplate(styles, formatMessage, training);

  const getEffectivenessIndexTemplate = () => {
    const effectivenessIndex = training.effectivenessIndex;
    if (!effectivenessIndex || effectivenessIndex === 0) {
      return null;
    }
    const label = GetTranslationsReplaced(
      `alm.title.effectiveness.rated.${training.loType}`,
      {
        loName: training.localizedMetadata?.[0]?.name || '',
        effectiveness: effectivenessIndex,
      },
      true
    );
    const uiLabel = GetTranslationReplaced(
      'alm.lo.effectiveness',
      effectivenessIndex.toString(),
      true
    );
    return (
      <a
        className={styles.ratingsContainer}
        onClick={onEffectivenessClick}
        aria-label={label}
        title={label}
        href="javascript:void(0)"
      >
        <span className={`${styles.rating} ${styles.effectiveness}`}>{uiLabel}</span>
      </a>
    );
  };

  return (
    <div className={styles.scoreContainer}>
      {showRating && ratingTemplate}
      {showEffectivenessIndex && getEffectivenessIndexTemplate()}
    </div>
  );
};
