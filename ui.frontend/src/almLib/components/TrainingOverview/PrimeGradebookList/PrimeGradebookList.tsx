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
import React, { useMemo } from 'react';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
  PrimeLocalizationMetadata,
} from '../../../models/PrimeModels';
import { CHECKLIST, COMPLETED, ENGLISH_LOCALE } from '../../../utils/constants';
import { getEnrollment } from '../../../utils/hooks';
import { checkIsEnrolled } from '../../../utils/overview';
import {
  getPreferredLocalizedMetadata,
  GetTranslation,
  GetTranslationsReplaced,
  formatMap,
} from '../../../utils/translationService';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import styles from './PrimeGradebookList.module.css';
import {
  formatGradebookPercent,
  getModuleGradebookWeight,
  getModuleScorePercent,
  getWeightedContributionPercent,
  sumWeightedGradebookContributions,
} from '../../../utils/gradebookUtils';
import { ALMTooltip } from '../../Common/ALMTooltip';

const capitalizeFirstChar = (value: string) =>
  value.toLowerCase().charAt(0).toUpperCase() + value.toLowerCase().slice(1);

const getModuleFormatLabel = (loResource: PrimeLearningObjectResource): string => {
  if (!loResource.resourceType || !formatMap[loResource.resourceType]) {
    return '';
  }
  const key =
    loResource.resourceSubType !== CHECKLIST
      ? formatMap[loResource.resourceType]
      : formatMap[capitalizeFirstChar(loResource.resourceSubType)];
  return GetTranslation(String(key), true);
};

const getGradeForResource = (
  grades: PrimeLearningObjectResourceGrade[] | undefined,
  loResourceId: string
): PrimeLearningObjectResourceGrade | undefined =>
  grades?.filter(g => g.id.search(loResourceId) !== -1)[0];

const GradebookModuleRow: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResource: PrimeLearningObjectResource;
}> = ({ training, trainingInstance, loResource }) => {
  const { user } = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  const meta = getPreferredLocalizedMetadata(
    loResource.localizedMetadata,
    contentLocale
  ) as PrimeLocalizationMetadata;

  const enrollment = getEnrollment(training, trainingInstance);
  const isEnrolled = checkIsEnrolled(enrollment);

  const loResourceGrade = getGradeForResource(enrollment?.loResourceGrades, loResource.id);

  const numericWeight = getModuleGradebookWeight(loResource);
  const weightLabel =
    numericWeight !== null && numericWeight > 0
      ? GetTranslationsReplaced(
          'alm.overview.weightage.percentValue',
          { percent: Math.round(numericWeight) },
          true
        )
      : GetTranslation('alm.overview.weightage.none', true);

  let statusPillClass = styles.statusPillNeutral;
  let statusLabel = '';
  if (!isEnrolled) {
    statusLabel = GetTranslation('alm.overview.gradebook.notStarted', true);
    statusPillClass = styles.statusPillNeutral;
  } else if (loResourceGrade?.completed) {
    if (loResourceGrade.hasPassed) {
      statusLabel = GetTranslation('alm.overview.gradebook.completed', true);
      statusPillClass = styles.statusPillSuccess;
    } else {
      statusLabel = GetTranslation('alm.overview.gradebook.failed', true);
      statusPillClass = styles.statusPillDanger;
    }
  } else if (loResourceGrade?.dateStarted) {
    statusLabel = GetTranslation('alm.overview.gradebook.inProgress', true);
    statusPillClass = styles.statusPillInProgress;
  } else {
    statusLabel = GetTranslation('alm.overview.gradebook.notStarted', true);
    statusPillClass = styles.statusPillNeutral;
  }

  const scorePercent = getModuleScorePercent(loResourceGrade);
  const hasNumericScore =
    isEnrolled && loResourceGrade && typeof loResourceGrade.score === 'number' && scorePercent !== null;
  const maxScore = loResourceGrade?.maxScore;
  const hasScoreFraction =
    hasNumericScore && typeof maxScore === 'number' && !Number.isNaN(maxScore) && maxScore > 0;

  const scorePrimary = hasNumericScore
    ? GetTranslationsReplaced(
        'alm.overview.gradebook.scorePercentLine',
        { percent: Math.round(scorePercent!) },
        true
      )
    : null;
  const scoreSecondary =
    hasScoreFraction && loResourceGrade
      ? GetTranslationsReplaced(
          'alm.overview.gradebook.scoreParenFraction',
          { score: loResourceGrade.score, max: maxScore },
          true
        )
      : null;

  const contribution = getWeightedContributionPercent(numericWeight, scorePercent);
  const contributionLabel =
    contribution !== null ? formatGradebookPercent(contribution) : GetTranslation('alm.overview.gradebook.scoreDash', true);

  const title = meta?.name ?? '';
  const typeSubtitle = getModuleFormatLabel(loResource);

  return (
    <tr className={styles.row} data-automationid={`gradebook-row-${loResource.id}`}>
      <td className={styles.cellModule}>
        <div className={styles.moduleTitle} title={title}>
          {title}
        </div>
        <div className={styles.moduleMeta}>
          {typeSubtitle ? <span className={styles.moduleType}>{typeSubtitle}</span> : null}
          {typeSubtitle ? (
            <span className={styles.moduleMetaSep} aria-hidden="true">
              ·
            </span>
          ) : null}
          {loResource.mandatory ? (
            <span className={styles.pillRequired} data-automationid={`gradebook-required-${loResource.id}`}>
              {GetTranslation('alm.overview.section.required', true)}
            </span>
          ) : (
            <span className={styles.optionalInline} data-automationid={`gradebook-optional-${loResource.id}`}>
              {GetTranslation('alm.overview.section.optional', true)}
            </span>
          )}
        </div>
      </td>
      <td className={styles.cellStatus}>
        <span
          className={`${styles.statusPill} ${statusPillClass}`}
          data-automationid={`gradebook-status-${loResource.id}`}
        >
          {statusLabel}
        </span>
      </td>
      <td className={`${styles.cellWeight} ${styles.cellNumeric}`}>
        <span data-automationid={`gradebook-weight-${loResource.id}`}>{weightLabel}</span>
      </td>
      <td className={`${styles.cellScore} ${styles.cellNumeric}`}>
        {scorePrimary ? (
          <div className={styles.scoreStack}>
            <span className={styles.scorePrimary} data-automationid={`gradebook-score-${loResource.id}`}>
              {scorePrimary}
            </span>
            {scoreSecondary ? <span className={styles.scoreSecondary}>{scoreSecondary}</span> : null}
          </div>
        ) : (
          <span className={styles.scoreDash} data-automationid={`gradebook-score-${loResource.id}`}>
            {GetTranslation('alm.overview.gradebook.scoreDash', true)}
          </span>
        )}
      </td>
      <td className={`${styles.cellContribution} ${styles.cellNumeric}`}>
        <span data-automationid={`gradebook-contribution-${loResource.id}`}>{contributionLabel}</span>
      </td>
    </tr>
  );
};

