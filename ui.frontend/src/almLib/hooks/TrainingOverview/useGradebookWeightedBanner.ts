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
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
} from '../../models';
import { CONTENT, COURSE } from '../../utils/constants';
import { filterLoReourcesBasedOnResourceType } from '../../utils/hooks';
import { shouldShowWeightedScoringBanner } from '../../utils/gradebookUtils';

export function useGradebookWeightedBanner(
  training: PrimeLearningObject | undefined,
  trainingInstance: PrimeLearningObjectInstance | undefined
): {
  gradebookBannerResources: PrimeLearningObjectResource[];
  showWeightedScoringBanner: boolean;
} {
  const gradebookBannerResources = useMemo((): PrimeLearningObjectResource[] => {
    if (!trainingInstance || training?.loType !== COURSE) {
      return [];
    }
    const moduleResources = filterLoReourcesBasedOnResourceType(trainingInstance, CONTENT);
    const ordered: PrimeLearningObjectResource[] = [];
    if (moduleResources.length) {
      ordered.push(...moduleResources);
    }
    return ordered;
  }, [training, trainingInstance]);

  const showWeightedScoringBanner =
    training?.loType === COURSE &&
    !!training &&
    shouldShowWeightedScoringBanner(training, gradebookBannerResources);

  return { gradebookBannerResources, showWeightedScoringBanner };
}
