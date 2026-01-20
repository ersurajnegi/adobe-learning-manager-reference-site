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
import { render, fireEvent } from '@testing-library/react';
import { TrainingCardTitle } from '../../../components/Catalog/PrimeTrainingCardV2/TrainingCardTitle';

const defaultProps = {
  name: 'Advanced React Course',
  trainingId: 'course:123',
  accountId: 'account:456',
  trainingTypeLabel: 'Course',
  disableLinks: false,
  showExtraActions: false,
  showAddToMyLearningAction: true,
  showSaveAction: true,
  isJobAid: false,
  jobAidIconTemplate: () => <div data-testid="jobaid-icon">Job Aid Icon</div>,
  addIconTemplate: () => <div data-testid="add-icon">Add Icon</div>,
  bookmarkTemplate: () => <div data-testid="bookmark">Bookmark</div>,
  trainingLink: '/learningObject/course:123',
  onClick: jest.fn(),
};

describe('TrainingCardTitle', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        render(<TrainingCardTitle {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render title container with correct class', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleContainer = container.querySelector('.titleContainer');
      expect(titleContainer).toBeTruthy();
    });

    it('should render title with correct text', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleSpan = container.querySelector('[title="Advanced React Course"]');
      expect(titleSpan?.textContent).toBe('Advanced React Course');
    });

    it('should render title link with correct href', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('href')).toBe('/learningObject/course:123');
    });
  });

  describe('Title Link Behavior', () => {
    it('should have correct aria-label', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('aria-label')).toBe('Course, Advanced React Course');
    });

    it('should use javascript:void(0) when disableLinks is true', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} disableLinks={true} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('href')).toBe('javascript:void(0)');
    });

    it('should use actual link when disableLinks is false', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} disableLinks={false} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('href')).toBe('/learningObject/course:123');
    });

    it('should call onClick when title is clicked', () => {
      const onClick = jest.fn();
      const { container } = render(<TrainingCardTitle {...defaultProps} onClick={onClick} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );

      fireEvent.click(titleLink!);

      expect(onClick).toHaveBeenCalledTimes(1);
    });

    it('should pass event to onClick handler', () => {
      const onClick = jest.fn();
      const { container } = render(<TrainingCardTitle {...defaultProps} onClick={onClick} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );

      fireEvent.click(titleLink!);

      expect(onClick.mock.calls[0][0]).toBeTruthy();
    });
  });

  describe('Tab Index Behavior', () => {
    it('should have tabIndex 0 by default', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('0');
    });

    it('should have tabIndex -1 when widget disables links', () => {
      const widget = { attributes: { disableLinks: true } } as any;
      const { container } = render(<TrainingCardTitle {...defaultProps} widget={widget} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('-1');
    });

    it('should have tabIndex -1 when showExtraActions is true', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} showExtraActions={true} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('-1');
    });

    it('should have tabIndex -1 when both widget disables and showExtraActions', () => {
      const widget = { attributes: { disableLinks: true } } as any;
      const { container } = render(
        <TrainingCardTitle {...defaultProps} widget={widget} showExtraActions={true} />
      );
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('-1');
    });

    it('should have tabIndex 0 when widget is undefined', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} widget={undefined} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('0');
    });
  });

  describe('Job Aid Icon Display', () => {
    it('should show job aid icon when isJobAid is true and showAddToMyLearningAction is true', () => {
      const { getByTestId } = render(
        <TrainingCardTitle {...defaultProps} isJobAid={true} showAddToMyLearningAction={true} />
      );
      expect(getByTestId('jobaid-icon')).toBeTruthy();
    });

    it('should not show job aid icon when isJobAid is false', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle {...defaultProps} isJobAid={false} showAddToMyLearningAction={true} />
      );
      expect(queryByTestId('jobaid-icon')).toBeFalsy();
    });

    it('should not show job aid icon when showAddToMyLearningAction is false', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle {...defaultProps} isJobAid={true} showAddToMyLearningAction={false} />
      );
      expect(queryByTestId('jobaid-icon')).toBeFalsy();
    });
  });

  describe('Add Icon Display', () => {
    it('should show add icon when not job aid, not enrolled, and showAddToMyLearningAction', () => {
      const { getByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          isJobAid={false}
          enrollment={undefined}
          showAddToMyLearningAction={true}
        />
      );
      expect(getByTestId('add-icon')).toBeTruthy();
    });

    it('should not show add icon when isJobAid is true', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle {...defaultProps} isJobAid={true} enrollment={undefined} />
      );
      expect(queryByTestId('add-icon')).toBeFalsy();
    });

    it('should not show add icon when enrollment exists', () => {
      const enrollment = { id: 'enrollment:1' } as any;
      const { queryByTestId } = render(
        <TrainingCardTitle {...defaultProps} isJobAid={false} enrollment={enrollment} />
      );
      expect(queryByTestId('add-icon')).toBeFalsy();
    });

    it('should not show add icon when showAddToMyLearningAction is false', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          isJobAid={false}
          enrollment={undefined}
          showAddToMyLearningAction={false}
        />
      );
      expect(queryByTestId('add-icon')).toBeFalsy();
    });
  });

  describe('Bookmark Display', () => {
    it('should show bookmark when showSaveAction is true', () => {
      const { getByTestId } = render(<TrainingCardTitle {...defaultProps} showSaveAction={true} />);
      expect(getByTestId('bookmark')).toBeTruthy();
    });

    it('should not show bookmark when showSaveAction is false', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle {...defaultProps} showSaveAction={false} />
      );
      expect(queryByTestId('bookmark')).toBeFalsy();
    });
  });

  describe('Combined Scenarios', () => {
    it('should show all elements when conditions are met', () => {
      const { getByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          isJobAid={false}
          enrollment={undefined}
          showAddToMyLearningAction={true}
          showSaveAction={true}
        />
      );

      expect(getByTestId('add-icon')).toBeTruthy();
      expect(getByTestId('bookmark')).toBeTruthy();
    });

    it('should show only job aid icon for job aids', () => {
      const { getByTestId, queryByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          isJobAid={true}
          showAddToMyLearningAction={true}
          showSaveAction={true}
        />
      );

      expect(getByTestId('jobaid-icon')).toBeTruthy();
      expect(queryByTestId('add-icon')).toBeFalsy();
      expect(getByTestId('bookmark')).toBeTruthy();
    });

    it('should show only bookmark when enrolled and not job aid', () => {
      const enrollment = { id: 'enrollment:1' } as any;
      const { getByTestId, queryByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          isJobAid={false}
          enrollment={enrollment}
          showAddToMyLearningAction={true}
          showSaveAction={true}
        />
      );

      expect(queryByTestId('add-icon')).toBeFalsy();
      expect(queryByTestId('jobaid-icon')).toBeFalsy();
      expect(getByTestId('bookmark')).toBeTruthy();
    });

    it('should show no icons when all actions are disabled', () => {
      const { queryByTestId } = render(
        <TrainingCardTitle
          {...defaultProps}
          showAddToMyLearningAction={false}
          showSaveAction={false}
        />
      );

      expect(queryByTestId('add-icon')).toBeFalsy();
      expect(queryByTestId('jobaid-icon')).toBeFalsy();
      expect(queryByTestId('bookmark')).toBeFalsy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle special characters in title', () => {
      const specialTitle = 'C++ & <HTML> "Advanced" Course';
      const { container } = render(<TrainingCardTitle {...defaultProps} name={specialTitle} />);
      const titleSpan = container.querySelector('span[title]');
      expect(titleSpan?.textContent).toBe(specialTitle);
    });

    it('should handle very long titles', () => {
      const longTitle = 'A'.repeat(200);
      const { container } = render(<TrainingCardTitle {...defaultProps} name={longTitle} />);
      const titleSpan = container.querySelector('span[title]');
      expect(titleSpan?.textContent).toBe(longTitle);
    });

    it('should handle empty training type label', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} trainingTypeLabel="" />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('aria-label')).toBe(', Advanced React Course');
    });

    it('should handle widget without attributes', () => {
      const widget = {} as any;
      const { container } = render(<TrainingCardTitle {...defaultProps} widget={widget} />);
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('tabIndex')).toBe('0');
    });

    it('should render with id="title"', () => {
      const { container } = render(<TrainingCardTitle {...defaultProps} />);
      const titleLink = container.querySelector('#title');
      expect(titleLink).toBeTruthy();
    });

    it('should handle custom training link', () => {
      const customLink = '/custom/path/to/training';
      const { container } = render(
        <TrainingCardTitle {...defaultProps} trainingLink={customLink} />
      );
      const titleLink = container.querySelector(
        '[data-automationid="Advanced React Course-title"]'
      );
      expect(titleLink?.getAttribute('href')).toBe(customLink);
    });
  });
});
