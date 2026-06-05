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

import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstanceEnrollment,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '../models/PrimeModels';
import { GetTranslation, GetTranslationsReplaced, formatMap } from './translationService';
import {
  ACTIVITY,
  AICC,
  CHECKLIST,
  CLASSROOM,
  CONTENT_TYPES,
  CP,
  CR,
  GRADEBOOK_STATES,
  MODULE_DELIVERY_TYPES,
  PR,
  QUIZ,
  SCORM12,
  SCORM2004,
  TINCAN,
  VC,
  VIRTUAL_CLASSROOM,
} from './constants';

export const WEIGHT_SUPPORTED_CONTENT_TYPES = [
  CP,
  SCORM12,
  SCORM2004,
  TINCAN,
  AICC,
  QUIZ,
  CONTENT_TYPES.AI_COACH,
  CONTENT_TYPES.LTI,
  PR,
];

export const WEIGHT_SUPPORTED_CONTENT_TYPES_WITH_QUIZ = [CR, VC, CONTENT_TYPES.ACTIVITY];

/** True when the API sent a gradebook weight so the UI should show/edit it even if type rules are not resolved yet. */
export function hasBackendModuleWeightValue(weight: PrimeLearningObjectResource['weight']): boolean {
  return weight != null;
}

/** Resolve gradebook content type when contentGroup is missing (CR/VC/Activity). */
export function resolveWeightContentType(
  contentGroupContentType: string | null | undefined,
  moduleDeliveryType?: string | null,
  courseModuleDeliveryType?: string | null
): string | null | undefined {
  let contentType = contentGroupContentType;
  if (!contentType) {
    const deliveryType = moduleDeliveryType || courseModuleDeliveryType;
    if (deliveryType === MODULE_DELIVERY_TYPES.F2F) {
      contentType = CR;
    } else if (
      deliveryType === MODULE_DELIVERY_TYPES.VC ||
      deliveryType === MODULE_DELIVERY_TYPES.ACTIVITY
    ) {
      contentType = deliveryType;
    }
  }
  return contentType;
}

/** True when a module's content type can contribute gradebook weight (is "scored"). */
export function isModuleWeightEnabledForContent(
  contentType: string | null | undefined,
  hasQuiz?: boolean | null
): boolean {
  if (contentType == null) {
    return false;
  }
  const isWeightSupportedWithQuiz = WEIGHT_SUPPORTED_CONTENT_TYPES_WITH_QUIZ.includes(contentType);
  if (hasQuiz && isWeightSupportedWithQuiz) {
    return true;
  }
  return WEIGHT_SUPPORTED_CONTENT_TYPES.includes(contentType);
}

function mapModuleDeliveryTypeForWeight(
  deliveryType: string | null | undefined
): string | null {
  if (!deliveryType) {
    return null;
  }
  if (deliveryType === CLASSROOM || deliveryType === MODULE_DELIVERY_TYPES.F2F) {
    return MODULE_DELIVERY_TYPES.F2F;
  }
  if (deliveryType === VIRTUAL_CLASSROOM || deliveryType === MODULE_DELIVERY_TYPES.VC) {
    return MODULE_DELIVERY_TYPES.VC;
  }
  if (deliveryType === ACTIVITY || deliveryType === MODULE_DELIVERY_TYPES.ACTIVITY) {
    return MODULE_DELIVERY_TYPES.ACTIVITY;
  }
  return deliveryType;
}

function getPrimaryResourceContentType(
  loResource: PrimeLearningObjectResource
): string | undefined {
  const resources = loResource.resources;
  if (!resources?.length) {
    return undefined;
  }
  const resourceWithContentType = resources.find(resource => resource.contentType);
  return (resourceWithContentType ?? resources[0])?.contentType;
}

function getModuleHasQuizForWeight(loResource: PrimeLearningObjectResource): boolean {
  return loResource.resources?.some(resource => resource.hasQuiz === true) ?? false;
}

/** Content type used for gradebook weight eligibility for a learner module row. */
export function getGradebookWeightContentTypeFromLoResource(
  loResource: PrimeLearningObjectResource,
  courseLoFormat?: string | null
): string | null | undefined {
  return resolveWeightContentType(
    getPrimaryResourceContentType(loResource),
    mapModuleDeliveryTypeForWeight(loResource.resourceType),
    mapModuleDeliveryTypeForWeight(courseLoFormat)
  );
}

/** i18n keys for gradebook passing-criteria banner (shared by utils and tests). */
export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES =
  'alm.overview.gradebook.inProgressCriteriaAllModules';
export const GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY =
  'alm.overview.gradebook.passingCriteriaCompleteAny';
export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES =
  'alm.overview.gradebook.inProgressCriteriaRequiredModules';

export type GradebookSummaryState = (typeof GRADEBOOK_STATES)[keyof typeof GRADEBOOK_STATES];

