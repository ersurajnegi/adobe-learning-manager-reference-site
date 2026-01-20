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
import { IntlProvider } from 'react-intl';
import { TrainingCardDescription } from '../../../components/Catalog/PrimeTrainingCardV2/TrainingCardDescription';

const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider
      locale="en"
      messages={{ 'alm.card.published.date': 'Published on', 'alm.card.due.date': 'Due by' }}
    >
      {component}
    </IntlProvider>
  );
};

const defaultProps = {
  description: 'Test Description',
  overview: 'Test Overview',
  showDescriptionInfo: true,
  showPRLInfo: false,
  showPublishedDueDateInfo: true,
  dueDateOrPublishedDate: {
    translationKey: 'alm.card.published.date',
    value: '2024-01-01',
    id: 'primelxp-datePublished',
  },
  matchingParametersTemplate: null,
  name: 'Test Course',
  onClick: jest.fn(),
  disableLinks: false,
};

describe('TrainingCardDescription', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithIntl(<TrainingCardDescription {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render anchor element with correct class', () => {
      const { container } = renderWithIntl(<TrainingCardDescription {...defaultProps} />);
      const anchor = container.querySelector('.imageFlipContainer');
      expect(anchor).toBeTruthy();
      expect(anchor?.getAttribute('role')).toBe('anchor');
    });
  });

  describe('Description Display', () => {
    it('should show description when showDescriptionInfo is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} showDescriptionInfo={true} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement).toBeTruthy();
      expect(descElement?.textContent).toBe('Test Description');
    });

    it('should not show description when showDescriptionInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} showDescriptionInfo={false} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement).toBeFalsy();
    });

    it('should show overview when description is empty', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} description="" overview="Test Overview" />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.textContent).toBe('Test Overview');
    });

    it('should prefer description over overview when both exist', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          description="Description Text"
          overview="Overview Text"
        />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.textContent).toBe('Description Text');
    });

    it('should add descriptionWithParams class when showPRLInfo is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} showPRLInfo={true} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.className).toContain('descriptionWithParams');
    });

    it('should not add descriptionWithParams class when showPRLInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} showPRLInfo={false} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.className).not.toContain('descriptionWithParams');
    });
  });

  describe('Date Display', () => {
    it('should show published date when configured', () => {
      const { container } = renderWithIntl(<TrainingCardDescription {...defaultProps} />);
      const dateElement = container.querySelector(
        '[data-automationid="Test Course-primelxp-datePublished"]'
      );
      expect(dateElement).toBeTruthy();
      expect(dateElement?.textContent).toContain('2024-01-01');
    });

    it('should show due date when configured', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          dueDateOrPublishedDate={{
            translationKey: 'alm.card.due.date',
            value: '2024-12-31',
            id: 'primelxp-dateDue',
          }}
        />
      );
      const dateElement = container.querySelector(
        '[data-automationid="Test Course-primelxp-dateDue"]'
      );
      expect(dateElement).toBeTruthy();
      expect(dateElement?.textContent).toContain('2024-12-31');
    });

    it('should not show date when showPublishedDueDateInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} showPublishedDueDateInfo={false} />
      );
      const dateElement = container.querySelector('[data-automationid*="primelxp-date"]');
      expect(dateElement).toBeFalsy();
    });

    it('should not show date when translationKey is missing', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          dueDateOrPublishedDate={{ value: '2024-01-01', id: 'test' }}
        />
      );
      const dateElement = container.querySelector('[data-automationid*="primelxp-date"]');
      expect(dateElement).toBeFalsy();
    });

    it('should render date with correct ID', () => {
      const { container } = renderWithIntl(<TrainingCardDescription {...defaultProps} />);
      const dateElement = container.querySelector('#primelxp-datePublished');
      expect(dateElement).toBeTruthy();
    });
  });

  describe('Matching Parameters', () => {
    it('should show matching parameters when showPRLInfo is true', () => {
      const matchingParams = <div data-testid="matching-params">Matching Parameters</div>;
      const { getByTestId } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showPRLInfo={true}
          matchingParametersTemplate={matchingParams}
        />
      );
      expect(getByTestId('matching-params')).toBeTruthy();
    });

    it('should not show matching parameters when showPRLInfo is false', () => {
      const matchingParams = <div data-testid="matching-params">Matching Parameters</div>;
      const { queryByTestId } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showPRLInfo={false}
          matchingParametersTemplate={matchingParams}
        />
      );
      expect(queryByTestId('matching-params')).toBeFalsy();
    });

    it('should not show matching parameters when template is null', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showPRLInfo={true}
          matchingParametersTemplate={null}
        />
      );
      expect(container.querySelector('[data-testid="matching-params"]')).toBeFalsy();
    });
  });

  describe('Click Handler', () => {
    it('should call onClick when anchor is clicked', () => {
      const onClick = jest.fn();
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} onClick={onClick} />
      );
      const anchor = container.querySelector('.imageFlipContainer');

      fireEvent.click(anchor!);

      expect(onClick).toHaveBeenCalled();
    });

    it('should pass event to onClick handler', () => {
      const onClick = jest.fn();
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} onClick={onClick} />
      );
      const anchor = container.querySelector('.imageFlipContainer');

      fireEvent.click(anchor!);

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(onClick.mock.calls[0][0]).toBeTruthy(); // Event object passed
    });
  });

  describe('Combined Scenarios', () => {
    it('should show all elements when all flags are true', () => {
      const matchingParams = <div data-testid="matching-params">Matching</div>;
      const { container, getByTestId } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showDescriptionInfo={true}
          showPRLInfo={true}
          showPublishedDueDateInfo={true}
          matchingParametersTemplate={matchingParams}
        />
      );

      expect(getByTestId('matching-params')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-description"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid*="primelxp-date"]')).toBeTruthy();
    });

    it('should hide all optional elements when flags are false', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showDescriptionInfo={false}
          showPRLInfo={false}
          showPublishedDueDateInfo={false}
        />
      );

      expect(container.querySelector('[data-automationid="Test Course-description"]')).toBeFalsy();
      expect(container.querySelector('[data-automationid*="primelxp-date"]')).toBeFalsy();
    });

    it('should handle description with PRL info', () => {
      const matchingParams = <div data-testid="matching-params">Skills: React</div>;
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          showPRLInfo={true}
          matchingParametersTemplate={matchingParams}
          description="Learn React development"
        />
      );

      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.className).toContain('descriptionWithParams');
      expect(descElement?.textContent).toBe('Learn React development');
    });

    it('should handle empty description and overview', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} description="" overview="" />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.textContent).toBe('');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long description', () => {
      const longDescription = 'A'.repeat(500);
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} description={longDescription} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement?.textContent).toBe(longDescription);
    });

    it('should handle special characters in description', () => {
      const specialDesc = 'Test & <script>alert("xss")</script>';
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} description={specialDesc} />
      );
      const descElement = container.querySelector('[data-automationid="Test Course-description"]');
      expect(descElement).toBeTruthy();
    });

    it('should handle missing date value', () => {
      const { container } = renderWithIntl(
        <TrainingCardDescription
          {...defaultProps}
          dueDateOrPublishedDate={{
            translationKey: 'alm.card.published.date',
            id: 'primelxp-datePublished',
          }}
        />
      );
      const dateElement = container.querySelector(
        '[data-automationid="Test Course-primelxp-datePublished"]'
      );
      expect(dateElement).toBeTruthy();
    });

    it('should handle course name with special characters', () => {
      const specialName = 'Course & "Advanced" <React>';
      const { container } = renderWithIntl(
        <TrainingCardDescription {...defaultProps} name={specialName} />
      );
      // Use a more robust selector that doesn't require escaping special characters
      const descElement = container.querySelector('[data-automationid$="-description"]');
      expect(descElement).toBeTruthy();
    });
  });
});
