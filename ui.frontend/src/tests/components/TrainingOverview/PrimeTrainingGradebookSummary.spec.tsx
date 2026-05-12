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
import PrimeTrainingGradebookSummary from '@components/TrainingOverview/PrimeTrainingGradebookSummary/PrimeTrainingGradebookSummary';
import { GradebookSummaryState } from '@utils/gradebookUtils';

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  // Appends serialised params so tests can assert interpolated values, e.g. "[score:75]"
  GetTranslationsReplaced: (key: string, params: Record<string, string | number>) => {
    const paramStr = Object.entries(params)
      .map(([k, v]) => `${k}:${v}`)
      .join(',');
    return paramStr ? `${key}[${paramStr}]` : key;
  },
}));

jest.mock('@adobe/react-spectrum', () => ({
  ContextualHelp: ({ children, 'aria-label': ariaLabel }: any) => (
    <div data-testid="contextual-help" aria-label={ariaLabel}>
      {children}
    </div>
  ),
  Link: ({ children, href }: any) => <a href={href}>{children}</a>,
}));

jest.mock('@spectrum-icons/workflow/AlertCircle', () => () => (
  <span data-testid="icon-alert" />
));
jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => () => (
  <span data-testid="icon-checkmark" />
));
jest.mock('@spectrum-icons/workflow/CloseCircle', () => () => (
  <span data-testid="icon-close" />
));

const defaultProgress = { completed: 0, total: 0 };

const renderSummary = (
  summaryState: GradebookSummaryState,
  overrides: Partial<React.ComponentProps<typeof PrimeTrainingGradebookSummary>> = {}
) =>
  render(
    <PrimeTrainingGradebookSummary
      passingCriteriaText="Complete all required modules"
      summaryState={summaryState}
      mandatoryProgress={defaultProgress}
      aggregateFormatted="alm.overview.gradebook.scoreDash"
      gradebookPassingScore={null}
      {...overrides}
    />
  );

describe('PrimeTrainingGradebookSummary', () => {
  describe('banner root element', () => {
    it('renders with the correct automation id', () => {
      const { container } = renderSummary('NOT_STARTED');
      expect(
        container.querySelector('[data-automationid="prime-gradebook-summary-banner"]')
      ).not.toBeNull();
    });

    it.each<[GradebookSummaryState, string, string | null]>([
      ['NOT_STARTED', 'alm.overview.gradebook.notStarted',    null],
      ['PASSED',      'alm.overview.gradebook.passed',         'icon-checkmark'],
      ['IN_PROGRESS', 'alm.overview.gradebook.completionPending', 'icon-alert'],
      ['PENDING',     'alm.overview.gradebook.completionPending', 'icon-alert'],
      ['FAILED',      'alm.overview.gradebook.failed',          'icon-close'],
    ])(
      '%s: banner root and pill carry data-variant, pill shows correct text and icon',
      (state, expectedTextKey, iconTestId) => {
        const { container, queryByTestId } = renderSummary(state);
        const banner = container.querySelector('[data-automationid="prime-gradebook-summary-banner"]');
        const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
        expect(banner?.getAttribute('data-variant')).toBe(state);
        expect(pill?.getAttribute('data-variant')).toBe(state);
        expect(pill?.textContent).toContain(expectedTextKey);
        if (iconTestId) {
          expect(queryByTestId(iconTestId)).not.toBeNull();
        } else {
          expect(queryByTestId('icon-alert')).toBeNull();
          expect(queryByTestId('icon-checkmark')).toBeNull();
          expect(queryByTestId('icon-close')).toBeNull();
        }
      }
    );
  });

  describe('passing criteria section', () => {
    it('renders criteria label key and text inside a role=status element when text is provided', () => {
      const { container } = renderSummary('NOT_STARTED', {
        passingCriteriaText: 'Complete 3 modules',
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).toContain('alm.overview.gradebook.passingCriteriaLabel');
      expect(section?.textContent).toContain('Complete 3 modules');
    });

    it('renders the spacer (aria-hidden) and does not render the passing criteria label when text is empty', () => {
      const { container } = renderSummary('NOT_STARTED', { passingCriteriaText: '' });
      expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
      expect(container.textContent).not.toContain('alm.overview.gradebook.passingCriteriaLabel');
    });

    it('appends the minimum aggregate sentence when gradebookPassingScore is set', () => {
      const { container } = renderSummary('IN_PROGRESS', {
        passingCriteriaText: 'Complete 2 modules',
        gradebookPassingScore: 70,
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).toContain('alm.overview.gradebook.passingCriteriaJoiner');
      expect(section?.textContent).toContain(
        'alm.overview.gradebook.passingCriteriaMinimumAggregateShort'
      );
    });

    it('rounds the passing score before injecting it into the minimum aggregate sentence', () => {
      const { container } = renderSummary('IN_PROGRESS', {
        passingCriteriaText: 'Complete all',
        gradebookPassingScore: 74.9,
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).toContain('[score:75]');
    });

    it.each([null, undefined])(
      'does not append the minimum aggregate sentence when gradebookPassingScore is %s',
      score => {
        const { container } = renderSummary('NOT_STARTED', {
          passingCriteriaText: 'Complete 2 modules',
          gradebookPassingScore: score,
        });
        const section = container.querySelector('[role="status"]');
        expect(section?.textContent).not.toContain(
          'alm.overview.gradebook.passingCriteriaJoiner'
        );
      }
    );
  });

  describe('mandatory progress metric', () => {
    it.each([
      [{ completed: 2, total: 4 }, '2/4'],
      [{ completed: 0, total: 3 }, '0/3'],
      [{ completed: 3, total: 3 }, '3/3'],
    ])('shows %s as progress fraction', (progress, expected) => {
      const { container } = renderSummary('IN_PROGRESS', { mandatoryProgress: progress });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe(expected);
    });

    it('shows the score dash translation when total is zero', () => {
      const { container } = renderSummary('NOT_STARTED', {
        mandatoryProgress: { completed: 0, total: 0 },
      });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });
  });

  describe('aggregate score metric', () => {
    // Merged: same selector, different aggregateFormatted input.
    it.each([
      ['78.5%'],
      ['alm.overview.gradebook.scoreDash'],
    ])('renders aggregateFormatted "%s" in the aggregate banner span', aggregateFormatted => {
      const { container } = renderSummary('NOT_STARTED', { aggregateFormatted });
      const span = container.querySelector('[data-automationid="gradebook-aggregate-banner"]');
      expect(span?.textContent).toBe(aggregateFormatted);
    });
  });

  describe('aggregate score tooltip', () => {
    it('renders the aggregate info tooltip with the correct aria-label', () => {
      const { getByTestId } = renderSummary('NOT_STARTED');
      expect(getByTestId('contextual-help').getAttribute('aria-label')).toBe(
        'alm.overview.gradebook.aggregateScore.infoAria'
      );
    });

    it('renders two tooltip paragraphs inside the contextual help', () => {
      const { getByTestId } = renderSummary('NOT_STARTED');
      const tooltip = getByTestId('contextual-help');
      expect(tooltip.textContent).toContain('alm.overview.gradebook.aggregateScore.tooltipPara1');
      expect(tooltip.textContent).toContain('alm.overview.gradebook.aggregateScore.tooltipPara2');
    });
  });
});
