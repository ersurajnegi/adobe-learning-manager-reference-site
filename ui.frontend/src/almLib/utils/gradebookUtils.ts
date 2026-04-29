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

import { PrimeAccount, PrimeLearningObject, PrimeLearningObjectResource } from '../models/PrimeModels';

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
