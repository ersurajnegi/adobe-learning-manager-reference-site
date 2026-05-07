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
  formatGradebookPercent,
  getGradeForResource,
  getGradebookVisibleModules,
  getModuleGradebookWeight,
  getModuleScorePercent,
  getWeightedContributionPercent,
  isGradebookVisibleToLearner,
  shouldShowWeightedScoringBanner,
  sumWeightedGradebookContributions,
} from '../../almLib/utils/gradebookUtils';
import { PrimeLearningObjectResourceGrade } from '../../almLib/models/PrimeModels';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectResource,
} from '../../almLib/models/PrimeModels';

const baseResource = (
  id: string,
  mandatory: boolean,
  weight?: number | null
): PrimeLearningObjectResource =>
  ({
    id,
    mandatory,
    weight,
  } as PrimeLearningObjectResource);

const baseTraining = (overrides: Partial<PrimeLearningObject> = {}): PrimeLearningObject =>
  ({
    hasOptionalLoResources: false,
    loResourceCompletionCount: 0,
    gradebookPassingScore: null,
    gradebookAllModules: undefined,
    gradebookEnabled: true,
    gradebookVisibleLearner: true,
    ...overrides,
  } as PrimeLearningObject);

describe('gradebookUtils', () => {
  describe('getGradeForResource', () => {
    it('returns undefined when grades missing', () => {
      expect(getGradeForResource(undefined, 'res1')).toBeUndefined();
    });

    it('matches first grade whose composite id includes the resource id', () => {
      const grades = [
        { id: 'prefix_res1_suffix', completed: true } as PrimeLearningObjectResourceGrade,
        { id: 'other', completed: false } as PrimeLearningObjectResourceGrade,
      ];
      expect(getGradeForResource(grades, 'res1')).toBe(grades[0]);
    });

    it('treats resource id as literal substring (no RegExp metacharacters)', () => {
      const grades = [
        { id: 'grade.course.1', completed: true } as PrimeLearningObjectResourceGrade,
      ];
      expect(getGradeForResource(grades, 'course.1')).toBe(grades[0]);
    });
  });

  describe('getGradebookVisibleModules', () => {
    const modA = baseResource('a', true, null);
    const modB = baseResource('b', false, null);
    const modC = baseResource('c', false, 25);
    const ordered = [modA, modB, modC];

    it('returns empty when loResources is empty', () => {
      expect(getGradebookVisibleModules(baseTraining(), [])).toEqual([]);
    });

    it('gradebookAllModules true shows all modules regardless of other flags', () => {
      const training = baseTraining({
        gradebookAllModules: true,
        hasOptionalLoResources: true,
        gradebookPassingScore: 0,
      });
      expect(getGradebookVisibleModules(training, ordered)).toEqual(ordered);
    });

    it('no optional course modules — show all', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(getGradebookVisibleModules(training, ordered)).toEqual(ordered);
    });

    it('x-of-y (optional + loResourceCompletionCount > 0) — show all', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 2,
        gradebookPassingScore: 70,
      });
      expect(getGradebookVisibleModules(training, ordered)).toEqual(ordered);
    });

    it('selected required + passing score > 0 — mandatory and positive-weight modules', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 0,
        gradebookPassingScore: 70,
      });
      expect(getGradebookVisibleModules(training, ordered).map(r => r.id)).toEqual(['a', 'c']);
    });

    it('selected required + no positive passing score — mandatory only (score 0 or null)', () => {
      const base = { hasOptionalLoResources: true, loResourceCompletionCount: 0 };
      expect(getGradebookVisibleModules(baseTraining({ ...base, gradebookPassingScore: 0 }), ordered).map(r => r.id)).toEqual(['a']);
      expect(getGradebookVisibleModules(baseTraining({ ...base, gradebookPassingScore: null }), ordered).map(r => r.id)).toEqual(['a']);
    });

    it('preserves input order for filtered rows', () => {
      const list = [baseResource('z', false, 10), baseResource('y', true, null), baseResource('x', false, 5)];
      const training = baseTraining({ hasOptionalLoResources: true, loResourceCompletionCount: 0, gradebookPassingScore: 50 });
      expect(getGradebookVisibleModules(training, list).map(r => r.id)).toEqual(['z', 'y', 'x']);
    });
  });

  describe('isGradebookVisibleToLearner', () => {
    const account: PrimeAccount = { gradebookVisibleLearner: true } as PrimeAccount;

    it('returns false when account disables learner gradebook', () => {
      expect(isGradebookVisibleToLearner(baseTraining(), { gradebookVisibleLearner: false } as PrimeAccount)).toBe(false);
    });

    it('returns true when all toggles and gradebook are enabled', () => {
      expect(isGradebookVisibleToLearner(baseTraining(), account)).toBe(true);
    });

    it('returns false when account is absent (null or undefined)', () => {
      expect(isGradebookVisibleToLearner(baseTraining(), null)).toBe(false);
      expect(isGradebookVisibleToLearner(baseTraining(), undefined)).toBe(false);
    });

    it('returns false when training.gradebookVisibleLearner is false', () => {
      expect(isGradebookVisibleToLearner(baseTraining({ gradebookVisibleLearner: false }), account)).toBe(false);
    });

    it('returns false when training.gradebookEnabled is false', () => {
      expect(isGradebookVisibleToLearner(baseTraining({ gradebookEnabled: false }), account)).toBe(false);
    });
  });

  describe('getModuleGradebookWeight', () => {
    it('returns null for non-numeric weight values (undefined, null, NaN)', () => {
      expect(getModuleGradebookWeight({ id: 'r1' } as PrimeLearningObjectResource)).toBeNull();
      expect(getModuleGradebookWeight({ id: 'r1', weight: null } as PrimeLearningObjectResource)).toBeNull();
      expect(getModuleGradebookWeight({ id: 'r1', weight: NaN } as PrimeLearningObjectResource)).toBeNull();
    });

    it('returns the numeric value as-is for valid weights including 0', () => {
      expect(getModuleGradebookWeight({ id: 'r1', weight: 30 } as PrimeLearningObjectResource)).toBe(30);
      expect(getModuleGradebookWeight({ id: 'r1', weight: 0 } as PrimeLearningObjectResource)).toBe(0);
    });
  });

  describe('shouldShowWeightedScoringBanner', () => {
    it('returns false when gradebookEnabled is false', () => {
      expect(shouldShowWeightedScoringBanner(baseTraining({ gradebookEnabled: false }), [baseResource('a', true, 50)])).toBe(false);
    });

    it('returns false when there are no positively-weighted resources (empty list or all zero/null weights)', () => {
      expect(shouldShowWeightedScoringBanner(baseTraining(), [])).toBe(false);
      expect(shouldShowWeightedScoringBanner(baseTraining(), [baseResource('a', true, 0), baseResource('b', false, null)])).toBe(false);
    });

    it('returns true when at least one resource has a positive weight', () => {
      expect(shouldShowWeightedScoringBanner(baseTraining(), [baseResource('a', true, null), baseResource('b', false, 25)])).toBe(true);
    });
  });

  describe('getModuleScorePercent', () => {
    it('returns null when grade is undefined', () => {
      expect(getModuleScorePercent(undefined)).toBeNull();
    });

    it('returns null for invalid score values (not a number or NaN)', () => {
      expect(getModuleScorePercent({ score: undefined, maxScore: 100 } as any)).toBeNull();
      expect(getModuleScorePercent({ score: NaN, maxScore: 100 } as any)).toBeNull();
    });

    it('returns null when maxScore is not positive (0 or negative)', () => {
      expect(getModuleScorePercent({ score: 50, maxScore: 0 } as any)).toBeNull();
      expect(getModuleScorePercent({ score: 50, maxScore: -10 } as any)).toBeNull();
    });

    it('computes (score / maxScore) × 100', () => {
      expect(getModuleScorePercent({ score: 75, maxScore: 100 } as any)).toBe(75);
      expect(getModuleScorePercent({ score: 1, maxScore: 4 } as any)).toBe(25);
      expect(getModuleScorePercent({ score: 50, maxScore: 50 } as any)).toBe(100);
    });
  });

  describe('getWeightedContributionPercent', () => {
    it('returns null when weight is missing or zero (null, 0)', () => {
      expect(getWeightedContributionPercent(null, 80)).toBeNull();
      expect(getWeightedContributionPercent(0, 80)).toBeNull();
    });

    it('returns null when score is null', () => {
      expect(getWeightedContributionPercent(50, null)).toBeNull();
    });

    it('computes (weight × score) / 100 including score boundaries', () => {
      expect(getWeightedContributionPercent(40, 80)).toBe(32);
      expect(getWeightedContributionPercent(100, 100)).toBe(100);
      expect(getWeightedContributionPercent(100, 0)).toBe(0);
    });
  });

  describe('sumWeightedGradebookContributions', () => {
    it('returns 0 when nothing is scorable (empty list or no grades)', () => {
      expect(sumWeightedGradebookContributions([], () => undefined)).toBe(0);
      expect(sumWeightedGradebookContributions([baseResource('a', true, 50)], () => undefined)).toBe(0);
    });

    it('returns 0 when all resources have null weight', () => {
      const grade = { id: 'a', score: 80, maxScore: 100 } as PrimeLearningObjectResourceGrade;
      expect(sumWeightedGradebookContributions([baseResource('a', true, null)], () => grade)).toBe(0);
    });

    it('sums contributions from multiple weighted modules', () => {
      const grades: Record<string, PrimeLearningObjectResourceGrade> = {
        a: { id: 'a', score: 90, maxScore: 100 } as PrimeLearningObjectResourceGrade,
        b: { id: 'b', score: 50, maxScore: 100 } as PrimeLearningObjectResourceGrade,
      };
      // r1: (60 * 90) / 100 = 54; r2: (40 * 50) / 100 = 20; sum = 74
      expect(sumWeightedGradebookContributions([baseResource('a', true, 60), baseResource('b', false, 40)], id => grades[id])).toBe(74);
    });

    it('ignores modules whose grade has no score data', () => {
      const grades: Record<string, PrimeLearningObjectResourceGrade> = {
        b: { id: 'b', score: 100, maxScore: 100 } as PrimeLearningObjectResourceGrade,
      };
      // r1 has no grade → contribution null; r2: (50 * 100) / 100 = 50
      expect(sumWeightedGradebookContributions([baseResource('a', true, 50), baseResource('b', false, 50)], id => grades[id])).toBe(50);
    });
  });

  describe('formatGradebookPercent', () => {
    it('omits decimal point for integer-rounded values (0, 75, 100, and trailing-zero decimals)', () => {
      expect(formatGradebookPercent(0)).toBe('0%');
      expect(formatGradebookPercent(75)).toBe('75%');
      expect(formatGradebookPercent(75.0)).toBe('75%');
      expect(formatGradebookPercent(100)).toBe('100%');
    });

    it('formats decimals to one place and rounds correctly', () => {
      expect(formatGradebookPercent(75.3)).toBe('75.3%');
      expect(formatGradebookPercent(75.25)).toBe('75.3%');
    });
  });
});
