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
  normalizeGradebookMetricsModules,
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
  getGradeFormLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
  /** Enrollment-level aggregate score percent (0–100) as returned by the API; 0 when no enrollment. */
  aggregatePercent: number;
  summaryState: GradebookSummaryState;
  /** Mandatory / completion-target progress for the banner. */
  progressMetrics: { completed: number; total: number };
  passingCriteriaText: string;
  aggregateFormatted: string;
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
  const isCourseFailed = !!enrollment?.dateCompleted && enrollment?.hasPassed === false;

  const getGradeFormLoResourceId = useMemo(
    () => (loResourceId: string) =>
      getGradeFormLoResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const aggregatePercent = enrollment?.score ?? 0;

  const summaryState = useMemo(
    () =>
      getGradebookSummaryState({
        isCoursePassed,
        isCourseFailed,
        training,
        modules: loResources,
        gradeByLoResourceId: getGradeFormLoResourceId,
      }),
    [isCoursePassed, isCourseFailed, training, loResources, getGradeFormLoResourceId]
  );

  const progressMetrics = useMemo(
    () => getGradebookProgressMetrics(training, loResources, getGradeFormLoResourceId),
    [training, loResources, getGradeFormLoResourceId]
  );

  const metricsModules = useMemo(
    () => normalizeGradebookMetricsModules(training, loResources),
    [training, loResources]
  );

  const passingCriteriaText = useMemo(() => {
    const allCoreMandatory = metricsModules.length > 0 && metricsModules.every(m => m.mandatory);
    const mandatoryCount: number = metricsModules.filter(module => {
      if (module.mandatory === false) {
        return false;
      }
      return true;
    }).length;
    return getGradebookPassingCriteriaText(contentLocale, {
      loResourceCompletionCount: training.loResourceCompletionCount,
      allCoreMandatory,
      hasOptionalLoResources: training.hasOptionalLoResources,
      mandatoryCount,
    });
  }, [metricsModules, contentLocale, training.hasOptionalLoResources]);

  const aggregateFormatted = useMemo(
    () =>
      enrollment != null
        ? formatGradebookPercent(enrollment.score ?? 0)
        : GetTranslation('alm.overview.gradebook.scoreDash', true),
    [enrollment]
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
