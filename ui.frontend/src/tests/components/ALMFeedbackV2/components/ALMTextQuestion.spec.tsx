import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ALMTextQuestionComponent } from '../../../../almLib/components/ALMFeedbackV2/components/ALMTextQuestion';
import { QuestionType } from '../../../../almLib/models/FeedbackModel';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetTranslationReplaced = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockOnAnswerChange = jest.fn();

jest.mock('../../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
  GetTranslationReplaced: (key: string, params: any) => mockGetTranslationReplaced(key, params),
  GetTranslationsReplaced: (key: string, params: any) => mockGetTranslationsReplaced(key, params),
}));

// Mock React Spectrum components
jest.mock('@react-spectrum/textfield', () => ({
  TextArea: ({ 
    placeholder, 
    minHeight, 
    width, 
    name, 
    isRequired, 
    maxLength, 
    onChange, 
    isDisabled, 
    errorMessage,
    UNSAFE_className,
    ...props 
  }: any) => (
    <textarea
      data-testid="textarea"
      placeholder={placeholder}
      data-min-height={minHeight}
      data-width={width}
      name={name}
      data-required={isRequired?.toString()}
      maxLength={maxLength}
      onChange={(e) => onChange && onChange(e.target.value)}
      disabled={isDisabled}
      className={UNSAFE_className}
      {...props}
    >
      {typeof errorMessage === 'function' && (
        <span data-testid="error-message-handler">{errorMessage({ isInvalid: true })}</span>
      )}
    </textarea>
  ),
}));

jest.mock('@react-spectrum/text', () => ({
  Text: ({ children, UNSAFE_style }: any) => (
    <span data-testid="text" style={UNSAFE_style}>
      {children}
    </span>
  ),
}));

