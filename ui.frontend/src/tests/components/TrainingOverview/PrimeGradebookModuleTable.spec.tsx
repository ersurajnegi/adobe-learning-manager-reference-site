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
import { defaultTheme, Provider as SpectrumProvider } from '@adobe/react-spectrum';
import { render, screen } from '@testing-library/react';
import { PrimeGradebookModuleTable } from '@components/TrainingOverview/PrimeGradebookModuleTable';
import {
  PrimeLearningObjectResource,
  PrimeLearningObjectResourceGrade,
} from '@models/PrimeModels';

const mockgetGradeFormLoResource = jest.fn(() => undefined);
const mockGetModuleGradebookWeight = jest.fn(() => null);
const mockGetModuleScorePercent = jest.fn(() => null);
const mockGetWeightedContributionPercent = jest.fn(() => null);
const mockFormatGradebookPercent = jest.fn((v: number) => `${v}%`);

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
  ALMTooltip: ({ message }: any) => <span data-testid="tooltip">{message}</span>,
}));

function renderWithSpectrum(ui: React.ReactElement) {
  return render(<SpectrumProvider theme={defaultTheme}>{ui}</SpectrumProvider>);
}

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
  aggregateFormatted: '45%',
  enrollment: null,
  hasOptionalLoResources: false,
};

