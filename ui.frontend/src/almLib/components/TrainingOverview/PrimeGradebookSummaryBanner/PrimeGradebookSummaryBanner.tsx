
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
import AlertCircle from '@spectrum-icons/workflow/AlertCircle';
import CheckmarkCircle from '@spectrum-icons/workflow/CheckmarkCircle';
import CloseCircle from '@spectrum-icons/workflow/CloseCircle';
import Info from '@spectrum-icons/workflow/Info';
import React from 'react';
import { GradebookSummaryState } from '../../../utils/gradebookUtils';
import { GetTranslation } from '../../../utils/translationService';
import styles from './PrimeGradebookSummaryBanner.module.css';

export type PrimeGradebookMandatoryProgress = {
  completed: number;
  total: number;
};

export type PrimeGradebookSummaryBannerProps = {
  passingCriteriaText: string;
  summaryState: GradebookSummaryState;
  mandatoryProgress: PrimeGradebookMandatoryProgress;
  aggregateFormatted: string;
};

/** Banner `data-variant` / pill styling — aligned with {@link GradebookSummaryState}. */
export type PrimeGradebookSummaryBannerVariant = GradebookSummaryState;

export const getPrimeGradebookSummaryBannerVariant = (
  summaryState: GradebookSummaryState
): PrimeGradebookSummaryBannerVariant => summaryState;

const getIcon = (variant: PrimeGradebookSummaryBannerVariant) => {
  if (variant === 'PASSED') {
    return <CheckmarkCircle />;
  }
  if (variant === 'PENDING' || variant === 'IN_PROGRESS') {
    return <AlertCircle />;
  }
  if (variant === 'FAILED') {
    return <CloseCircle />;
  }
  return null;
};

const getText = (variant: PrimeGradebookSummaryBannerVariant) => {
  if (variant === 'PASSED') {
    return GetTranslation('alm.overview.gradebook.passed', true);
  }
  if (variant === 'PENDING' || variant === 'IN_PROGRESS') {
    return GetTranslation('alm.overview.gradebook.completionPending', true);
  }
  if (variant === 'FAILED') {
    return GetTranslation('alm.overview.gradebook.failed', true);
  }
  return null;
};

const GradebookAggregateTooltip: React.FC = () => (
  <span className={styles.aggregateTooltipWrap}>
    <button
      type="button"
      className={styles.aggregateInfoBtn}
      aria-label={GetTranslation('alm.overview.gradebook.aggregateScore.infoAria', true)}
      data-automationid="gradebook-aggregate-info-btn"
    >
      <Info aria-hidden="true" />
    </button>
    <span className={styles.aggregateTooltipPanel} role="tooltip">
      <span className={styles.aggregateTooltipPara}>
        {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara1', true)}
      </span>
      <span className={styles.aggregateTooltipPara}>
        {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara2', true)}
      </span>
    </span>
  </span>
);

const PrimeGradebookSummaryBanner: React.FC<PrimeGradebookSummaryBannerProps> = ({
  passingCriteriaText,
  summaryState,
  mandatoryProgress,
  aggregateFormatted,
}) => {
  const variant = getPrimeGradebookSummaryBannerVariant(summaryState);

  return (
    <div
      className={styles.summaryBanner}
      data-variant={variant}
      data-automationid="prime-gradebook-summary-banner"
    >
      <div className={styles.summaryTop}>
        {passingCriteriaText ? (
          <div className={styles.passingCriteria} role="status">
            <span className={styles.passingCriteriaLabel}>
              {GetTranslation('alm.overview.gradebook.passingCriteriaLabel', true)}
            </span>{' '}
            {passingCriteriaText}
          </div>
        ) : (
          <div className={styles.passingCriteriaSpacer} aria-hidden="true" />
        )}
        {variant !== 'NOT_ENROLLED' && (
          <div
            className={styles.completionPendingPill}
            data-automationid="gradebook-completion-pending"
            data-variant={variant}
            role="status"
          >
            <span className={styles.completionPendingIconWrap} aria-hidden="true">
              {getIcon(variant)}
            </span>
            <span>{getText(variant)}</span>
          </div>
        )}
      </div>
      <div className={styles.summaryMetrics}>
        <div className={styles.metricBlock}>
          <div className={styles.metricValue} data-automationid="gradebook-mandatory-progress">
            {mandatoryProgress.total > 0
              ? `${mandatoryProgress.completed}/${mandatoryProgress.total}`
              : GetTranslation('alm.overview.gradebook.scoreDash', true)}
          </div>
          <div className={styles.metricSub}>
            {GetTranslation('alm.overview.gradebook.requiredModulesProgress', true)}
          </div>
        </div>
        <div className={styles.metricDivider} aria-hidden="true" />
        <div className={styles.metricBlock}>
          <div className={styles.metricValueWithInfo}>
            <span data-automationid="gradebook-aggregate-banner">{aggregateFormatted}</span>
          </div>
          <div className={styles.metricSub}>
            {GetTranslation('alm.overview.gradebook.footer.aggregateScore', true)}
            <GradebookAggregateTooltip />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrimeGradebookSummaryBanner;
