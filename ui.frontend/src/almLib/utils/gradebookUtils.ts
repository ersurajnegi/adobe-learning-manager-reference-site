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

export function shouldShowWeightedScoringBanner(
  training: PrimeLearningObject,
  loResources: PrimeLearningObjectResource[]
): boolean {
  if (training.gradebookEnabled !== true) {
    return false;
  }
  return loResources.some(r => {
    const w = getModuleGradebookWeight(r);
    return w !== null && w > 0;
  });
}

/**
 * Learner Gradebook module rows: which `loResources` to show when the API returns the full
 * module list. Uses `PrimeLearningObject` completion and gradebook flags (same sources as
 * `PrimeGradebookList` passing criteria). If the backend already returns a pre-filtered list,
 * this is idempotent for “show all modules” branches; avoid duplicating different server rules.
 *
 * Summary (when {@link PrimeLearningObject.gradebookAllModules} is not true):
 * - All modules required (`!hasOptionalLoResources`): show all.
 * - “Complete any N” / x-of-y (`hasOptionalLoResources` and `loResourceCompletionCount > 0`): show all.
 * - Selected required modules otherwise: if `gradebookPassingScore > 0`, show mandatory modules and
 *   any module with positive weight; if not, show mandatory modules only.
 * When `gradebookAllModules === true`, always show all modules.
 */
export function getGradebookVisibleModules(
  training: PrimeLearningObject,
  loResources: PrimeLearningObjectResource[]
): PrimeLearningObjectResource[] {
  if (!loResources?.length) {
    return [];
  }

  if (training.gradebookAllModules === true) {
    return loResources;
  }

  const passingScore = training.gradebookPassingScore;
  const hasPositivePassingAggregate =
    typeof passingScore === 'number' && !Number.isNaN(passingScore) && passingScore > 0;

  const hasOptionalCourseModules = training.hasOptionalLoResources === true;
  const isCompleteAnyNModules =
    hasOptionalCourseModules &&
    typeof training.loResourceCompletionCount === 'number' &&
    training.loResourceCompletionCount > 0;

  if (!hasOptionalCourseModules || isCompleteAnyNModules) {
    return loResources;
  }

  if (hasPositivePassingAggregate) {
    const positiveWeightIds = new Set(
      loResources
        .filter(r => {
          const w = getModuleGradebookWeight(r);
          return w !== null && w > 0;
        })
        .map(r => r.id)
    );
    return loResources.filter(r => r.mandatory || positiveWeightIds.has(r.id));
  }

  return loResources.filter(r => r.mandatory);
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
