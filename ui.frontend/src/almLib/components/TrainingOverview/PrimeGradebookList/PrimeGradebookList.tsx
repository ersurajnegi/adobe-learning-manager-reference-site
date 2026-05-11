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
import { useUserContext } from '../../../contextProviders/userContextProvider';
import { ENGLISH_LOCALE } from '../../../utils/constants';
import { getEnrollment } from '../../../utils/hooks';
import { checkIsEnrolled } from '../../../utils/overview';
import {
  formatGradebookPercent,
  getGradeForResource,
  getGradebookBannerProgressMetrics,
  getGradebookCompletionTargetN,
  getGradebookInProgressPassingCriteriaLine,
  getGradebookPassingCriteriaPlan,
  getGradebookSummaryState,
  normalizeGradebookMetricsModules,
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
  const { user } = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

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

  const summaryState = useMemo(
    () =>
      getGradebookSummaryState({
        isEnrolled,
        coursePassed: enrollment?.hasPassed === true,
        training,
        tableModules: loResources,
        getGrade,
      }),
    [isEnrolled, enrollment?.hasPassed, training, loResources, getGrade]
  );

  const mandatoryProgress = useMemo(
    () => getGradebookBannerProgressMetrics(training, loResources, getGrade),
    [training, loResources, getGrade]
  );

  const passingCriteriaText = useMemo(() => {
    if (summaryState === 'NOT_ENROLLED') {
      return '';
    }

    const metricsModules = normalizeGradebookMetricsModules(training, loResources);
    const minRaw = gradebookPassingScore ?? training.gradebookPassingScore;
    const minScoreForCriteria =
      typeof minRaw === 'number' && !Number.isNaN(minRaw) ? minRaw : null;

    if (summaryState === 'IN_PROGRESS') {
      const n = getGradebookCompletionTargetN(metricsModules);
      const allCoreMandatory =
        loResources.length > 0 && metricsModules.length > 0 && metricsModules.every(m => m.mandatory);
      return getGradebookInProgressPassingCriteriaLine(
        contentLocale,
        {
          count: n,
          minScore: minScoreForCriteria,
          allCoreMandatory,
        },
        (key, params, _loc) => GetTranslationsReplaced(key, params, true)
      );
    }

    const { segments } = getGradebookPassingCriteriaPlan(
      summaryState,
      training,
      loResources,
      gradebookPassingScore ?? training.gradebookPassingScore,
      getGrade
    );
    if (!segments.length) {
      return '';
    }
    const joiner = GetTranslation('alm.overview.gradebook.passingCriteriaJoiner', true);
    return segments
      .map(seg => {
        if (seg.kind === 'completeAny') {
          return GetTranslationsReplaced(
            'alm.overview.gradebook.passingCriteriaCompleteAny',
            { count: seg.count },
            true
          );
        }
        return GetTranslationsReplaced(
          'alm.overview.gradebook.passingCriteriaMinimumAggregateShort',
          { score: seg.scoreRounded },
          true
        );
      })
      .join(joiner);
  }, [
    summaryState,
    training,
    loResources,
    gradebookPassingScore,
    getGrade,
    contentLocale,
  ]);

  const aggregateFormatted = formatGradebookPercent(aggregatePercent);

  if (!loResources?.length) {
    return (
      <div className={styles.empty}>{GetTranslation('alm.overview.no.modules', true)}</div>
    );
  }

  const contributionHeaderTooltip = GetTranslation('alm.overview.gradebook.contribution.tooltip', true);

  return (
    <div data-automationid="prime-gradebook-container" className={styles.root}>
      <PrimeGradebookSummaryBanner
        passingCriteriaText={passingCriteriaText}
        summaryState={summaryState}
        mandatoryProgress={mandatoryProgress}
        aggregateFormatted={aggregateFormatted}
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
