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

import React from 'react';
import { act } from '@testing-library/react';
import ReactDOM from 'react-dom';
import { usePrimeGradebookDerivedMetrics } from '@hooks/training/usePrimeGradebookDerivedMetrics';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '@models/PrimeModels';

const mockGetEnrollment = jest.fn();

jest.mock('@utils/hooks', () => ({
  getEnrollment: (...args: any[]) => mockGetEnrollment(...args),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  // Appends serialised params so tests can assert interpolated values, e.g. "[count:2]"
  GetTranslationsReplaced: (key: string, params: Record<string, string | number>) => {
    const paramStr = Object.entries(params)
      .map(([k, v]) => `${k}:${v}`)
      .join(',');
    return paramStr ? `${key}[${paramStr}]` : key;
  },
  formatMap: {},
}));

function renderHook<T>(hookCallback: () => T) {
  const result: { current: T | null } = { current: null };
  function TestComponent() {
    result.current = hookCallback();
    return null;
  }
  const container = document.createElement('div');
  document.body.appendChild(container);
  act(() => {
    ReactDOM.render(React.createElement(TestComponent), container);
  });
  return {
    result,
    unmount: () => ReactDOM.unmountComponentAtNode(container),
  };
}

const makeTraining = (overrides: Partial<PrimeLearningObject> = {}): PrimeLearningObject =>
  ({
    hasOptionalLoResources: false,
    loResourceCompletionCount: 0,
    gradebookPassingScore: null,
    gradebookAllModules: undefined,
    gradebookEnabled: true,
    gradebookVisibleLearner: true,
    ...overrides,
  } as PrimeLearningObject);

const makeInstance = (): PrimeLearningObjectInstance =>
  ({ id: 'instance-1' } as PrimeLearningObjectInstance);

const makeResource = (
  id: string,
  overrides: Partial<PrimeLearningObjectResource> = {}
): PrimeLearningObjectResource =>
  ({ id, mandatory: false, weight: null, ...overrides } as PrimeLearningObjectResource);

const makeGrade = (
  id: string,
  overrides: Partial<PrimeLearningObjectResourceGrade> = {}
): PrimeLearningObjectResourceGrade =>
  ({ id, completed: false, hasPassed: false, dateStarted: '', ...overrides } as any);

