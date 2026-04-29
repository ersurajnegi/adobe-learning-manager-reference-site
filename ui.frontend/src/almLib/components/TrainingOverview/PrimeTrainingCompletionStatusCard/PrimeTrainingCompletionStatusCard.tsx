/**
Copyright 2025 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the
License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { MODULE_COMPLETION_STATUS_ICON } from '../../../utils/inline_svg';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import { ALMTooltip } from '../../Common/ALMTooltip';
import type { TrainingCompletionStatusMetrics } from '../../../hooks/TrainingOverview/useTrainingCompletionStatusCard';
import styles from './PrimeTrainingCompletionStatusCard.module.css';

export type PrimeTrainingCompletionStatusCardProps = {
  metrics: TrainingCompletionStatusMetrics;
};

const PrimeTrainingCompletionStatusCard = ({ metrics }: PrimeTrainingCompletionStatusCardProps) => {
  const {
    showCard,
    mandatoryModulesCount,
    showMandatoryModulesCount,
    coreContentCompleted,
    alternateCompletedCount,
    completionTotalCount,
    showCoreContent,
    hasOptionalLoResources,
    isCourse,
    isLP,
    isCertification,
    showMinimumAggregateScoreRow,
    minimumAggregateScoreRounded,
  } = metrics;

  if (!showCard) {
    return null;
  }

  const minimumRequiredTitle = GetTranslation('alm.minimum.module.required', true);
  const completeTitle = GetTranslation('alm.catalog.card.complete.label', true);

  const getMinimumValueText = () => {
    if (isCertification) {
      return GetTranslationsReplaced(
        'alm.courses.required',
        { x: mandatoryModulesCount, y: completionTotalCount },
        true
      );
    }
    return GetTranslationsReplaced(
      'alm.modules.required',
      { x: mandatoryModulesCount, y: completionTotalCount },
      true
    );
  };

  const getCompleteValueText = () => {
    if (isCertification) {
      return GetTranslationsReplaced(
        'alm.courses.required',
        { x: coreContentCompleted, y: completionTotalCount },
        true
      );
    }
    return GetTranslationsReplaced(
      'alm.modules.completed',
      { x: coreContentCompleted, y: completionTotalCount },
      true
    );
  };

  const minimumTooltip = isCertification
    ? GetTranslationsReplaced(
        'alm.text.required.courses.tooltip',
        { x: mandatoryModulesCount, y: completionTotalCount },
        true
      )
    : hasOptionalLoResources
      ? GetTranslation('msg.info.mandatory.module.completion', true)
      : GetTranslationsReplaced(
          'alm.text.required.modules.tooltip',
          { x: mandatoryModulesCount, y: completionTotalCount },
          true
        );

  const alternateTitle = GetTranslation('alm.catalog.filter.completedViaAlternate', true);
  const alternateValueText = GetTranslationsReplaced(
    'alm.modules.completed',
    { x: alternateCompletedCount, y: completionTotalCount },
    true
  );

  const showMandatoryRow = showMandatoryModulesCount;
  const showCompleteRow = !isCertification && showCoreContent;
  const showAlternateRow = isLP && alternateCompletedCount > 0;

  if (!showMandatoryRow && !showCompleteRow && !showAlternateRow && !showMinimumAggregateScoreRow) {
    return null;
  }

  const minimumValueText = getMinimumValueText();
  const completeValueText = getCompleteValueText();
  const minimumAggregateLabel = GetTranslation(
    'alm.overview.completion.minimumAggregateScore.label',
    true
  );
  const minimumAggregateValueText =
    showMinimumAggregateScoreRow && minimumAggregateScoreRounded !== null
      ? GetTranslationsReplaced(
          'alm.overview.completion.minimumAggregateScore.value',
          { score: minimumAggregateScoreRounded },
          true
        )
      : '';
  const minimumAggregateTooltip =
    showMinimumAggregateScoreRow && minimumAggregateScoreRounded !== null
      ? GetTranslationsReplaced(
          'alm.overview.gradebook.minimumAggregateScore',
          { score: minimumAggregateScoreRounded },
          true
        )
      : '';

  return (
    <div className={styles.card} data-automationid="prime-training-completion-status-card">
      <div className={styles.header}>
        <div className={styles.headerIcon}>{MODULE_COMPLETION_STATUS_ICON()}</div>
        <div className={styles.title} data-automationid={GetTranslation('alm.module.completion.status')}>
          {GetTranslation('alm.module.completion.status', true)}
        </div>
      </div>

      {showMandatoryRow && (
        <div className={styles.section}>
          <div className={styles.label} data-automationid={minimumRequiredTitle}>
            {minimumRequiredTitle}
          </div>
          <div className={styles.valueRow}>
            <span className={styles.value} data-automationid={minimumValueText}>
              {minimumValueText}
            </span>
            <ALMTooltip message={minimumTooltip} />
          </div>
        </div>
      )}

      {showMinimumAggregateScoreRow && (
        <div className={styles.section}>
          <div className={styles.label} data-automationid={minimumAggregateLabel}>
            {minimumAggregateLabel}
          </div>
          <div className={styles.valueRow}>
            <span className={styles.value} data-automationid={minimumAggregateValueText}>
              {minimumAggregateValueText}
            </span>
            <ALMTooltip message={minimumAggregateTooltip} />
          </div>
        </div>
      )}

      {showCompleteRow && (
        <div className={styles.section}>
          <div className={styles.label} data-automationid={completeTitle}>
            {completeTitle}
          </div>
          <div className={styles.valueRow}>
            <span className={styles.value} data-automationid={completeValueText}>
              {completeValueText}
            </span>
          </div>
        </div>
      )}

      {showAlternateRow && (
        <div className={styles.section}>
          <div className={styles.label} data-automationid={alternateTitle}>
            {alternateTitle}
          </div>
          <div className={styles.valueRow}>
            <span className={styles.value} data-automationid={alternateValueText}>
              {alternateValueText}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default PrimeTrainingCompletionStatusCard;