/**
 * Completion-rule sentence for the gradebook passing-criteria banner. Does not include minimum
 * aggregate score; callers may append that in the UI.
 *
 * @param _locale Reserved for callers that switch catalogs by locale; the active bundle is used today.
 */
export function getGradebookPassingCriteriaText(
  _locale: string,
  options: {
    loResourceCompletionCount: PrimeLearningObject['loResourceCompletionCount'];
    mandatoryCount: number;
    totalModulesCount: number;
  }
): string {
  if (options.mandatoryCount > 0 && options.mandatoryCount < options.totalModulesCount) {
    return GetTranslationsReplaced(
      GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES,
      { count: options.mandatoryCount },
      true
    );
  }

  if (
    options.loResourceCompletionCount > 0 &&
    options.loResourceCompletionCount < options.totalModulesCount
  ) {
    return GetTranslationsReplaced(
      GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY,
      { count: options.loResourceCompletionCount },
      true
    );
  }

  return GetTranslation(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES, true);
}

/**
 * Numeric module weight for gradebook display and filtering.
 * Returns a value only when {@link isModuleWeightEnabledForContent} is true for the module's content.
 */
export function getModuleGradebookWeight(
  loResource: PrimeLearningObjectResource,
  courseLoFormat?: PrimeLearningObject['loFormat'] | null
): NonNullable<PrimeLearningObjectResource['weight']> | null {
  const contentType = getGradebookWeightContentTypeFromLoResource(loResource, courseLoFormat);
  if (!isModuleWeightEnabledForContent(contentType, getModuleHasQuizForWeight(loResource))) {
    return null;
  }
  return loResource.weight ?? null;
}

/**
 * Learner may see Gradebook when account and course explicitly enable learner visibility
 * (`gradebookVisibleLearner === true` on both) and the course has gradebook enabled.
 */
export function isGradebookVisibleToLearner(
  training: PrimeLearningObject,
  account?: PrimeAccount | null
): boolean {
  if (account?.gradebookVisibleLearner !== true) {
    return false;
  }
  if (training.gradebookVisibleLearner !== true) {
    return false;
  }
  return training.gradebookEnabled === true;
}

/**
 * Learner gradebook table rows. When {@link PrimeLearningObject.gradebookAllModules}
 * is not strictly `false`, every core module in `loResources` is shown. When it is `false`, filter
 * by mandatory and (if passing score &gt; 0) positive numeric weight.
 */
export function getGradebookVisibleModules(
  training: PrimeLearningObject,
  loResources: PrimeLearningObjectResource[]
): PrimeLearningObjectResource[] {
  if (!loResources?.length) {
    return [];
  }

  if (training.gradebookAllModules !== false) {
    return loResources;
  }

  const passingScore = training.gradebookPassingScore;
  if (passingScore && passingScore > 0) {
    return loResources.filter(moduleResource => {
      if (!moduleResource.mandatory) {
        return false;
      }
      const moduleWeight = getModuleGradebookWeight(moduleResource, training.loFormat);
      return moduleWeight !== null && moduleWeight > 0;
    });
  }

  return loResources.filter(moduleResource => moduleResource.mandatory);
}

/** When `loResourceCompletionCount` equals the gradebook table module count, treat every row as mandatory for metrics. */
export function normalizeGradebookMetricsModules(
  training: PrimeLearningObject,
  tableModules: PrimeLearningObjectResource[]
): PrimeLearningObjectResource[] {
  const tableModuleCount = tableModules.length;
  const completionCount = training.loResourceCompletionCount;
  const shouldTreatAllTableModulesAsMandatory = completionCount === tableModuleCount;

  if (!shouldTreatAllTableModulesAsMandatory) {
    return tableModules;
  }
  return tableModules.map(module => Object.assign(module, { mandatory: true }));
}

export function getGradebookCompletionTargetN(modules: PrimeLearningObjectResource[]): number {
  if (!modules.length) {
    return 0;
  }
  const mandatoryCount = modules.filter(module => module.mandatory).length;
  if (mandatoryCount > 0) {
    return mandatoryCount;
  }
  return modules.length;
}

export function getLoResourceCompletionTargetCount(
  resources: PrimeLearningObjectResource[]
): number {
  return getGradebookCompletionTargetN(resources);
}

export function isResourceGradeCompleted(
  grade: PrimeLearningObjectResourceGrade | undefined
): boolean {
  return grade?.completed === true;
}