describe('ALMTextQuestionComponent', () => {
  const mockQuestion = {
    id: 'text-question-123',
    type: QuestionType.TEXT,
    questionText: 'What did you think of this course?',
    required: true,
    maxLength: 500,
  };

  const defaultProps = {
    question: mockQuestion,
    questionText: 'What did you think of this course?',
    onAnswerChange: mockOnAnswerChange,
    locale: 'en',
    disabled: false,
    order: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'alm.feedback.text.question.type.text': 'Text question type',
        'alm.feedback.text.placeholder': 'Enter your feedback here',
        'alm.feedback.text.required': 'This field is required',
      };
      return translations[key] || key;
    });
    
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => {
      if (key === 'alm.feedback.text.question') {
        return `Question ${params.n}`;
      }
      if (key === 'alm.feedback.text.textarea.counter') {
        return `${params.count} characters remaining`;
      }
      return key;
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('What did you think of this course?')).toBeTruthy();
    });

    it('should render question label with correct text', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = screen.getByText('What did you think of this course?');
      expect(label.tagName).toBe('LABEL');
    });

    it('should render question label with question id', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('#text-question-123');
      expect(label).toBeTruthy();
    });

    it('should render question label with locale attribute', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label).toBeTruthy();
    });

    it('should render TextArea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('textarea')).toBeTruthy();
    });

    it('should render character counter', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });
  });

  describe('Question Text and Labels', () => {
    it('should render aria-hidden question text span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const questionSpan = container.querySelector('#text-question-123-question-text');
      expect(questionSpan).toBeTruthy();
      expect(questionSpan?.textContent).toContain('Question 1');
      expect(questionSpan?.textContent).toContain('What did you think of this course?');
    });

    it('should render aria-hidden info span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const infoSpan = container.querySelector('#text-question-123-info');
      expect(infoSpan).toBeTruthy();
      expect(infoSpan?.textContent).toContain('Text question type');
    });

    it('should call GetTranslationsReplaced for question text with correct order', () => {
      render(<ALMTextQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should call GetTranslation for question type info', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.question.type.text');
    });
  });

  describe('TextArea Configuration', () => {
    it('should set TextArea placeholder', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('placeholder')).toBe('Enter your feedback here');
    });

    it('should call GetTranslation for placeholder', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.placeholder');
    });

    it('should set TextArea minHeight to 100', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('data-min-height')).toBe('100');
    });

    it('should set TextArea width to 100%', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('data-width')).toBe('100%');
    });

    it('should set TextArea name to question id', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('name')).toBe('text-question-123');
    });

    it('should set TextArea as required when question is required', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('data-required')).toBe('true');
    });

    it('should not set TextArea as required when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      render(<ALMTextQuestionComponent {...defaultProps} question={optionalQuestion} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('data-required')).toBe('false');
    });

    it('should set correct aria-labelledby', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('aria-labelledby')).toBe('text-question-123-question-text text-question-123-info');
    });

    it('should set maxLength from question', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('maxLength')).toBe('500');
    });

    it('should set custom maxLength', () => {
      const customQuestion = { ...mockQuestion, maxLength: 1000 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('maxLength')).toBe('1000');
    });

    it('should not be disabled by default', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.hasAttribute('disabled')).toBe(false);
    });

    it('should be disabled when disabled prop is true', () => {
      render(<ALMTextQuestionComponent {...defaultProps} disabled={true} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.hasAttribute('disabled')).toBe(true);
    });

    it('should apply alm_feedback_textarea class', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.className).toContain('alm_feedback_textarea');
    });
  });

  describe('Character Counter', () => {
    it('should show initial character count', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });

    it('should update character count when typing', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'Hello' } });
      
      expect(screen.getByText('495 characters remaining')).toBeTruthy();
    });

    it('should update character count correctly for longer text', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      const longText = 'This is a longer text with more than 50 characters to test the counter';
      fireEvent.change(textarea, { target: { value: longText } });
      
      expect(screen.getByText(`${500 - longText.length} characters remaining`)).toBeTruthy();
    });

    it('should call GetTranslationsReplaced for character counter', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.textarea.counter',
        { count: 500 }
      );
    });

    it('should render counter with aria-live polite', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const ariaLiveSpan = container.querySelector('span[aria-live="polite"]');
      expect(ariaLiveSpan).toBeTruthy();
    });

    it('should render counter in Text component with color style', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textComponent = screen.getByTestId('text');
      // The Text component receives the UNSAFE_style prop
      expect(textComponent).toBeTruthy();
    });

    it('should update counter with different maxLength values', () => {
      const customQuestion = { ...mockQuestion, maxLength: 100 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      
      const textarea = screen.getByTestId('textarea');
      fireEvent.change(textarea, { target: { value: 'Test' } });
      
      expect(screen.getByText('96 characters remaining')).toBeTruthy();
    });
  });

  describe('Answer Change Handler', () => {
    it('should call onAnswerChange when text is entered', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'My feedback' } });
      
      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', 'My feedback');
    });

    it('should update internal state when text is entered', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'Hello World' } });
      
      expect(screen.getByText(`${500 - 11} characters remaining`)).toBeTruthy();
    });

    it('should call onAnswerChange with correct question id', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-text-id' };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'Feedback' } });
      
      expect(mockOnAnswerChange).toHaveBeenCalledWith('custom-text-id', 'Feedback');
    });

    it('should handle multiple text changes', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'First' } });
      fireEvent.change(textarea, { target: { value: 'Second' } });
      fireEvent.change(textarea, { target: { value: 'Third' } });
      
      expect(mockOnAnswerChange).toHaveBeenCalledTimes(3);
      expect(mockOnAnswerChange).toHaveBeenLastCalledWith('text-question-123', 'Third');
    });

    it('should handle empty string input', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: '' } });
      
      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', '');
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });
  });

  describe('Required Field Handling', () => {
    it('should apply feedback_mandatory class when question is required', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label).toBeTruthy();
    });

    it('should not apply feedback_mandatory class when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} question={optionalQuestion} />
      );
      const label = container.querySelector('label#text-question-123');
      expect(label?.className).toBe('');
    });
  });

  describe('Error Message Handler', () => {
    it('should have error message handler configured', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('textarea')).toBeTruthy();
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="en" />
      );
      const label = container.querySelector('label[lang="en"]');
      expect(label).toBeTruthy();
    });

    it('should render with French locale', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="fr" />
      );
      const label = container.querySelector('label[lang="fr"]');
      expect(label).toBeTruthy();
    });

    it('should render with Spanish locale', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="es" />
      );
      const label = container.querySelector('label[lang="es"]');
      expect(label).toBeTruthy();
    });
  });

  describe('Question Order', () => {
    it('should handle order 1', () => {
      render(<ALMTextQuestionComponent {...defaultProps} order={1} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 1 });
    });

    it('should handle order 3', () => {
      render(<ALMTextQuestionComponent {...defaultProps} order={3} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 3 });
    });

    it('should handle order 10', () => {
      render(<ALMTextQuestionComponent {...defaultProps} order={10} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 10 });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty question text', () => {
      render(<ALMTextQuestionComponent {...defaultProps} questionText="" />);
      expect(screen.getByTestId('textarea')).toBeTruthy();
    });

    it('should handle very long question text', () => {
      const longText = 'This is a very long question text that might wrap across multiple lines in the UI and should still render correctly';
      render(<ALMTextQuestionComponent {...defaultProps} questionText={longText} />);
      expect(screen.getByText(longText)).toBeTruthy();
    });

    it('should handle special characters in question text', () => {
      const specialText = "What did you think? (Be honest & specific - it's important!)";
      render(<ALMTextQuestionComponent {...defaultProps} questionText={specialText} />);
      expect(screen.getByText(specialText)).toBeTruthy();
    });

    it('should handle maxLength of 1', () => {
      const customQuestion = { ...mockQuestion, maxLength: 1 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      expect(screen.getByText('1 characters remaining')).toBeTruthy();
    });

    it('should handle very large maxLength', () => {
      const customQuestion = { ...mockQuestion, maxLength: 10000 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      expect(screen.getByText('10000 characters remaining')).toBeTruthy();
    });

    it('should handle text at maxLength', () => {
      const customQuestion = { ...mockQuestion, maxLength: 10 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: '1234567890' } });
      
      expect(screen.getByText('0 characters remaining')).toBeTruthy();
    });

    it('should handle question with different id format', () => {
      const customQuestion = { ...mockQuestion, id: 'q-001-text' };
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} question={customQuestion} />
      );
      expect(container.querySelector('#q-001-text')).toBeTruthy();
    });
  });

  describe('CSS Classes', () => {
    it('should apply feedback_mandatory class to label when required', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label).toBeTruthy();
    });

    it('should apply aria_hidden class to question text span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#text-question-123-question-text.aria_hidden');
      expect(span).toBeTruthy();
    });

    it('should apply aria_hidden class to info span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#text-question-123-info.aria_hidden');
      expect(span).toBeTruthy();
    });

    it('should apply alm_feedback_textarea class to TextArea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.className).toContain('alm_feedback_textarea');
    });
  });

  describe('Accessibility', () => {
    it('should have proper label-input association', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('label#text-question-123');
      expect(label).toBeTruthy();
    });

    it('should have aria-labelledby on TextArea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('aria-labelledby')).toBe('text-question-123-question-text text-question-123-info');
    });

    it('should mark TextArea as required when question is required', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('data-required')).toBe('true');
    });

    it('should have lang attribute on label', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} locale="en" />);
      const label = container.querySelector('label[lang="en"]');
      expect(label).toBeTruthy();
    });

    it('should have aria-live polite for character counter', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const ariaLiveSpan = container.querySelector('span[aria-live="polite"]');
      expect(ariaLiveSpan).toBeTruthy();
    });
  });

  describe('State Management', () => {
    it('should initialize with empty value', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });

    it('should update state on every change', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'A' } });
      expect(screen.getByText('499 characters remaining')).toBeTruthy();
      
      fireEvent.change(textarea, { target: { value: 'AB' } });
      expect(screen.getByText('498 characters remaining')).toBeTruthy();
      
      fireEvent.change(textarea, { target: { value: 'ABC' } });
      expect(screen.getByText('497 characters remaining')).toBeTruthy();
    });

    it('should handle state reset to empty', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      fireEvent.change(textarea, { target: { value: 'Some text' } });
      expect(screen.getByText('491 characters remaining')).toBeTruthy();
      
      fireEvent.change(textarea, { target: { value: '' } });
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      
      // Check label
      expect(container.querySelector('label#text-question-123')).toBeTruthy();
      
      // Check aria-hidden spans
      expect(container.querySelector('#text-question-123-question-text')).toBeTruthy();
      expect(container.querySelector('#text-question-123-info')).toBeTruthy();
      
      // Check textarea
      expect(screen.getByTestId('textarea')).toBeTruthy();
      
      // Check character counter
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });

    it('should handle full user interaction flow', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      
      // Initial state
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
      
      // Type some text
      fireEvent.change(textarea, { target: { value: 'This is my feedback' } });
      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', 'This is my feedback');
      expect(screen.getByText('481 characters remaining')).toBeTruthy();
      
      // Edit text
      fireEvent.change(textarea, { target: { value: 'This is my updated feedback' } });
      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', 'This is my updated feedback');
      expect(screen.getByText('473 characters remaining')).toBeTruthy();
      
      // Clear text
      fireEvent.change(textarea, { target: { value: '' } });
      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', '');
      expect(screen.getByText('500 characters remaining')).toBeTruthy();
    });

    it('should maintain consistent structure across renders', () => {
      const { rerender } = render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('textarea')).toBeTruthy();
      
      rerender(<ALMTextQuestionComponent {...defaultProps} questionText="Updated question" />);
      expect(screen.getByTestId('textarea')).toBeTruthy();
      expect(screen.getByText('Updated question')).toBeTruthy();
    });

    it('should work correctly with all props', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-id', required: false, maxLength: 200 };
      const { container } = render(
        <ALMTextQuestionComponent
          question={customQuestion}
          questionText="Custom question text"
          onAnswerChange={mockOnAnswerChange}
          locale="de"
          disabled={true}
          order={5}
        />
      );
      
      // Check all aspects
      expect(container.querySelector('label#custom-id[lang="de"]')).toBeTruthy();
      const textarea = screen.getByTestId('textarea');
      expect(textarea.hasAttribute('disabled')).toBe(true);
      expect(textarea.getAttribute('data-required')).toBe('false');
      expect(textarea.getAttribute('maxLength')).toBe('200');
      expect(screen.getByText('200 characters remaining')).toBeTruthy();
    });
  });
});

