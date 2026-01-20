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
import { TrainingActionButton } from '../../../components/Catalog/PrimeTrainingList/components/TrainingActionButton';
import '@testing-library/jest-dom/extend-expect';

const messages = {
  'alm.text.explore': 'Explore',
  'alm.text.visit': 'Visit',
};

const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" defaultLocale="en" messages={messages}>
      {component}
    </IntlProvider>
  );
};

describe('TrainingActionButton', () => {
  const mockOnExploreClick = jest.fn();
  const mockOnNavigate = jest.fn();

  const defaultProps = {
    type: 'course',
    isEnrolled: false,
    onExploreClick: mockOnExploreClick,
    onNavigate: mockOnNavigate,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithIntl(<TrainingActionButton {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render a button', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} />);
      const button = screen.getByRole('button');
      expect(button).toBeInTheDocument();
    });
  });

  describe('Button Text for Course/Learning Program', () => {
    it('should display "Explore" for non-enrolled course', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={false} />);
      expect(screen.getByText('Explore')).toBeInTheDocument();
    });

    it('should display "Visit" for enrolled course', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={true} />);
      expect(screen.getByText('Visit')).toBeInTheDocument();
    });

    it('should display "Explore" for non-enrolled learning program', () => {
      renderWithIntl(
        <TrainingActionButton {...defaultProps} type="learningProgram" isEnrolled={false} />
      );
      expect(screen.getByText('Explore')).toBeInTheDocument();
    });

    it('should display "Visit" for enrolled learning program', () => {
      renderWithIntl(
        <TrainingActionButton {...defaultProps} type="learningProgram" isEnrolled={true} />
      );
      expect(screen.getByText('Visit')).toBeInTheDocument();
    });
  });

  describe('Button Text for Job Aid', () => {
    it('should display "Explore" for job aid regardless of enrollment', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="jobAid" isEnrolled={false} />);
      expect(screen.getByText('Explore')).toBeInTheDocument();
    });

    it('should display "Explore" for enrolled job aid', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="jobAid" isEnrolled={true} />);
      expect(screen.getByText('Explore')).toBeInTheDocument();
    });
  });

  describe('Button Interactions', () => {
    it('should call onExploreClick for job aid', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="jobAid" />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(mockOnExploreClick).toHaveBeenCalledTimes(1);
      expect(mockOnNavigate).not.toHaveBeenCalled();
    });

    it('should call onNavigate for non-enrolled course', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={false} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(mockOnNavigate).toHaveBeenCalledTimes(1);
      expect(mockOnExploreClick).not.toHaveBeenCalled();
    });

    it('should call onNavigate for enrolled course', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={true} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      expect(mockOnNavigate).toHaveBeenCalledTimes(1);
      expect(mockOnExploreClick).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have title attribute matching button text', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={false} />);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('title', 'Explore');
    });

    it('should have title "Visit" for enrolled course', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" isEnrolled={true} />);
      const button = screen.getByRole('button');
      expect(button).toHaveAttribute('title', 'Visit');
    });
  });

  describe('Edge Cases', () => {
    it('should handle multiple clicks', () => {
      renderWithIntl(<TrainingActionButton {...defaultProps} type="course" />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);
      expect(mockOnNavigate).toHaveBeenCalledTimes(3);
    });

    it('should handle undefined type gracefully', () => {
      expect(() => {
        renderWithIntl(<TrainingActionButton {...defaultProps} type={undefined as any} />);
      }).not.toThrow();
    });
  });
});
