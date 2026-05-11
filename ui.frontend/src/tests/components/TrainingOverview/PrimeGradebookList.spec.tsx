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
import { render } from '@testing-library/react';
import PrimeGradebookList from '@components/TrainingOverview/PrimeGradebookList/PrimeGradebookList';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
} from '@models/PrimeModels';
import { getEnrollment } from '@utils/hooks';
import { checkIsEnrolled } from '@utils/overview';

jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => ({ user: { contentLocale: 'en_US' } }),
}));

jest.mock('@utils/hooks', () => ({
  getEnrollment: jest.fn(() => null),
}));

jest.mock('@utils/overview', () => ({
  checkIsEnrolled: jest.fn(() => false),
}));

jest.mock('@utils/gradebookUtils', () => ({
  ...jest.requireActual('@utils/gradebookUtils'),
  formatGradebookPercent: () => '0%',
  sumWeightedGradebookContributions: () => 0,
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
}));

jest.mock('@components/TrainingOverview/PrimeGradebookModuleTable', () => ({
  PrimeGradebookModuleTable: ({ loResources }: any) => (
    <div data-testid="mock-module-table" data-count={loResources.length} />
  ),
}));

jest.mock('@components/TrainingOverview/PrimeGradebookSummaryBanner', () => ({
  PrimeGradebookSummaryBanner: ({ passingCriteriaText, summaryState, gradebookPassingScore }: any) => (
    <div
      data-testid="mock-summary-banner"
      data-criteria={passingCriteriaText}
      data-summary-state={summaryState}
      data-passing-score={gradebookPassingScore ?? ''}
    />
  ),
}));

const makeTraining = (overrides: Partial<PrimeLearningObject> = {}): PrimeLearningObject =>
  ({
    hasOptionalLoResources: false,
    loResourceCompletionCount: 0,
    ...overrides,
  } as PrimeLearningObject);

const makeInstance = (): PrimeLearningObjectInstance =>
  ({ id: 'instance-1' } as PrimeLearningObjectInstance);

const makeResource = (id: string): PrimeLearningObjectResource =>
  ({ id, mandatory: false } as PrimeLearningObjectResource);

describe('PrimeGradebookList', () => {
  const instance = makeInstance();

  beforeEach(() => {
    (getEnrollment as jest.Mock).mockReturnValue(null);
    (checkIsEnrolled as jest.Mock).mockReturnValue(false);
  });

  describe('empty state', () => {
    it('renders the no-modules message when loResources is empty', () => {
      const { container } = render(
        <PrimeGradebookList
          training={makeTraining()}
          trainingInstance={instance}
          loResources={[]}
        />
      );
      expect(container.textContent).toContain('alm.overview.no.modules');
    });

    it('does not render the gradebook container when loResources is empty', () => {
      const { container } = render(
        <PrimeGradebookList
          training={makeTraining()}
          trainingInstance={instance}
          loResources={[]}
        />
      );
      expect(container.querySelector('[data-automationid="prime-gradebook-container"]')).toBeNull();
    });
  });

  describe('with modules', () => {
    it('renders the gradebook container with the correct automation id', () => {
      const { container } = render(
        <PrimeGradebookList
          training={makeTraining()}
          trainingInstance={instance}
          loResources={[makeResource('r1')]}
        />
      );
      expect(container.querySelector('[data-automationid="prime-gradebook-container"]')).not.toBeNull();
    });

    it('renders PrimeGradebookSummaryBanner', () => {
      const { getByTestId } = render(
        <PrimeGradebookList
          training={makeTraining()}
          trainingInstance={instance}
          loResources={[makeResource('r1')]}
        />
      );
      expect(getByTestId('mock-summary-banner')).not.toBeNull();
    });

    it('renders PrimeGradebookModuleTable with all resources', () => {
      const resources = [makeResource('r1'), makeResource('r2')];
      const { getByTestId } = render(
        <PrimeGradebookList
          training={makeTraining()}
          trainingInstance={instance}
          loResources={resources}
        />
      );
      expect(getByTestId('mock-module-table').dataset.count).toBe('2');
    });

    it('passes gradebookPassingScore to the banner when set', () => {
      (getEnrollment as jest.Mock).mockReturnValue({ hasPassed: false, loResourceGrades: [] });
      (checkIsEnrolled as jest.Mock).mockReturnValue(true);
      const { getByTestId } = render(
        <PrimeGradebookList
          training={makeTraining({
            hasOptionalLoResources: true,
            loResourceCompletionCount: 1,
            gradebookPassingScore: 70,
          })}
          trainingInstance={instance}
          loResources={[makeResource('r1')]}
          gradebookPassingScore={70}
        />
      );
      // minimum aggregate score is passed as a prop to the banner (not embedded in passingCriteriaText)
      expect(getByTestId('mock-summary-banner').dataset.passingScore).toBe('70');
    });

    it('passes null gradebookPassingScore to the banner when not set', () => {
      (getEnrollment as jest.Mock).mockReturnValue({ hasPassed: false, loResourceGrades: [] });
      (checkIsEnrolled as jest.Mock).mockReturnValue(true);
      const { getByTestId } = render(
        <PrimeGradebookList
          training={makeTraining({ hasOptionalLoResources: false, loResourceCompletionCount: 0 })}
          trainingInstance={instance}
          loResources={[makeResource('r1')]}
          gradebookPassingScore={null}
        />
      );
      expect(getByTestId('mock-summary-banner').dataset.passingScore).toBe('');
    });
  });
});
