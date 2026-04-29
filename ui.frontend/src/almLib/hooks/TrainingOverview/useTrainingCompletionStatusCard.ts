/**
Copyright 2025 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under the
License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import { useMemo } from 'react';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectInstanceEnrollment,
  PrimeLearningObjectResourceGrade,
} from '../../models/PrimeModels';
import { CERTIFICATION, COMPLETED, CONTENT, COURSE, LEARNING_PROGRAM } from '../../utils/constants';
import { filterLoReourcesBasedOnResourceType } from '../../utils/hooks';
import { isAccAltCompletionEnabled } from '../../utils/global';
import { getGradeForResource, sumWeightedGradebookContributions } from '../../utils/gradebookUtils';

export interface UseTrainingCompletionStatusCardParams {
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  enrollment: PrimeLearningObjectInstanceEnrollment | null | undefined;
  isEnrolled: boolean;
  loType: string;
  userAccount: PrimeAccount | undefined;
}

export interface TrainingCompletionStatusMetrics {
  showCard: boolean;
  mandatoryModulesCount: number;
  showMandatoryModulesCount: boolean;
  coreContentCompleted: number;
  alternateCompletedCount: number;
  completionTotalCount: number;
  showCoreContent: boolean;
  hasOptionalLoResources: boolean;
  isCourse: boolean;
  isLP: boolean;
  isCertification: boolean;
  coreContentModules: ReturnType<typeof filterLoReourcesBasedOnResourceType>;
  /** Course gradebook minimum aggregate / passing score (percent), when configured. */
  showMinimumAggregateScoreRow: boolean;
  minimumAggregateScoreRounded: number | null;
  /** Learner weighted aggregate (percent points), course + enrolled only; aligns with gradebook. */
  currentAggregatePercent: number | null;
}

export const useTrainingCompletionStatusCard = (
  params: UseTrainingCompletionStatusCardParams
): TrainingCompletionStatusMetrics => {
  const { training, trainingInstance, enrollment, isEnrolled, loType, userAccount } = params;
  const isCourse = loType === COURSE;
  const isLP = loType === LEARNING_PROGRAM;
  const isCertification = loType === CERTIFICATION;
  const hasOptionalLoResources = training.hasOptionalLoResources;

  const coreContentModules = useMemo(
    () => filterLoReourcesBasedOnResourceType(trainingInstance, CONTENT),
    [trainingInstance]
  );

  const getGradeForResourceId = useMemo(
    () => (loResourceId: string) => getGradeForResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const currentAggregatePercent = useMemo(() => {
    if (!isCourse || !isEnrolled || !coreContentModules?.length) {
      return null;
    }
    return sumWeightedGradebookContributions(coreContentModules, getGradeForResourceId);
  }, [isCourse, isEnrolled, coreContentModules, getGradeForResourceId]);

  const mandatoryModulesCount = useMemo(() => {
    let count = 0;
    trainingInstance?.loResources?.forEach(resource => {
      if (resource.mandatory) {
        count += 1;
      }
    });
    return hasOptionalLoResources ? count : training.loResourceCompletionCount;
  }, [hasOptionalLoResources, trainingInstance?.loResources, training.loResourceCompletionCount]);

  const showMandatoryModulesCount = mandatoryModulesCount > 0;

  const coreContentCompleted = useMemo(() => {
    if (!isEnrolled) {
      return 0;
    }
    let completionCount = 0;
    if (isCourse) {
      enrollment?.loResourceGrades?.forEach((item: PrimeLearningObjectResourceGrade) => {
        if (item.completed && item.loResource.loResourceType === CONTENT) {
          completionCount += 1;
        }
      });
    } else if (isLP) {
      training.subLOs.forEach(subLO => {
        if (subLO.enrollment?.state === COMPLETED || subLO.enrollment?.progressPercent === 100) {
          completionCount += 1;
        }
      });
    }
    return completionCount;
  }, [
    coreContentModules?.length,
    enrollment?.loResourceGrades,
    isCourse,
    isEnrolled,
    isLP,
    training.subLOs,
  ]);

  const alternateCompletedCount = useMemo(() => {
    if (!isEnrolled || !isLP || !userAccount || !isAccAltCompletionEnabled(userAccount)) {
      return 0;
    }
    return (
      training.subLOs?.filter(
        subLO => subLO.isAlternateComplete && subLO.enrollment?.state !== COMPLETED
      ).length || 0
    );
  }, [isEnrolled, isLP, training.subLOs, userAccount]);

  const showCoreContent = isEnrolled && (isCourse ? coreContentModules : isLP);

  const gradebookPassingScore = training.gradebookPassingScore;
  const showMinimumAggregateScoreRow =
    isCourse &&
    typeof gradebookPassingScore === 'number' &&
    !Number.isNaN(gradebookPassingScore);
  const minimumAggregateScoreRounded = showMinimumAggregateScoreRow
    ? Math.round(gradebookPassingScore)
    : null;

  const showCard =
    showMandatoryModulesCount ||
    !!showCoreContent ||
    (isLP && alternateCompletedCount > 0) ||
    showMinimumAggregateScoreRow;

  const completionTotalCount = !isCourse
    ? training?.subLOs?.length ?? 0
    : coreContentModules?.length ?? 0;

  return {
    showCard,
    mandatoryModulesCount,
    showMandatoryModulesCount,
    coreContentCompleted,
    alternateCompletedCount,
    completionTotalCount,
    showCoreContent: !!showCoreContent,
    hasOptionalLoResources,
    isCourse,
    isLP,
    isCertification,
    coreContentModules,
    showMinimumAggregateScoreRow,
    minimumAggregateScoreRounded,
    currentAggregatePercent,
  };
};
