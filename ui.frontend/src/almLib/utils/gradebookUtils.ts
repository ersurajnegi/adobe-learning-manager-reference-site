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
import { GetTranslation, GetTranslationsReplaced } from './translationService';

/** Learner gradebook summary banner / cross-client parity (behaviors 8, 11, 12). */
export type GradebookSummaryState =
  | 'NOT_ENROLLED'
  | 'PENDING'
  | 'FAILED'
  | 'PASSED'
  | 'IN_PROGRESS';

export type GradebookPassingCriteriaSegment =
  | { kind: 'completeAny'; count: number }
  | { kind: 'minAggregate'; scoreRounded: number };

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
 * Catalog keys (ALM). Names mirror source identifiers GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_*.
 */
export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE =
  'alm.overview.gradebook.inProgressCriteriaAllModulesWithScore' as const;

export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE =
  'alm.overview.gradebook.inProgressCriteriaAllModulesNoScore' as const;

export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_WITH_SCORE =
  'alm.overview.gradebook.inProgressCriteriaXOfYWithScore' as const;

export const GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_NO_SCORE =
  'alm.overview.gradebook.inProgressCriteriaXOfYNoScore' as const;

/** i18n key: “Complete any {count} modules” (completion rule only; no minimum score). */
export const GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY =
  'alm.overview.gradebook.passingCriteriaCompleteAny' as const;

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
    return GetTranslation(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE, true);
  }
  const raw = opts.count;
  const countStr =
    raw === undefined || raw === null || Number.isNaN(Number(raw)) ? '' : String(raw);
  return GetTranslationsReplaced(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: countStr }, true);
}

/**
 * Pure resolution of message key + interpolations for the in-progress passing-criteria line.
 * `locale` is reserved for callers that switch catalogs by locale; resolution does not use it.
 */
export function getGradebookInProgressPassingCriteriaTranslation(
  _locale: string,
  opts: GradebookInProgressPassingCriteriaOpts
): {
  key:
    | typeof GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE
    | typeof GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE
    | typeof GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_WITH_SCORE
    | typeof GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_NO_SCORE;
  params: Record<string, string | number | boolean>;
} | null {
  const rawMin = opts.minScore;
  const hasMinScore = rawMin != null;

  if (opts.allCoreMandatory) {
    if (hasMinScore) {
      return {
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE,
        params: { score: String(rawMin) },
      };
    }
    return {
      key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE,
      params: {},
    };
  }

  const count = opts.count;
  if (count === undefined || count === null || Number.isNaN(Number(count))) {
    return null;
  }
  const countStr = String(count);
  if (hasMinScore) {
    return {
      key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_WITH_SCORE,
      params: { count: countStr, score: String(rawMin) },
    };
  }
  return {
    key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_NO_SCORE,
    params: { count: countStr },
  };
}

export type GradebookInProgressPassingCriteriaTranslate = (
  messageKey: string,
  interpolations: Record<string, string | number | boolean>,
  locale: string
) => string;

/**
 * Localized in-progress / prospective passing-criteria line. Supply `translate` from your i18n
 * layer (e.g. `(key, params) => GetTranslationsReplaced(key, params, true)`).
 */
export function getGradebookInProgressPassingCriteriaLine(
  locale: string,
  opts: GradebookInProgressPassingCriteriaOpts,
  translate: GradebookInProgressPassingCriteriaTranslate
): string {
  const resolved = getGradebookInProgressPassingCriteriaTranslation(locale, opts);
  if (!resolved) {
    return '';
  }
  return translate(resolved.key, resolved.params, locale);
}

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
  const normalizeMandatory =
    len > 0 &&
    typeof completionCount === 'number' &&
    !Number.isNaN(completionCount) &&
    completionCount === len;

  if (!normalizeMandatory) {
    return tableModules.map(r => ({ ...r }));
  }
  return tableModules.map(r => ({ ...r, mandatory: true }));
}

