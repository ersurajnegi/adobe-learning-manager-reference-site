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
import { GRADEBOOK_STATES } from './constants';
import { CHECKLIST } from './constants';

/** i18n keys for gradebook passing-criteria banner (shared by utils and tests). */
export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES =
  'alm.overview.gradebook.inProgressCriteriaAllModules';
export const GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY =
  'alm.overview.gradebook.passingCriteriaCompleteAny';

/** Learner gradebook summary banner / cross-client parity (behaviors 8, 11, 12). */
export type GradebookSummaryState = (typeof GRADEBOOK_STATES)[keyof typeof GRADEBOOK_STATES];


/** Options for the prospective / in-progress passing-criteria banner line. */
export type GradebookInProgressPassingCriteriaOpts = {
  /** Target module count for “complete any N” when not all-core-mandatory. */
  count?: number;
  /** Minimum aggregate score (percent); `null`/`undefined` means no minimum line. */
  minScore?: number | null;
  /** True when the gradebook core list is non-empty and every row is mandatory. */
  allCoreMandatory?: boolean;
};

/**
 * Completion-rule sentence for the gradebook passing-criteria banner. Does not include minimum
 * aggregate score; callers may append that in the UI.
 *
 * @param _locale Reserved for callers that switch catalogs by locale; the active bundle is used today.
 */
export function getGradebookPassingCriteriaText(
  _locale: string,
  opts: { count?: number; allCoreMandatory?: boolean }
): string {
  if (opts.allCoreMandatory) {
    return GetTranslation(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES, true);
  }
  const raw = opts.count;
  const countStr =
    raw === undefined || raw === null || Number.isNaN(Number(raw)) ? '' : String(raw);
  return GetTranslationsReplaced(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: countStr }, true);
}

export type GradebookInProgressPassingCriteriaTranslate = (
  messageKey: string,
  interpolations: Record<string, string | number | boolean>,
  locale: string
) => string;

/**
 * Public API (LLD ALM Gradebook): course module weight on learningObjectResource.attributes.weight
 */
export function getModuleGradebookWeight(loResource: PrimeLearningObjectResource): number | null {
  const w = loResource.weight;
  return typeof w === 'number' && !Number.isNaN(w) ? w : null;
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
 * Learner gradebook table rows (behavior 9). When {@link PrimeLearningObject.gradebookAllModules}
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

  const passingScoreRaw = training.gradebookPassingScore;
  const passingScore =
    typeof passingScoreRaw === 'number' && !Number.isNaN(passingScoreRaw) ? passingScoreRaw : 0;

  if (passingScore > 0) {
    return loResources.filter(r => {
      if (!r.mandatory) {
        return false;
      }
      const w = getModuleGradebookWeight(r);
      return w !== null && w > 0;
    });
  }

  return loResources.filter(r => r.mandatory);
}

/**
 * When `loResourceCompletionCount` equals the gradebook table module count, treat every row as
 * mandatory for metrics (behavior: normalization on a copy).
 */
export function normalizeGradebookMetricsModules(
  training: PrimeLearningObject,
  tableModules: PrimeLearningObjectResource[]
): PrimeLearningObjectResource[] {
  const len = tableModules.length;
  const completionCount = training.loResourceCompletionCount;
  const normalizeMandatory = completionCount === len;

  if (!normalizeMandatory) {
    return tableModules.map(r => ({ ...r }));
  }
  return tableModules.map(r => ({ ...r, mandatory: true }));
}

/** Completion target **N** (behavior 8) for the given module list. */
export function getGradebookCompletionTargetN(modules: PrimeLearningObjectResource[]): number {
  if (!modules.length) {
    return 0;
  }
  const mandatoryCount = modules.filter(m => m.mandatory).length;
  if (mandatoryCount > 0) {
    return mandatoryCount;
  }
  return modules.length;
}

/**
 * How many effective LO resources the learner must complete for the gradebook completion target.
 * Pass the normalized core list (see {@link normalizeGradebookMetricsModules}).
 */
export function getLoResourceCompletionTargetCount(
  resources: PrimeLearningObjectResource[]
): number {
  return getGradebookCompletionTargetN(resources);
}

/** Module completed for progress / summary counts (behavior 10). */
export function isResourceGradeCompleted(
  grade: PrimeLearningObjectResourceGrade | undefined
): boolean {
  return grade?.completed === true;
}

