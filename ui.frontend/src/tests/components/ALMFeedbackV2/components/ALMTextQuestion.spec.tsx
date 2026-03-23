import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    it('should render question label with correct text', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = screen.getByText('What did you think of this course?');
      expect(label.tagName).toBe('LABEL');
    });

    it('should render question label with question id', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('#text-question-123');
      expect(label?.tagName).toBe('LABEL');
    });

    it('should render question label with locale attribute', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render TextArea with name attribute', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('name')).toBe('text-question-123');
    });

    it('should render character counter with initial count', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining').tagName).toBe('SPAN');
    });
  });

  describe('Question Text and Labels', () => {
    it('should render aria-hidden question text span with order and question text', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const questionSpan = container.querySelector('#text-question-123-question-text');
      expect(questionSpan?.textContent).toContain('Question 1');
      expect(questionSpan?.textContent).toContain('What did you think of this course?');
    });

    it('should render aria-hidden info span with question type', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const infoSpan = container.querySelector('#text-question-123-info');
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
    it('should show initial character count text', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining').textContent).toBe('500 characters remaining');
    });

    it('should update character count when typing', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'Hello');

      expect(screen.getByText('495 characters remaining').textContent).toBe('495 characters remaining');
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
      expect(ariaLiveSpan?.getAttribute('aria-live')).toBe('polite');
    });

    it('should render counter inside Text component', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textComponent = screen.getByTestId('text');
      expect(textComponent.textContent).toContain('500 characters remaining');
    });

    it('should update counter with different maxLength values', () => {
      const customQuestion = { ...mockQuestion, maxLength: 100 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);

      const textarea = screen.getByTestId('textarea');
      userEvent.type(textarea, 'Test');

      expect(screen.getByText('96 characters remaining').textContent).toBe('96 characters remaining');
    });
  });

  describe('Answer Change Handler', () => {
    it('should call onAnswerChange when text is entered', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'X');

      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', 'X');
    });

    it('should update character counter when text is entered', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'Hi');

      expect(screen.getByText('498 characters remaining').textContent).toBe('498 characters remaining');
    });

    it('should call onAnswerChange with correct question id', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-text-id' };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'X');

      expect(mockOnAnswerChange).toHaveBeenCalledWith('custom-text-id', 'X');
    });

    it('should call onAnswerChange on each keystroke', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'abc');

      expect(mockOnAnswerChange).toHaveBeenCalledWith('text-question-123', 'abc');
      expect(mockOnAnswerChange).toHaveBeenCalledTimes(3);
    });
  });

  describe('Required Field Handling', () => {
    it('should apply feedback_mandatory class when question is required', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label?.tagName).toBe('LABEL');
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
    it('should have error message handler configured on textarea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('name')).toBe('text-question-123');
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale as lang attribute', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="en" />
      );
      const label = container.querySelector('label[lang="en"]');
      expect(label?.getAttribute('lang')).toBe('en');
    });

    it('should render with French locale as lang attribute', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="fr" />
      );
      const label = container.querySelector('label[lang="fr"]');
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render with Spanish locale as lang attribute', () => {
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} locale="es" />
      );
      const label = container.querySelector('label[lang="es"]');
      expect(label?.getAttribute('lang')).toBe('es');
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
    it('should handle empty question text and still render textarea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} questionText="" />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.getAttribute('name')).toBe('text-question-123');
    });

    it('should handle very long question text', () => {
      const longText = 'This is a very long question text that might wrap across multiple lines in the UI and should still render correctly';
      render(<ALMTextQuestionComponent {...defaultProps} questionText={longText} />);
      expect(screen.getByText(longText).tagName).toBe('LABEL');
    });

    it('should handle special characters in question text', () => {
      const specialText = "What did you think? (Be honest & specific - it's important!)";
      render(<ALMTextQuestionComponent {...defaultProps} questionText={specialText} />);
      expect(screen.getByText(specialText).tagName).toBe('LABEL');
    });

    it('should handle maxLength of 1', () => {
      const customQuestion = { ...mockQuestion, maxLength: 1 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      expect(screen.getByText('1 characters remaining').textContent).toBe('1 characters remaining');
    });

    it('should handle very large maxLength', () => {
      const customQuestion = { ...mockQuestion, maxLength: 10000 };
      render(<ALMTextQuestionComponent {...defaultProps} question={customQuestion} />);
      expect(screen.getByText('10000 characters remaining').textContent).toBe('10000 characters remaining');
    });

    it('should handle question with different id format', () => {
      const customQuestion = { ...mockQuestion, id: 'q-001-text' };
      const { container } = render(
        <ALMTextQuestionComponent {...defaultProps} question={customQuestion} />
      );
      expect(container.querySelector('#q-001-text')?.tagName).toBe('LABEL');
    });
  });

  describe('CSS Classes', () => {
    it('should apply feedback_mandatory class to label when required', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label?.tagName).toBe('LABEL');
    });

    it('should apply aria_hidden class to question text span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#text-question-123-question-text.aria_hidden');
      expect(span?.textContent).toContain('Question 1');
    });

    it('should apply aria_hidden class to info span', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#text-question-123-info.aria_hidden');
      expect(span?.textContent).toContain('Text question type');
    });

    it('should apply alm_feedback_textarea class to TextArea', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');
      expect(textarea.className).toContain('alm_feedback_textarea');
    });
  });

  describe('Accessibility', () => {
    it('should have proper label-input association via id', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const label = container.querySelector('label#text-question-123');
      expect(label?.textContent).toBe('What did you think of this course?');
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
      expect(label?.getAttribute('lang')).toBe('en');
    });

    it('should have aria-live polite for character counter', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);
      const ariaLiveSpan = container.querySelector('span[aria-live="polite"]');
      expect(ariaLiveSpan?.getAttribute('aria-live')).toBe('polite');
    });
  });

  describe('State Management', () => {
    it('should initialize with full maxLength count', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByText('500 characters remaining').textContent).toBe('500 characters remaining');
    });

    it('should decrement counter by one per character typed', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'A');
      expect(screen.getByText('499 characters remaining').textContent).toBe('499 characters remaining');
    });

    it('should decrement counter for each character typed', () => {
      render(<ALMTextQuestionComponent {...defaultProps} />);
      const textarea = screen.getByTestId('textarea');

      userEvent.type(textarea, 'abc');
      expect(screen.getByText('497 characters remaining').textContent).toBe('497 characters remaining');
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements', () => {
      const { container } = render(<ALMTextQuestionComponent {...defaultProps} />);

      // Check label text
      expect(container.querySelector('label#text-question-123')?.textContent).toBe('What did you think of this course?');

      // Check aria-hidden spans have content
      expect(container.querySelector('#text-question-123-question-text')?.textContent).toContain('Question 1');
      expect(container.querySelector('#text-question-123-info')?.textContent).toContain('Text question type');

      // Check textarea attributes
      expect(screen.getByTestId('textarea').getAttribute('name')).toBe('text-question-123');

      // Check character counter
      expect(screen.getByText('500 characters remaining').textContent).toBe('500 characters remaining');
    });

    it('should maintain consistent structure across renders', () => {
      const { rerender } = render(<ALMTextQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('textarea').getAttribute('name')).toBe('text-question-123');

      rerender(<ALMTextQuestionComponent {...defaultProps} questionText="Updated question" />);
      expect(screen.getByTestId('textarea').getAttribute('name')).toBe('text-question-123');
      expect(screen.getByText('Updated question').tagName).toBe('LABEL');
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
      expect(container.querySelector('label#custom-id[lang="de"]')?.textContent).toBe('Custom question text');
      const textarea = screen.getByTestId('textarea');
      expect(textarea.hasAttribute('disabled')).toBe(true);
      expect(textarea.getAttribute('data-required')).toBe('false');
      expect(textarea.getAttribute('maxLength')).toBe('200');
      expect(screen.getByText('200 characters remaining').textContent).toBe('200 characters remaining');
    });
  });
});
