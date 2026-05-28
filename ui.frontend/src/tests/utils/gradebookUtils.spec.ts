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
  getGradeFormLoResource,
  getGradebookProgressMetrics,
  getGradebookCompletionTargetN,
  getGradebookPassingCriteriaText,
  getGradebookSummaryState,
  getGradebookVisibleModules,
  getLoResourceCompletionTargetCount,
  getModuleGradebookWeight,
  GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES,
  GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES,
  getModuleScorePercent,
  getWeightedContributionPercent,
  isGradebookVisibleToLearner,
  isResourceGradeCompleted,
  normalizeGradebookMetricsModules,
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
  describe('getGradeFormLoResource', () => {
    it('returns undefined for missing, empty, or non-matching grades', () => {
      expect(getGradeFormLoResource('res1', undefined)).toBeUndefined();
      expect(getGradeFormLoResource('res1', [])).toBeUndefined();
      expect(
        getGradeFormLoResource('res1', [
          { id: 'other', completed: true } as PrimeLearningObjectResourceGrade,
        ])
      ).toBeUndefined();
    });

    it('matches first grade whose composite id includes the resource id', () => {
      const grades = [
        { id: 'prefix_res1_suffix', completed: true } as PrimeLearningObjectResourceGrade,
        { id: 'other', completed: false } as PrimeLearningObjectResourceGrade,
      ];
      expect(getGradeFormLoResource('res1', grades)).toBe(grades[0]);
    });

    it('treats resource id as literal substring (no RegExp metacharacters)', () => {
      const grades = [
        { id: 'grade.course.1', completed: true } as PrimeLearningObjectResourceGrade,
      ];
      expect(getGradeFormLoResource('course.1', grades)).toBe(grades[0]);
    });

    it('skips grades whose id is not a string', () => {
      const grades = [{ id: 123 as unknown as string, completed: true } as PrimeLearningObjectResourceGrade];
      expect(getGradeFormLoResource('1', grades)).toBeUndefined();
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
      const training = baseTraining({ gradebookAllModules: false, gradebookPassingScore: 70 });
      expect(getGradebookVisibleModules(training, ordered2).map(r => r.id)).toEqual(['a', 'c']);
      // hasOptionalLoResources and loResourceCompletionCount must not affect the row filter
      expect(
        getGradebookVisibleModules(
          baseTraining({ gradebookAllModules: false, hasOptionalLoResources: true, loResourceCompletionCount: 3, gradebookPassingScore: 70 }),
          ordered2
        ).map(r => r.id)
      ).toEqual(['a', 'c']);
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
      expect(getT).toHaveBeenCalledWith(GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_ALL_MODULES, true);
      expect(getTR).not.toHaveBeenCalled();
    });

    it('uses complete-any copy with string count when hasOptionalLoResources is true', () => {
      jest.spyOn(translationService, 'GetTranslation');
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockReturnValue('COMPLETE_ANY');
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          count: 3,
          hasOptionalLoResources: true,
        })
      ).toBe('COMPLETE_ANY');
      expect(getTR).toHaveBeenCalledWith(GRADEBOOK_PASSING_CRITERIA_COMPLETE_ANY, { count: '3' }, true);
    });

    it('uses required-modules copy when optional resources exist but some modules are mandatory', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockReturnValue('REQUIRED_MODULES');
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          count: 2,
          hasOptionalLoResources: true,
          mandatoryCount: 2,
        })
      ).toBe('REQUIRED_MODULES');
      expect(getTR).toHaveBeenCalledWith(
        GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES,
        { count: '2' },
        true
      );
    });

    it('uses required-modules copy with string count when hasOptionalLoResources is false', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockReturnValue('REQUIRED_MODULES');
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          count: 2,
          hasOptionalLoResources: false,
        })
      ).toBe('REQUIRED_MODULES');
      expect(getTR).toHaveBeenCalledWith(
        GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES,
        { count: '2' },
        true
      );
    });

    it('defaults to required-modules copy when hasOptionalLoResources is omitted', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockReturnValue('REQUIRED_MODULES');
      getGradebookPassingCriteriaText('en_US', { allCoreMandatory: false, count: 2 });
      expect(getTR).toHaveBeenCalledWith(
        GRADEBOOK_BANNER_CRITERIA_IN_PROGRESS_REQUIRED_MODULES,
        { count: '2' },
        true
      );
    });

    it('passes empty count placeholder when count is missing, NaN, or null', () => {
      const getTR = jest
        .spyOn(translationService, 'GetTranslationsReplaced')
        .mockImplementation((_k, p) => String(p.count));
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          hasOptionalLoResources: true,
        })
      ).toBe('');
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          count: NaN,
          hasOptionalLoResources: true,
        })
      ).toBe('');
      expect(
        getGradebookPassingCriteriaText('en_US', {
          allCoreMandatory: false,
          count: null as unknown as number,
          hasOptionalLoResources: true,
        })
      ).toBe('');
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
          isCoursePassed: false,
          isCourseFailed: false,
          training: trainingOptional,
          modules: mods,
          gradeByLoResourceId: () => undefined,
        })
      ).toBe('NOT_STARTED');
    });

    it('IN_PROGRESS under completion-count rule until enough modules completed', () => {
      const gradeByLoResourceId = (id: string) => ({ completed: id === 'a' } as any);
      expect(
        getGradebookSummaryState({
          isCoursePassed: false,
          isCourseFailed: false,
          training: trainingOptional,
          modules: mods,
          gradeByLoResourceId,
        })
      ).toBe('IN_PROGRESS');
    });

    it('PASSED or FAILED under completion-count rule depending on enrollment state', () => {
      expect(
        getGradebookSummaryState({ isCoursePassed: true, isCourseFailed: false, training: trainingOptional, modules: mods, gradeByLoResourceId: () => ({ completed: true } as any) })
      ).toBe('PASSED');
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: true, training: trainingOptional, modules: mods, gradeByLoResourceId: () => ({ completed: true } as any) })
      ).toBe('FAILED');
    });

    it('IN_PROGRESS when no completion-count rule and mandatory incomplete', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const gradeByLoResourceId = (id: string) =>
        id === 'a' ? ({ completed: true } as any) : undefined;
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: false, training, modules: mods, gradeByLoResourceId })
      ).toBe('IN_PROGRESS');
    });

    it('treats zero mandatory modules as all mandatory complete (non-optional path)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const optionalOnly = [baseResource('x', false, 10)];
      expect(
        getGradebookSummaryState({
          isCoursePassed: true,
          isCourseFailed: false,
          training,
          modules: optionalOnly,
          gradeByLoResourceId: () => undefined,
        })
      ).toBe('PASSED');
    });

    it('IN_PROGRESS (not FAILED) when no mandatory modules, course not passed, and not all modules completed', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const allOptional = [
        baseResource('a', false, 90),
        baseResource('b', false, 10),
        baseResource('c', false, 22),
      ];
      const gradeByLoResourceId = (id: string) =>
        ({ completed: id === 'a', dateStarted: '2026-05-11T18:39:20Z' } as any);
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: false, training, modules: allOptional, gradeByLoResourceId })
      ).toBe('IN_PROGRESS');
    });

    it('FAILED on mandatory path when all mandatory complete and enrollment marks course failed', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const gradeByLoResourceId = () => ({ completed: true } as any);
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: true, training, modules: mods, gradeByLoResourceId })
      ).toBe('FAILED');
    });

    it('IN_PROGRESS when all mandatory complete but enrollment has not marked course failed', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const gradeByLoResourceId = () => ({ completed: true } as any);
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: false, training, modules: mods, gradeByLoResourceId })
      ).toBe('IN_PROGRESS');
    });

    it('NOT_STARTED when no activity detected (no grades, or grades with empty dateStarted and completed=false)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(
        getGradebookSummaryState({
          isCoursePassed: false,
          isCourseFailed: false,
          training,
          modules: mods,
          gradeByLoResourceId: () => undefined,
        })
      ).toBe('NOT_STARTED');
      expect(
        getGradebookSummaryState({
          isCoursePassed: false,
          isCourseFailed: false,
          training,
          modules: mods,
          gradeByLoResourceId: () => ({ completed: false, dateStarted: '' } as any),
        })
      ).toBe('NOT_STARTED');
    });

    it('returns PASSED immediately when coursePassed is true, regardless of module activity', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(
        getGradebookSummaryState({
          isCoursePassed: true,
          isCourseFailed: false,
          training,
          modules: mods,
          gradeByLoResourceId: () => undefined,
        })
      ).toBe('PASSED');
    });

    it('IN_PROGRESS once at least one module has dateStarted set', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const gradeByLoResourceId = (id: string) =>
        id === 'a' ? ({ completed: false, dateStarted: '2024-01-01T00:00:00Z' } as any) : undefined;
      expect(
        getGradebookSummaryState({ isCoursePassed: false, isCourseFailed: false, training, modules: mods, gradeByLoResourceId })
      ).toBe('IN_PROGRESS');
    });

    it('PASSED or FAILED on mandatory path depending on enrollment state (boundary)', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      expect(
        getGradebookSummaryState({
          isCoursePassed: true,
          isCourseFailed: false,
          training,
          modules: mods,
          gradeByLoResourceId: () => ({ completed: true } as any),
        })
      ).toBe('PASSED');
      expect(
        getGradebookSummaryState({
          isCoursePassed: false,
          isCourseFailed: true,
          training,
          modules: mods,
          gradeByLoResourceId: () => ({ completed: true } as any),
        })
      ).toBe('FAILED');
    });
  });

  describe('getGradebookProgressMetrics', () => {
    it('uses N progress under optional completion rule', () => {
      const training = baseTraining({ hasOptionalLoResources: true });
      const mods = [baseResource('a', true), baseResource('b', true)];
      const gradeByLoResourceId = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookProgressMetrics(training, mods, gradeByLoResourceId)).toEqual({
        completed: 1,
        total: 2,
      });
    });

    it('counts only mandatory rows when not using completion-count rule', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const mods = [baseResource('a', true), baseResource('b', false), baseResource('c', true)];
      const gradeByLoResourceId = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookProgressMetrics(training, mods, gradeByLoResourceId)).toEqual({
        completed: 1,
        total: 2,
      });
    });

    it('when all rows are optional (no mandatory), falls back to all-module progress', () => {
      const training = baseTraining({ hasOptionalLoResources: false });
      const mods = [baseResource('x', false), baseResource('y', false)];
      const gradeByLoResourceId = (id: string) => ({ completed: id === 'x' } as any);
      expect(getGradebookProgressMetrics(training, mods, gradeByLoResourceId)).toEqual({
        completed: 1,
        total: 2,
      });
    });

    it('normalizes mandatory flags when completion count equals table length', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 2,
      });
      const mods = [baseResource('a', false), baseResource('b', false)];
      const gradeByLoResourceId = (id: string) => ({ completed: id === 'a' } as any);
      expect(getGradebookProgressMetrics(training, mods, gradeByLoResourceId)).toEqual({
        completed: 1,
        total: 2,
      });
    });
  });

  describe('isGradebookVisibleToLearner', () => {
    const account: PrimeAccount = { gradebookVisibleLearner: true } as PrimeAccount;

    it('returns false when any required toggle is disabled or account is absent', () => {
      expect(isGradebookVisibleToLearner(baseTraining(), { gradebookVisibleLearner: false } as PrimeAccount)).toBe(false);
      expect(isGradebookVisibleToLearner(baseTraining(), null)).toBe(false);
      expect(isGradebookVisibleToLearner(baseTraining(), undefined)).toBe(false);
      expect(isGradebookVisibleToLearner(baseTraining({ gradebookVisibleLearner: false }), account)).toBe(false);
      expect(isGradebookVisibleToLearner(baseTraining({ gradebookEnabled: false }), account)).toBe(false);
    });

    it('returns true when all toggles and gradebook are enabled', () => {
      expect(isGradebookVisibleToLearner(baseTraining(), account)).toBe(true);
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

    it('returns null when maxScore is zero', () => {
      expect(getModuleScorePercent({ score: 50, maxScore: 0 } as any)).toBeNull();
    });

    it('computes (score / maxScore) × 100', () => {
      expect(getModuleScorePercent({ score: 75, maxScore: 100 } as any)).toBe(75);
      expect(getModuleScorePercent({ score: 1, maxScore: 4 } as any)).toBe(25);
      expect(getModuleScorePercent({ score: 50, maxScore: 50 } as any)).toBe(100);
    });
  });

  describe('getWeightedContributionPercent', () => {
    it('returns null when weight or score is null', () => {
      expect(getWeightedContributionPercent(null, 80)).toBeNull();
      expect(getWeightedContributionPercent(50, null)).toBeNull();
    });

    it('computes (weight × score) / 100 including zero weight and zero score', () => {
      expect(getWeightedContributionPercent(40, 80)).toBe(32);
      expect(getWeightedContributionPercent(100, 100)).toBe(100);
      expect(getWeightedContributionPercent(100, 0)).toBe(0);
      expect(getWeightedContributionPercent(0, 80)).toBe(0);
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

    it('preserves 0.5 decimal so paired values do not sum to 101 when displayed', () => {
      // 49.5 + 50.5 = 100; rounding to integers would give 50 + 51 = 101
      expect(formatGradebookPercent(49.5)).toBe('49.5%');
      expect(formatGradebookPercent(50.5)).toBe('50.5%');
    });

    it('rounds to nearest tenth', () => {
      expect(formatGradebookPercent(49.64)).toBe('49.6%');
      expect(formatGradebookPercent(49.66)).toBe('49.7%');
    });
  });
});
