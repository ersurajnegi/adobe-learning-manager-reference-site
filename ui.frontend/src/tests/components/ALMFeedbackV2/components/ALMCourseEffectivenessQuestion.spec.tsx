import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ALMCourseEffectivenessQuestionComponent } from '../../../../almLib/components/ALMFeedbackV2/components/ALMCourseEffectivenessQuestion';
import { QuestionType } from '../../../../almLib/models/FeedbackModel';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockOnAnswerChange = jest.fn();
const mockUseProvider = jest.fn();
const mockIsMobile = false;

jest.mock('../../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
  GetTranslationsReplaced: (key: string, params: any) => mockGetTranslationsReplaced(key, params),
}));

jest.mock('../../../../almLib/contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => ({ isMobile: mockIsMobile }),
}));

jest.mock('@react-spectrum/provider', () => ({
  useProvider: () => mockUseProvider(),
}));

// Mock React Spectrum components
jest.mock('@react-spectrum/layout', () => ({
  Flex: ({ children, direction, width, justifyContent, marginTop, ...props }: any) => (
    <div
      data-testid="flex"
      data-direction={direction}
      data-width={width}
      data-justify-content={justifyContent}
      data-margin-top={marginTop}
      {...props}
    >
      {children}
    </div>
  ),
}));

jest.mock('@react-spectrum/radio', () => ({
  RadioGroup: ({ children, isDisabled, isRequired, orientation, onChange, errorMessage, ...props }: any) => (
    <div
      data-testid="radio-group"
      data-disabled={isDisabled}
      data-required={isRequired}
      data-orientation={orientation}
      role="radiogroup"
      onClick={() => onChange && onChange('5')}
      {...props}
    >
      {children}
      {typeof errorMessage === 'function' && (
        <span data-testid="error-message-handler">{errorMessage({ isInvalid: true })}</span>
      )}
    </div>
  ),
  Radio: ({ value, children, UNSAFE_className, ...props }: any) => (
    <label data-testid={`radio-${value}`} className={UNSAFE_className}>
      <input
        type="radio"
        value={value}
        data-testid={`radio-input-${value}`}
        {...props}
      />
      <span>{children}</span>
    </label>
  ),
}));

jest.mock('@react-spectrum/text', () => ({
  Text: ({ children }: any) => <span data-testid="text">{children}</span>,
}));

jest.mock('@adobe/react-spectrum', () => ({
  lightTheme: 'light-theme',
}));