describe('usePrimeGradebookDerivedMetrics', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    mockGetEnrollment.mockReset();
  });

  describe('isCoursePassed', () => {
    it('is false when there is no enrollment', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.isCoursePassed).toBe(false);
    });

    it('is false when enrollment exists but hasPassed is false', () => {
      mockGetEnrollment.mockReturnValue({ hasPassed: false, loResourceGrades: [] });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.isCoursePassed).toBe(false);
    });

    it('is true when enrollment.hasPassed is true', () => {
      mockGetEnrollment.mockReturnValue({ hasPassed: true, loResourceGrades: [] });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.isCoursePassed).toBe(true);
    });
  });

  describe('aggregateFormatted', () => {
    it('returns the score dash translation key when no module has a weighted contribution', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { weight: 50 })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.aggregateFormatted).toBe('alm.overview.gradebook.scoreDash');
    });

    it('returns formatted percent when at least one module has a weighted contribution', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [makeGrade('instance_r1_grade', { score: 80, maxScore: 100 })],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { weight: 50 })],
          contentLocale: 'en-US',
        })
      );
      // contribution = (50 * 80) / 100 = 40 → formatGradebookPercent(40) = '40%'
      expect(result.current!.aggregateFormatted).toBe('40%');
    });

    it('returns 0% (not a dash) when module has contribution of zero (score = 0)', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [makeGrade('instance_r1_grade', { score: 0, maxScore: 100 })],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { weight: 100 })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.aggregateFormatted).toBe('0%');
    });

    it('returns formatted aggregate for multiple weighted modules', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [
          makeGrade('inst_r1_g', { score: 90, maxScore: 100 }),
          makeGrade('inst_r2_g', { score: 50, maxScore: 100 }),
        ],
      });
      // r1: (60 * 90) / 100 = 54; r2: (40 * 50) / 100 = 20; total = 74
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { weight: 60 }),
            makeResource('r2', { weight: 40 }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.aggregateFormatted).toBe('74%');
    });
  });

  describe('summaryState', () => {
    it('is NOT_STARTED when not enrolled and no module activity', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { mandatory: true })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.summaryState).toBe('NOT_STARTED');
    });

    it('is IN_PROGRESS when enrolled and at least one module has dateStarted', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [
          makeGrade('inst_r1_g', { completed: false, dateStarted: '2024-01-01T00:00:00Z' }),
        ],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: false }),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { mandatory: true })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.summaryState).toBe('IN_PROGRESS');
    });

    it('is PASSED when enrolled, hasPassed=true and mandatory modules are complete', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: true,
        loResourceGrades: [makeGrade('inst_r1_g', { completed: true, hasPassed: true })],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: false }),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { mandatory: true })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.summaryState).toBe('PASSED');
    });

    it('is FAILED when all mandatory complete but hasPassed is false', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [makeGrade('inst_r1_g', { completed: true, hasPassed: false })],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: false }),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { mandatory: true })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.summaryState).toBe('FAILED');
    });
  });

  describe('progressMetrics', () => {
    it('returns { completed: 0, total: 0 } when no mandatory modules', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [makeResource('r1', { mandatory: false })],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.progressMetrics).toEqual({ completed: 0, total: 0 });
    });

    it('returns correct total for mandatory modules when no completions yet', () => {
      mockGetEnrollment.mockReturnValue({ hasPassed: false, loResourceGrades: [] });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: true }),
            makeResource('r2', { mandatory: true }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.progressMetrics).toEqual({ completed: 0, total: 2 });
    });

    it('increments completed count for each completed mandatory module', () => {
      mockGetEnrollment.mockReturnValue({
        hasPassed: false,
        loResourceGrades: [
          makeGrade('inst_r1_g', { completed: true }),
          makeGrade('inst_r2_g', { completed: false }),
        ],
      });
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining(),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: true }),
            makeResource('r2', { mandatory: true }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.progressMetrics).toEqual({ completed: 1, total: 2 });
    });
  });

  describe('passingCriteriaText', () => {
    it('uses the all-modules criteria key when every module is mandatory', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: false, loResourceCompletionCount: 0 }),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: true }),
            makeResource('r2', { mandatory: true }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.passingCriteriaText).toBe(
        'alm.overview.gradebook.inProgressCriteriaAllModules'
      );
    });

    it('uses the complete-any-N key when not all modules are mandatory', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: true, loResourceCompletionCount: 0 }),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: true }),
            makeResource('r2', { mandatory: false }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.passingCriteriaText).toContain(
        'alm.overview.gradebook.passingCriteriaCompleteAny'
      );
    });

    it('injects the mandatory module count into the any-N criteria text', () => {
      mockGetEnrollment.mockReturnValue(null);
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({ hasOptionalLoResources: true, loResourceCompletionCount: 0 }),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: true }),
            makeResource('r2', { mandatory: true }),
            makeResource('r3', { mandatory: false }),
          ],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.passingCriteriaText).toContain('[count:2]');
    });

    it('normalizes mandatory flags when loResourceCompletionCount equals module count', () => {
      mockGetEnrollment.mockReturnValue(null);
      // All 2 modules are optional, but completionCount=2 → normalize → all mandatory
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training: makeTraining({
            hasOptionalLoResources: false,
            loResourceCompletionCount: 2,
          }),
          trainingInstance: makeInstance(),
          loResources: [
            makeResource('r1', { mandatory: false }),
            makeResource('r2', { mandatory: false }),
          ],
          contentLocale: 'en-US',
        })
      );
      // After normalization all are mandatory → allCoreMandatory=true → all-modules key
      expect(result.current!.passingCriteriaText).toBe(
        'alm.overview.gradebook.inProgressCriteriaAllModules'
      );
    });
  });

  describe('enrollment forwarding', () => {
    it('returns the enrollment object from getEnrollment', () => {
      const enrollment = { hasPassed: false, loResourceGrades: [] };
      mockGetEnrollment.mockReturnValue(enrollment);
      const training = makeTraining();
      const instance = makeInstance();
      const { result } = renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training,
          trainingInstance: instance,
          loResources: [],
          contentLocale: 'en-US',
        })
      );
      expect(result.current!.enrollment).toBe(enrollment);
    });

    it('calls getEnrollment with the training and trainingInstance', () => {
      mockGetEnrollment.mockReturnValue(null);
      const training = makeTraining();
      const instance = makeInstance();
      renderHook(() =>
        usePrimeGradebookDerivedMetrics({
          training,
          trainingInstance: instance,
          loResources: [],
          contentLocale: 'en-US',
        })
      );
      expect(mockGetEnrollment).toHaveBeenCalledWith(training, instance);
    });
  });
});