const PrimeGradebookList: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResources: PrimeLearningObjectResource[];
  /** course.gradebookPassingScore — minimum aggregate score for the course. */
  gradebookPassingScore?: number | null;
}> = props => {
  const { training, trainingInstance, loResources, gradebookPassingScore } = props;

  const enrollment = useMemo(
    () => getEnrollment(training, trainingInstance),
    [training, trainingInstance]
  );
  const isEnrolled = checkIsEnrolled(enrollment);

  const getGrade = useMemo(
    () => (loResourceId: string) => getGradeForResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const aggregatePercent = useMemo(
    () => sumWeightedGradebookContributions(loResources, getGrade),
    [loResources, getGrade]
  );

  const mandatoryProgress = useMemo(() => {
    const mandatory = loResources.filter(r => r.mandatory);
    const completed = mandatory.filter(r => {
      const g = getGrade(r.id);
      return g?.completed === true && g?.hasPassed === true;
    });
    return { completed: completed.length, total: mandatory.length };
  }, [loResources, getGrade]);

  const passingCriteriaText = useMemo(() => {
    const parts: string[] = [];
    if (training.hasOptionalLoResources && training.loResourceCompletionCount > 0) {
      parts.push(
        GetTranslationsReplaced(
          'alm.overview.gradebook.passingCriteriaCompleteAny',
          { count: training.loResourceCompletionCount },
          true
        )
      );
    }
    if (typeof gradebookPassingScore === 'number' && !Number.isNaN(gradebookPassingScore)) {
      parts.push(
        GetTranslationsReplaced(
          'alm.overview.gradebook.passingCriteriaMinimumAggregateShort',
          { score: Math.round(gradebookPassingScore) },
          true
        )
      );
    }
    if (!parts.length) {
      return '';
    }
    return parts.join(GetTranslation('alm.overview.gradebook.passingCriteriaJoiner', true));
  }, [training.hasOptionalLoResources, training.loResourceCompletionCount, gradebookPassingScore]);

  const showCompletionPending = isEnrolled && enrollment?.state !== COMPLETED;

  const aggregateFormatted = formatGradebookPercent(aggregatePercent);

  if (!loResources?.length) {
    return (
      <div className={styles.empty}>{GetTranslation('alm.overview.no.modules', true)}</div>
    );
  }

  const contributionHeaderTooltip = GetTranslation('alm.overview.gradebook.contribution.tooltip', true);
  const aggregateTooltip = GetTranslation('alm.overview.gradebook.aggregateScore.tooltip', true);

  return (
    <div data-automationid="prime-gradebook-container" className={styles.root}>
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

      <div className={styles.tableScroll}>
        <table
          className={styles.table}
          data-automationid="prime-gradebook-module-list"
          aria-label={GetTranslation('alm.text.gradebook', true)}
        >
          <thead>
            <tr>
              <th scope="col" className={styles.thModule}>
                {GetTranslation('alm.overview.gradebook.column.module', true)}
              </th>
              <th scope="col" className={styles.thStatus}>
                {GetTranslation('alm.overview.gradebook.column.status', true)}
              </th>
              <th scope="col" className={`${styles.thNumeric} ${styles.cellWeight}`}>
                {GetTranslation('alm.overview.gradebook.column.weightage', true)}
              </th>
              <th scope="col" className={`${styles.thNumeric} ${styles.cellScore}`}>
                {GetTranslation('alm.overview.gradebook.column.score', true)}
              </th>
              <th
                scope="col"
                className={`${styles.thNumeric} ${styles.cellContribution} ${styles.thContribution}`}
              >
                <span className={styles.thContributionInner}>
                  {GetTranslation('alm.overview.gradebook.column.contribution', true)}
                  <ALMTooltip message={contributionHeaderTooltip} />
                </span>
              </th>
            </tr>
          </thead>
          <tbody>
            {loResources.map(loResource => (
              <GradebookModuleRow
                key={`gradebook-${loResource.id}`}
                training={training}
                trainingInstance={trainingInstance}
                loResource={loResource}
              />
            ))}
          </tbody>
          <tfoot>
            <tr className={styles.footerRow}>
              <td colSpan={4} className={styles.footerLabel}>
                {GetTranslation('alm.overview.gradebook.footer.aggregateScore', true)}
              </td>
              <td className={`${styles.cellContribution} ${styles.cellNumeric} ${styles.footerAggregate}`}>
                <span data-automationid="gradebook-footer-aggregate">{aggregateFormatted}</span>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
};

export default PrimeGradebookList;