describe('PrimeGradebookModuleTable', () => {
  beforeEach(() => {
    mockgetGradeFormLoResource.mockReturnValue(undefined);
    mockGetModuleGradebookWeight.mockReturnValue(null);
    mockGetModuleScorePercent.mockReturnValue(null);
    mockGetWeightedContributionPercent.mockReturnValue(null);
  });

  describe('table structure', () => {
    it('renders the table with the correct automation id', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.querySelector('[data-automationid="prime-gradebook-module-list"]')).not.toBeNull();
    });

    it('renders a row for each loResource', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1'), makeResource('r2'), makeResource('r3')]}
        />
      );
      expect(container.querySelectorAll('[data-automationid^="gradebook-row-"]')).toHaveLength(3);
    });

    it('renders no data rows when loResources is empty', () => {
      const { container } = renderWithSpectrum(<PrimeGradebookModuleTable {...defaultProps} loResources={[]} />);
      expect(container.querySelectorAll('[data-automationid^="gradebook-row-"]')).toHaveLength(0);
    });

    it('renders the footer aggregate with the passed aggregateFormatted value', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const footer = container.querySelector('[data-automationid="gradebook-footer-aggregate"]');
      expect(footer?.textContent).toBe('45%');
    });

    it('renders column headers', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const headers = Array.from(container.querySelectorAll('th')).map(th => th.textContent);
      expect(headers).toContain('alm.text.module');
      expect(headers).toContain('alm.overview.gradebook.column.status');
      expect(headers).toContain('alm.overview.gradebook.column.weightage');
      expect(headers).toContain('alm.overview.gradebook.column.score');
      expect(headers.some(h => h?.includes('alm.overview.gradebook.column.contribution'))).toBe(true);
    });

    it('renders the footer aggregate label', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(container.textContent).toContain('alm.overview.gradebook.footer.aggregateScore');
    });
  });

  describe('module row — module type label', () => {
    it('shows the format label when resourceType maps in formatMap', () => {
      renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { resourceType: 'Classroom' })]}
        />
      );
      expect(screen.getByText('alm.catalog.card.classroom')).toBeTruthy();
    });

    it('uses the checklist format key when resourceSubType is Checklist', () => {
      renderWithSpectrum(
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
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { mandatory: true })]}
        />
      );
      expect(container.querySelector('[data-automationid="gradebook-required-r1"]')).not.toBeNull();
    });

    it('shows the optional label for non-mandatory resources when training has optional modules', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          hasOptionalLoResources
          loResources={[makeResource('r1', { mandatory: false })]}
        />
      );
      expect(container.querySelector('[data-automationid="gradebook-optional-r1"]')).not.toBeNull();
    });

    it('shows the required pill for non-mandatory resources when training has no optional modules', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { mandatory: false })]}
        />
      );
      expect(container.querySelector('[data-automationid="gradebook-required-r1"]')).not.toBeNull();
    });
  });

  describe('module row — status pill', () => {
    it('shows completed when grade is completed and hasPassed', () => {
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: true, hasPassed: true })
      );
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.completed');
    });

    it('shows failed when grade is completed but not hasPassed', () => {
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: true, hasPassed: false })
      );
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.failed');
    });

    it('shows inProgress when dateStarted is set but not yet completed', () => {
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: false, dateStarted: '2024-01-01T00:00:00Z' })
      );
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.inProgress');
    });

    it('shows notStarted when no grade exists', () => {
      mockgetGradeFormLoResource.mockReturnValue(undefined);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.notStarted');
    });

    it('shows notStarted when grade exists but not started and not completed', () => {
      mockgetGradeFormLoResource.mockReturnValue(
        makeGrade({ completed: false, dateStarted: '', hasPassed: false })
      );
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const pill = container.querySelector('[data-automationid="gradebook-status-r1"]');
      expect(pill?.textContent).toBe('alm.overview.gradebook.notStarted');
    });
  });

  describe('module row — multiple attempt scoring label', () => {
    it.each([
      ['HIGHEST', 'alm.overview.moduleScoring.highest'],
      ['LATEST',  'alm.overview.moduleScoring.latest'],
    ])('shows correct label when multipleAttemptEnabled and moduleScoring is %s', (moduleScoring, expectedKey) => {
      renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[
            makeResource('r1', {
              multipleAttemptEnabled: true,
              multipleAttempt: { moduleScoring } as any,
            }),
          ]}
        />
      );
      const el = document.querySelector('[data-automationid="gradebook-scoring-r1"]');
      expect(el?.textContent).toBe(expectedKey);
    });

    it('hides scoring label when multipleAttemptEnabled is false even if moduleScoring is set', () => {
      renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[
            makeResource('r1', {
              multipleAttemptEnabled: false,
              multipleAttempt: { moduleScoring: 'LATEST' } as any,
            }),
          ]}
        />
      );
      expect(document.querySelector('[data-automationid="gradebook-scoring-r1"]')).toBeNull();
    });
  });

  describe('module row — weight and contribution', () => {

    it('shows dash for contribution when getWeightedContributionPercent returns null', () => {
      mockGetWeightedContributionPercent.mockReturnValue(null);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const contrib = container.querySelector('[data-automationid="gradebook-contribution-r1"]');
      expect(contrib?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });

    it('shows formatted contribution when getWeightedContributionPercent returns a value', () => {
      mockGetModuleGradebookWeight.mockReturnValue(40);
      mockGetModuleScorePercent.mockReturnValue(80);
      mockGetWeightedContributionPercent.mockReturnValue(32);
      mockFormatGradebookPercent.mockReturnValue('32%');
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable
          {...defaultProps}
          loResources={[makeResource('r1', { weight: 40 })]}
        />
      );
      const contrib = container.querySelector('[data-automationid="gradebook-contribution-r1"]');
      expect(contrib?.textContent).toBe('32%');
    });

    it('shows weight none when getModuleGradebookWeight returns null', () => {
      mockGetModuleGradebookWeight.mockReturnValue(null);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.none');
    });

    it('shows weight none when getModuleGradebookWeight returns zero', () => {
      mockGetModuleGradebookWeight.mockReturnValue(0);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.none');
    });

    it('shows weight percent line when getModuleGradebookWeight returns a positive value', () => {
      mockGetModuleGradebookWeight.mockReturnValue(40);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const weight = container.querySelector('[data-automationid="gradebook-weight-r1"]');
      expect(weight?.textContent).toBe('alm.overview.weightage.percentValue');
    });
  });

  describe('contribution column header tooltip', () => {
    it('renders an info trigger for the contribution column tooltip', () => {
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      expect(
        container.querySelector('[data-automationid="gradebook-contribution-header-tooltip"]')
      ).not.toBeNull();
    });
  });

  describe('module row — score column', () => {
    it('shows score dash when getModuleScorePercent returns null', () => {
      mockgetGradeFormLoResource.mockReturnValue(makeGrade());
      mockGetModuleScorePercent.mockReturnValue(null);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const score = container.querySelector('[data-automationid="gradebook-score-r1"]');
      expect(score?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });

    it('shows score percent line when scorePercent is available even if maxScore is not positive', () => {
      mockgetGradeFormLoResource.mockReturnValue(makeGrade());
      mockGetModuleScorePercent.mockReturnValue(88.2);
      const { container } = renderWithSpectrum(
        <PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />
      );
      const score = container.querySelector('[data-automationid="gradebook-score-r1"]');
      expect(score?.textContent).toBe('alm.overview.gradebook.scorePercentLine');
    });

    it('shows score fraction line when grade has a positive maxScore', () => {
      mockgetGradeFormLoResource.mockReturnValue(makeGrade({ score: 7, maxScore: 10 }));
      mockGetModuleScorePercent.mockReturnValue(70);
      renderWithSpectrum(<PrimeGradebookModuleTable {...defaultProps} loResources={[makeResource('r1')]} />);
      expect(screen.getByText('alm.overview.gradebook.scoreFraction')).toBeTruthy();
    });
  });
});
