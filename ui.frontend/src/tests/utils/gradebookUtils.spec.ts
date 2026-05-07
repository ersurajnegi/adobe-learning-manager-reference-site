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
  getGradeForResource,
  getGradebookVisibleModules,
  getModuleGradebookWeight,
  isGradebookVisibleToLearner,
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
      const result = getGradebookVisibleModules(training, ordered);
      expect(result.map(r => r.id)).toEqual(['a', 'c']);
      expect(getModuleGradebookWeight(modC)).toBe(25);
    });

    it('selected required + passing score 0 — mandatory only', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 0,
        gradebookPassingScore: 0,
      });
      expect(getGradebookVisibleModules(training, ordered).map(r => r.id)).toEqual(['a']);
    });

    it('selected required + no numeric passing score — mandatory only', () => {
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 0,
        gradebookPassingScore: null,
      });
      expect(getGradebookVisibleModules(training, ordered).map(r => r.id)).toEqual(['a']);
    });

    it('preserves input order for filtered rows', () => {
      const r1 = baseResource('z', false, 10);
      const r2 = baseResource('y', true, null);
      const r3 = baseResource('x', false, 5);
      const list = [r1, r2, r3];
      const training = baseTraining({
        hasOptionalLoResources: true,
        loResourceCompletionCount: 0,
        gradebookPassingScore: 50,
      });
      expect(getGradebookVisibleModules(training, list).map(r => r.id)).toEqual(['z', 'y', 'x']);
    });
  });

  describe('isGradebookVisibleToLearner', () => {
    const account: PrimeAccount = { gradebookVisibleLearner: true } as PrimeAccount;

    it('returns false when account disables learner gradebook', () => {
      const training = baseTraining();
      const acct = { gradebookVisibleLearner: false } as PrimeAccount;
      expect(isGradebookVisibleToLearner(training, acct)).toBe(false);
    });

    it('returns true when all toggles and gradebook enabled', () => {
      const training = baseTraining();
      expect(isGradebookVisibleToLearner(training, account)).toBe(true);
    });
  });
});
