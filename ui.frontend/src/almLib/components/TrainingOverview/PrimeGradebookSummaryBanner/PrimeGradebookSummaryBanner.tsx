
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

export type PrimeGradebookMandatoryProgress = {
  completed: number;
  total: number;
};

export type PrimeGradebookSummaryBannerProps = {
  passingCriteriaText: string;
  showCompletionPending: boolean;
  mandatoryProgress: PrimeGradebookMandatoryProgress;
  aggregateFormatted: string;
  aggregateTooltip: string;
};

const PrimeGradebookSummaryBanner: React.FC<PrimeGradebookSummaryBannerProps> = ({
  passingCriteriaText,
  showCompletionPending,
  mandatoryProgress,
  aggregateFormatted,
  aggregateTooltip,
}) => (
  <div className={styles.summaryBanner}>
    <div className={styles.summaryTop}>
      {passingCriteriaText ? (
        <div className={styles.passingCriteria} role="status">
          <span className={styles.passingCriteriaLabel}>
            {GetTranslation('alm.overview.gradebook.passingCriteriaLabel', true)}
          </span>{' '}
          {passingCriteriaText}
        </div>
      ) : (
        <div />
      )}
      {showCompletionPending ? (
        <div className={styles.completionPendingPill} data-automationid="gradebook-completion-pending">
          <span className={styles.completionPendingIconWrap} aria-hidden="true">
            <Alert />
          </span>
          <span>{GetTranslation('alm.overview.gradebook.completionPending', true)}</span>
        </div>
      ) : null}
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
          <ALMTooltip message={aggregateTooltip} />
        </div>
        <div className={styles.metricSub}>
          {GetTranslation('alm.overview.gradebook.aggregateScoreLabel', true)}
        </div>
      </div>
    </div>
  </div>
);

export default PrimeGradebookSummaryBanner;
