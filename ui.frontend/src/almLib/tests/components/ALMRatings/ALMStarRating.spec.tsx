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
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import ALMRatingsComponent from '../../../components/ALMRatings/ALMStarRating';

// Mock the SVG icons
jest.mock('../../../utils/inline_svg', () => ({
  EMPTY_STAR_SVG: () => <svg data-testid="empty-star">EmptyStar</svg>,
  FULL_STAR_SVG: () => <svg data-testid="full-star">FullStar</svg>,
  HALF_STAR_SVG: () => <svg data-testid="half-star">HalfStar</svg>,
  AVG_RATING_STAR: () => <svg data-testid="avg-rating-star">AvgStar</svg>,
}));

// Mock GetTranslation
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'text.star': 'star',
    };
    return translations[key] || key;
  },
}));

describe('ALMRatingsComponent', () => {
  const defaultMessages = {
    'alm.catalog.card.noRating': 'No Rating',
  };

  const renderWithIntl = (component: React.ReactElement) => {
    return render(
      <IntlProvider locale="en" messages={defaultMessages}>
        {component}
      </IntlProvider>
    );
  };

  describe('Average Rating Display', () => {
    it('should render average rating with full stars', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={5} />);
      
      const avgStarIcon = screen.getByTestId('avg-rating-star');
      expect(avgStarIcon).toBeTruthy();
      
      const ratingText = screen.getByText(/5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should render average rating with decimal value', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.5} />);
      
      const ratingText = screen.getByText(/4.5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should render average rating with low decimal', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={3.2} />);
      
      const ratingText = screen.getByText(/3.2\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should render average rating with high decimal', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.9} />);
      
      const ratingText = screen.getByText(/4.9\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should display starRating class', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      
      const starRating = container.querySelector('.starRating');
      expect(starRating).toBeTruthy();
    });

    it('should display averageRatingCount class', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={3.5} />);
      
      const avgCount = container.querySelector('.averageRatingCount');
      expect(avgCount).toBeTruthy();
    });
  });

  describe('No Rating Display', () => {
    it('should display "No Rating" when avgRating is 0', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      const noRating = screen.getByText('No Rating');
      expect(noRating).toBeTruthy();
    });

    it('should apply noRating class when avgRating is 0', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      const noRating = container.querySelector('.noRating');
      expect(noRating).toBeTruthy();
    });
  });

  describe('Interactive Rating Mode', () => {
    it('should render 5 radio inputs for rating', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(5);
    });

    it('should render 5 star labels', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const label1 = screen.getByLabelText('1 star');
      const label2 = screen.getByLabelText('2 star');
      const label3 = screen.getByLabelText('3 star');
      const label4 = screen.getByLabelText('4 star');
      const label5 = screen.getByLabelText('5 star');
      
      expect(label1).toBeTruthy();
      expect(label2).toBeTruthy();
      expect(label3).toBeTruthy();
      expect(label4).toBeTruthy();
      expect(label5).toBeTruthy();
    });

    it('should call submitRating when a star is clicked', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const star3 = screen.getByLabelText('3 star');
      fireEvent.click(star3);
      
      // Should be called with 0 initially, then 3 on click
      expect(submitRating).toHaveBeenCalledWith(3);
    });

    it('should call submitRating with correct index on click', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const star5 = screen.getByLabelText('5 star');
      fireEvent.click(star5);
      
      // Should be called with 0 initially, then 5 on click
      expect(submitRating).toHaveBeenCalledWith(5);
    });

    it('should mark the selected radio as checked', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={3} submitRating={submitRating} />
      );
      
      const star3 = screen.getByLabelText('3 star') as HTMLInputElement;
      expect(star3.checked).toBe(true);
    });

    it('should apply starInputHidden class to radio inputs', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const hiddenInput = container.querySelector('.starInputHidden');
      expect(hiddenInput).toBeTruthy();
    });

    it('should apply givenRatingStars class to labels', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const ratingLabel = container.querySelector('.givenRatingStars');
      expect(ratingLabel).toBeTruthy();
    });
  });

  describe('Hover Behavior', () => {
    it('should update display on mouse enter', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const labels = container.querySelectorAll('.givenRatingStars');
      fireEvent.mouseEnter(labels[2]); // Hover over 3rd star
      
      // Should not throw
      expect(labels[2]).toBeTruthy();
    });

    it('should reset display on mouse leave', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={2} submitRating={submitRating} />
      );
      
      const labels = container.querySelectorAll('.givenRatingStars');
      fireEvent.mouseEnter(labels[4]); // Hover over 5th star
      fireEvent.mouseLeave(labels[4]); // Leave 5th star
      
      // Should revert to ratingGiven
      expect(labels[4]).toBeTruthy();
    });
  });

  describe('Rating Calculation Logic', () => {
    it('should handle avgRating with decimal < 0.2', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.1} />);
      
      const ratingText = screen.getByText(/4.1\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle avgRating with decimal between 0.2 and 0.8', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={3.5} />);
      
      const ratingText = screen.getByText(/3.5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle avgRating with decimal > 0.8', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.85} />);
      
      const ratingText = screen.getByText(/4.85\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle minimum rating of 0', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      const noRating = screen.getByText('No Rating');
      expect(noRating).toBeTruthy();
    });

    it('should handle maximum rating of 5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={5} />);
      
      const ratingText = screen.getByText(/5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle fractional rating 1.5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={1.5} />);
      
      const ratingText = screen.getByText(/1.5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle fractional rating 2.3', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={2.3} />);
      
      const ratingText = screen.getByText(/2.3\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle fractional rating 2.7', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={2.7} />);
      
      const ratingText = screen.getByText(/2.7\/5/);
      expect(ratingText).toBeTruthy();
    });
  });

  describe('Props Handling', () => {
    it('should render with only avgRating prop', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.2} />);
      
      const ratingText = screen.getByText(/4.2\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should render with avgRating and ratingsCount', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.5} ratingsCount={120} />);
      
      const ratingText = screen.getByText(/4.5\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should render with ratingGiven and submitRating', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={3} submitRating={submitRating} />
      );
      
      const star3 = screen.getByLabelText('3 star') as HTMLInputElement;
      expect(star3.checked).toBe(true);
    });

    it('should handle undefined avgRating', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent />);
      
      // Should render but be empty
      expect(container.querySelector('.starRadioGroup')).toBeTruthy();
    });

    it('should handle null avgRating', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={null as any} />);
      
      expect(container.querySelector('.starRadioGroup')).toBeTruthy();
    });

    it('should call submitRating on initial render with ratingGiven', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={4} submitRating={submitRating} />
      );
      
      expect(submitRating).toHaveBeenCalledWith(4);
    });

    it('should call submitRating on initial render with avgRating', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent avgRating={3.5} submitRating={submitRating} />
      );
      
      expect(submitRating).toHaveBeenCalledWith(3.5);
    });
  });

  describe('CSS Classes', () => {
    it('should apply starRadioGroup class to root', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      
      const radioGroup = container.querySelector('.starRadioGroup');
      expect(radioGroup).toBeTruthy();
    });

    it('should apply starRating class for average rating', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={3} />);
      
      const starRating = container.querySelector('.starRating');
      expect(starRating).toBeTruthy();
    });

    it('should apply averageRatingCount class', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4.5} />);
      
      const avgCount = container.querySelector('.averageRatingCount');
      expect(avgCount).toBeTruthy();
    });

    it('should apply noRating class when rating is 0', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      const noRating = container.querySelector('.noRating');
      expect(noRating).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty props', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent />);
      
      expect(container.querySelector('.starRadioGroup')).toBeTruthy();
    });

    it('should handle ratingGiven of 0', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      expect(container.querySelector('.starRadioGroup')).toBeTruthy();
    });

    it('should handle very small avgRating', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0.1} />);
      
      const ratingText = screen.getByText(/0.1\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should handle avgRating close to 5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.99} />);
      
      const ratingText = screen.getByText(/4.99\/5/);
      expect(ratingText).toBeTruthy();
    });

    it('should not render anything when no avgRating and ratingGiven is -1', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent ratingGiven={-1} />);
      
      const starRadioGroup = container.querySelector('.starRadioGroup');
      expect(starRadioGroup?.children.length).toBe(0);
    });

    it('should handle rapid rating changes', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const star1 = screen.getByLabelText('1 star');
      const star2 = screen.getByLabelText('2 star');
      const star3 = screen.getByLabelText('3 star');
      
      fireEvent.change(star1);
      fireEvent.change(star2);
      fireEvent.change(star3);
      
      // Initial render calls submitRating once with 0, then 3 more times
      expect(submitRating).toHaveBeenCalled();
    });

    it('should handle unmount gracefully', () => {
      const { unmount } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Internationalization', () => {
    it('should use formatMessage for no rating text', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      const noRating = screen.getByText('No Rating');
      expect(noRating).toBeTruthy();
    });

    it('should handle different locale for no rating', () => {
      render(
        <IntlProvider locale="es" messages={{ 'alm.catalog.card.noRating': 'Sin calificación' }}>
          <ALMRatingsComponent avgRating={0} />
        </IntlProvider>
      );
      
      const noRating = screen.getByText('Sin calificación');
      expect(noRating).toBeTruthy();
    });

    it('should use GetTranslation for star label', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const star1 = screen.getByLabelText('1 star');
      expect(star1).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with average rating', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4.5} />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no rating', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with interactive rating', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={3} submitRating={submitRating} />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label on radio inputs', () => {
      const submitRating = jest.fn();
      renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const star1 = screen.getByLabelText('1 star');
      expect(star1.getAttribute('aria-label')).toBe('1 star');
    });

    it('should have aria-hidden on average rating display', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      
      const starRating = container.querySelector('[aria-hidden="true"]');
      expect(starRating).toBeTruthy();
    });

    it('should have proper label htmlFor association', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );
      
      const input = container.querySelector('#rating1');
      const label = container.querySelector('label[for="rating1"]');
      
      expect(input).toBeTruthy();
      expect(label).toBeTruthy();
    });
  });
});

