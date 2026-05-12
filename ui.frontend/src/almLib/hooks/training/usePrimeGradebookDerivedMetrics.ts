/**
Copyright 2025 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useMemo } from 'react';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '../../models/PrimeModels';
import { getEnrollment } from '../../utils/hooks';
import {
  formatGradebookPercent,
  getGradeFormLoResource,
  getGradebookPassingCriteriaText,
  getGradebookProgressMetrics,
  getGradebookSummaryState,
  getLoResourceCompletionTargetCount,
  hasAnyGradebookContribution,
  normalizeGradebookMetricsModules,
  sumWeightedGradebookContributions,
  type GradebookSummaryState,
} from '../../utils/gradebookUtils';
import { GetTranslation } from '../../utils/translationService';

export interface UsePrimeGradebookDerivedMetricsParams {
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  loResources: PrimeLearningObjectResource[];
  /** Locale for passing-criteria copy; same contract as {@link getGradebookPassingCriteriaText}. */
  contentLocale: string;
}

export interface PrimeGradebookDerivedMetrics {
  enrollment: ReturnType<typeof getEnrollment>;
  /** Lookup grade row for a module id (individual grades). */
  getGradeFormLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
  /** Weighted combined score percent (0–100 scale from contributions). */
  aggregatePercent: number;
  summaryState: GradebookSummaryState;
  /** Mandatory / completion-target progress for the banner. */
  progressMetrics: { completed: number; total: number };
  passingCriteriaText: string;
  /** Display string for combined grade, or em dash when no contribution data. */
  aggregateFormatted: string;
  /** True when the enrollment record reports the course as passed. */
  isCoursePassed: boolean;
}

export const usePrimeGradebookDerivedMetrics = (
  params: UsePrimeGradebookDerivedMetricsParams
): PrimeGradebookDerivedMetrics => {
  const { training, trainingInstance, loResources, contentLocale } = params;

  const enrollment = useMemo(
    () => getEnrollment(training, trainingInstance),
    [training, trainingInstance]
  );

  const isCoursePassed = enrollment?.hasPassed === true;

  const getGradeFormLoResourceId = useMemo(
    () => (loResourceId: string) => getGradeFormLoResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const aggregatePercent = useMemo(
    () => sumWeightedGradebookContributions(loResources, getGradeFormLoResourceId),
    [loResources, getGradeFormLoResourceId]
  );

  const summaryState = useMemo(
    () =>
      getGradebookSummaryState({
        isCoursePassed,
        training,
        modules: loResources,
        gradeByLoResourceId: getGradeFormLoResourceId,
      }),
    [isCoursePassed, training, loResources, getGradeFormLoResourceId]
  );

  const progressMetrics = useMemo(
    () => getGradebookProgressMetrics(training, loResources, getGradeFormLoResourceId),
    [training, loResources, getGradeFormLoResourceId]
  );

  const passingCriteriaText = useMemo(() => {
    const metricsModules = normalizeGradebookMetricsModules(training, loResources);
    const count = getLoResourceCompletionTargetCount(metricsModules);
    const allCoreMandatory = metricsModules.length > 0 && metricsModules.every(m => m.mandatory);
    return getGradebookPassingCriteriaText(contentLocale, { count, allCoreMandatory });
  }, [training, loResources, contentLocale]);

  const aggregateFormatted = useMemo(
    () =>
      hasAnyGradebookContribution(loResources, getGradeFormLoResourceId)
        ? formatGradebookPercent(aggregatePercent)
        : GetTranslation('alm.overview.gradebook.scoreDash', true),
    [loResources, getGradeFormLoResourceId, aggregatePercent]
  );

  return {
    enrollment,
    getGradeFormLoResourceId,
    aggregatePercent,
    summaryState,
    progressMetrics,
    passingCriteriaText,
    aggregateFormatted,
    isCoursePassed,
  };
};
