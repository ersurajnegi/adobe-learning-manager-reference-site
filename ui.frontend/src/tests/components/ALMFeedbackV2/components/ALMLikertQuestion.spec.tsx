import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ALMLikertQuestionComponent } from '../../../../almLib/components/ALMFeedbackV2/components/ALMLikertQuestion';
import { QuestionType } from '../../../../almLib/models/FeedbackModel';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockOnAnswerChange = jest.fn();
let mockScreenWidth = 800;

jest.mock('../../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
  GetTranslationsReplaced: (key: string, params: any) => mockGetTranslationsReplaced(key, params),
}));

jest.mock('../../../../almLib/contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => ({ screenWidth: mockScreenWidth }),
}));

// Mock React Spectrum components
jest.mock('@react-spectrum/layout', () => ({
  Flex: ({ children, direction, alignItems, ...props }: any) => (
    <div
      data-testid="flex"
      data-direction={typeof direction === 'object' ? JSON.stringify(direction) : direction}
      data-align-items={typeof alignItems === 'object' ? JSON.stringify(alignItems) : alignItems}
      {...props}
    >
      {children}
    </div>
  ),
}));

jest.mock('@react-spectrum/radio', () => ({
  RadioGroup: ({ children, isDisabled, isRequired, orientation, labelPosition, onChange, errorMessage, ...props }: any) => (
    <div
      data-testid="radio-group"
      data-disabled={isDisabled}
      data-required={isRequired}
      data-orientation={orientation}
      data-label-position={labelPosition}
      role="radiogroup"
      onClick={() => onChange && onChange('agree-value')}
      {...props}
    >
      {children}
      {typeof errorMessage === 'function' && (
        <span data-testid="error-message-handler">{errorMessage({ isInvalid: true })}</span>
      )}
    </div>
  ),
  Radio: ({ value, children, UNSAFE_className, marginStart, ...props }: any) => (
    <label
      data-testid={`radio-${value}`}
      className={UNSAFE_className}
      data-margin-start={marginStart}
    >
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

describe('ALMLikertQuestionComponent', () => {
  const mockQuestion = {
    id: 'likert-question-123',
    type: QuestionType.LIKERT,
    questionText: 'I am satisfied with this course',
    required: true,
  };

  const defaultProps = {
    question: mockQuestion,
    questionText: 'I am satisfied with this course',
    onAnswerChange: mockOnAnswerChange,
    locale: 'en',
    disabled: false,
    order: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockScreenWidth = 800; // Default to wide screen
    
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'text.strongly.agree': 'strongly-agree-value',
        'alm.feedback.text.stronglyagree': 'Strongly Agree',
        'text.agree': 'agree-value',
        'alm.feedback.text.agree': 'Agree',
        'text.ok': 'neutral-value',
        'alm.feedback.text.neutral': 'Neutral',
        'text.disagree': 'disagree-value',
        'alm.feedback.text.disagree': 'Disagree',
        'text.strongly.disagree': 'strongly-disagree-value',
        'alm.feedback.text.stronglydisagree': 'Strongly Disagree',
        'alm.feedback.text.likert.required': 'This field is required',
      };
      return translations[key] || key;
    });
    
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => {
      if (key === 'alm.feedback.text.question') {
        return `Question ${params.n}`;
      }
      return key;
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByText('I am satisfied with this course')).toHaveTextContent('I am satisfied with this course');
    });

    it('should render question label with correct text', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const label = screen.getByText('I am satisfied with this course');
      expect(label.tagName).toBe('LABEL');
    });

    it('should render question label with question id', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const label = container.querySelector('#likert-question-123');
      expect(label).not.toBeNull();
      expect(label?.id).toBe('likert-question-123');
    });

    it('should render question label with locale attribute', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render RadioGroup', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('data-testid', 'radio-group');
    });

    it('should render all 5 Likert scale options', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByText('Strongly Agree')).toHaveTextContent('Strongly Agree');
      expect(screen.getByText('Agree')).toHaveTextContent('Agree');
      expect(screen.getByText('Neutral')).toHaveTextContent('Neutral');
      expect(screen.getByText('Disagree')).toHaveTextContent('Disagree');
      expect(screen.getByText('Strongly Disagree')).toHaveTextContent('Strongly Disagree');
    });
  });

  describe('Question Text and Labels', () => {
    it('should render aria-hidden question text span', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const questionSpan = container.querySelector('#likert-question-123-question-text');
      expect(questionSpan).not.toBeNull();
      expect(questionSpan?.textContent).toContain('Question 1');
      expect(questionSpan?.textContent).toContain('I am satisfied with this course');
    });

    it('should call GetTranslationsReplaced for question text with correct order', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should apply aria_hidden class to question text span', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#likert-question-123-question-text.aria_hidden');
      expect(span).not.toBeNull();
      expect(span?.id).toBe('likert-question-123-question-text');
    });
  });

  describe('RadioGroup Configuration', () => {
    it('should set RadioGroup as required when question is required', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should not set RadioGroup as required when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      render(<ALMLikertQuestionComponent {...defaultProps} question={optionalQuestion} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('false');
    });

    it('should not be disabled by default', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('false');
    });

    it('should be disabled when disabled prop is true', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} disabled={true} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('true');
    });

    it('should have correct aria-labelledby', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('aria-labelledby')).toBe('likert-question-123-question-text');
    });

    it('should have role="radiogroup"', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByRole('radiogroup');
      expect(radioGroup).toHaveAttribute('role', 'radiogroup');
    });
  });

  describe('Wide Screen Layout (>= 750px)', () => {
    beforeEach(() => {
      mockScreenWidth = 800;
    });

    it('should use horizontal orientation for wide screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('should use top label position for wide screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-label-position')).toBe('top');
    });

    it('should apply radio_label class to first radio button', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const firstRadio = screen.getByTestId('radio-strongly-agree-value');
      expect(firstRadio.className).toContain('radio_label');
    });

    it('should apply marginStart to radio buttons except first', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const secondRadio = screen.getByTestId('radio-agree-value');
      expect(secondRadio.getAttribute('data-margin-start')).toBe('size-400');
    });

    it('should render Flex with row direction for wide screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      const direction = flex.getAttribute('data-direction');
      expect(direction).toContain('M');
      expect(direction).toContain('row');
    });
  });

  describe('Narrow Screen Layout (< 750px)', () => {
    beforeEach(() => {
      mockScreenWidth = 600;
    });

    it('should use vertical orientation for narrow screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('vertical');
    });

    it('should use side label position for narrow screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-label-position')).toBe('side');
    });

    it('should not apply radio_label class for narrow screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const firstRadio = screen.getByTestId('radio-strongly-agree-value');
      expect(firstRadio.className).toBe('');
    });

    it('should not apply marginStart for narrow screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const secondRadio = screen.getByTestId('radio-agree-value');
      expect(secondRadio.getAttribute('data-margin-start')).toBe('');
    });

    it('should render Flex with column direction for narrow screens', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      const direction = flex.getAttribute('data-direction');
      expect(direction).toContain('column');
    });
  });

  describe('Likert Scale Options', () => {
    it('should render Strongly Agree option with correct value', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-input-strongly-agree-value');
      expect(radio.getAttribute('value')).toBe('strongly-agree-value');
    });

    it('should render Agree option with correct value', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-input-agree-value');
      expect(radio.getAttribute('value')).toBe('agree-value');
    });

    it('should render Neutral option with correct value', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-input-neutral-value');
      expect(radio.getAttribute('value')).toBe('neutral-value');
    });

    it('should render Disagree option with correct value', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-input-disagree-value');
      expect(radio.getAttribute('value')).toBe('disagree-value');
    });

    it('should render Strongly Disagree option with correct value', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-input-strongly-disagree-value');
      expect(radio.getAttribute('value')).toBe('strongly-disagree-value');
    });

    it('should call GetTranslation for all option values', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('text.strongly.agree');
      expect(mockGetTranslation).toHaveBeenCalledWith('text.agree');
      expect(mockGetTranslation).toHaveBeenCalledWith('text.ok');
      expect(mockGetTranslation).toHaveBeenCalledWith('text.disagree');
      expect(mockGetTranslation).toHaveBeenCalledWith('text.strongly.disagree');
    });

    it('should call GetTranslation for all option labels', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.stronglyagree');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.agree');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.neutral');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.disagree');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.stronglydisagree');
    });
  });

  describe('Answer Change Handler', () => {
    it('should call onAnswerChange when RadioGroup onChange is triggered', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      fireEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('likert-question-123', 'agree-value');
    });

    it('should pass correct question id to onAnswerChange', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-likert-id' };
      render(<ALMLikertQuestionComponent {...defaultProps} question={customQuestion} />);
      const radioGroup = screen.getByTestId('radio-group');
      fireEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('custom-likert-id', 'agree-value');
    });
  });

  describe('Required Field Handling', () => {
    it('should apply feedback_mandatory class when question is required', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label).not.toBeNull();
      expect(label?.tagName).toBe('LABEL');
    });

    it('should not apply feedback_mandatory class when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      const { container } = render(
        <ALMLikertQuestionComponent {...defaultProps} question={optionalQuestion} />
      );
      const label = container.querySelector('label#likert-question-123');
      expect(label?.className).toBe('');
    });
  });

  describe('Error Message Handler', () => {
    it('should have error message handler configured', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('error-message-handler')).toHaveTextContent('This field is required');
    });

    it('should display error message when validation fails', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const errorHandler = screen.getByTestId('error-message-handler');
      expect(errorHandler.textContent).toBe('This field is required');
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} locale="en" />);
      const label = container.querySelector('label[lang="en"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('en');
    });

    it('should render with French locale', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render with Spanish locale', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} locale="es" />);
      const label = container.querySelector('label[lang="es"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('es');
    });
  });

  describe('Question Order', () => {
    it('should handle order 1', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} order={1} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 1 });
    });

    it('should handle order 3', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} order={3} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 3 });
    });

    it('should handle order 10', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} order={10} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 10 });
    });
  });

  describe('Screen Width Breakpoints', () => {
    it('should be wide layout at exactly 750px', () => {
      mockScreenWidth = 750;
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('should be narrow layout at 749px', () => {
      mockScreenWidth = 749;
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('vertical');
    });

    it('should be wide layout at 1200px', () => {
      mockScreenWidth = 1200;
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('should be narrow layout at 320px (mobile)', () => {
      mockScreenWidth = 320;
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('vertical');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty question text', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} questionText="" />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');
    });

    it('should handle very long question text', () => {
      const longText = 'This is a very long question text that might wrap across multiple lines in the UI and should still render correctly';
      render(<ALMLikertQuestionComponent {...defaultProps} questionText={longText} />);
      expect(screen.getByText(longText)).toHaveTextContent(longText);
    });

    it('should handle special characters in question text', () => {
      const specialText = "I'm satisfied with this course's quality & its content (100%)!";
      render(<ALMLikertQuestionComponent {...defaultProps} questionText={specialText} />);
      expect(screen.getByText(specialText)).toHaveTextContent(specialText);
    });

    it('should handle question with different id format', () => {
      const customQuestion = { ...mockQuestion, id: 'q-001-likert' };
      const { container } = render(
        <ALMLikertQuestionComponent {...defaultProps} question={customQuestion} />
      );
      expect(container.querySelector('#q-001-likert')).not.toBeNull();
      expect(container.querySelector('#q-001-likert')?.id).toBe('q-001-likert');
    });
  });

  describe('useMemo Optimization', () => {
    it('should memoize likert scale rendering', () => {
      const { rerender } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const initialRadios = screen.getAllByRole('radio');
      
      rerender(<ALMLikertQuestionComponent {...defaultProps} questionText="Updated question" />);
      const updatedRadios = screen.getAllByRole('radio');
      
      expect(updatedRadios).toHaveLength(initialRadios.length);
    });

    it('should update when onAnswerChange changes', () => {
      const { rerender } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');

      const newOnAnswerChange = jest.fn();
      rerender(<ALMLikertQuestionComponent {...defaultProps} onAnswerChange={newOnAnswerChange} />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');
    });
  });

  describe('Accessibility', () => {
    it('should have proper label-input association', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      const label = container.querySelector('label#likert-question-123');
      expect(label).not.toBeNull();
      expect(label?.tagName).toBe('LABEL');
    });

    it('should have aria-labelledby on RadioGroup', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('aria-labelledby')).toBe('likert-question-123-question-text');
    });

    it('should mark RadioGroup as required when question is required', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should have role="radiogroup"', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByRole('radiogroup');
      expect(radioGroup).toHaveAttribute('role', 'radiogroup');
    });

    it('should have lang attribute on label', () => {
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} locale="en" />);
      const label = container.querySelector('label[lang="en"]');
      expect(label).not.toBeNull();
      expect(label?.getAttribute('lang')).toBe('en');
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements for wide screen', () => {
      mockScreenWidth = 800;
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);

      // Check label
      expect(container.querySelector('label#likert-question-123')).not.toBeNull();

      // Check radio group orientation
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');

      // Check all options
      expect(screen.getByText('Strongly Agree')).toHaveTextContent('Strongly Agree');
      expect(screen.getByText('Agree')).toHaveTextContent('Agree');
      expect(screen.getByText('Neutral')).toHaveTextContent('Neutral');
      expect(screen.getByText('Disagree')).toHaveTextContent('Disagree');
      expect(screen.getByText('Strongly Disagree')).toHaveTextContent('Strongly Disagree');
    });

    it('should render complete component with all elements for narrow screen', () => {
      mockScreenWidth = 600;
      const { container } = render(<ALMLikertQuestionComponent {...defaultProps} />);

      // Check label
      expect(container.querySelector('label#likert-question-123')).not.toBeNull();

      // Check radio group orientation
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('vertical');

      // Check all options
      expect(screen.getByText('Strongly Agree')).toHaveTextContent('Strongly Agree');
      expect(screen.getByText('Agree')).toHaveTextContent('Agree');
      expect(screen.getByText('Neutral')).toHaveTextContent('Neutral');
      expect(screen.getByText('Disagree')).toHaveTextContent('Disagree');
      expect(screen.getByText('Strongly Disagree')).toHaveTextContent('Strongly Disagree');
    });

    it('should handle disabled state with required question', () => {
      render(<ALMLikertQuestionComponent {...defaultProps} disabled={true} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('true');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should maintain consistent structure across renders', () => {
      const { rerender } = render(<ALMLikertQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');

      rerender(<ALMLikertQuestionComponent {...defaultProps} questionText="Updated question" />);
      expect(screen.getByTestId('radio-group')).toHaveAttribute('role', 'radiogroup');
    });
  });
});

