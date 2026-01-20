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
import { render, screen, fireEvent } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { TrainingInfo } from '../../../components/Catalog/PrimeTrainingList/components/TrainingInfo';
import '@testing-library/jest-dom/extend-expect';

const messages = {
  'alm.card.published.date': 'Published',
  'alm.card.due.date': 'Due',
};

const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" defaultLocale="en" messages={messages}>
      {component}
    </IntlProvider>
  );
};

describe('TrainingInfo', () => {
  const mockOnClick = jest.fn();

  const defaultProps = {
    name: 'React Fundamentals',
    trainingTypeLabel: 'Course',
    formatLabel: 'Self Paced',
    trainingLink: 'https://example.com/training/123',
    onClick: mockOnClick,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithIntl(<TrainingInfo {...defaultProps} />);
      }).not.toThrow();
    });

    it('should display training name', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      expect(screen.getByText('React Fundamentals')).toBeInTheDocument();
    });

    it('should display training type label', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      expect(screen.getByText('Course')).toBeInTheDocument();
    });

    it('should display format label', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      expect(screen.getByText('Self Paced')).toBeInTheDocument();
    });

    it('should render name as a link', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      const link = screen.getByRole('link');
      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', 'https://example.com/training/123');
    });
  });

  describe('Format Label Display', () => {
    it('should display separator dot when format is present', () => {
      const { container } = renderWithIntl(<TrainingInfo {...defaultProps} />);
      const dots = container.querySelectorAll('[class*="dot"]');
      expect(dots.length).toBeGreaterThan(0);
    });

    it('should not display format section when format is empty', () => {
      const props = { ...defaultProps, formatLabel: '' };
      renderWithIntl(<TrainingInfo {...props} />);
      expect(screen.queryByText('Self Paced')).not.toBeInTheDocument();
    });
  });

  describe('Published Date', () => {
    it('should display published date when provided', () => {
      const props = {
        ...defaultProps,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/15/2024',
          id: 'published-date',
        },
      };
      renderWithIntl(<TrainingInfo {...props} />);
      expect(screen.getByText('Published')).toBeInTheDocument();
      expect(screen.getByText('01/15/2024')).toBeInTheDocument();
    });

    it('should not display date section when publishedDate is undefined', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      expect(screen.queryByText('Published')).not.toBeInTheDocument();
    });

    it('should have correct data-automationid for published date', () => {
      const props = {
        ...defaultProps,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/15/2024',
          id: 'primelxp-datePublished',
        },
      };
      const { container } = renderWithIntl(<TrainingInfo {...props} />);
      const element = container.querySelector(
        '[data-automationid="React Fundamentals-primelxp-datePublished"]'
      );
      expect(element).toBeInTheDocument();
    });
  });

  describe('Interactions', () => {
    it('should call onClick when name link is clicked', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      const link = screen.getByRole('link');
      fireEvent.click(link);
      expect(mockOnClick).toHaveBeenCalledTimes(1);
    });

    it('should pass event to onClick handler', () => {
      renderWithIntl(<TrainingInfo {...defaultProps} />);
      const link = screen.getByRole('link');
      fireEvent.click(link);
      expect(mockOnClick).toHaveBeenCalledWith(expect.any(Object));
    });
  });

  describe('Accessibility', () => {
    it('should have title attribute on training type', () => {
      const { container } = renderWithIntl(<TrainingInfo {...defaultProps} />);
      const typeElement = screen.getByText('Course');
      expect(typeElement).toHaveAttribute('title', 'Course');
    });

    it('should have title attribute on format', () => {
      const { container } = renderWithIntl(<TrainingInfo {...defaultProps} />);
      const formatElement = screen.getByText('Self Paced');
      expect(formatElement).toHaveAttribute('title', 'Self Paced');
    });

    it('should have title attribute on published date', () => {
      const props = {
        ...defaultProps,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/15/2024',
          id: 'published-date',
        },
      };
      const { container } = renderWithIntl(<TrainingInfo {...props} />);
      const dateElement = container.querySelector('[title*="Published"]');
      expect(dateElement).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long training names', () => {
      const longName = 'A'.repeat(200);
      const props = { ...defaultProps, name: longName };
      renderWithIntl(<TrainingInfo {...props} />);
      expect(screen.getByText(longName)).toBeInTheDocument();
    });

    it('should handle missing translation key in publishedDate', () => {
      const props = {
        ...defaultProps,
        publishedDate: {
          value: '01/15/2024',
          id: 'published-date',
        },
      };
      expect(() => {
        renderWithIntl(<TrainingInfo {...props} />);
      }).not.toThrow();
    });

    it('should handle empty training link', () => {
      const props = { ...defaultProps, trainingLink: '' };
      renderWithIntl(<TrainingInfo {...props} />);
      const link = screen.getByRole('link');
      expect(link).toHaveAttribute('href', '');
    });

    it('should handle all optional props as undefined', () => {
      const props = {
        ...defaultProps,
        formatLabel: '',
        publishedDate: undefined,
      };
      expect(() => {
        renderWithIntl(<TrainingInfo {...props} />);
      }).not.toThrow();
    });
  });
});
