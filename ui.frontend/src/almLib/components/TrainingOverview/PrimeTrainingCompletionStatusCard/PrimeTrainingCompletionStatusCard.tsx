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
import { formatGradebookPercent } from '../../../utils/gradebookUtils';
import { ALMTooltip } from '../../Common/ALMTooltip';
import type { TrainingCompletionStatusMetrics } from '../../../hooks/TrainingOverview/useTrainingCompletionStatusCard';
import styles from './PrimeTrainingCompletionStatusCard.module.css';

export type PrimeTrainingCompletionStatusCardVariant = 'default' | 'comparison';

export type PrimeTrainingCompletionStatusCardProps = {
  metrics: TrainingCompletionStatusMetrics;
  /**
   * `default` — stacked sections (original).
   * `comparison` — side‑by‑side minimum vs current with progress bars (course / LP).
   */
  variant?: PrimeTrainingCompletionStatusCardVariant;
};

const clampPercent = (value: number) => Math.max(0, Math.min(100, value));

const PrimeTrainingCompletionStatusCard = ({
  metrics,
  variant = 'default',
}: PrimeTrainingCompletionStatusCardProps) => {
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
    currentAggregatePercent,
  } = metrics;

  if (!showCard) {
    return null;
  }

  const minimumRequiredTitle = GetTranslation('alm.minimum.module.required', true);
  const completeTitle = GetTranslation('alm.catalog.card.complete.label', true);
  const currentStatusSectionTitle = GetTranslation('alm.overview.completion.currentStatus.label', true);
  const scoreDash = GetTranslation('alm.overview.gradebook.scoreDash', true);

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

  const aggregateScoreTooltip = GetTranslation('alm.overview.gradebook.aggregateScore.tooltip', true);

  const moduleTotal = Math.max(0, completionTotalCount);
  const minModuleProgressPct =
    moduleTotal > 0 ? clampPercent((mandatoryModulesCount / moduleTotal) * 100) : 0;
  const currentModuleProgressPct =
    moduleTotal > 0 ? clampPercent((coreContentCompleted / moduleTotal) * 100) : 0;
  const modulesBehindMinimum =
    showMandatoryRow && showCompleteRow && coreContentCompleted < mandatoryModulesCount;

  const minAggregateProgressPct =
    showMinimumAggregateScoreRow && minimumAggregateScoreRounded !== null
      ? clampPercent(minimumAggregateScoreRounded)
      : 0;
  const currentAggregateNumeric =
    isCourse && currentAggregatePercent !== null ? currentAggregatePercent : null;
  const currentAggregateProgressPct =
    currentAggregateNumeric !== null ? clampPercent(currentAggregateNumeric) : 0;
  const currentAggregateValueText =
    showMinimumAggregateScoreRow && isCourse
      ? currentAggregateNumeric !== null
        ? formatGradebookPercent(currentAggregateNumeric)
        : scoreDash
      : '';
  const aggregateBehindMinimum =
    showMinimumAggregateScoreRow &&
    minimumAggregateScoreRounded !== null &&
    currentAggregateNumeric !== null &&
    currentAggregateNumeric < minimumAggregateScoreRounded;

  const renderProgressBar = (
    percent: number,
    options: { ariaLabel: string; caution?: boolean }
  ) => (
    <div
      className={styles.progressTrack}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(percent)}
      aria-label={options.ariaLabel}
    >
      <div
        className={`${styles.progressFill} ${options.caution ? styles.progressFillCaution : ''}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );

  if (variant === 'comparison') {
    const alternateOnlyComparison =
      !showMandatoryRow && !showCompleteRow && !showMinimumAggregateScoreRow && showAlternateRow;

    if (alternateOnlyComparison) {
      return (
        <div
          className={`${styles.card} ${styles.cardComparison}`}
          data-automationid="prime-training-completion-status-card"
          data-variant="comparison"
        >
          <div className={styles.header}>
            <div className={styles.headerIcon}>{MODULE_COMPLETION_STATUS_ICON()}</div>
            <div className={styles.title} data-automationid={GetTranslation('alm.module.completion.status')}>
              {GetTranslation('alm.module.completion.status', true)}
            </div>
          </div>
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
        </div>
      );
    }

    return (
      <div
        className={`${styles.card} ${styles.cardComparison}`}
        data-automationid="prime-training-completion-status-card"
        data-variant="comparison"
      >
        <div className={styles.header}>
          <div className={styles.headerIcon}>{MODULE_COMPLETION_STATUS_ICON()}</div>
          <div className={styles.title} data-automationid={GetTranslation('alm.module.completion.status')}>
            {GetTranslation('alm.module.completion.status', true)}
          </div>
        </div>

        <div className={styles.comparisonGrid}>
          <div className={styles.comparisonColumn}>
            <div className={styles.columnHeading} data-automationid={minimumRequiredTitle}>
              {minimumRequiredTitle}
            </div>

            {showMandatoryRow && (
              <div className={styles.comparisonMetric}>
                <div className={styles.valueRow}>
                  <span className={styles.value} data-automationid={minimumValueText}>
                    {minimumValueText}
                  </span>
                  <ALMTooltip message={minimumTooltip} />
                </div>
                {renderProgressBar(minModuleProgressPct, {
                  ariaLabel: minimumValueText,
                })}
              </div>
            )}

            {showMinimumAggregateScoreRow && minimumAggregateScoreRounded !== null && (
              <div className={styles.comparisonMetric}>
                <div className={styles.label} data-automationid={minimumAggregateLabel}>
                  {minimumAggregateLabel}
                </div>
                <div className={styles.valueRow}>
                  <span className={styles.value} data-automationid={minimumAggregateValueText}>
                    {minimumAggregateValueText}
                  </span>
                  <ALMTooltip message={minimumAggregateTooltip} />
                </div>
                {renderProgressBar(minAggregateProgressPct, {
                  ariaLabel: minimumAggregateValueText,
                })}
              </div>
            )}
          </div>

          <div className={styles.comparisonColumn}>
            <div className={styles.columnHeading} data-automationid={currentStatusSectionTitle}>
              {currentStatusSectionTitle}
            </div>

            {showCompleteRow && (
              <div className={styles.comparisonMetric}>
                <div className={styles.valueRow}>
                  <span className={styles.value} data-automationid={completeValueText}>
                    {completeValueText}
                  </span>
                </div>
                {renderProgressBar(currentModuleProgressPct, {
                  ariaLabel: completeValueText,
                  caution: modulesBehindMinimum,
                })}
              </div>
            )}

            {showMinimumAggregateScoreRow && isCourse && (
              <div className={styles.comparisonMetric}>
                <div className={styles.label} data-automationid={minimumAggregateLabel}>
                  {minimumAggregateLabel}
                </div>
                <div className={styles.valueRow}>
                  <span className={styles.value} data-automationid={currentAggregateValueText}>
                    {currentAggregateValueText}
                  </span>
                  {currentAggregateNumeric !== null ? (
                    <ALMTooltip message={aggregateScoreTooltip} />
                  ) : null}
                </div>
                {currentAggregateNumeric !== null
                  ? renderProgressBar(currentAggregateProgressPct, {
                      ariaLabel: currentAggregateValueText,
                      caution: aggregateBehindMinimum,
                    })
                  : null}
              </div>
            )}

            {!showCompleteRow && !showMinimumAggregateScoreRow ? (
              <div className={styles.comparisonEmpty} data-automationid="completion-status-no-current">
                {scoreDash}
              </div>
            ) : null}
          </div>
        </div>

        {showAlternateRow && (
          <div className={styles.sectionAlternate}>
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
  }

  return (
    <div className={styles.card} data-automationid="prime-training-completion-status-card" data-variant="default">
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
