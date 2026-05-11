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

import * as translationService from '../../almLib/utils/translationService';
import {
  formatGradebookPercent,
  getGradeForResource,
  getGradebookBannerProgressMetrics,
  getGradebookCompletionTargetN,
  getGradebookInProgressPassingCriteriaLine,
  getGradebookInProgressPassingCriteriaTranslation,
  getGradebookPassingCriteriaText,
  getGradebookSummaryState,
  getGradebookVisibleModules,
  getLoResourceCompletionTargetCount,
  getModuleGradebookWeight,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_NO_SCORE,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_WITH_SCORE,
  GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY,
  getModuleScorePercent,
  getWeightedContributionPercent,
  hasAnyGradebookContribution,
  isGradebookVisibleToLearner,
  isResourceGradeCompleted,
  normalizeGradebookMetricsModules,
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

    it('returns undefined when grades array is empty or no id matches', () => {
      expect(getGradeForResource([], 'res1')).toBeUndefined();
      expect(
        getGradeForResource([{ id: 'other', completed: true } as PrimeLearningObjectResourceGrade], 'res1')
      ).toBeUndefined();
    });

    it('skips grades whose id is not a string', () => {
      const grades = [{ id: 123 as unknown as string, completed: true } as PrimeLearningObjectResourceGrade];
      expect(getGradeForResource(grades, '1')).toBeUndefined();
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

    it('when gradebookAllModules is not strictly false, shows all modules', () => {
      expect(getGradebookVisibleModules(baseTraining({ gradebookAllModules: undefined }), ordered)).toEqual(ordered);
      expect(getGradebookVisibleModules(baseTraining({ gradebookAllModules: true }), ordered)).toEqual(ordered);
    });

    it('when gradebookAllModules is false and passing score > 0 — mandatory modules with weight > 0 only', () => {
      const modA2 = baseResource('a', true, 40);
      const modB2 = baseResource('b', false, 50);
      const modC2 = baseResource('c', true, 30);
      const ordered2 = [modA2, modB2, modC2];
      const training = baseTraining({
        gradebookAllModules: false,
        gradebookPassingScore: 70,
      });
      expect(getGradebookVisibleModules(training, ordered2).map(r => r.id)).toEqual(['a', 'c']);
    });

    it('when gradebookAllModules is false and passing score is 0 or missing — mandatory only', () => {
      expect(
        getGradebookVisibleModules(
          baseTraining({ gradebookAllModules: false, gradebookPassingScore: 0 }),
          ordered
        ).map(r => r.id)
      ).toEqual(['a']);
      expect(
        getGradebookVisibleModules(
          baseTraining({ gradebookAllModules: false, gradebookPassingScore: null }),
          ordered
        ).map(r => r.id)
      ).toEqual(['a']);
    });

    it('optional flags and loResourceCompletionCount do not change row filter when allModules is false', () => {
      const modA2 = baseResource('a', true, 40);
      const modB2 = baseResource('b', false, 50);
      const modC2 = baseResource('c', true, 30);
      const ordered2 = [modA2, modB2, modC2];
      const training = baseTraining({
        gradebookAllModules: false,
        hasOptionalLoResources: true,
        loResourceCompletionCount: 3,
        gradebookPassingScore: 70,
      });
      expect(getGradebookVisibleModules(training, ordered2).map(r => r.id)).toEqual(['a', 'c']);
    });

    it('preserves input order for filtered rows', () => {
      const list = [
        baseResource('z', true, 10),
        baseResource('y', true, null),
        baseResource('x', true, 5),
      ];
      const training = baseTraining({ gradebookAllModules: false, gradebookPassingScore: 50 });
      expect(getGradebookVisibleModules(training, list).map(r => r.id)).toEqual(['z', 'x']);
    });
  });

  describe('normalizeGradebookMetricsModules', () => {
    it('forces mandatory true when completion count equals list length', () => {
      const list = [baseResource('a', false, null), baseResource('b', false, null)];
      const training = baseTraining({ loResourceCompletionCount: 2 });
      const out = normalizeGradebookMetricsModules(training, list);
      expect(out.every(r => r.mandatory)).toBe(true);
    });

    it('leaves mandatory flags when counts do not match', () => {
      const list = [baseResource('a', false, null)];
      const training = baseTraining({ loResourceCompletionCount: 2 });
      const out = normalizeGradebookMetricsModules(training, list);
      expect(out[0].mandatory).toBe(false);
    });

    it('returns a shallow copy of rows (new array and objects)', () => {
      const list = [baseResource('a', true, null)];
      const training = baseTraining({ loResourceCompletionCount: 0 });
      const out = normalizeGradebookMetricsModules(training, list);
      expect(out).not.toBe(list);
      expect(out[0]).not.toBe(list[0]);
      expect(out[0]).toEqual(list[0]);
    });
  });

  describe('getGradebookCompletionTargetN', () => {
    it('uses mandatory count when any mandatory exists', () => {
      expect(getGradebookCompletionTargetN([baseResource('a', true), baseResource('b', false)])).toBe(1);
    });

    it('uses total length when no mandatory modules', () => {
      expect(getGradebookCompletionTargetN([baseResource('a', false), baseResource('b', false)])).toBe(2);
    });

    it('returns 0 when module list is empty', () => {
      expect(getGradebookCompletionTargetN([])).toBe(0);
    });
  });

  describe('getLoResourceCompletionTargetCount', () => {
    it('matches getGradebookCompletionTargetN for the same resource list', () => {
      const list = [baseResource('a', true), baseResource('b', false)];
      expect(getLoResourceCompletionTargetCount(list)).toBe(getGradebookCompletionTargetN(list));
    });
  });

  describe('getGradebookPassingCriteriaText', () => {
    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('uses all-modules completion copy when allCoreMandatory is true', () => {
      const getT = jest.spyOn(translationService, 'GetTranslation').mockReturnValue('ALL_MODULES');
      const getTR = jest.spyOn(translationService, 'GetTranslationsReplaced');
      expect(getGradebookPassingCriteriaText('en_US', { allCoreMandatory: true })).toBe('ALL_MODULES');
      expect(getT).toHaveBeenCalledWith(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE, true);
      expect(getTR).not.toHaveBeenCalled();
    });

    it('uses complete-any copy with string count when not allCoreMandatory', () => {
      jest.spyOn(translationService, 'GetTranslation');
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockReturnValue('COMPLETE_ANY');
      expect(getGradebookPassingCriteriaText('en_US', { allCoreMandatory: false, count: 3 })).toBe(
        'COMPLETE_ANY'
      );
      expect(getTR).toHaveBeenCalledWith(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: '3' }, true);
    });

    it('passes empty count placeholder when count is missing or NaN', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockImplementation((_k, p) => String(p.count));
      expect(getGradebookPassingCriteriaText('en_US', { allCoreMandatory: false })).toBe('');
      expect(getGradebookPassingCriteriaText('en_US', { allCoreMandatory: false, count: NaN })).toBe('');
      expect(getTR).toHaveBeenLastCalledWith(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: '' }, true);
    });

    it('passes empty count placeholder when count is null', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockImplementation((_k, p) => String(p.count));
      expect(getGradebookPassingCriteriaText('en_US', { allCoreMandatory: false, count: null as unknown as number })).toBe(
        ''
      );
      expect(getTR).toHaveBeenLastCalledWith(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: '' }, true);
    });
  });

  describe('isResourceGradeCompleted', () => {
    it('is true only when completed flag is true', () => {
      expect(isResourceGradeCompleted({ completed: true } as any)).toBe(true);
      expect(isResourceGradeCompleted({ completed: false, hasPassed: true } as any)).toBe(false);
      expect(isResourceGradeCompleted(undefined)).toBe(false);
    });
  });

  describe('getGradebookSummaryState', () => {
    const trainingOptional = baseTraining({ hasOptionalLoResources: true });
    const mods = [baseResource('a', true, 50), baseResource('b', true, 50)];

    it('NOT_STARTED when optional course has no grades and learner has not passed', () => {
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training: trainingOptional,
          tableModules: mods,
          getGrade: () => undefined,
        })
      ).toBe('NOT_STARTED');
    });

    it('PENDING under completion-count rule until enough modules completed', () => {
      const getGrade = (id: string) =>
        ({ completed: id === 'a', hasPassed: false } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training: trainingOptional,
          tableModules: mods,
          getGrade,
        })
      ).toBe('PENDING');
    });

    it('PASSED under completion-count rule when completions met and course passed', () => {
      const getGrade = () => ({ completed: true, hasPassed: true } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: true,
          training: trainingOptional,
          tableModules: mods,
          getGrade,
        })
      ).toBe('PASSED');
    });

    it('FAILED under completion-count rule when completions met but course not passed', () => {
      const getGrade = () => ({ completed: true, hasPassed: true } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training: trainingOptional,
          tableModules: mods,
          getGrade,
        })
      ).toBe('FAILED');
    });

    it('IN_PROGRESS when no completion-count rule and mandatory incomplete', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = (id: string) =>
        id === 'a' ? ({ completed: true } as any) : undefined;
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('IN_PROGRESS');
    });

    it('treats zero mandatory modules as all mandatory complete (non-optional path)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const optionalOnly = [baseResource('x', false, 10)];
      expect(
        getGradebookSummaryState({
          coursePassed: true,
          training,
          tableModules: optionalOnly,
          getGrade: () => undefined,
        })
      ).toBe('PASSED');
    });

    it('FAILED on mandatory path when all mandatory complete but course not passed', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = () => ({ completed: true } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('FAILED');
    });

    it('NOT_STARTED when enrolled but no module has dateStarted or completed', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade: () => undefined,
        })
      ).toBe('NOT_STARTED');
    });

    it('NOT_STARTED when enrolled and grades exist but none have dateStarted or completed=true', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = () => ({ completed: false, dateStarted: '' } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('NOT_STARTED');
    });

    it('does NOT return NOT_STARTED when coursePassed is true (falls through to next rule)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(
        getGradebookSummaryState({
          coursePassed: true,
          training,
          tableModules: mods,
          getGrade: () => undefined,
        })
      ).not.toBe('NOT_STARTED');
    });

    it('IN_PROGRESS once at least one module has dateStarted set', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = (id: string) =>
        id === 'a' ? ({ completed: false, dateStarted: '2024-01-01T00:00:00Z' } as any) : undefined;
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('IN_PROGRESS');
    });

    it('PASSED when all mandatory complete and coursePassed is true (boundary: exactly passing threshold)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = () => ({ completed: true, hasPassed: true } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: true,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('PASSED');
    });

    it('FAILED when all mandatory complete and coursePassed is false (boundary: just below threshold)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const getGrade = () => ({ completed: true, hasPassed: false } as any);
      expect(
        getGradebookSummaryState({
          coursePassed: false,
          training,
          tableModules: mods,
          getGrade,
        })
      ).toBe('FAILED');
    });
  });

  describe('getGradebookBannerProgressMetrics', () => {
    it('uses N progress under optional completion rule', () => {
      const training = baseTraining({ hasOptionalLoResources: true });
      const mods = [baseResource('a', true), baseResource('b', true)];
      const getGrade = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookBannerProgressMetrics(training, mods, getGrade)).toEqual({
        completed: 1,
        total: 2,
      });
    });

    it('counts only mandatory rows when not using completion-count rule', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const mods = [baseResource('a', true), baseResource('b', false), baseResource('c', true)];
      const getGrade = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookBannerProgressMetrics(training, mods, getGrade)).toEqual({
        completed: 1,
        total: 2,
      });
    });

    it('when all rows are optional, mandatory-only banner metric is 0/0 (optional completions not counted)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const mods = [baseResource('x', false), baseResource('y', false)];
      const getGrade = (id: string) => ({ completed: id === 'x' } as any);
      expect(getGradebookBannerProgressMetrics(training, mods, getGrade)).toEqual({
        completed: 0,
        total: 0,
      });
    });

    it('normalizes mandatory flags when completion count equals table length', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 2,
      });
      const mods = [baseResource('a', false), baseResource('b', false)];
      const getGrade = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookBannerProgressMetrics(training, mods, getGrade)).toEqual({
        completed: 1,
        total: 2,
      });
    });
  });

  describe('getGradebookInProgressPassingCriteriaTranslation', () => {
    it('A_with_score when allCoreMandatory and minScore is defined (including 0)', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: true,
          minScore: 0,
        })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE,
        params: { score: '0' },
      });
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: true,
          minScore: 72,
        })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE,
        params: { score: '72' },
      });
    });

    it('A_no_score when allCoreMandatory and minScore is null or undefined', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: true,
          minScore: null,
        })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE,
        params: {},
      });
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', { allCoreMandatory: true })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_NO_SCORE,
        params: {},
      });
    });

    it('B_with_score when not all-core-mandatory and minScore is defined', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: false,
          count: 3,
          minScore: 80,
        })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_WITH_SCORE,
        params: { count: '3', score: '80' },
      });
    });

    it('B_no_score when not all-core-mandatory and no min score', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: false,
          count: 2,
          minScore: null,
        })
      ).toEqual({
        key: GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_X_OF_Y_NO_SCORE,
        params: { count: '2' },
      });
    });

    it('returns null when not all-core-mandatory and count is missing', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: false,
          minScore: null,
        })
      ).toBeNull();
    });

    it('returns null when not all-core-mandatory and count is NaN', () => {
      expect(
        getGradebookInProgressPassingCriteriaTranslation('en_US', {
          allCoreMandatory: false,
          count: NaN,
          minScore: 80,
        })
      ).toBeNull();
    });
  });

  describe('getGradebookInProgressPassingCriteriaLine', () => {
    it('delegates to translate and returns empty when translation is null', () => {
      const t = jest.fn((key: string, p: Record<string, string | number | boolean>) => `${key}:${JSON.stringify(p)}`);
      expect(
        getGradebookInProgressPassingCriteriaLine(
          'en_US',
          { allCoreMandatory: true, minScore: 5 },
          t
        )
      ).toContain(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE);
      expect(t).toHaveBeenCalledWith(
        GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES_WITH_SCORE,
        { score: '5' },
        'en_US'
      );
      expect(
        getGradebookInProgressPassingCriteriaLine('en_US', { allCoreMandatory: false }, t)
      ).toBe('');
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

    it('returns null when maxScore is missing or NaN', () => {
      expect(getModuleScorePercent({ score: 50 } as any)).toBeNull();
      expect(getModuleScorePercent({ score: 50, maxScore: NaN } as any)).toBeNull();
    });
  });

  describe('getWeightedContributionPercent', () => {
    it('returns null when weight is missing, zero, or negative', () => {
      expect(getWeightedContributionPercent(null, 80)).toBeNull();
      expect(getWeightedContributionPercent(0, 80)).toBeNull();
      expect(getWeightedContributionPercent(-10, 80)).toBeNull();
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

  describe('hasAnyGradebookContribution', () => {
    it('returns false when loResources is empty', () => {
      expect(hasAnyGradebookContribution([], () => undefined)).toBe(false);
    });

    it('returns false when all modules have no grade data', () => {
      expect(
        hasAnyGradebookContribution([baseResource('a', true, 50)], () => undefined)
      ).toBe(false);
    });

    it('returns false when all modules have null or zero weight', () => {
      const grade = { id: 'a', score: 80, maxScore: 100 } as PrimeLearningObjectResourceGrade;
      expect(
        hasAnyGradebookContribution([baseResource('a', true, null)], () => grade)
      ).toBe(false);
      expect(
        hasAnyGradebookContribution([baseResource('a', true, 0)], () => grade)
      ).toBe(false);
    });

    it('returns false when module has positive weight but no valid score', () => {
      const grade = { id: 'a', score: NaN, maxScore: 100 } as PrimeLearningObjectResourceGrade;
      expect(
        hasAnyGradebookContribution([baseResource('a', true, 50)], () => grade)
      ).toBe(false);
    });

    it('returns true when at least one module has a positive weight and valid score', () => {
      const grades: Record<string, PrimeLearningObjectResourceGrade> = {
        b: { id: 'b', score: 80, maxScore: 100 } as PrimeLearningObjectResourceGrade,
      };
      expect(
        hasAnyGradebookContribution(
          [baseResource('a', true, null), baseResource('b', false, 40)],
          id => grades[id]
        )
      ).toBe(true);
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
