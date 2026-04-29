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
import { useMemo } from 'react';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectResource,
} from '../../models';
import { isGradebookVisibleToLearner } from '../../utils/gradebookUtils';

export interface UseCourseGradebookTabParams {
  isPartOfParentLO: boolean;
  preWorkResources: PrimeLearningObjectResource[];
  moduleResources: PrimeLearningObjectResource[];
  testOutResources: PrimeLearningObjectResource[];
  training: PrimeLearningObject;
  account?: PrimeAccount | null;
}

export function useCourseGradebookTab(
  params: UseCourseGradebookTabParams
): {
  gradebookOrderedResources: PrimeLearningObjectResource[];
  showGradebookTab: boolean;
} {
  const { isPartOfParentLO, preWorkResources, moduleResources, testOutResources, training, account } =
    params;

  const gradebookOrderedResources = useMemo((): PrimeLearningObjectResource[] => {
    if (isPartOfParentLO) {
      return [];
    }
    const ordered: PrimeLearningObjectResource[] = [];
    if (preWorkResources?.length) {
      ordered.push(...preWorkResources);
    }
    if (moduleResources.length) {
      ordered.push(...moduleResources);
    }
    if (testOutResources?.length) {
      ordered.push(...testOutResources);
    }
    return ordered;
  }, [isPartOfParentLO, preWorkResources, moduleResources, testOutResources]);

  const showGradebookTab =
    !isPartOfParentLO &&
    gradebookOrderedResources.length > 0 &&
    isGradebookVisibleToLearner(training, account ?? undefined);

  return { gradebookOrderedResources, showGradebookTab };
}