export function getGradebookSummaryState(params: {
  isCoursePassed: boolean;
  training: PrimeLearningObject;
  modules: PrimeLearningObjectResource[];
  gradeByLoResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
}): GradebookSummaryState {
  const { isCoursePassed, training, modules, gradeByLoResourceId } = params;
  const anyActivityDetected = modules.some(m => {
    const grade = gradeByLoResourceId(m.id);
    return !!grade?.dateStarted || grade?.completed === true;
  });
  if (!anyActivityDetected && !isCoursePassed) {
    return GRADEBOOK_STATES.NOT_STARTED;
  }

  const metricsModules = normalizeGradebookMetricsModules(training, modules);
  const n = getGradebookCompletionTargetN(metricsModules);
  const usesCompletionCountRule = training.hasOptionalLoResources === true && n > 0;
  const mandatoryInCore = metricsModules.filter(m => m.mandatory).length;
  const completedForCompletionRule =
    mandatoryInCore > 0
      ? metricsModules.filter(m => m.mandatory && isResourceGradeCompleted(gradeByLoResourceId(m.id))).length
      : metricsModules.filter(m => isResourceGradeCompleted(gradeByLoResourceId(m.id))).length;

  if (usesCompletionCountRule) {
    if (completedForCompletionRule < n) {
      return GRADEBOOK_STATES.PENDING;
    }
    if (!isCoursePassed) {
      return GRADEBOOK_STATES.FAILED;
    }
    return GRADEBOOK_STATES.PASSED;
  }

  const allMandatoryCompleted =
    mandatoryInCore === 0
      ? true
      : metricsModules
          .filter(m => m.mandatory)
          .every(m => isResourceGradeCompleted(gradeByLoResourceId(m.id)));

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
  const n = getGradebookCompletionTargetN(metricsModules);
  const usesCompletionCountRule = training.hasOptionalLoResources === true && n > 0;
  const mandatoryInCore = metricsModules.filter(m => m.mandatory).length;
  const completedForCompletionRule =
    mandatoryInCore > 0
      ? metricsModules.filter(m => m.mandatory && isResourceGradeCompleted(gradeByLoResourceId(m.id))).length
      : metricsModules.filter(m => isResourceGradeCompleted(gradeByLoResourceId(m.id))).length;

  if (usesCompletionCountRule) {
    return { completed: completedForCompletionRule, total: n };
  }
  const mandatoryOnly = metricsModules.filter(m => m.mandatory);
  const completed = mandatoryOnly.filter(m => isResourceGradeCompleted(gradeByLoResourceId(m.id))).length;
  return { completed, total: mandatoryOnly.length };
}

/** Match enrollment grade row to a learning-object resource id. */
export function getGradeFormLoResource(
  grades: PrimeLearningObjectResourceGrade[] | undefined,
  loResourceId: string
): PrimeLearningObjectResourceGrade | undefined {
  return grades?.find(g => typeof g.id === 'string' && g.id.includes(loResourceId));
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
  const pct = (score / maxScore) * 100;
  if (!Number.isFinite(pct)) {
    return null;
  }
  return Math.max(0, Math.min(100, pct));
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
  let sum = 0;
  for (const resource of loResources) {
    const grade = getGradeFormLoResourceId(resource.id);
    const scorePercent = getModuleScorePercent(grade);
    const weight = getModuleGradebookWeight(resource);
    const contribution = getWeightedContributionPercent(weight, scorePercent);
    if (contribution !== null) {
      sum += contribution;
    }
  }
  return sum;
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
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return `${rounded}%`;
  }
  return `${rounded.toFixed(1)}%`;
}


const capitalizeFirstChar = (value: string) =>
  value.toLowerCase().charAt(0).toUpperCase() + value.toLowerCase().slice(1);

export const getModuleStatusPill = (
  isEnrolled: boolean,
  loResourceGrade: ReturnType<typeof getGradeFormLoResource>,
  {
    statusPillNeutral,
    statusPillSuccess,
    statusPillDanger,
    statusPillInProgress,
  }: Record<string, string>
): { statusLabel: string; statusPillClass: string } => {
  if (!isEnrolled) {
    return {
      statusLabel: GetTranslation('alm.overview.gradebook.notStarted', true),
      statusPillClass: statusPillNeutral,
    };
  }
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
  const key =
    loResource.resourceSubType !== CHECKLIST
      ? formatMap[loResource.resourceType]
      : formatMap[capitalizeFirstChar(loResource.resourceSubType)];
  return GetTranslation(String(key), true);
};