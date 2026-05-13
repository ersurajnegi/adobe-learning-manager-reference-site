/**
Copyright 2025 Adobe. All rights reserved.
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
import { useTrainingCompletionStatusCard } from '@hooks/training/useTrainingCompletionStatusCard';
import { CERTIFICATION, CONTENT, COURSE, PREWORK } from '@utils/constants';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectInstanceEnrollment,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '@models/PrimeModels';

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
    gradebookPassingScore: null,
    ...overrides,
  } as PrimeLearningObject);

const makeInstance = (
  contentResources: PrimeLearningObjectResource[]
): PrimeLearningObjectInstance =>
  ({
    id: 'instance-1',
    loResources: contentResources,
  } as PrimeLearningObjectInstance);

const makeContentResource = (
  id: string,
  overrides: Partial<PrimeLearningObjectResource> = {}
): PrimeLearningObjectResource =>
  ({
    id,
    loResourceType: CONTENT,
    mandatory: true,
    weight: null,
    ...overrides,
  } as PrimeLearningObjectResource);

const makeGrade = (
  id: string,
  overrides: Partial<PrimeLearningObjectResourceGrade> = {}
): PrimeLearningObjectResourceGrade =>
  ({ id, completed: false, hasPassed: false, dateStarted: '', ...overrides } as any);

const baseParams = {
  training: makeTraining(),
  trainingInstance: makeInstance([]),
  enrollment: null as PrimeLearningObjectInstanceEnrollment | null | undefined,
  isEnrolled: true,
  loType: COURSE,
};

describe('useTrainingCompletionStatusCard', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('minimumAggregateScoreRounded', () => {
    it('is null when gradebookPassingScore is not a finite number', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          training: makeTraining({ gradebookPassingScore: undefined as unknown as number }),
        })
      );
      expect(result.current!.minimumAggregateScoreRounded).toBeNull();
    });

    it('is null when gradebookPassingScore is NaN', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          training: makeTraining({ gradebookPassingScore: Number.NaN }),
        })
      );
      expect(result.current!.minimumAggregateScoreRounded).toBeNull();
    });

    it('rounds a numeric passing score', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          training: makeTraining({ gradebookPassingScore: 72.4 }),
        })
      );
      expect(result.current!.minimumAggregateScoreRounded).toBe(72);
    });
  });

  describe('currentAggregatePercent', () => {
    it('is null when loType is not a course', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          loType: CERTIFICATION,
          trainingInstance: makeInstance([makeContentResource('r1', { weight: 100 })]),
          enrollment: {
            loResourceGrades: [makeGrade('inst_r1_g', { score: 80, maxScore: 100 })],
          } as PrimeLearningObjectInstanceEnrollment,
        })
      );
      expect(result.current!.currentAggregatePercent).toBeNull();
    });

    it('is null when learner is not enrolled', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          isEnrolled: false,
          trainingInstance: makeInstance([makeContentResource('r1', { weight: 100 })]),
          enrollment: {
            loResourceGrades: [makeGrade('inst_r1_g', { score: 80, maxScore: 100 })],
          } as PrimeLearningObjectInstanceEnrollment,
        })
      );
      expect(result.current!.currentAggregatePercent).toBeNull();
    });

    it('is null when there are no Content modules on the instance', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          trainingInstance: makeInstance([
            { id: 'x1', loResourceType: PREWORK, weight: 100 } as PrimeLearningObjectResource,
          ]),
          enrollment: {
            loResourceGrades: [makeGrade('inst_x1_g', { score: 80, maxScore: 100 })],
          } as PrimeLearningObjectInstanceEnrollment,
        })
      );
      expect(result.current!.currentAggregatePercent).toBeNull();
    });

    it('computes weighted aggregate for enrolled course with Content modules and grades', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          trainingInstance: makeInstance([
            makeContentResource('r1', { weight: 60 }),
            makeContentResource('r2', { weight: 40 }),
          ]),
          enrollment: {
            loResourceGrades: [
              makeGrade('inst_r1_g', { score: 90, maxScore: 100 }),
              makeGrade('inst_r2_g', { score: 50, maxScore: 100 }),
            ],
          } as PrimeLearningObjectInstanceEnrollment,
        })
      );
      // (60*90)/100 + (40*50)/100 = 54 + 20 = 74
      expect(result.current!.currentAggregatePercent).toBe(74);
    });

    it('returns 0 when scores yield zero contribution with positive weights', () => {
      const { result } = renderHook(() =>
        useTrainingCompletionStatusCard({
          ...baseParams,
          trainingInstance: makeInstance([makeContentResource('r1', { weight: 100 })]),
          enrollment: {
            loResourceGrades: [makeGrade('inst_r1_g', { score: 0, maxScore: 100 })],
          } as PrimeLearningObjectInstanceEnrollment,
        })
      );
      expect(result.current!.currentAggregatePercent).toBe(0);
    });
  });
});
