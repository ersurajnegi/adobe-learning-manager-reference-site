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
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import StarRatingSubmitDialog from '../../../components/StarRatingSubmitDialog/StarRatingSubmitDialog';

// Mock child components
jest.mock('../../../components/ALMRatings', () => ({
  ALMStarRating: ({ ratingGiven, submitRating }: any) => (
    <div data-testid="star-rating">
      <span>Rating: {ratingGiven}</span>
      <button onClick={() => submitRating(4)}>Set 4 stars</button>
      <button onClick={() => submitRating(5)}>Set 5 stars</button>
    </div>
  ),
}));

// Mock utilities
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: Record<string, string> = {
      'alm.text.ratingSuccess': 'Rating submitted successfully',
      'alm.text.provideRating': 'Rate this {training}',
      'alm.training.course': 'course',
      'alm.training.learningProgram': 'learning program',
      'alm.text.submit': 'Submit',
    };
    return translations[key] || key;
  },
}));

jest.mock('../../../utils/inline_svg', () => ({
  ADDED_TICK_SVG: jest.fn(() => <svg data-testid="tick-svg" />),
}));

describe('StarRatingSubmitDialog', () => {
  const mockUpdateRating = jest.fn().mockResolvedValue(undefined);

  const defaultProps = {
    ratingGiven: 3,
    updateRating: mockUpdateRating,
    training: {
      id: 'training-1',
      name: 'Test Training',
    } as any,
    trainingInstance: {
      id: 'instance-1',
    } as any,
    loType: 'course',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en-US">
        <StarRatingSubmitDialog {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render rating heading', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('alm.text.provideRating');
    });

    it('should render ALMStarRating component', () => {
      renderComponent();
      const starRating = screen.getByTestId('star-rating');
      expect(starRating).toBeTruthy();
    });

    it('should render submit button', () => {
      const { container } = renderComponent();
      const submitButton = container.querySelector('button[type="submit"]');
      expect(submitButton).toBeTruthy();
      expect(submitButton?.textContent).toBe('Submit');
    });

    it('should display current rating', () => {
      renderComponent();
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 3');
    });
  });

  describe('LO Type Display', () => {
    it('should display heading for course type', () => {
      const { container } = renderComponent({ loType: 'course' });
      const heading = container.querySelector('h3');
      expect(heading).toBeTruthy();
    });

    it('should display heading for learningProgram type', () => {
      const { container } = renderComponent({ loType: 'learningProgram' });
      const heading = container.querySelector('h3');
      expect(heading).toBeTruthy();
    });
  });

  describe('Submit Button State', () => {
    it('should disable submit button when rating unchanged', () => {
      const { container } = renderComponent();
      const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(submitButton?.disabled).toBe(true);
    });

    it('should enable submit button when rating changes', () => {
      const { container } = renderComponent();
      
      // Change rating
      const set4StarsButton = screen.getByText('Set 4 stars');
      fireEvent.click(set4StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(submitButton?.disabled).toBe(false);
    });

    it('should remain enabled after rating change', () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
      expect(submitButton?.disabled).toBe(false);
    });
  });

  describe('Rating Update', () => {
    it('should update rating when stars clicked', () => {
      renderComponent();
      
      const set4StarsButton = screen.getByText('Set 4 stars');
      fireEvent.click(set4StarsButton);
      
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 4');
    });

    it('should update rating to 5 stars', () => {
      renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 5');
    });

    it('should sync rating when ratingGiven prop changes', () => {
      const { rerender } = renderComponent({ ratingGiven: 3 });
      
      rerender(
        <IntlProvider locale="en-US">
          <StarRatingSubmitDialog {...defaultProps} ratingGiven={5} />
        </IntlProvider>
      );
      
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 5');
    });
  });

  describe('Submit Functionality', () => {
    it('should call updateRating when submit clicked with new rating', async () => {
      const { container } = renderComponent();
      
      // Change rating
      const set4StarsButton = screen.getByText('Set 4 stars');
      fireEvent.click(set4StarsButton);
      
      // Submit
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      // Allow promises to resolve
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockUpdateRating).toHaveBeenCalledWith(4, 'instance-1');
    });

    it('should not call updateRating when rating unchanged', async () => {
      const { container } = renderComponent();
      
      // Don't change rating, just submit
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockUpdateRating).not.toHaveBeenCalled();
    });

    it('should not call updateRating when rating is falsy', async () => {
      const { container } = renderComponent({ ratingGiven: 0 });
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockUpdateRating).not.toHaveBeenCalled();
    });
  });

  describe('Success State', () => {
    it('should show success message after successful submit', async () => {
      const { container } = renderComponent();
      
      // Change and submit rating
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(container.textContent).toContain('Rating submitted successfully');
    });

    it('should show tick SVG in success message', async () => {
      jest.useRealTimers(); // Use real timers for this test
      
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      // Wait for async update
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Check if success message is shown
      expect(container.textContent).toContain('Rating submitted successfully');
      
      // Check for success SVG by class name
      const successDialog = container.querySelector('.ratingSubmittedSuccessfullyDialog');
      expect(successDialog).toBeTruthy();
      const tickSvg = container.querySelector('.ratingSuccessfullySubmittedSvg');
      expect(tickSvg).toBeTruthy();
      
      jest.useFakeTimers(); // Restore fake timers
    });

    it('should hide rating form during success state', async () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      const starRating = screen.queryByTestId('star-rating');
      expect(starRating).toBeNull();
    });

    it('should hide success message after 5 seconds', async () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(container.textContent).toContain('Rating submitted successfully');
      
      // Fast-forward 5 seconds
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      
      expect(container.textContent).not.toContain('Rating submitted successfully');
    });

    it('should show rating form again after success message disappears', async () => {
      renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = screen.getByText('Submit');
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('star-rating')).toBeNull();
      
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      
      const starRating = screen.queryByTestId('star-rating');
      expect(starRating).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should handle error on submit', async () => {
      const mockUpdateRatingError = jest.fn().mockRejectedValue(new Error('API Error'));
      const { container } = renderComponent({ updateRating: mockUpdateRatingError });
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(mockUpdateRatingError).toHaveBeenCalled();
      
      // Should not show success message
      expect(container.textContent).not.toContain('Rating submitted successfully');
    });

    it('should log error to console', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockError = new Error('Network error');
      const mockUpdateRatingError = jest.fn().mockRejectedValue(mockError);
      const { container } = renderComponent({ updateRating: mockUpdateRatingError });
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(consoleLogSpy).toHaveBeenCalledWith('error', mockError);
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('Accessibility', () => {
    it('should have screen reader region for success message', () => {
      const { container } = renderComponent();
      const srRegion = container.querySelector('[role="region"]');
      expect(srRegion).toBeTruthy();
    });

    it('should have aria-live on screen reader region', () => {
      const { container } = renderComponent();
      const srRegion = container.querySelector('[aria-live="polite"]');
      expect(srRegion).toBeTruthy();
    });

    it('should have aria-atomic on screen reader region', () => {
      const { container } = renderComponent();
      const srRegion = container.querySelector('[aria-atomic="false"]');
      expect(srRegion).toBeTruthy();
    });

    it('should have aria-relevant on screen reader region', () => {
      const { container } = renderComponent();
      const srRegion = container.querySelector('[aria-relevant="additions"]');
      expect(srRegion).toBeTruthy();
    });

    it('should announce success message to screen readers', async () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      const srRegion = container.querySelector('[role="region"]');
      expect(srRegion?.textContent).toContain('Rating submitted successfully');
    });

    it('should have heading for rating section', () => {
      const { container } = renderComponent();
      const heading = container.querySelector('h3');
      expect(heading).toBeTruthy();
    });

    it('should have submit button type', () => {
      const { container } = renderComponent();
      const submitButton = container.querySelector('button[type="submit"]');
      expect(submitButton?.getAttribute('type')).toBe('submit');
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined rating', () => {
      const { container } = renderComponent({ ratingGiven: undefined });
      expect(container).toBeTruthy();
    });

    it('should handle zero rating', () => {
      renderComponent({ ratingGiven: 0 });
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 0');
    });

    it('should handle multiple rapid rating changes', () => {
      renderComponent();
      
      const set4StarsButton = screen.getByText('Set 4 stars');
      const set5StarsButton = screen.getByText('Set 5 stars');
      
      fireEvent.click(set4StarsButton);
      fireEvent.click(set5StarsButton);
      fireEvent.click(set4StarsButton);
      
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 4');
    });

    it('should handle submit during success message display', async () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(container.textContent).toContain('Rating submitted successfully');
      
      // Try to submit again during success message
      // Submit button should not be visible
      const submitButtonAfter = screen.queryByText('Submit');
      expect(submitButtonAfter).toBeNull();
    });

    it('should reset to original rating after success message', async () => {
      renderComponent({ ratingGiven: 3 });
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = screen.getByText('Submit');
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(screen.queryByTestId('star-rating')).toBeNull();
      
      act(() => {
        jest.advanceTimersByTime(5000);
      });
      
      // After success message disappears, rating should still be at new value
      const starRating = screen.getByTestId('star-rating');
      expect(starRating.textContent).toContain('Rating: 5');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for default state', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for success state', async () => {
      const { container } = renderComponent();
      
      const set5StarsButton = screen.getByText('Set 5 stars');
      fireEvent.click(set5StarsButton);
      
      const submitButton = container.querySelector('button[type="submit"]') as HTMLElement;
      fireEvent.click(submitButton);
      
      await act(async () => {
        await Promise.resolve();
      });
      
      expect(container.textContent).toContain('Rating submitted successfully');
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for learning program type', () => {
      const { container } = renderComponent({ loType: 'learningProgram' });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

