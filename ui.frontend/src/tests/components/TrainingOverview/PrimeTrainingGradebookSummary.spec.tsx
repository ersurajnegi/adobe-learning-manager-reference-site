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

    it.each<GradebookSummaryState>(['NOT_STARTED', 'IN_PROGRESS', 'PASSED', 'FAILED', 'PENDING'])(
      'sets data-variant to %s on the banner root',
      state => {
        const { container } = renderSummary(state);
        const banner = container.querySelector('[data-automationid="prime-gradebook-summary-banner"]');
        expect(banner?.getAttribute('data-variant')).toBe(state);
      }
    );
  });

  describe('status badge / completion pill', () => {
    it('shows the Not started text for NOT_STARTED state', () => {
      const { container } = renderSummary('NOT_STARTED');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.textContent).toContain('alm.overview.gradebook.notStarted');
    });

    it('shows the Passed text for PASSED state', () => {
      const { container } = renderSummary('PASSED');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.textContent).toContain('alm.overview.gradebook.passed');
    });

    it('shows the completion pending text for IN_PROGRESS state', () => {
      const { container } = renderSummary('IN_PROGRESS');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.textContent).toContain('alm.overview.gradebook.completionPending');
    });

    it('shows the completion pending text for PENDING state', () => {
      const { container } = renderSummary('PENDING');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.textContent).toContain('alm.overview.gradebook.completionPending');
    });

    it('shows the Failed text for FAILED state', () => {
      const { container } = renderSummary('FAILED');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.textContent).toContain('alm.overview.gradebook.failed');
    });

    it('sets data-variant on the completion pill matching the summary state', () => {
      const { container } = renderSummary('FAILED');
      const pill = container.querySelector('[data-automationid="gradebook-completion-pending"]');
      expect(pill?.getAttribute('data-variant')).toBe('FAILED');
    });

    it('renders no icon for NOT_STARTED', () => {
      const { queryByTestId } = renderSummary('NOT_STARTED');
      expect(queryByTestId('icon-alert')).toBeNull();
      expect(queryByTestId('icon-checkmark')).toBeNull();
      expect(queryByTestId('icon-close')).toBeNull();
    });

    it('renders the checkmark icon for PASSED', () => {
      const { getByTestId } = renderSummary('PASSED');
      expect(getByTestId('icon-checkmark')).not.toBeNull();
    });

    it('renders the alert icon for IN_PROGRESS', () => {
      const { getByTestId } = renderSummary('IN_PROGRESS');
      expect(getByTestId('icon-alert')).not.toBeNull();
    });

    it('renders the alert icon for PENDING', () => {
      const { getByTestId } = renderSummary('PENDING');
      expect(getByTestId('icon-alert')).not.toBeNull();
    });

    it('renders the close icon for FAILED', () => {
      const { getByTestId } = renderSummary('FAILED');
      expect(getByTestId('icon-close')).not.toBeNull();
    });
  });

  describe('passing criteria section', () => {
    it('renders passing criteria text inside a role=status element when text is provided', () => {
      const { container } = renderSummary('NOT_STARTED', {
        passingCriteriaText: 'Complete 3 modules',
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).toContain('Complete 3 modules');
    });

    it('renders the passing criteria label key when text is provided', () => {
      const { container } = renderSummary('NOT_STARTED', {
        passingCriteriaText: 'Complete 3 modules',
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).toContain('alm.overview.gradebook.passingCriteriaLabel');
    });

    it('renders the spacer (aria-hidden) and does not render the passing criteria label when text is empty', () => {
      const { container } = renderSummary('NOT_STARTED', { passingCriteriaText: '' });
      // Spacer div is aria-hidden (the passing criteria div is not)
      expect(container.querySelector('[aria-hidden="true"]')).not.toBeNull();
      // The passing criteria label key is only rendered when text is provided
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

    it('does not append the minimum aggregate sentence when gradebookPassingScore is null', () => {
      const { container } = renderSummary('NOT_STARTED', {
        passingCriteriaText: 'Complete 2 modules',
        gradebookPassingScore: null,
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).not.toContain('alm.overview.gradebook.passingCriteriaJoiner');
    });

    it('does not append the minimum aggregate sentence when gradebookPassingScore is undefined', () => {
      const { container } = renderSummary('NOT_STARTED', {
        passingCriteriaText: 'Complete 2 modules',
        gradebookPassingScore: undefined,
      });
      const section = container.querySelector('[role="status"]');
      expect(section?.textContent).not.toContain('alm.overview.gradebook.passingCriteriaJoiner');
    });
  });

  describe('mandatory progress metric', () => {
    it('shows X/Y when total is greater than zero', () => {
      const { container } = renderSummary('IN_PROGRESS', {
        mandatoryProgress: { completed: 2, total: 4 },
      });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe('2/4');
    });

    it('shows 0/N when no modules are completed yet', () => {
      const { container } = renderSummary('NOT_STARTED', {
        mandatoryProgress: { completed: 0, total: 3 },
      });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe('0/3');
    });

    it('shows the score dash translation when total is zero', () => {
      const { container } = renderSummary('NOT_STARTED', {
        mandatoryProgress: { completed: 0, total: 0 },
      });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });

    it('shows N/N when all required modules are completed (fully passed)', () => {
      const { container } = renderSummary('PASSED', {
        mandatoryProgress: { completed: 3, total: 3 },
      });
      const metric = container.querySelector('[data-automationid="gradebook-mandatory-progress"]');
      expect(metric?.textContent).toBe('3/3');
    });
  });

  describe('aggregate score metric', () => {
    it('renders the aggregateFormatted value in the aggregate banner span', () => {
      const { container } = renderSummary('PASSED', { aggregateFormatted: '78.5%' });
      const span = container.querySelector('[data-automationid="gradebook-aggregate-banner"]');
      expect(span?.textContent).toBe('78.5%');
    });

    it('renders the score dash translation when aggregateFormatted is the dash key', () => {
      const { container } = renderSummary('NOT_STARTED', {
        aggregateFormatted: 'alm.overview.gradebook.scoreDash',
      });
      const span = container.querySelector('[data-automationid="gradebook-aggregate-banner"]');
      expect(span?.textContent).toBe('alm.overview.gradebook.scoreDash');
    });
  });

  describe('aggregate score tooltip', () => {
    it('renders the aggregate info tooltip button', () => {
      const { getByTestId } = renderSummary('NOT_STARTED');
      expect(getByTestId('contextual-help')).not.toBeNull();
    });

    it('sets the aria-label on the aggregate info tooltip', () => {
      const { getByTestId } = renderSummary('NOT_STARTED');
      const tooltip = getByTestId('contextual-help');
      expect(tooltip.getAttribute('aria-label')).toBe(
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
