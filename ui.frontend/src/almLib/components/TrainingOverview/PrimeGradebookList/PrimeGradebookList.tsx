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
import {
  formatGradebookPercent,
  getGradeForResource,
  getGradebookProgressMetrics,
  getGradebookPassingCriteriaText,
  getGradebookSummaryState,
  getLoResourceCompletionTargetCount,
  hasAnyGradebookContribution,
  normalizeGradebookMetricsModules,
  sumWeightedGradebookContributions,
} from '../../../utils/gradebookUtils';
import { GetTranslation } from '../../../utils/translationService';
import { PrimeGradebookModuleTable } from '../PrimeGradebookModuleTable';
import { PrimeGradebookSummaryBanner } from '../PrimeGradebookSummaryBanner';
import styles from './PrimeGradebookList.module.css';

const PrimeGradebookList: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResources: PrimeLearningObjectResource[];
  gradebookPassingScore?: number | null;
}> = props => {
  const { training, trainingInstance, gradebookPassingScore } = props;
  const loResources = props.loResources ?? [];
  const areAllModulesMandatory = training.loResourceCompletionCount === loResources.length;
  const { user } = useUserContext() || {};
  const contentLocale = user?.contentLocale || ENGLISH_LOCALE;

  const enrollment = useMemo(
    () => getEnrollment(training, trainingInstance),
    [training, trainingInstance]
  );
  const gradeFor = useMemo(
    () => (loResourceId: string) => getGradeForResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const aggregatePercent = useMemo(
    () => sumWeightedGradebookContributions(loResources, gradeFor),
    [loResources, gradeFor]
  );

  const summaryState = useMemo(
    () =>
      getGradebookSummaryState({
        coursePassed: enrollment?.hasPassed === true,
        training,
        modules: loResources,
        getGrade: gradeFor,
      }),
    [enrollment?.hasPassed, training, loResources, gradeFor]
  );

  const progressMetrics = useMemo(
    () => getGradebookProgressMetrics(training, loResources, gradeFor),
    [training, loResources, gradeFor]
  );

  const passingCriteriaText = useMemo(() => {
    const metricsModules = normalizeGradebookMetricsModules(training, loResources);
    const count = getLoResourceCompletionTargetCount(metricsModules);
    const allCoreMandatory = metricsModules.length > 0 && metricsModules.every(m => m.mandatory);
    return getGradebookPassingCriteriaText(contentLocale, { count, allCoreMandatory });
  }, [training, loResources, contentLocale]);

  const formattedAggregate = useMemo(
    () =>
      hasAnyGradebookContribution(loResources, gradeFor)
        ? formatGradebookPercent(aggregatePercent)
        : GetTranslation('alm.overview.gradebook.scoreDash', true),
    [loResources, gradeFor, aggregatePercent]
  );

  if (!loResources.length) {
    return <div className={styles.empty}>{GetTranslation('alm.overview.no.modules', true)}</div>;
  }

  const contributionHeaderTooltip = GetTranslation(
    'alm.overview.gradebook.contribution.tooltip',
    true
  );

  return (
    <div data-automationid="prime-gradebook-container" className={styles.root}>
      <PrimeGradebookSummaryBanner
        passingCriteriaText={passingCriteriaText}
        summaryState={summaryState}
        mandatoryProgress={progressMetrics}
        aggregateFormatted={formattedAggregate}
        gradebookPassingScore={gradebookPassingScore}
      />
      <PrimeGradebookModuleTable
        allModulesMandatory={areAllModulesMandatory}
        training={training}
        trainingInstance={trainingInstance}
        loResources={loResources}
        aggregateFormatted={formattedAggregate}
        contributionHeaderTooltip={contributionHeaderTooltip}
      />
    </div>
  );
};

export default PrimeGradebookList;
