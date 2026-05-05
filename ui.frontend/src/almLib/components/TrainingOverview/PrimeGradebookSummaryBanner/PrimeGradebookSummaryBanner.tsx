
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
import Alert from '@spectrum-icons/workflow/Alert';
import React from 'react';
import { GetTranslation } from '../../../utils/translationService';
import { ALMTooltip } from '../../Common/ALMTooltip';
import styles from './PrimeGradebookSummaryBanner.module.css';
import CheckmarkCircle from '@spectrum-icons/workflow/CheckmarkCircle';
import CloseCircle from '@spectrum-icons/workflow/CloseCircle';
import AlertCircle from '@spectrum-icons/workflow/Alert';

export type PrimeGradebookMandatoryProgress = {
  completed: number;
  total: number;
};

export type PrimeGradebookSummaryBannerProps = {
  passingCriteriaText: string;
  showCompletionPending: boolean;
  mandatoryProgress: PrimeGradebookMandatoryProgress;
  aggregateFormatted: string;
};


export type PrimeGradebookSummaryBannerVariant = 'NOT_STARTED' | 'PENDING' | 'FAILED' | 'PASSED';

// TODO: update this logic
export const getPrimeGradebookSummaryBannerVariant = (
  passingCriteriaText: string,
  showCompletionPending: boolean
): PrimeGradebookSummaryBannerVariant => {
  if (passingCriteriaText && showCompletionPending) {
    return 'PENDING';
  }
  if (passingCriteriaText) {
    return 'PASSED';
  }
  if (showCompletionPending) {
    return 'PENDING';
  }
  return 'PASSED';
};

const getIcon = (variant: PrimeGradebookSummaryBannerVariant) => {
  if (variant === 'PASSED') {
    return <CheckmarkCircle />;
  }
  if (variant === 'PENDING') {
    return <AlertCircle />;
  }
  if (variant === 'NOT_STARTED') {
    return null;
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
  if (variant === 'PENDING') {
    return GetTranslation('alm.overview.gradebook.completionPending', true);
  }
  if (variant === 'NOT_STARTED') {
    return GetTranslation('alm.overview.gradebook.notStarted', true);
  }
  if (variant === 'FAILED') {
    return GetTranslation('alm.overview.gradebook.failed', true);
  }
  return null;
};

const PrimeGradebookSummaryBanner: React.FC<PrimeGradebookSummaryBannerProps> = ({
  passingCriteriaText,
  showCompletionPending,
  mandatoryProgress,
  aggregateFormatted,
}) => {
  const variant = getPrimeGradebookSummaryBannerVariant(passingCriteriaText, showCompletionPending);

  return (
    <div
      className={styles.summaryBanner}
      data-variant={variant}
      data-automationid="prime-gradebook-summary-banner"
    >
      <div className={styles.summaryTop}>
        <div className={styles.passingCriteria} role="status">
          <span className={styles.passingCriteriaLabel}>
            {GetTranslation('alm.overview.gradebook.passingCriteriaLabel', true)}
          </span>{' '}
          {passingCriteriaText}
        </div>
        <div className={styles.completionPendingPill} 
          data-automationid="gradebook-completion-pending"
          data-variant={variant}
          role="status"
        >
          <span className={styles.completionPendingIconWrap} aria-hidden="true">
            {getIcon(variant)}
          </span>
          <span>{getText(variant)}</span>
        </div>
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
            <ALMTooltip message={GetTranslation('alm.overview.gradebook.aggregateScore.tooltip', true)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrimeGradebookSummaryBanner;
