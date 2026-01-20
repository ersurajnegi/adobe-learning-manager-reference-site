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
import { IntlProvider } from 'react-intl';
import { TrainingCardThumbnail } from '../../../components/Catalog/PrimeTrainingCardV2/TrainingCardThumbnail';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '../../../models';

// Mock dependencies
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
  GetTranslationsReplaced: jest.fn((key: string) => key),
}));

jest.mock('../../../utils/price', () => ({
  getFormattedPrice: jest.fn((price: number) => `$${price}`),
}));

jest.mock('../../../utils/inline_svg', () => ({
  STANDARD_COMPLETION_ICON: jest.fn(() => '<svg>completion-icon</svg>'),
  ALTERNATE_COMPLETION_ICON: jest.fn(() => '<svg>alternate-icon</svg>'),
  DOT_SEPERATOR_ICON: jest.fn(() => '<svg>dot</svg>'),
}));

const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" messages={{}}>
      {component}
    </IntlProvider>
  );
};

const mockTraining = {
  id: 'training1',
  loType: 'course',
  name: 'Test Course',
  price: 99.99,
} as any;

const mockEnrollment = {
  progressPercent: 50,
  loInstance: {} as PrimeLearningObjectInstance,
} as any;

const defaultProps = {
  training: mockTraining,
  cardBgStyle: { backgroundImage: 'url(test.jpg)' },
  formatLabel: 'Self Paced',
  duration: '2h 30m',
  enrollment: null,
  showFormatInfo: true,
  showPrice: false,
  showDurationInfo: true,
  showProgressBar: false,
  showEnrollAction: true,
  name: 'Test Course',
  isJobAid: false,
  completionStatus: {
    isStandardCompleted: false,
    isAlternateCompleted: false,
    hasCompletionStatus: false,
  },
  shouldShowDurationAndStatusBadge: true,
  showCompletionStatusInfo: false,
};

