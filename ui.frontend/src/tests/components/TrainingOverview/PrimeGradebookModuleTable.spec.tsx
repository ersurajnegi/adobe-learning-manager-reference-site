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
import { render, screen } from '@testing-library/react';
import { PrimeGradebookModuleTable } from '@components/TrainingOverview/PrimeGradebookModuleTable';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '@models/PrimeModels';

const mockGetEnrollment = jest.fn(() => null);
const mockCheckIsEnrolled = jest.fn(() => false);
const mockgetGradeFormLoResource = jest.fn(() => undefined);
const mockGetModuleGradebookWeight = jest.fn(() => null);
const mockGetModuleScorePercent = jest.fn(() => null);
const mockGetWeightedContributionPercent = jest.fn(() => null);
const mockFormatGradebookPercent = jest.fn((v: number) => `${v}%`);

jest.mock('@utils/hooks', () => ({
  getEnrollment: (...args: any[]) => mockGetEnrollment(...args),
}));

jest.mock('@utils/overview', () => ({
  checkIsEnrolled: (...args: any[]) => mockCheckIsEnrolled(...args),
}));

jest.mock('@utils/gradebookUtils', () => ({
  ...jest.requireActual('@utils/gradebookUtils'),
  formatGradebookPercent: (...args: any[]) => mockFormatGradebookPercent(...args),
  getGradeFormLoResource: (...args: any[]) => mockgetGradeFormLoResource(...args),
  getModuleGradebookWeight: (...args: any[]) => mockGetModuleGradebookWeight(...args),
  getModuleScorePercent: (...args: any[]) => mockGetModuleScorePercent(...args),
  getWeightedContributionPercent: (...args: any[]) => mockGetWeightedContributionPercent(...args),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
  getPreferredLocalizedMetadata: (_data: any, _locale: string) => ({ name: 'Module Name' }),
  formatMap: {
    Classroom: 'alm.catalog.card.classroom',
    Checklist: 'alm.catalog.card.checklistActivity',
  },
}));

jest.mock('@utils/constants', () => ({
  ...jest.requireActual('@utils/constants'),
}));

jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => ({ user: { contentLocale: 'en-US' } }),
}));

jest.mock('@components/Common/ALMTooltip', () => ({
  ALMTooltip: ({ message }: { message: string }) => (
    <span data-testid="contribution-tooltip" data-message={message} />
  ),
}));

const makeTraining = (): PrimeLearningObject => ({ id: 'training-1' } as PrimeLearningObject);
const makeInstance = (): PrimeLearningObjectInstance => ({ id: 'instance-1' } as PrimeLearningObjectInstance);

const makeResource = (
  id: string,
  overrides: Partial<PrimeLearningObjectResource> = {}
): PrimeLearningObjectResource =>
  ({ id, mandatory: false, localizedMetadata: [], ...overrides } as PrimeLearningObjectResource);

const makeGrade = (
  overrides: Partial<PrimeLearningObjectResourceGrade> = {}
): PrimeLearningObjectResourceGrade =>
  ({ id: 'grade-1', completed: false, hasPassed: false, dateStarted: '', ...overrides } as any as PrimeLearningObjectResourceGrade);

const defaultProps = {
  training: makeTraining(),
  trainingInstance: makeInstance(),
  aggregateFormatted: '45%',
  allModulesMandatory: false,
};