/** Completion target **N** (behavior 8) for the given module list. */
export function getGradebookCompletionTargetN(
  modules: PrimeLearningObjectResource[]
): number {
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

/**
 * Summary state (behavior 11). `tableModules` must match the rendered gradebook rows; metrics use
 * a normalized copy internally.
 */
export function getGradebookSummaryState(params: {
  isEnrolled: boolean;
  coursePassed: boolean;
  training: PrimeLearningObject;
  tableModules: PrimeLearningObjectResource[];
  getGrade: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined;
}): GradebookSummaryState {
  const { isEnrolled, coursePassed, training, tableModules, getGrade } = params;
  if (!isEnrolled) {
    return 'NOT_ENROLLED';
  }

  const metricsModules = normalizeGradebookMetricsModules(training, tableModules);
  const n = getGradebookCompletionTargetN(metricsModules);
  const usesCompletionCountRule = training.hasOptionalLoResources === true && n > 0;
  const mandatoryInCore = metricsModules.filter(m => m.mandatory).length;
  const completedForCompletionRule =
    mandatoryInCore > 0
      ? metricsModules.filter(m => m.mandatory && isResourceGradeCompleted(getGrade(m.id))).length
      : metricsModules.filter(m => isResourceGradeCompleted(getGrade(m.id))).length;

  if (usesCompletionCountRule) {
    if (completedForCompletionRule < n) {
      return 'PENDING';
    }
    if (!coursePassed) {
      return 'FAILED';
    }
    return 'PASSED';
  }

  const allMandatoryCompleted =
    mandatoryInCore === 0
      ? true
      : metricsModules.filter(m => m.mandatory).every(m => isResourceGradeCompleted(getGrade(m.id)));

  if (!allMandatoryCompleted) {
    return 'IN_PROGRESS';
  }
  if (!coursePassed) {
    return 'FAILED';
  }
  return 'PASSED';
}

/** X/Y (or dash) for the banner “required modules” metric. */
export function getGradebookBannerProgressMetrics(
  training: PrimeLearningObject,
  tableModules: PrimeLearningObjectResource[],
  getGrade: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): { completed: number; total: number } {
  const metricsModules = normalizeGradebookMetricsModules(training, tableModules);
  const n = getGradebookCompletionTargetN(metricsModules);
  const usesCompletionCountRule = training.hasOptionalLoResources === true && n > 0;
  const mandatoryInCore = metricsModules.filter(m => m.mandatory).length;
  const completedForCompletionRule =
    mandatoryInCore > 0
      ? metricsModules.filter(m => m.mandatory && isResourceGradeCompleted(getGrade(m.id))).length
      : metricsModules.filter(m => isResourceGradeCompleted(getGrade(m.id))).length;

  if (usesCompletionCountRule) {
    return { completed: completedForCompletionRule, total: n };
  }
  const mandatoryOnly = metricsModules.filter(m => m.mandatory);
  const completed = mandatoryOnly.filter(m => isResourceGradeCompleted(getGrade(m.id))).length;
  return { completed, total: mandatoryOnly.length };
}

const minAggregateScoreParam = (
  raw: number | null | undefined
): number | null =>
  typeof raw === 'number' && !Number.isNaN(raw) ? raw : null;

/**
 * Passing-criteria segments for i18n (non–IN_PROGRESS states). `IN_PROGRESS` shows completion-rule
 * text only in the gradebook list banner (all modules vs complete any N).
 */
export function getGradebookPassingCriteriaPlan(
  summaryState: GradebookSummaryState,
  training: PrimeLearningObject,
  tableModules: PrimeLearningObjectResource[],
  minScoreRaw: number | null | undefined,
  _getGrade: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): { segments: GradebookPassingCriteriaSegment[] } {
  if (summaryState === 'NOT_ENROLLED') {
    return { segments: [] };
  }
  if (summaryState === 'IN_PROGRESS') {
    return { segments: [] };
  }

  const metricsModules = normalizeGradebookMetricsModules(training, tableModules);
  const n = getGradebookCompletionTargetN(metricsModules);
  const segments: GradebookPassingCriteriaSegment[] = [];

  if (training.hasOptionalLoResources === true && n > 0) {
    segments.push({ kind: 'completeAny', count: n });
  }

  const minScore = minAggregateScoreParam(minScoreRaw);
  if (minScore !== null) {
    segments.push({ kind: 'minAggregate', scoreRounded: Math.round(minScore) });
  }

  return { segments };
}

/** Match enrollment grade row to a learning-object resource id. */
export function getGradeForResource(
  grades: PrimeLearningObjectResourceGrade[] | undefined,
  loResourceId: string
): PrimeLearningObjectResourceGrade | undefined {
  return grades?.find(g => typeof g.id === 'string' && g.id.includes(loResourceId));
}

/** Module score as a percent of max (0–100), when score and max are available. */
export function getModuleScorePercent(
  grade: PrimeLearningObjectResourceGrade | undefined
): number | null {
  if (!grade || typeof grade.score !== 'number' || Number.isNaN(grade.score)) {
    return null;
  }
  const max = grade.maxScore;
  if (typeof max !== 'number' || max <= 0 || Number.isNaN(max)) {
    return null;
  }
  return (grade.score / max) * 100;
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
  getGradeForResourceId: (loResourceId: string) => PrimeLearningObjectResourceGrade | undefined
): number {
  let sum = 0;
  for (const r of loResources) {
    const g = getGradeForResourceId(r.id);
    const pct = getModuleScorePercent(g);
    const w = getModuleGradebookWeight(r);
    const c = getWeightedContributionPercent(w, pct);
    if (c !== null) {
      sum += c;
    }
  }
  return sum;
}

/** Format percentage for gradebook (up to one decimal, trailing zeros trimmed). */
export function formatGradebookPercent(value: number): string {
  const rounded = Math.round(value * 10) / 10;
  if (Number.isInteger(rounded)) {
    return `${rounded}%`;
  }
  return `${rounded.toFixed(1)}%`;
}