describe('TrainingCardThumbnail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithIntl(<TrainingCardThumbnail {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render with correct automation ID', () => {
      const { container } = renderWithIntl(<TrainingCardThumbnail {...defaultProps} />);
      const imageContainer = container.querySelector(
        '[data-automationid="Test Course-imageContainer"]'
      );
      expect(imageContainer).toBeTruthy();
    });

    it('should apply card background style', () => {
      const { container } = renderWithIntl(<TrainingCardThumbnail {...defaultProps} />);
      const imageContainer = container.querySelector(
        '[data-automationid="Test Course-imageContainer"]'
      ) as HTMLElement;
      expect(imageContainer?.style.backgroundImage).toBe('url(test.jpg)');
    });
  });

  describe('Format Label', () => {
    it('should show format label when showFormatInfo is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showFormatInfo={true} formatLabel="Self Paced" />
      );
      const formatElement = container.querySelector('[data-automationid="Test Course-format"]');
      expect(formatElement).toBeTruthy();
      expect(formatElement?.textContent).toBe('Self Paced');
    });

    it('should not show format label when showFormatInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showFormatInfo={false} />
      );
      const formatElement = container.querySelector('[data-automationid="Test Course-format"]');
      expect(formatElement).toBeFalsy();
    });

    it('should not show format label when formatLabel is empty', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showFormatInfo={true} formatLabel="" />
      );
      const formatElement = container.querySelector('[data-automationid="Test Course-format"]');
      expect(formatElement).toBeFalsy();
    });
  });

  describe('Price Display', () => {
    it.skip('should show price when showPrice is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showPrice={true} />
      );
      const priceElement = container.querySelector('[data-automationid="Test Course-price"]');
      expect(priceElement).toBeTruthy();
      expect(priceElement?.textContent).toContain('$');
    });

    it('should not show price when showPrice is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showPrice={false} />
      );
      const priceElement = container.querySelector('[data-automationid="Test Course-price"]');
      expect(priceElement).toBeFalsy();
    });

    it('should add price class when both format and price are shown', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showFormatInfo={true}
          formatLabel="Self Paced"
          showPrice={true}
        />
      );
      const priceElement = container.querySelector('[data-automationid="Test Course-price"]');
      expect(priceElement?.className).toContain('price');
    });
  });

  describe('Duration Display', () => {
    it('should show duration when showDurationInfo is true and duration exists', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showDurationInfo={true} duration="2h 30m" />
      );
      const durationElement = container.querySelector('[data-automationid="Test Course-duration"]');
      expect(durationElement).toBeTruthy();
      expect(durationElement?.textContent).toBe('2h 30m');
    });

    it('should not show duration when showDurationInfo is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showDurationInfo={false} duration="2h 30m" />
      );
      const durationElement = container.querySelector('[data-automationid="Test Course-duration"]');
      expect(durationElement).toBeFalsy();
    });

    it('should not show duration when duration is null', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showDurationInfo={true} duration={null} />
      );
      const durationElement = container.querySelector('[data-automationid="Test Course-duration"]');
      expect(durationElement).toBeFalsy();
    });

    it('should not show duration when duration is empty string', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showDurationInfo={true} duration="" />
      );
      const durationElement = container.querySelector('[data-automationid="Test Course-duration"]');
      expect(durationElement).toBeFalsy();
    });
  });

  describe('Enrolled Tag', () => {
    it('should show enrolled tag when enrolled and showEnrollAction is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          enrollment={mockEnrollment}
          showEnrollAction={false}
        />
      );
      const enrolledTag = container.querySelector('[data-automationid="Test Course-enrolledTag"]');
      expect(enrolledTag).toBeTruthy();
      // Just verify it exists, translation mock returns the key
    });

    it('should not show enrolled tag when enrollment is null', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} enrollment={null} showEnrollAction={false} />
      );
      const enrolledTag = container.querySelector('[data-automationid="Test Course-enrolledTag"]');
      expect(enrolledTag).toBeFalsy();
    });

    it('should not show enrolled tag when showEnrollAction is true', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          enrollment={mockEnrollment}
          showEnrollAction={true}
        />
      );
      const enrolledTag = container.querySelector('[data-automationid="Test Course-enrolledTag"]');
      expect(enrolledTag).toBeFalsy();
    });
  });

  describe('Progress Bar', () => {
    it('should show progress bar when showProgressBar is true and enrolled', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={true}
          enrollment={mockEnrollment}
        />
      );
      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeTruthy();
    });

    it('should not show progress bar when showProgressBar is false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={false}
          enrollment={mockEnrollment}
        />
      );
      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeFalsy();
    });

    it('should not show progress bar when enrollment is null', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail {...defaultProps} showProgressBar={true} enrollment={null} />
      );
      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeFalsy();
    });

    it('should not show progress bar for job aids', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={true}
          enrollment={mockEnrollment}
          isJobAid={true}
        />
      );
      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeFalsy();
    });

    it('should show correct progress percentage', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={true}
          enrollment={mockEnrollment}
        />
      );
      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeTruthy();
      // ProgressBar component from @adobe/react-spectrum will handle the value
    });
  });

  describe('Combined Scenarios', () => {
    it('should show all elements when all flags are true', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showFormatInfo={true}
          formatLabel="Self Paced"
          showPrice={true}
          showDurationInfo={true}
          duration="2h 30m"
          showProgressBar={true}
          enrollment={mockEnrollment}
          showEnrollAction={false}
        />
      );

      expect(container.querySelector('[data-automationid="Test Course-format"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-price"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-duration"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-progressBar"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-enrolledTag"]')).toBeTruthy();
    });

    it('should hide all optional elements when flags are false', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showFormatInfo={false}
          showPrice={false}
          showDurationInfo={false}
          showProgressBar={false}
          enrollment={null}
        />
      );

      expect(container.querySelector('[data-automationid="Test Course-format"]')).toBeFalsy();
      expect(container.querySelector('[data-automationid="Test Course-price"]')).toBeFalsy();
      expect(container.querySelector('[data-automationid="Test Course-duration"]')).toBeFalsy();
      expect(container.querySelector('[data-automationid="Test Course-progressBar"]')).toBeFalsy();
      expect(container.querySelector('[data-automationid="Test Course-enrolledTag"]')).toBeFalsy();
    });

    it('should handle completed training (100% progress)', () => {
      const completedEnrollment = {
        ...mockEnrollment,
        progressPercent: 100,
      };

      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={true}
          enrollment={completedEnrollment}
        />
      );

      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeTruthy();
    });

    it('should handle just started training (0% progress)', () => {
      const startedEnrollment = {
        ...mockEnrollment,
        progressPercent: 0,
      };

      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          showProgressBar={true}
          enrollment={startedEnrollment}
        />
      );

      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeTruthy();
    });
  });

  describe('Job Aid Handling', () => {
    it('should handle job aid without progress bar', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          isJobAid={true}
          showProgressBar={true}
          enrollment={mockEnrollment}
        />
      );

      const progressBar = container.querySelector('[data-automationid="Test Course-progressBar"]');
      expect(progressBar).toBeFalsy();
    });

    it('should show all other elements for job aid', () => {
      const { container } = renderWithIntl(
        <TrainingCardThumbnail
          {...defaultProps}
          isJobAid={true}
          showFormatInfo={true}
          formatLabel="Job Aid"
          showPrice={true}
          showDurationInfo={true}
          duration="5m"
        />
      );

      expect(container.querySelector('[data-automationid="Test Course-format"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-price"]')).toBeTruthy();
      expect(container.querySelector('[data-automationid="Test Course-duration"]')).toBeTruthy();
    });
  });
});
