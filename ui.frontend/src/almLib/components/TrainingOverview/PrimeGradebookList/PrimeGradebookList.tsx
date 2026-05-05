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
import React, { useMemo } from 'react';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
} from '../../../models/PrimeModels';
import { COMPLETED } from '../../../utils/constants';
import { getEnrollment } from '../../../utils/hooks';
import { checkIsEnrolled } from '../../../utils/overview';
import {
  formatGradebookPercent,
  getGradeForResource,
  sumWeightedGradebookContributions,
} from '../../../utils/gradebookUtils';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import { PrimeGradebookModuleTable } from '../PrimeGradebookModuleTable';
import { PrimeGradebookSummaryBanner } from '../PrimeGradebookSummaryBanner';
import styles from './PrimeGradebookList.module.css';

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

  // TODO: update this logic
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
      <PrimeGradebookSummaryBanner
        passingCriteriaText={passingCriteriaText}
        showCompletionPending={showCompletionPending}
        mandatoryProgress={mandatoryProgress}
        aggregateFormatted={aggregateFormatted}
        aggregateTooltip={aggregateTooltip}
      />
      <PrimeGradebookModuleTable
        training={training}
        trainingInstance={trainingInstance}
        loResources={loResources}
        aggregateFormatted={aggregateFormatted}
        contributionHeaderTooltip={contributionHeaderTooltip}
      />
    </div>
  );
};

export default PrimeGradebookList;
