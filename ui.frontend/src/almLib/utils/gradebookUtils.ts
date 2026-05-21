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
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '../models/PrimeModels';
import { GetTranslation, GetTranslationsReplaced, formatMap } from './translationService';
import { CHECKLIST, GRADEBOOK_STATES } from './constants';

/** i18n keys for gradebook passing-criteria banner (shared by utils and tests). */
export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES =
  'alm.overview.gradebook.inProgressCriteriaAllModules';
export const GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY =
  'alm.overview.gradebook.passingCriteriaCompleteAny';

export type GradebookSummaryState = (typeof GRADEBOOK_STATES)[keyof typeof GRADEBOOK_STATES];

/**
 * Completion-rule sentence for the gradebook passing-criteria banner. Does not include minimum
 * aggregate score; callers may append that in the UI.
 *
 * @param _locale Reserved for callers that switch catalogs by locale; the active bundle is used today.
 */
export function getGradebookPassingCriteriaText(
  _locale: string,
  options: { count?: number; allCoreMandatory?: boolean }
): string {
  if (options.allCoreMandatory) {
    return GetTranslation(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES, true);
  }
  const countFromOptions = options.count;
  const countReplacementValue =
    countFromOptions === undefined ||
    countFromOptions === null ||
    Number.isNaN(Number(countFromOptions))
      ? ''
      : String(countFromOptions);
  return GetTranslationsReplaced(
    GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY,
    { count: countReplacementValue },
    true
  );
}

export function getModuleGradebookWeight(loResource: PrimeLearningObjectResource): number | null {
  const resourceWeight = loResource.weight;
  return typeof resourceWeight === 'number' && !Number.isNaN(resourceWeight)
    ? resourceWeight
    : null;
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

  const rawPassingScore = training.gradebookPassingScore;
  const passingScore =
    typeof rawPassingScore === 'number' && !Number.isNaN(rawPassingScore) ? rawPassingScore : 0;

  if (passingScore > 0) {
    return loResources.filter(moduleResource => {
      if (!moduleResource.mandatory) {
        return false;
      }
      const moduleWeight = getModuleGradebookWeight(moduleResource);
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
  training: PrimeLearningObject;
  modules: PrimeLearningObjectResource[];
  gradeByLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
}): GradebookSummaryState {
  const { isCoursePassed, training, modules, gradeByLoResourceId } = gradebookSummaryInput;
  const anyActivityDetected = modules.some(module => {
    const grade = gradeByLoResourceId(module.id);
    return !!grade?.dateStarted || grade?.completed === true;
  });
  if (!anyActivityDetected && !isCoursePassed) {
    return GRADEBOOK_STATES.NOT_STARTED;
  }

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
    if (completedModuleCountForCompletionRule < completionTargetCount) {
      return GRADEBOOK_STATES.PENDING;
    }
    if (!isCoursePassed) {
      return GRADEBOOK_STATES.FAILED;
    }
    return GRADEBOOK_STATES.PASSED;
  }

  const allMandatoryCompleted =
    mandatoryModuleCount === 0
      ? isCoursePassed ||
        metricsModules.every(module => isResourceGradeCompleted(gradeByLoResourceId(module.id)))
      : metricsModules
          .filter(module => module.mandatory)
          .every(module => isResourceGradeCompleted(gradeByLoResourceId(module.id)));

  if (!allMandatoryCompleted) {
    return GRADEBOOK_STATES.IN_PROGRESS;
  }
  if (!isCoursePassed) {
    return GRADEBOOK_STATES.FAILED;
  }
  return GRADEBOOK_STATES.PASSED;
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
  grades: PrimeLearningObjectResourceGrade[] | undefined,
  loResourceId: string
): PrimeLearningObjectResourceGrade | undefined {
  return grades?.find(
    resourceGrade => typeof resourceGrade.id === 'string' && resourceGrade.id.includes(loResourceId)
  );
}

/** Module score as a percent of max (0–100), when score and max are available. */
export function getModuleScorePercent(
  grade: PrimeLearningObjectResourceGrade | undefined
): number | null {
  if (!grade) {
    return null;
  }
  const { score, maxScore } = grade;
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return null;
  }
  if (typeof maxScore !== 'number' || Number.isNaN(maxScore) || maxScore <= 0) {
    return null;
  }
  const scorePercent = (score / maxScore) * 100;
  if (!Number.isFinite(scorePercent)) {
    return null;
  }
  return Math.max(0, Math.min(100, scorePercent));
}

/** Contribution to weighted aggregate: (weight% × module score%) / 100. */
export function getWeightedContributionPercent(
  weightPercent: number | null,
  moduleScorePercent: number | null
): number | null {
  if (weightPercent === null || weightPercent <= 0 || moduleScorePercent === null) {
    return null;
  }
  return (weightPercent * moduleScorePercent) / 100;
}

export function sumWeightedGradebookContributions(
  loResources: PrimeLearningObjectResource[],
  getGradeFormLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): number {
  let totalWeightedContribution = 0;
  for (const resource of loResources) {
    const grade = getGradeFormLoResourceId(resource.id);
    const scorePercent = getModuleScorePercent(grade);
    const weight = getModuleGradebookWeight(resource);
    const contribution = getWeightedContributionPercent(weight, scorePercent);
    if (contribution !== null) {
      totalWeightedContribution += contribution;
    }
  }
  return totalWeightedContribution;
}

/**
 * Returns true if at least one module has a computable weighted contribution (positive weight
 * AND a valid score). Use this to distinguish "no data yet" (show –) from a genuine 0% aggregate.
 */
export function hasAnyGradebookContribution(
  loResources: PrimeLearningObjectResource[],
  getGradeFormLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): boolean {
  return loResources.some(resource => {
    const grade = getGradeFormLoResourceId(resource.id);
    const scorePercent = getModuleScorePercent(grade);
    const weight = getModuleGradebookWeight(resource);
    return getWeightedContributionPercent(weight, scorePercent) !== null;
  });
}

/** Format percentage for gradebook (up to one decimal, trailing zeros trimmed). */
export function formatGradebookPercent(value: number): string {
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
