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
import { IntlProvider } from 'react-intl';
import { TrainingCardMetadata } from '../../../components/Catalog/PrimeTrainingCardV2/TrainingCardMetadata';

const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" messages={{ 'alm.card.by.author': 'By {0}' }}>
      {component}
    </IntlProvider>
  );
};

const defaultProps = {
  showSkillsInfo: true,
  showRatingInfo: true,
  showRating: true,
  showEffectivenessIndex: false,
  showAuthorInfo: true,
  showAuthorNameInfo: true,
  isRatingEffectivenessEnabled: true,
  isJobAid: false,
  isAuthorPage: false,
  skillsOrPRLElement: <div data-testid="skills">React, JavaScript</div>,
  ratingTemplate: <div data-testid="rating">4.5 stars</div>,
  effectivenessIndexTemplate: <div data-testid="effectiveness">95%</div>,
  authorName: 'John Doe',
  name: 'Test Course',
};

describe('TrainingCardMetadata', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render skills and rating container when conditions are met', () => {
      const { container } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      const skillsRatingContainer = container.querySelector(
        '[data-automationid="Test Course-skillsRatingContainer"]'
      );
      expect(skillsRatingContainer).toBeTruthy();
    });

    it('should render author container when showAuthorNameInfo is true', () => {
      const { container } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      const authorContainer = container.querySelector('.authorContainer');
      expect(authorContainer).toBeTruthy();
    });
  });

  describe('Skills Display', () => {
    it('should show skills when showSkillsInfo is true', () => {
      const { getByTestId } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      expect(getByTestId('skills')).toBeTruthy();
    });

    it('should not show skills when showSkillsInfo is false', () => {
      const { queryByTestId } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showSkillsInfo={false} />
      );
      expect(queryByTestId('skills')).toBeFalsy();
    });

    it('should render skills container with correct automation ID', () => {
      const { container } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      const skillsContainer = container.querySelector(
        '[data-automationid="Test Course-skillsContainer"]'
      );
      expect(skillsContainer).toBeTruthy();
    });

    it('should render skills when null element is provided but showSkillsInfo is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} skillsOrPRLElement={null} />
      );
      const skillsContainer = container.querySelector(
        '[data-automationid="Test Course-skillsContainer"]'
      );
      expect(skillsContainer).toBeTruthy();
    });
  });

  describe('Rating Display', () => {
    it('should show rating when showRating and showRatingInfo are true', () => {
      const { getByTestId } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      expect(getByTestId('rating')).toBeTruthy();
    });

    it('should not show rating when showRating is false', () => {
      const { queryByTestId } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showRating={false} />
      );
      expect(queryByTestId('rating')).toBeFalsy();
    });

    it('should not show rating when showRatingInfo is false', () => {
      const { queryByTestId } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showRatingInfo={false} />
      );
      expect(queryByTestId('rating')).toBeFalsy();
    });

    it('should show effectiveness index when enabled', () => {
      const { getByTestId } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showEffectivenessIndex={true} />
      );
      expect(getByTestId('effectiveness')).toBeTruthy();
    });

    it('should not show effectiveness index when disabled', () => {
      const { queryByTestId } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showEffectivenessIndex={false} />
      );
      expect(queryByTestId('effectiveness')).toBeFalsy();
    });

    it('should not show effectiveness when showRatingInfo is false', () => {
      const { queryByTestId } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showRatingInfo={false}
          showEffectivenessIndex={true}
        />
      );
      expect(queryByTestId('effectiveness')).toBeFalsy();
    });
  });

  describe('Author Display', () => {
    it('should show author name when all conditions are met', () => {
      const { container } = renderWithIntl(<TrainingCardMetadata {...defaultProps} />);
      const authorElement = container.querySelector(
        '[data-automationid="primelxp-authorName-John Doe"]'
      );
      expect(authorElement).toBeTruthy();
      expect(authorElement?.textContent).toBe('By John Doe');
    });

    it('should not show author when showAuthorNameInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showAuthorNameInfo={false} />
      );
      const authorContainer = container.querySelector('.authorContainer');
      expect(authorContainer).toBeFalsy();
    });

    it('should not show author when isAuthorPage is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} isAuthorPage={true} />
      );
      const authorContainer = container.querySelector('.authorContainer');
      expect(authorContainer).toBeFalsy();
    });

    it('should not show author when isJobAid is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} isJobAid={true} />
      );
      const authorElement = container.querySelector('[data-automationid*="primelxp-authorName"]');
      expect(authorElement).toBeFalsy();
    });

    it('should not show author when showAuthorInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showAuthorInfo={false} />
      );
      const authorElement = container.querySelector('[data-automationid*="primelxp-authorName"]');
      expect(authorElement).toBeFalsy();
    });

    it('should not show author when authorName is empty', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} authorName="" />
      );
      const authorElement = container.querySelector('[data-automationid*="primelxp-authorName"]');
      expect(authorElement).toBeFalsy();
    });

    it('should render author container even when conditions hide author', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} authorName="" />
      );
      const authorContainer = container.querySelector('.authorContainer');
      expect(authorContainer).toBeTruthy();
    });
  });

  describe('Skills and Rating Container Visibility', () => {
    it('should show container when only showSkillsInfo is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showRatingInfo={false}
          isRatingEffectivenessEnabled={false}
        />
      );
      const skillsRatingContainer = container.querySelector(
        '[data-automationid*="skillsRatingContainer"]'
      );
      expect(skillsRatingContainer).toBeTruthy();
    });

    it('should show container when only rating is enabled', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showSkillsInfo={false}
          isRatingEffectivenessEnabled={true}
        />
      );
      const skillsRatingContainer = container.querySelector(
        '[data-automationid*="skillsRatingContainer"]'
      );
      expect(skillsRatingContainer).toBeTruthy();
    });

    it('should not show container when both skills and rating are disabled', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showSkillsInfo={false} showRatingInfo={false} />
      );
      const skillsRatingContainer = container.querySelector(
        '[data-automationid*="skillsRatingContainer"]'
      );
      expect(skillsRatingContainer).toBeFalsy();
    });

    it('should not show container when isRatingEffectivenessEnabled is false and skills hidden', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showSkillsInfo={false}
          isRatingEffectivenessEnabled={false}
        />
      );
      const skillsRatingContainer = container.querySelector(
        '[data-automationid*="skillsRatingContainer"]'
      );
      expect(skillsRatingContainer).toBeFalsy();
    });
  });

  describe('Combined Scenarios', () => {
    it('should show all metadata when all flags are true', () => {
      const { getByTestId, container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} showEffectivenessIndex={true} />
      );

      expect(getByTestId('skills')).toBeTruthy();
      expect(getByTestId('rating')).toBeTruthy();
      expect(getByTestId('effectiveness')).toBeTruthy();
      expect(container.querySelector('[data-automationid*="authorName"]')).toBeTruthy();
    });

    it('should hide all metadata when all flags are false', () => {
      const { queryByTestId, container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showSkillsInfo={false}
          showRatingInfo={false}
          showAuthorNameInfo={false}
        />
      );

      expect(queryByTestId('skills')).toBeFalsy();
      expect(queryByTestId('rating')).toBeFalsy();
      expect(container.querySelector('[data-automationid*="authorName"]')).toBeFalsy();
    });

    it('should handle job aid scenario correctly', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} isJobAid={true} />
      );

      // Job aids should not show author
      expect(container.querySelector('[data-automationid*="authorName"]')).toBeFalsy();
      // But should still show skills/rating container
      expect(container.querySelector('[data-automationid*="skillsRatingContainer"]')).toBeTruthy();
    });

    it('should handle author page scenario correctly', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} isAuthorPage={true} />
      );

      // Author page should not show author container at all
      expect(container.querySelector('.authorContainer')).toBeFalsy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null templates gracefully', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          skillsOrPRLElement={null}
          ratingTemplate={null}
          effectivenessIndexTemplate={null}
        />
      );

      expect(container.querySelector('[data-automationid*="skillsRatingContainer"]')).toBeTruthy();
    });

    it('should handle special characters in author name', () => {
      const specialName = 'John "The Pro" Doe & Associates';
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} authorName={specialName} />
      );

      const authorElement = container.querySelector(`[data-automationid*="primelxp-authorName"]`);
      expect(authorElement).toBeTruthy();
      expect(authorElement?.textContent).toContain(specialName);
    });

    it('should handle special characters in course name', () => {
      const specialCourseName = 'Advanced C++ & <HTML> "Programming"';
      const { container } = renderWithIntl(
        <TrainingCardMetadata {...defaultProps} name={specialCourseName} />
      );

      const skillsContainer = container.querySelector(
        `[data-automationid*="skillsRatingContainer"]`
      );
      expect(skillsContainer).toBeTruthy();
    });

    it('should render with all optional elements enabled', () => {
      const { container } = renderWithIntl(
        <TrainingCardMetadata
          {...defaultProps}
          showSkillsInfo={true}
          showRatingInfo={true}
          showRating={true}
          showEffectivenessIndex={true}
          showAuthorInfo={true}
          showAuthorNameInfo={true}
        />
      );

      expect(container.querySelector('[data-automationid*="skillsRatingContainer"]')).toBeTruthy();
      expect(container.querySelector('.authorContainer')).toBeTruthy();
    });
  });
});