export function getGradebookSummaryState(gradebookSummaryInput: {
  isCoursePassed: boolean;
  isCourseFailed: boolean;
  training: PrimeLearningObject;
  modules: PrimeLearningObjectResource[];
  gradeByLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
}): GradebookSummaryState {
  const { isCoursePassed, isCourseFailed, modules, gradeByLoResourceId } = gradebookSummaryInput;
  if (isCoursePassed) {
    return GRADEBOOK_STATES.PASSED;
  }
  if (isCourseFailed) {
    return GRADEBOOK_STATES.FAILED;
  }
  const anyActivityDetected = modules.some(module => {
    const grade = gradeByLoResourceId(module.id);
    return !!grade?.dateStarted || grade?.completed === true;
  });
  if (!anyActivityDetected) {
    return GRADEBOOK_STATES.NOT_STARTED;
  }
  return GRADEBOOK_STATES.IN_PROGRESS;
}

export function getGradebookProgressMetrics(
  training: PrimeLearningObject,
  modules: PrimeLearningObjectResource[],
  gradeByLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): { completed: number; total: number } {
  const metricsModules = normalizeGradebookMetricsModules(training, modules);
  const completionTargetCount = getGradebookCompletionTargetN(metricsModules);
  const usesCompletionCountRule =
    training.hasOptionalLoResources === true && completionTargetCount > 0;
  const mandatoryModuleCount = metricsModules.filter(module => module.mandatory).length;
  const completedModuleCountForCompletionRule =
    mandatoryModuleCount > 0
      ? metricsModules.filter(
          module => module.mandatory && isResourceGradeCompleted(gradeByLoResourceId(module.id))
        ).length
      : metricsModules.filter(module => isResourceGradeCompleted(gradeByLoResourceId(module.id)))
          .length;

  if (usesCompletionCountRule) {
    return {
      completed: completedModuleCountForCompletionRule,
      total: completionTargetCount,
    };
  }
  const mandatoryModulesOnly = metricsModules.filter(module => module.mandatory);
  const modulesForProgress =
    mandatoryModulesOnly.length > 0 ? mandatoryModulesOnly : metricsModules;
  const completedModuleCount = modulesForProgress.filter(module =>
    isResourceGradeCompleted(gradeByLoResourceId(module.id))
  ).length;
  return { completed: completedModuleCount, total: modulesForProgress.length };
}

export function getGradeFormLoResource(
  loResourceId: string,
  grades?: PrimeLearningObjectResourceGrade[]
): PrimeLearningObjectResourceGrade | undefined {
  if (!grades) {
    return undefined;
  }
  return grades.find((resourceGrade: PrimeLearningObjectResourceGrade) =>
    resourceGrade.id.includes(loResourceId)
  );
}

/** Module score as a percent of max (0–100), when score and max are available. */
export function getModuleScorePercent(grade?: PrimeLearningObjectResourceGrade): number | null {
  if (!grade) {
    return null;
  }
  const { score, maxScore } = grade;

  if (score == null || maxScore == null || maxScore === 0) {
    return null;
  }
  return Math.max(0, Math.min(100, (score / maxScore) * 100));
}

/** Contribution to weighted aggregate: (weight% × module score%) / 100. */
export function getWeightedContributionPercent(
  weightPercent: NonNullable<PrimeLearningObjectResource['weight']>,
  moduleScorePercent: number
): number {
  return Math.max(0, Math.min(100, (weightPercent * moduleScorePercent) / 100));
}

/** Format percentage for gradebook (up to one decimal, trailing zeros trimmed). */
export function formatGradebookPercent(
  value: NonNullable<PrimeLearningObjectInstanceEnrollment['score']>
): string {
  return `${parseFloat(value.toFixed(1))}%`;
}

const capitalizeFirstChar = (input: string) =>
  input.toLowerCase().charAt(0).toUpperCase() + input.toLowerCase().slice(1);

export const getModuleStatusPill = (
  loResourceGrade: ReturnType<typeof getGradeFormLoResource>,
  {
    statusPillNeutral,
    statusPillSuccess,
    statusPillDanger,
    statusPillInProgress,
  }: Record<string, string>
): { statusLabel: string; statusPillClass: string } => {
  if (loResourceGrade?.completed) {
    if (loResourceGrade.hasPassed) {
      return {
        statusLabel: GetTranslation('alm.overview.gradebook.completed', true),
        statusPillClass: statusPillSuccess,
      };
    }
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.failed', true),
      statusPillClass: statusPillDanger,
    };
  }
  if (loResourceGrade?.dateStarted) {
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.inProgress', true),
      statusPillClass: statusPillInProgress,
    };
  }
  return {
    statusLabel: GetTranslation('alm.overview.gradebook.notStarted', true),
    statusPillClass: statusPillNeutral,
  };
};

export const getModuleFormatLabel = (loResource: PrimeLearningObjectResource): string => {
  if (!loResource.resourceType || !formatMap[loResource.resourceType]) {
    return '';
  }
  const formatTranslationKey =
    loResource.resourceSubType !== CHECKLIST
      ? formatMap[loResource.resourceType]
      : formatMap[capitalizeFirstChar(loResource.resourceSubType)];
  return GetTranslation(String(formatTranslationKey), true);
};
