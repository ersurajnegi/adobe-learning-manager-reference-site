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
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeLocalizationMetadata,
} from '../../../models/PrimeModels';
import { CHECKLIST, ENGLISH_LOCALE } from '../../../utils/constants';
import { getEnrollment } from '../../../utils/hooks';
import { checkIsEnrolled } from '../../../utils/overview';
import {
  formatGradebookPercent,
  getGradeFormLoResource,
  getModuleGradebookWeight,
  getModuleScorePercent,
  getWeightedContributionPercent,
} from '../../../utils/gradebookUtils';
import {
  getPreferredLocalizedMetadata,
  GetTranslation,
  GetTranslationsReplaced,
  formatMap,
} from '../../../utils/translationService';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import { ALMTooltip } from '../../Common/ALMTooltip';
import styles from './PrimeGradebookModuleTable.module.css';

const capitalizeFirstChar = (value: string) =>
  value.toLowerCase().charAt(0).toUpperCase() + value.toLowerCase().slice(1);

const getModuleStatusPill = (
  isEnrolled: boolean,
  loResourceGrade: ReturnType<typeof getGradeFormLoResource>
): { statusLabel: string; statusPillClass: string } => {
  if (!isEnrolled) {
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.notStarted', true),
      statusPillClass: styles.statusPillNeutral,
    };
  }
  if (loResourceGrade?.completed) {
    if (loResourceGrade.hasPassed) {
      return {
        statusLabel: GetTranslation('alm.overview.gradebook.completed', true),
        statusPillClass: styles.statusPillSuccess,
      };
    }
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.failed', true),
      statusPillClass: styles.statusPillDanger,
    };
  }
  if (loResourceGrade?.dateStarted) {
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.inProgress', true),
      statusPillClass: styles.statusPillInProgress,
    };
  }
  return {
    statusLabel: GetTranslation('alm.overview.gradebook.notStarted', true),
    statusPillClass: styles.statusPillNeutral,
  };
};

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

const GradebookModuleRow: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResource: PrimeLearningObjectResource;
  contentLocale: string;
  allModulesMandatory: boolean;
}> = ({ training, trainingInstance, loResource, contentLocale, allModulesMandatory }) => {
  const meta = getPreferredLocalizedMetadata(
    loResource.localizedMetadata,
    contentLocale
  ) as PrimeLocalizationMetadata;

  const enrollment = getEnrollment(training, trainingInstance);
  const isEnrolled = checkIsEnrolled(enrollment);

  const loResourceGrade = getGradeFormLoResource(enrollment?.loResourceGrades, loResource.id);

  const numericWeight = getModuleGradebookWeight(loResource);
  const weightLabel =
    numericWeight !== null && numericWeight > 0
      ? GetTranslationsReplaced(
          'alm.overview.weightage.percentValue',
          { percent: Math.round(numericWeight) },
          true
        )
      : GetTranslation('alm.overview.weightage.none', true);

  const { statusLabel, statusPillClass } = getModuleStatusPill(isEnrolled, loResourceGrade);

  const scorePercent = getModuleScorePercent(loResourceGrade);
  const maxScore = loResourceGrade?.maxScore;

  const scorePrimary =
    scorePercent !== null && !Number.isNaN(scorePercent)
      ? GetTranslationsReplaced(
          'alm.overview.gradebook.scorePercentLine',
          { percent: Math.round(scorePercent) },
          true
        )
      : null;

  const scoreSecondary =
    loResourceGrade && typeof maxScore === 'number' && maxScore > 0
      ? GetTranslationsReplaced(
          'alm.overview.gradebook.scoreParenFraction',
          { score: loResourceGrade.score, max: maxScore },
          true
        )
      : null;

  const contribution = getWeightedContributionPercent(numericWeight, scorePercent);
  const contributionLabel =
    contribution !== null
      ? formatGradebookPercent(contribution)
      : GetTranslation('alm.overview.gradebook.scoreDash', true);

  const title = meta?.name ?? '';
  const typeSubtitle = getModuleFormatLabel(loResource);
  const moduleScoring = loResource.multipleAttempt?.moduleScoring;

  const isMandatory = allModulesMandatory ? true : loResource.mandatory;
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
          {isMandatory ? (
            <span
              className={styles.pillRequired}
              data-automationid={`gradebook-required-${loResource.id}`}
            >
              {GetTranslation('alm.overview.section.required', true)}
            </span>
          ) : (
            <span
              className={styles.optionalInline}
              data-automationid={`gradebook-optional-${loResource.id}`}
            >
              {GetTranslation('alm.overview.section.optional', true)}
            </span>
          )}
          {moduleScoring ? (
            <>
              <span className={styles.moduleMetaSep} aria-hidden="true">
                ·
              </span>
              <span
                className={styles.moduleScoringLabel}
                data-automationid={`gradebook-scoring-${loResource.id}`}
              >
                {moduleScoring === 'HIGHEST'
                  ? GetTranslation('alm.overview.moduleScoring.highest', true)
                  : GetTranslation('alm.overview.moduleScoring.latest', true)}
              </span>
            </>
          ) : null}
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
        {scorePrimary !== null ? (
          <div className={styles.scoreStack}>
            <span
              className={styles.scorePrimary}
              data-automationid={`gradebook-score-${loResource.id}`}
            >
              {scorePrimary}
            </span>
            {scoreSecondary ? (
              <span className={styles.scoreSecondary}>{scoreSecondary}</span>
            ) : null}
          </div>
        ) : (
          <span className={styles.scoreDash} data-automationid={`gradebook-score-${loResource.id}`}>
            {GetTranslation('alm.overview.gradebook.scoreDash', true)}
          </span>
        )}
      </td>
      <td className={`${styles.cellContribution} ${styles.cellNumeric}`}>
        <span data-automationid={`gradebook-contribution-${loResource.id}`}>
          {contributionLabel}
        </span>
      </td>
    </tr>
  );
};

export type PrimeGradebookModuleTableProps = {
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResources: PrimeLearningObjectResource[];
  aggregateFormatted: string;
  allModulesMandatory: boolean;
};

const PrimeGradebookModuleTable: React.FC<PrimeGradebookModuleTableProps> = ({
  training,
  trainingInstance,
  loResources,
  aggregateFormatted,
  allModulesMandatory,
}) => {
  const { user } = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  const contributionHeaderTooltip = GetTranslation(
    'alm.overview.gradebook.contribution.tooltip',
    true
  );
  return (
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
              {GetTranslation('alm.overview.gradebook.column.contribution', true)}
              <ALMTooltip message={contributionHeaderTooltip} />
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
              contentLocale={contentLocale}
              allModulesMandatory={allModulesMandatory}
            />
          ))}
        </tbody>
        <tfoot>
          <tr className={styles.footerRow}>
            <td colSpan={4} className={styles.footerLabel}>
              {GetTranslation('alm.overview.gradebook.footer.aggregateScore', true)}
            </td>
            <td
              className={`${styles.cellContribution} ${styles.cellNumeric} ${styles.footerAggregate}`}
            >
              <span data-automationid="gradebook-footer-aggregate">{aggregateFormatted}</span>
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
};

export default PrimeGradebookModuleTable;
