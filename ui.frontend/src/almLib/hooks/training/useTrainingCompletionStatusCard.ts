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
} from '../../models/PrimeModels';
import { CONTENT, COURSE } from '../../utils/constants';
import { filterLoReourcesBasedOnResourceType } from '../../utils/hooks';
import {
  getGradeFormLoResource,
  sumWeightedGradebookContributions,
} from '../../utils/gradebookUtils';

export interface UseTrainingCompletionStatusCardParams {
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
  enrollment: PrimeLearningObjectInstanceEnrollment | null | undefined;
  isEnrolled: boolean;
  loType: string;
  userAccount: PrimeAccount | undefined;
}

export interface TrainingCompletionStatusMetrics {
  minimumAggregateScoreRounded: number | null;
  currentAggregatePercent: number | null;
}

export const useTrainingCompletionStatusCard = (
  params: UseTrainingCompletionStatusCardParams
): TrainingCompletionStatusMetrics => {
  const { training, trainingInstance, enrollment, isEnrolled, loType } = params;
  const isCourse = loType === COURSE;

  const coreContentModules = useMemo(
    () => filterLoReourcesBasedOnResourceType(trainingInstance, CONTENT),
    [trainingInstance]
  );

  const getGradeFormLoResourceId = useMemo(
    () => (loResourceId: string) =>
      getGradeFormLoResource(enrollment?.loResourceGrades, loResourceId),
    [enrollment?.loResourceGrades]
  );

  const currentAggregatePercent = useMemo(() => {
    if (!isCourse || !isEnrolled || !coreContentModules?.length) {
      return null;
    }
    return sumWeightedGradebookContributions(coreContentModules, getGradeFormLoResourceId);
  }, [isCourse, isEnrolled, coreContentModules, getGradeFormLoResourceId]);

  const gradebookPassingScore = training.gradebookPassingScore;
  const minimumAggregateScoreRounded =
    typeof gradebookPassingScore === 'number' && !Number.isNaN(gradebookPassingScore)
      ? Math.round(gradebookPassingScore)
      : null;

  return {
    minimumAggregateScoreRounded,
    currentAggregatePercent,
  };
};
