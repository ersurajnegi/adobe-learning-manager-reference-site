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
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import ALMRatingsComponent from '@components/ALMRatings/ALMStarRating';

// Mock the SVG icons
jest.mock('@utils/inline_svg', () => ({
  EMPTY_STAR_SVG: () => <svg data-testid="empty-star">EmptyStar</svg>,
  FULL_STAR_SVG: () => <svg data-testid="full-star">FullStar</svg>,
  HALF_STAR_SVG: () => <svg data-testid="half-star">HalfStar</svg>,
  AVG_RATING_STAR: () => <svg data-testid="avg-rating-star">AvgStar</svg>,
}));

// Mock GetTranslation
jest.mock('@utils/translationService', () => ({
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
    it('should render average rating text', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={5} />);
      expect(screen.getByText(/5\/5/).textContent).toContain('5/5');
    });

    it('should render average rating with decimal value', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.5} />);
      expect(screen.getByText(/4.5\/5/).textContent).toContain('4.5/5');
    });

    it('should render average rating with low decimal', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={3.2} />);
      expect(screen.getByText(/3.2\/5/).textContent).toContain('3.2/5');
    });

    it('should render average rating with high decimal', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.9} />);
      expect(screen.getByText(/4.9\/5/).textContent).toContain('4.9/5');
    });

    it('should display starRating class containing avg rating text', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      const starRating = container.querySelector('.starRating');
      expect(starRating?.textContent).toContain('4/5');
    });

    it('should display averageRatingCount class with rating text', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={3.5} />);
      const avgCount = container.querySelector('.averageRatingCount');
      expect(avgCount?.textContent).toContain('3.5/5');
    });
  });

  describe('No Rating Display', () => {
    it('should display "No Rating" text when avgRating is 0', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      expect(screen.getByText('No Rating').textContent).toBe('No Rating');
    });

    it('should apply noRating class with "No Rating" text content', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      const noRating = container.querySelector('.noRating');
      expect(noRating?.textContent).toBe('No Rating');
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

    it('should render star labels with correct aria-label values', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      expect(screen.getByLabelText('1 star').getAttribute('aria-label')).toBe('1 star');
      expect(screen.getByLabelText('2 star').getAttribute('aria-label')).toBe('2 star');
      expect(screen.getByLabelText('3 star').getAttribute('aria-label')).toBe('3 star');
      expect(screen.getByLabelText('4 star').getAttribute('aria-label')).toBe('4 star');
      expect(screen.getByLabelText('5 star').getAttribute('aria-label')).toBe('5 star');
    });

    it('should call submitRating with correct star index on click', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      const star3 = screen.getByLabelText('3 star');
      userEvent.click(star3);

      expect(submitRating).toHaveBeenCalledWith(3);
    });

    it('should call submitRating with 5 when fifth star is clicked', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      const star5 = screen.getByLabelText('5 star');
      userEvent.click(star5);

      expect(submitRating).toHaveBeenCalledWith(5);
    });

    it('should mark the selected radio as checked', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={3} submitRating={submitRating} />);

      const star3 = screen.getByLabelText('3 star') as HTMLInputElement;
      expect(star3.checked).toBe(true);
    });

    it('should apply starInputHidden class to radio inputs', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );

      const hiddenInput = container.querySelector('.starInputHidden');
      expect(hiddenInput?.getAttribute('type')).toBe('radio');
    });

    it('should apply givenRatingStars class to labels with htmlFor association', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );

      const ratingLabel = container.querySelector('.givenRatingStars');
      expect(ratingLabel?.tagName).toBe('LABEL');
    });
  });

  describe('Hover Behavior', () => {
    it('should respond to mouse enter without error', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );

      const labels = container.querySelectorAll('.givenRatingStars');
      fireEvent.mouseEnter(labels[2]);

      // After hovering 3rd star (index=3), first 3 labels should show full stars
      expect(labels[2].querySelector('[data-testid="full-star"]')).not.toBeNull();
    });

    it('should revert stars to ratingGiven on mouse leave', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={2} submitRating={submitRating} />
      );

      const labels = container.querySelectorAll('.givenRatingStars');
      fireEvent.mouseEnter(labels[4]); // hover over 5th star
      fireEvent.mouseLeave(labels[4]);

      // After leaving, stars beyond ratingGiven (2) should be empty
      expect(labels[4].querySelector('[data-testid="empty-star"]')).not.toBeNull();
    });
  });

  describe('Rating Calculation Logic', () => {
    it('should display rating text for decimal < 0.2', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.1} />);
      expect(screen.getByText(/4.1\/5/).textContent).toContain('4.1/5');
    });

    it('should display rating text for decimal between 0.2 and 0.8', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={3.5} />);
      expect(screen.getByText(/3.5\/5/).textContent).toContain('3.5/5');
    });

    it('should display rating text for decimal > 0.8', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.85} />);
      expect(screen.getByText(/4.85\/5/).textContent).toContain('4.85/5');
    });

    it('should display "No Rating" for rating of 0', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      expect(screen.getByText('No Rating').textContent).toBe('No Rating');
    });

    it('should display maximum rating of 5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={5} />);
      expect(screen.getByText(/5\/5/).textContent).toContain('5/5');
    });

    it('should display fractional rating 1.5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={1.5} />);
      expect(screen.getByText(/1.5\/5/).textContent).toContain('1.5/5');
    });

    it('should display fractional rating 2.3', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={2.3} />);
      expect(screen.getByText(/2.3\/5/).textContent).toContain('2.3/5');
    });

    it('should display fractional rating 2.7', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={2.7} />);
      expect(screen.getByText(/2.7\/5/).textContent).toContain('2.7/5');
    });
  });

  describe('Props Handling', () => {
    it('should render with only avgRating prop', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.2} />);
      expect(screen.getByText(/4.2\/5/).textContent).toContain('4.2/5');
    });

    it('should render with avgRating and ratingsCount', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.5} ratingsCount={120} />);
      expect(screen.getByText(/4.5\/5/).textContent).toContain('4.5/5');
    });

    it('should render with ratingGiven checked', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={3} submitRating={submitRating} />);

      const star3 = screen.getByLabelText('3 star') as HTMLInputElement;
      expect(star3.checked).toBe(true);
    });

    it('should render starRadioGroup when avgRating is undefined', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent />);
      expect(container.querySelector('.starRadioGroup')?.tagName).toBe('DIV');
    });

    it('should render starRadioGroup when avgRating is null', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={null as any} />);
      expect(container.querySelector('.starRadioGroup')?.tagName).toBe('DIV');
    });

    it('should call submitRating on initial render with ratingGiven', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={4} submitRating={submitRating} />);

      expect(submitRating).toHaveBeenCalledWith(4);
    });

    it('should call submitRating on initial render with avgRating', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent avgRating={3.5} submitRating={submitRating} />);

      expect(submitRating).toHaveBeenCalledWith(3.5);
    });
  });

  describe('CSS Classes', () => {
    it('should apply starRadioGroup class to root element', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      const radioGroup = container.querySelector('.starRadioGroup');
      expect(radioGroup?.tagName).toBe('DIV');
    });

    it('should apply starRating class containing average rating content', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={3} />);
      const starRating = container.querySelector('.starRating');
      expect(starRating?.textContent).toContain('3/5');
    });

    it('should apply averageRatingCount class with rating text', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4.5} />);
      const avgCount = container.querySelector('.averageRatingCount');
      expect(avgCount?.textContent).toContain('4.5/5');
    });

    it('should apply noRating class with correct text when rating is 0', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      const noRating = container.querySelector('.noRating');
      expect(noRating?.textContent).toBe('No Rating');
    });
  });

  describe('Edge Cases', () => {
    it('should render starRadioGroup for empty props', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent />);
      expect(container.querySelector('.starRadioGroup')?.tagName).toBe('DIV');
    });

    it('should render radio inputs when ratingGiven is 0', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );

      expect(container.querySelectorAll('input[type="radio"]').length).toBe(5);
    });

    it('should display rating text for small avgRating', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0.1} />);
      expect(screen.getByText(/0.1\/5/).textContent).toContain('0.1/5');
    });

    it('should display rating text for avgRating close to 5', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={4.99} />);
      expect(screen.getByText(/4.99\/5/).textContent).toContain('4.99/5');
    });

    it('should render empty container when ratingGiven is -1', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent ratingGiven={-1} />);
      const starRadioGroup = container.querySelector('.starRadioGroup');
      expect(starRadioGroup?.children.length).toBe(0);
    });

    it('should call submitRating multiple times on rapid changes', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      const star1 = screen.getByLabelText('1 star');
      userEvent.click(star1);
      const star2 = screen.getByLabelText('2 star');
      userEvent.click(star2);
      const star3 = screen.getByLabelText('3 star');
      userEvent.click(star3);

      expect(submitRating).toHaveBeenCalledWith(3);
    });
  });

  describe('Internationalization', () => {
    it('should display "No Rating" text from intl messages', () => {
      renderWithIntl(<ALMRatingsComponent avgRating={0} />);
      expect(screen.getByText('No Rating').textContent).toBe('No Rating');
    });

    it('should display translated "No Rating" in Spanish locale', () => {
      render(
        <IntlProvider locale="es" messages={{ 'alm.catalog.card.noRating': 'Sin calificación' }}>
          <ALMRatingsComponent avgRating={0} />
        </IntlProvider>
      );

      expect(screen.getByText('Sin calificación').textContent).toBe('Sin calificación');
    });

    it('should render star label with correct aria-label from GetTranslation', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      const star1 = screen.getByLabelText('1 star');
      expect(star1.getAttribute('aria-label')).toBe('1 star');
    });
  });

  describe('Accessibility', () => {
    it('should have correct aria-label on each radio input', () => {
      const submitRating = jest.fn();
      renderWithIntl(<ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />);

      expect(screen.getByLabelText('1 star').getAttribute('aria-label')).toBe('1 star');
    });

    it('should have aria-hidden on average rating display container', () => {
      const { container } = renderWithIntl(<ALMRatingsComponent avgRating={4} />);
      const starRating = container.querySelector('[aria-hidden="true"]');
      expect(starRating?.getAttribute('aria-hidden')).toBe('true');
    });

    it('should have proper label htmlFor association with input id', () => {
      const submitRating = jest.fn();
      const { container } = renderWithIntl(
        <ALMRatingsComponent ratingGiven={0} submitRating={submitRating} />
      );

      const input = container.querySelector('#rating1') as HTMLInputElement;
      const label = container.querySelector('label[for="rating1"]');

      expect(input?.getAttribute('type')).toBe('radio');
      expect(label?.getAttribute('for')).toBe('rating1');
    });
  });
});