describe('ALMCourseEffectivenessQuestionComponent', () => {
  const mockQuestion = {
    id: 'question-123',
    type: QuestionType.COURSE_EFFECTIVENESS,
    questionText: 'How effective was this course?',
    mandatory: true,
  };

  const defaultProps = {
    question: mockQuestion,
    questionText: 'How effective was this course?',
    onAnswerChange: mockOnAnswerChange,
    locale: 'en',
    disabled: false,
    order: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'alm.feedback.text.notAtAllLikely': 'Not at all likely',
        'alm.feedback.text.extremelyLikely': 'Extremely likely',
        'alm.feedback.text.likert.required': 'This field is required',
      };
      return translations[key] || key;
    });
    
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => {
      if (key === 'alm.feedback.text.question') {
        return `Question ${params.n}`;
      }
      if (key === 'alm.feedback.text.courseEffectiveness.description') {
        return `Rate from ${params.min} to ${params.max}`;
      }
      return key;
    });
    
    mockUseProvider.mockReturnValue({ theme: 'light-theme' });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(screen.getByText('How effective was this course?')).toHaveTextContent('How effective was this course?');
    });

    it('should render question label with correct text', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const label = screen.getByText('How effective was this course?');
      expect(label.tagName).toBe('LABEL');
    });

    it('should render question label with question id', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const label = container.querySelector('#question-123');
      expect(label).not.toBeNull();
      expect(label?.id).toBe('question-123');
    });

    it('should render question label with locale attribute', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render RadioGroup', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('data-testid', 'radio-group');
    });

    it('should render all radio buttons from 1 to 10', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      for (let i = 1; i <= 10; i++) {
        expect(screen.getByTestId(`radio-${i}`)).toHaveAttribute('data-testid', `radio-${i}`);
      }
    });
  });

  describe('Question Text and Labels', () => {
    it('should render aria-hidden question text span', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const questionSpan = container.querySelector('#question-123-question-text');
      expect(questionSpan).not.toBeNull();
      expect(questionSpan?.textContent).toContain('Question 1');
      expect(questionSpan?.textContent).toContain('How effective was this course?');
    });

    it('should render aria-hidden info span', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const infoSpan = container.querySelector('#question-123-info');
      expect(infoSpan).not.toBeNull();
      expect(infoSpan?.textContent).toContain('Rate from 1 to 10');
    });

    it('should call GetTranslationsReplaced for question text with correct order', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should call GetTranslationsReplaced for description with min and max', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.courseEffectiveness.description',
        { min: 1, max: 10 }
      );
    });
  });

  describe('RadioGroup Configuration', () => {
    it('should set RadioGroup width to 100%', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('width')).toBe('100%');
    });

    it('should set RadioGroup orientation to horizontal', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('should set RadioGroup as required', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should set correct aria-labelledby', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('aria-labelledby')).toBe('question-123-question-text question-123-info');
    });

    it('should not be disabled by default', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('false');
    });

    it('should be disabled when disabled prop is true', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} disabled={true} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('true');
    });
  });

  describe('Radio Buttons', () => {
    it('should render 10 radio buttons', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(10);
    });

    it('should render radio buttons with values 1 through 10', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      for (let i = 1; i <= 10; i++) {
        const radio = screen.getByTestId(`radio-input-${i}`);
        expect(radio.getAttribute('value')).toBe(i.toString());
      }
    });

    it('should render radio button labels with numbers', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      for (let i = 1; i <= 10; i++) {
        const radioLabel = screen.getByTestId(`radio-${i}`);
        expect(radioLabel.textContent).toContain(i.toString());
      }
    });

    it('should apply correct CSS classes to radio buttons in light theme', () => {
      mockUseProvider.mockReturnValue({ theme: 'light-theme' });
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-1');
      expect(radio.className).toContain('nps_radio_button');
      expect(radio.className).toContain('nps_radio_button_light');
    });

    it('should apply correct CSS classes to radio buttons in dark theme', () => {
      mockUseProvider.mockReturnValue({ theme: 'dark-theme' });
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-1');
      expect(radio.className).toContain('nps_radio_button');
      expect(radio.className).toContain('nps_radio_button_dark');
    });
  });

  describe('Answer Change Handler', () => {
    it('should call onAnswerChange when RadioGroup onChange is triggered', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      fireEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('question-123', '5');
    });

    it('should pass correct question id to onAnswerChange', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-id' };
      render(
        <ALMCourseEffectivenessQuestionComponent
          {...defaultProps}
          question={customQuestion}
        />
      );
      const radioGroup = screen.getByTestId('radio-group');
      fireEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('custom-id', '5');
    });

    it('should handle answer change with different values', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      fireEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalled();
    });
  });

  describe('Helper Text', () => {
    it('should render "Not at all likely" text', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(screen.getByText('Not at all likely')).toHaveTextContent('Not at all likely');
    });

    it('should render "Extremely likely" text', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(screen.getByText('Extremely likely')).toHaveTextContent('Extremely likely');
    });

    it('should call GetTranslation for helper texts', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.notAtAllLikely');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.extremelyLikely');
    });

    it('should render helper texts in Text components', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const textComponents = screen.getAllByTestId('text');
      expect(textComponents).toHaveLength(2);
    });
  });

  describe('Error Message Handler', () => {
    it('should have error message handler configured', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('error-message-handler')).toHaveTextContent('This field is required');
    });

    it('should display error message when validation fails', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const errorHandler = screen.getByTestId('error-message-handler');
      expect(errorHandler.textContent).toBe('This field is required');
    });
  });

  describe('Layout and Flex Components', () => {
    it('should render Flex containers', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      expect(flexComponents.length).toBeGreaterThan(0);
    });

    it('should render column direction flex for main container', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      const columnFlex = flexComponents.find(f => f.getAttribute('data-direction') === 'column');
      expect(columnFlex).not.toBeUndefined();
      expect(columnFlex?.getAttribute('data-direction')).toBe('column');
    });

    it('should render flex with space-between justification for helper text', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      const spaceBetweenFlex = flexComponents.find(
        f => f.getAttribute('data-justify-content') === 'space-between'
      );
      expect(spaceBetweenFlex).not.toBeUndefined();
      expect(spaceBetweenFlex?.getAttribute('data-justify-content')).toBe('space-between');
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale', () => {
      const { container } = render(
        <ALMCourseEffectivenessQuestionComponent {...defaultProps} locale="en" />
      );
      const label = container.querySelector('label[lang="en"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('en');
    });

    it('should render with French locale', () => {
      const { container } = render(
        <ALMCourseEffectivenessQuestionComponent {...defaultProps} locale="fr" />
      );
      const label = container.querySelector('label[lang="fr"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render with German locale', () => {
      const { container } = render(
        <ALMCourseEffectivenessQuestionComponent {...defaultProps} locale="de" />
      );
      const label = container.querySelector('label[lang="de"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('de');
    });
  });

  describe('Question Order', () => {
    it('should handle order 1', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} order={1} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 1 });
    });

    it('should handle order 5', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should handle order 10', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} order={10} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 10 });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty question text', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} questionText="" />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');
    });

    it('should handle very long question text', () => {
      const longText = 'This is a very long question text that might wrap across multiple lines in the UI';
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} questionText={longText} />);
      expect(screen.getByText(longText)).toHaveTextContent(longText);
    });

    it('should handle special characters in question text', () => {
      const specialText = "How effective was this course? (Rate 1-10, where 1 is 'poor' and 10 is 'excellent')";
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} questionText={specialText} />);
      expect(screen.getByText(specialText)).toHaveTextContent(specialText);
    });

    it('should handle missing theme', () => {
      mockUseProvider.mockReturnValue({ theme: undefined });
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-1');
      expect(radio.className).toContain('nps_radio_button_dark');
    });
  });

  describe('CSS Classes', () => {
    it('should apply feedback_mandatory class to label', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label).not.toBeNull();
      expect(label?.tagName).toBe('LABEL');
    });

    it('should apply aria_hidden class to question text span', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#question-123-question-text.aria_hidden');
      expect(span).not.toBeNull();
      expect(span?.id).toBe('question-123-question-text');
    });

    it('should apply aria_hidden class to info span', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#question-123-info.aria_hidden');
      expect(span).not.toBeNull();
      expect(span?.id).toBe('question-123-info');
    });
  });

  describe('Accessibility', () => {
    it('should have proper label-input association', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const label = container.querySelector('label#question-123');
      expect(label).not.toBeNull();
      expect(label?.tagName).toBe('LABEL');
    });

    it('should have aria-labelledby on RadioGroup', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      const ariaLabel = radioGroup.getAttribute('aria-labelledby');
      expect(ariaLabel).toContain('question-123-question-text');
      expect(ariaLabel).toContain('question-123-info');
    });

    it('should mark RadioGroup as required', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should have role="radiogroup"', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByRole('radiogroup');
      expect(radioGroup).toHaveAttribute('role', 'radiogroup');
    });
  });

  describe('Theme Handling', () => {
    it('should use light theme styles when theme is lightTheme', () => {
      mockUseProvider.mockReturnValue({ theme: 'light-theme' });
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-1');
      expect(radio.className).toContain('nps_radio_button_light');
    });

    it('should use dark theme styles when theme is not lightTheme', () => {
      mockUseProvider.mockReturnValue({ theme: 'dark-theme' });
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-1');
      expect(radio.className).toContain('nps_radio_button_dark');
    });

    it('should call useProvider to get theme', () => {
      render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      expect(mockUseProvider).toHaveBeenCalled();
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements', () => {
      const { container } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);

      // Check label
      expect(container.querySelector('label#question-123')).not.toBeNull();

      // Check radio group
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');

      // Check all radio buttons
      for (let i = 1; i <= 10; i++) {
        expect(screen.getByTestId(`radio-${i}`)).toHaveAttribute('data-testid', `radio-${i}`);
      }

      // Check helper texts
      expect(screen.getByText('Not at all likely')).toHaveTextContent('Not at all likely');
      expect(screen.getByText('Extremely likely')).toHaveTextContent('Extremely likely');
    });

    it('should maintain consistent structure across renders', () => {
      const { rerender } = render(<ALMCourseEffectivenessQuestionComponent {...defaultProps} />);
      const initialRadios = screen.getAllByTestId(/^radio-\d+$/);
      
      rerender(<ALMCourseEffectivenessQuestionComponent {...defaultProps} questionText="Updated question" />);
      const updatedRadios = screen.getAllByTestId(/^radio-\d+$/);
      
      expect(updatedRadios).toHaveLength(initialRadios.length);
    });
  });
});

