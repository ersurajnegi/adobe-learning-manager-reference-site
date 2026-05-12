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
import { ContextualHelp, Link } from '@adobe/react-spectrum';
import AlertCircle from '@spectrum-icons/workflow/AlertCircle';
import CheckmarkCircle from '@spectrum-icons/workflow/CheckmarkCircle';
import CloseCircle from '@spectrum-icons/workflow/CloseCircle';
import React from 'react';
import { GradebookSummaryState } from '../../../utils/gradebookUtils';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import styles from './PrimeTrainingGradebookSummary.module.css';

export type PrimeGradebookMandatoryProgress = {
  completed: number;
  total: number;
};

export type PrimeTrainingGradebookSummaryProps = {
  passingCriteriaText: string;
  summaryState: GradebookSummaryState;
  mandatoryProgress: PrimeGradebookMandatoryProgress;
  aggregateFormatted: string;
  gradebookPassingScore?: number | null;
};

export type PrimeTrainingGradebookSummaryVariant = GradebookSummaryState;

export const getPrimeTrainingGradebookSummaryVariant = (
  summaryState: GradebookSummaryState
): PrimeTrainingGradebookSummaryVariant => summaryState;

const VARIANT_ICON_MAP: Partial<Record<PrimeTrainingGradebookSummaryVariant, React.ReactElement>> = {
  PASSED: <CheckmarkCircle />,
  PENDING: <AlertCircle />,
  IN_PROGRESS: <AlertCircle />,
  FAILED: <CloseCircle />,
};

const VARIANT_TEXT_KEY_MAP: Partial<Record<PrimeTrainingGradebookSummaryVariant, string>> = {
  PASSED: 'alm.overview.gradebook.passed',
  NOT_STARTED: 'alm.overview.gradebook.notStarted',
  PENDING: 'alm.overview.gradebook.completionPending',
  IN_PROGRESS: 'alm.overview.gradebook.completionPending',
  FAILED: 'alm.overview.gradebook.failed',
};

const getIcon = (variant: PrimeTrainingGradebookSummaryVariant) => VARIANT_ICON_MAP[variant] ?? null;

const getText = (variant: PrimeTrainingGradebookSummaryVariant) => {
  const key = VARIANT_TEXT_KEY_MAP[variant];
  return key ? GetTranslation(key, true) : null;
};

const GradebookAggregateTooltip: React.FC = () => (
  <span className={styles.aggregateTooltipWrap}>
    <ContextualHelp
      variant="info"
      placement="bottom start"
      aria-label={GetTranslation('alm.overview.gradebook.aggregateScore.infoAria', true)}
      data-automationid="gradebook-aggregate-info-btn"
      UNSAFE_className={styles.aggregateInfoBtn}
    >
      <div className={styles.aggregatePopoverSurface}>
        <p className={styles.aggregateTooltipPara}>
          {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara1', true)}
        </p>
        <p className={styles.aggregateTooltipPara}>
          {GetTranslation('alm.overview.gradebook.aggregateScore.tooltipPara2', true)}
        </p>

        {/* TODO: Update the link href */}
        <Link href="" rel="noopener noreferrer">
          {GetTranslation('alm.text.learnMore', true)}
        </Link>
      </div>
    </ContextualHelp>
  </span>
);

const PrimeTrainingGradebookSummary: React.FC<PrimeTrainingGradebookSummaryProps> = ({
  passingCriteriaText,
  summaryState,
  mandatoryProgress,
  aggregateFormatted,
  gradebookPassingScore,
}) => {
  const variant = getPrimeTrainingGradebookSummaryVariant(summaryState);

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
            {gradebookPassingScore !== null && gradebookPassingScore !== undefined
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

export default PrimeTrainingGradebookSummary;
