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
import { ContextualHelp } from '@adobe/react-spectrum';
import AlertCircle from '@spectrum-icons/workflow/AlertCircle';
import CheckmarkCircle from '@spectrum-icons/workflow/CheckmarkCircle';
import CloseCircle from '@spectrum-icons/workflow/CloseCircle';
import React from 'react';
import { GradebookSummaryState } from '../../../utils/gradebookUtils';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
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
  gradebookPassingScore?: number | null;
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
  if (variant === 'NOT_STARTED' || variant === 'PENDING' || variant === 'IN_PROGRESS') {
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
  if (variant === 'NOT_STARTED') {
    return GetTranslation('alm.overview.gradebook.notStarted', true);
  }
  if (variant === 'PENDING' || variant === 'IN_PROGRESS') {
    return GetTranslation('alm.overview.gradebook.completionPending', true);
  }
  if (variant === 'FAILED') {
    return GetTranslation('alm.overview.gradebook.failed', true);
  }
  return null;
};

const GradebookAggregateTooltip: React.FC = () => {
  const infoAria = GetTranslation('alm.overview.gradebook.aggregateScore.infoAria', true);
  const para1 = GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara1', true);
  const para2 = GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara2', true);
  return (
    <span className={styles.aggregateTooltipWrap}>
      <ContextualHelp
        variant="info"
        placement="bottom start"
        aria-label={infoAria}
        data-automationid="gradebook-aggregate-info-btn"
        UNSAFE_className={styles.aggregateInfoBtn}
      >
        <div className={styles.aggregatePopoverSurface}>
          <p className={styles.aggregateTooltipPara}>{para1}</p>
          <p className={styles.aggregateTooltipPara}>{para2}</p>
        </div>
      </ContextualHelp>
    </span>
  );
};

const PrimeGradebookSummaryBanner: React.FC<PrimeGradebookSummaryBannerProps> = ({
  passingCriteriaText,
  summaryState,
  mandatoryProgress,
  aggregateFormatted,
  gradebookPassingScore,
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
            {gradebookPassingScore != null
              ? `${GetTranslation('alm.overview.gradebook.passingCriteriaJoiner', true)}${GetTranslationsReplaced(
                  'alm.overview.gradebook.passingCriteriaMinimumAggregateShort',
                  { score: Math.round(gradebookPassingScore) },
                  true
                )}`
              : ''}
          </div>
        ) : (
          <div className={styles.passingCriteriaSpacer} aria-hidden="true" />
        )}
        {variant !== 'NOT_STARTED' && (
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
