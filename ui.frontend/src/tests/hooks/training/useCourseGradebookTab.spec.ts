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
import { useCourseGradebookTab } from '@hooks/training/useCourseGradebookTab';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectResource,
} from '@models/PrimeModels';
import {
  getGradebookVisibleModules,
  isGradebookVisibleToLearner,
} from '@utils/gradebookUtils';

jest.mock('@utils/gradebookUtils', () => ({
  getGradebookVisibleModules: jest.fn(),
  isGradebookVisibleToLearner: jest.fn(),
}));

const mockGetGradebookVisibleModules = getGradebookVisibleModules as jest.Mock;
const mockIsGradebookVisibleToLearner = isGradebookVisibleToLearner as jest.Mock;

// Custom renderHook for @testing-library/react v9 (no built-in renderHook)
function renderHook<T>(hookCallback: () => T) {
  const result: any = { current: null };
  function TestComponent() {
    result.current = hookCallback();
    return null;
  }
  const container = document.createElement('div');
  document.body.appendChild(container);
  act(() => { ReactDOM.render(React.createElement(TestComponent), container); });
  return { result, unmount: () => ReactDOM.unmountComponentAtNode(container) };
}

const makeTraining = (overrides: Partial<PrimeLearningObject> = {}): PrimeLearningObject =>
  ({ ...overrides } as PrimeLearningObject);

const makeResource = (id: string): PrimeLearningObjectResource =>
  ({ id } as PrimeLearningObjectResource);

const makeAccount = (overrides: Partial<PrimeAccount> = {}): PrimeAccount =>
  ({ ...overrides } as PrimeAccount);

describe('useCourseGradebookTab', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  describe('gradebookOrderedResources', () => {
    it('returns empty array without calling getGradebookVisibleModules when moduleResources is empty', () => {
      mockIsGradebookVisibleToLearner.mockReturnValue(false);
      const { result } = renderHook(() =>
        useCourseGradebookTab({ moduleResources: [], training: makeTraining(), account: null, isEnrolled: true })
      );
      expect(result.current.gradebookOrderedResources).toEqual([]);
      expect(mockGetGradebookVisibleModules).not.toHaveBeenCalled();
    });

    it('delegates to getGradebookVisibleModules when moduleResources is non-empty', () => {
      const resources = [makeResource('r1'), makeResource('r2')];
      const filtered = [makeResource('r1')];
      mockGetGradebookVisibleModules.mockReturnValue(filtered);
      mockIsGradebookVisibleToLearner.mockReturnValue(true);

      const { result } = renderHook(() =>
        useCourseGradebookTab({ moduleResources: resources, training: makeTraining(), account: null, isEnrolled: true })
      );
      expect(result.current.gradebookOrderedResources).toBe(filtered);
      expect(mockGetGradebookVisibleModules).toHaveBeenCalledTimes(1);
    });

    it('passes training and moduleResources to getGradebookVisibleModules', () => {
      const training = makeTraining({ gradebookAllModules: true });
      const resources = [makeResource('r1')];
      mockGetGradebookVisibleModules.mockReturnValue(resources);
      mockIsGradebookVisibleToLearner.mockReturnValue(false);

      renderHook(() =>
        useCourseGradebookTab({ moduleResources: resources, training, account: null, isEnrolled: true })
      );
      expect(mockGetGradebookVisibleModules).toHaveBeenCalledWith(training, resources);
    });
  });

  describe('showGradebookTab', () => {
    it('is true when isGradebookVisibleToLearner returns true and learner is enrolled', () => {
      mockIsGradebookVisibleToLearner.mockReturnValue(true);
      const { result } = renderHook(() =>
        useCourseGradebookTab({ moduleResources: [], training: makeTraining(), account: makeAccount(), isEnrolled: true })
      );
      expect(result.current.showGradebookTab).toBe(true);
    });

    it('is false when isGradebookVisibleToLearner returns false', () => {
      mockIsGradebookVisibleToLearner.mockReturnValue(false);
      const { result } = renderHook(() =>
        useCourseGradebookTab({ moduleResources: [], training: makeTraining(), account: null, isEnrolled: true })
      );
      expect(result.current.showGradebookTab).toBe(false);
    });

    it('is false when learner is not enrolled even if isGradebookVisibleToLearner returns true', () => {
      mockIsGradebookVisibleToLearner.mockReturnValue(true);
      const { result } = renderHook(() =>
        useCourseGradebookTab({ moduleResources: [], training: makeTraining(), account: makeAccount(), isEnrolled: false })
      );
      expect(result.current.showGradebookTab).toBe(false);
    });

    it('passes training and account to isGradebookVisibleToLearner', () => {
      const training = makeTraining({ gradebookEnabled: true });
      const account = makeAccount({ gradebookVisibleLearner: true });
      mockIsGradebookVisibleToLearner.mockReturnValue(true);

      renderHook(() =>
        useCourseGradebookTab({ moduleResources: [], training, account, isEnrolled: true })
      );
      expect(mockIsGradebookVisibleToLearner).toHaveBeenCalledWith(training, account);
    });
  });
});
