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
  PrimeLearningObjectResourceGrade,
  PrimeLocalizationMetadata,
} from '../../../models/PrimeModels';
import { CHECKLIST, ENGLISH_LOCALE } from '../../../utils/constants';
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
import { getModuleGradebookWeight } from '../../../utils/gradebookUtils';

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

  const hasNumericScore = isEnrolled && loResourceGrade && typeof loResourceGrade.score === 'number';
  const maxScore = loResourceGrade?.maxScore;
  const hasScoreFraction =
    hasNumericScore && typeof maxScore === 'number' && !Number.isNaN(maxScore) && maxScore > 0;
  const scoreReadable = hasScoreFraction
    ? GetTranslationsReplaced(
        'alm.overview.gradebook.scoreOutOf',
        { score: loResourceGrade!.score, max: maxScore },
        true
      )
    : hasNumericScore
    ? GetTranslationsReplaced(
        'alm.overview.gradebook.score',
        { score: loResourceGrade!.score },
        true
      )
    : GetTranslation('alm.overview.gradebook.scoreNotAvailable', true);

  const title = meta?.name ?? '';
  const typeSubtitle = getModuleFormatLabel(loResource);

  return (
    <tr className={styles.row} data-automationid={`gradebook-row-${loResource.id}`}>
      <td className={styles.cellModule}>
        <div className={styles.moduleTitle} title={title}>
          {title}
        </div>
        {typeSubtitle ? <div className={styles.moduleType}>{typeSubtitle}</div> : null}
      </td>
      <td className={styles.cellCenter}>
        {loResource.mandatory ? (
          <span className={styles.pillRequired} data-automationid={`gradebook-required-${loResource.id}`}>
            {GetTranslation('alm.overview.section.required', true)}
          </span>
        ) : (
          <span
            className={styles.cellPlaceholder}
            data-automationid={`gradebook-optional-${loResource.id}`}
            aria-label={GetTranslation('alm.overview.section.optional', true)}
          >
            {GetTranslation('alm.overview.gradebook.scoreNotAvailable', true)}
          </span>
        )}
      </td>
      <td className={`${styles.cellCenter} ${styles.cellWeight}`}>
        <span data-automationid={`gradebook-weight-${loResource.id}`}>{weightLabel}</span>
      </td>
      <td className={styles.cellCenter}>
        <span
          className={`${styles.statusPill} ${statusPillClass}`}
          data-automationid={`gradebook-status-${loResource.id}`}
        >
          {statusLabel}
        </span>
      </td>
      <td className={styles.cellScore}>
        <span
          className={`${styles.scoreValue} ${!hasNumericScore ? styles.scoreMuted : ''}`}
          data-automationid={`gradebook-score-${loResource.id}`}
        >
          {scoreReadable}
        </span>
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

  if (!loResources?.length) {
    return (
      <div className={styles.empty}>{GetTranslation('alm.overview.no.modules', true)}</div>
    );
  }

  const showPassingScore =
    typeof gradebookPassingScore === 'number' && !Number.isNaN(gradebookPassingScore);

  return (
    <div data-automationid="prime-gradebook-container">
      {showPassingScore ? (
        <div className={styles.passingScoreNote} role="status">
          {GetTranslationsReplaced(
            'alm.overview.gradebook.minimumAggregateScore',
            { score: Math.round(gradebookPassingScore) },
            true
          )}
        </div>
      ) : null}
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
              <th scope="col" className={styles.thCenter}>
                {GetTranslation('alm.overview.gradebook.column.required', true)}
              </th>
              <th scope="col" className={styles.thCenter}>
                {GetTranslation('alm.overview.gradebook.column.weightage', true)}
              </th>
              <th scope="col" className={styles.thCenter}>
                {GetTranslation('alm.overview.gradebook.column.status', true)}
              </th>
              <th scope="col" className={styles.thScore}>
                {GetTranslation('alm.overview.gradebook.column.scoreAchieved', true)}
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
        </table>
      </div>
    </div>
  );
};

export default PrimeGradebookList;