describe('PrimeGradebookModuleTable', () => {
  beforeEach(() => {
    mockGetEnrollment.mockReturnValue(null);
    mockCheckIsEnrolled.mockReturnValue(false);
    mockgetGradeFormLoResource.mockReturnValue(undefined);
    mockGetModuleGradebookWeight.mockReturnValue(null);
    mockGetModuleScorePercent.mockReturnValue(null);
    mockGetWeightedContributionPercent.mockReturnValue(null);
  });

  describe('table structure', () => {
    it('renders the table with the correct automation id', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.querySelector('[data-automationid="prime-gradebook-module-list"]')).not.toBeNull();
    });

    it('renders a row for each loResource', () => {
      const { container } = render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1'), makeResource('r2'), makeResource('r3')]}
        />
      );
      expect(container.querySelectorAll('[data-automationid^="gradebook-row-"]')).toHaveLength(3);
    });

    it('renders no data rows when loResources is empty', () => {
      const { container } = render(<PrimeGradebookModuleTable {...defaultProps} loResources={[]} />);
      expect(container.querySelectorAll('[data-automationid^="gradebook-row-"]')).toHaveLength(0);
    });

    it('renders the footer aggregate with the passed aggregateFormatted value', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const footer = container.querySelector('[data-automationid="gradebook-footer-aggregate"]');
      expect(footer?.textContent).toBe('45%');
    });

    it('renders column headers', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const headers = Array.from(container.querySelectorAll('th')).map(th => th.textContent);
      expect(headers).toContain('alm.text.module');
      expect(headers).toContain('alm.overview.gradebook.column.status');
      expect(headers).toContain('alm.overview.gradebook.column.weightage');
      expect(headers).toContain('alm.overview.gradebook.column.score');
      expect(headers).toContain('alm.overview.gradebook.column.contribution');
    });

    it('renders the footer aggregate label', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.textContent).toContain('alm.overview.gradebook.footer.aggregateScore');
    });
  });

  describe('module row — module type label', () => {
    it('shows the format label when resourceType maps in formatMap', () => {
      render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { resourceType: 'Classroom' })]}
        />
      );
      expect(screen.getByText('alm.catalog.card.classroom')).toBeTruthy();
    });

    it('uses the checklist format key when resourceSubType is Checklist', () => {
      render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[
            makeResource('r1', {
              resourceType: 'Classroom',
              resourceSubType: 'CHECKLIST',
            }),
          ]}
        />
      );
      expect(screen.getByText('alm.catalog.card.checklistActivity')).toBeTruthy();
    });
  });

  describe('module row — required/optional labels', () => {
    it('shows the required pill for mandatory resources', () => {
      const { container } = render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { mandatory: true })]}
        />
      );
      expect(container.querySelector('[data-automationid="gradebook-required-r1"]')).not.toBeNull();
    });

    it('shows the optional label for non-mandatory resources', () => {
      const { container } = render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { mandatory: false })]}
        />
      );
      expect(container.querySelector('[data-automationid="gradebook-optional-r1"]')).not.toBeNull();
    });
  });

  describe('module row — status pill', () => {
    it('shows notStarted when not enrolled', () => {
      mockCheckIsEnrolled.mockReturnValue(false);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.notStarted');
    });

    it('shows completed when grade is completed and hasPassed', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: true, hasPassed: true })
      );
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.completed');
    });

    it('shows failed when grade is completed but not hasPassed', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: true, hasPassed: false })
      );
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.failed');
    });

    it('shows inProgress when enrolled and dateStarted is set but not yet completed', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: false, dateStarted: '2024-01-01T00:00:00Z' })
      );
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.inProgress');
    });

    it('shows notStarted when enrolled but no grade exists', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(undefined);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.notStarted');
    });

    it('shows notStarted when enrolled, grade exists, but not started and not completed', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: false, dateStarted: '', hasPassed: false })
      );
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.notStarted');
    });
  });

  describe('module row — multiple attempt scoring label', () => {
    it('shows highest scoring label when moduleScoring is HIGHEST', () => {
      render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[
            makeResource('r1', {
              multipleAttempt: { moduleScoring: 'HIGHEST' } as any,
            }),
          ]}
        />
      );
      const el = document.querySelector('[data-automationid="gradebook-scoring-r1"]');
      expect(el?.textContent).toBe('alm.overview.moduleScoring.highest');
    });

    it('shows latest scoring label when moduleScoring is not HIGHEST', () => {
      render(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[
            makeResource('r1', {
              multipleAttempt: { moduleScoring: 'LATEST' } as any,
            }),
          ]}
        />
      );
      const el = document.querySelector('[data-automationid="gradebook-scoring-r1"]');
      expect(el?.textContent).toBe('alm.overview.moduleScoring.latest');
    });
  });

  describe('module row — weight and contribution', () => {
    it('renders the weight automation id for each row', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.querySelector('[data-automationid="gradebook-weight-r1"]')).not.toBeNull();
    });

    it('renders the contribution automation id for each row', () => {
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.querySelector('[data-automationid="gradebook-contribution-r1"]')).not.toBeNull();
    });

    it('shows dash for contribution when getWeightedContributionPercent returns null', () => {
      mockGetWeightedContributionPercent.mockReturnValue(null);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const contrib = container.querySelector('[data-automationid="gradebook-contribution-r1"]');
      expect(contrib?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });

    it('shows formatted contribution when getWeightedContributionPercent returns a value', () => {
      mockGetWeightedContributionPercent.mockReturnValue(32);
      mockFormatGradebookPercent.mockReturnValue('32%');
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const contrib = container.querySelector('[data-automationid="gradebook-contribution-r1"]');
      expect(contrib?.textContent).toBe('32%');
    });

    it('shows weight none when getModuleGradebookWeight returns null', () => {
      mockGetModuleGradebookWeight.mockReturnValue(null);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.none');
    });

    it('shows weight none when getModuleGradebookWeight returns zero', () => {
      mockGetModuleGradebookWeight.mockReturnValue(0);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.none');
    });

    it('shows weight percent line when getModuleGradebookWeight returns a positive value', () => {
      mockGetModuleGradebookWeight.mockReturnValue(40);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.percentValue');
    });
  });

  describe('contribution column header tooltip', () => {
    it('passes the contribution tooltip translation key as the message to ALMTooltip', () => {
      const { getByTestId } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(getByTestId('contribution-tooltip').dataset.message).toBe(
        'alm.overview.gradebook.contribution.tooltip'
      );
    });
  });

  describe('module row — score column', () => {
    it('shows score dash when getModuleScorePercent returns null', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(makeGrade());
      mockGetModuleScorePercent.mockReturnValue(null);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const score = container.querySelector('[data-automationid="gradebook-score-r1"]');
      expect(score?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });

    it('shows score percent line when getModuleScorePercent returns a number', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(makeGrade());
      mockGetModuleScorePercent.mockReturnValue(88.2);
      const { container } = render(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const score = container.querySelector('[data-automationid="gradebook-score-r1"]');
      expect(score?.textContent).toBe('alm.overview.gradebook.scorePercentLine');
    });

    it('shows score fraction line when grade has a positive maxScore', () => {
      mockCheckIsEnrolled.mockReturnValue(true);
      mockgetGradeFormLoResource.mockReturnValue(makeGrade({ score: 7, maxScore: 10 }));
      mockGetModuleScorePercent.mockReturnValue(70);
      render(<PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />);
      expect(screen.getByText('alm.overview.gradebook.scoreParenFraction')).toBeTruthy();
    });
  });
});
