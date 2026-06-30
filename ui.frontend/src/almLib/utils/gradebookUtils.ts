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
  CHECKLIST,
  CLASSROOM,
  CONTENT_TYPES,
  ELEARNING,
  GRADEBOOK_STATES,
  MODULE_SCORING_TYPES,
  PREWORK,
  TESTOUT,
  VIRTUAL_CLASSROOM,
  CALCULATED_PERCENT_DECIMALS,
} from './constants';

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

// Elearning content sub-types that produce a gradebook score (sourced from ContentType.java)
const GRADEABLE_ELEARNING_CONTENT_TYPES = new Set<string>([
  CONTENT_TYPES.SCORM12,
  CONTENT_TYPES.SCORM2004,
  CONTENT_TYPES.TINCAN,
  CONTENT_TYPES.CP,
  CONTENT_TYPES.AICC,
  CONTENT_TYPES.PR,
  CONTENT_TYPES.QUIZ,
  CONTENT_TYPES.LTI,
  CONTENT_TYPES.AI_COACH,
]);

/** Gradebook weightage applies to core content only; prework and testout are excluded. */
export function isGradebookWeightApplicable(loResource: PrimeLearningObjectResource): boolean {
  return loResource.loResourceType !== PREWORK && loResource.loResourceType !== TESTOUT;
}

/** Numeric module weight for gradebook display and filtering.
 * - Elearning: only gradeable sub-types (SCORM, CP, QUIZ, LTI, AI_COACH…) return weight.
 * - Classroom / Virtual Classroom / Activity: always return weight if set.
 * - Prework / Testout: null (not part of gradebook weighting).
 * - Unknown resourceType: null. */
export function getModuleGradebookWeight(
  loResource: PrimeLearningObjectResource
): NonNullable<PrimeLearningObjectResource['weight']> | null {
  if (!isGradebookWeightApplicable(loResource)) {
    return null;
  }

  const { resourceType } = loResource;

  if (resourceType === ELEARNING) {
    const hasGradeableContent = loResource.resources?.some(
      resource =>
        resource.contentType && GRADEABLE_ELEARNING_CONTENT_TYPES.has(resource.contentType)
    );
    if (!hasGradeableContent) {
      return null;
    }
    return loResource.weight ?? null;
  }

  if (
    resourceType === CLASSROOM ||
    resourceType === VIRTUAL_CLASSROOM ||
    resourceType === ACTIVITY
  ) {
    return loResource.weight ?? null;
  }

  return null;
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
 * Learner gradebook table rows. Pre Work and Test Out modules are never included.
 * When {@link PrimeLearningObject.gradebookAllModules} is not strictly `false`, every remaining
 * core module in `loResources` is shown. When it is `false`, filter by mandatory and
 * (if passing score &gt; 0) positive numeric weight.
 */
export function getGradebookVisibleModules(
  training: PrimeLearningObject,
  loResources: PrimeLearningObjectResource[]
): PrimeLearningObjectResource[] {
  if (!loResources?.length) {
    return [];
  }

  const coreModules = loResources.filter(isGradebookWeightApplicable);

  if (training.gradebookAllModules !== false) {
    return coreModules;
  }

  const passingScore = training.gradebookPassingScore;
  if (passingScore != null && passingScore > 0) {
    return coreModules.filter(moduleResource => {
      if (!moduleResource.mandatory) {
        return false;
      }
      const moduleWeight = getModuleGradebookWeight(moduleResource);
      return moduleWeight !== null && moduleWeight > 0;
    });
  }

  return coreModules.filter(moduleResource => moduleResource.mandatory);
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
  const tableModulesWithMandatory: PrimeLearningObjectResource[] = [];
  tableModules.forEach(module => {
    tableModulesWithMandatory.push({ ...module, mandatory: true });
  });
  return tableModulesWithMandatory;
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

/** Module score as a percent of max (0–100), when score and max are available.
 * When moduleScoring is 'HIGHEST', uses grade.highestScore as the numerator. */
export function getModuleScorePercent(
  grade?: PrimeLearningObjectResourceGrade,
  moduleScoring?: string | null
): number | null {
  if (!grade) {
    return null;
  }
  const rawScore =
    moduleScoring === MODULE_SCORING_TYPES.HIGHEST ? grade.highestScore : grade.score;
  const { maxScore } = grade;

  if (rawScore == null || maxScore == null || maxScore === 0) {
    return null;
  }
  return roundCalculatedPercent(Math.max(0, Math.min(100, (rawScore / maxScore) * 100)));
}

/** Contribution to weighted aggregate: (weight% × module score%) / 100. */
export function getWeightedContributionPercent(
  weightPercent: NonNullable<PrimeLearningObjectResource['weight']>,
  moduleScorePercent: number
): number {
  return roundCalculatedPercent(
    Math.max(0, Math.min(100, (weightPercent * moduleScorePercent) / 100))
  );
}

/** Backend aggregate percent — rounded to {@link CALCULATED_PERCENT_DECIMALS} for display. */
export function formatAggregateScore(
  score: NonNullable<PrimeLearningObjectInstanceEnrollment['score']> | null | undefined
): string {
  if (score == null || Number.isNaN(score)) {
    return '';
  }
  if (score === 0) {
    return '0%';
  }
  return `${toGradebookPercentDisplay(score)}%`;
}

/** Round FE-calculated percents to a fixed precision before display or downstream use. */
export function roundCalculatedPercent(value: number): number {
  return Math.round(value * 10 ** CALCULATED_PERCENT_DECIMALS) / 10 ** CALCULATED_PERCENT_DECIMALS;
}

/** Round and normalize a percent for display (max 2 decimals, trailing zeros trimmed). */
export function toGradebookPercentDisplay(value: number): number {
  return parseFloat(roundCalculatedPercent(value).toFixed(CALCULATED_PERCENT_DECIMALS));
}

/** Format FE-calculated percents (module score %, contribution) with rounding applied. */
export function formatGradebookPercent(
  value: NonNullable<PrimeLearningObjectInstanceEnrollment['score']>
): string {
  if (value == null || Number.isNaN(value)) {
    return '';
  }
  const displayValue = toGradebookPercentDisplay(value);
  if (displayValue === 0) {
    return '0%';
  }
  return `${displayValue}%`;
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
        statusLabel: GetTranslation('alm.overview.gradebook.passed', true),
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
