import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { FormRenderer } from '../../../almLib/components/ALMFeedbackV2/index';
import { QuestionType } from '../../../almLib/models/FeedbackModel';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetModalTheme = jest.fn();
const mockOnFormSubmit = jest.fn();
const mockOnCancel = jest.fn();

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getModalTheme: (themeName: string) => mockGetModalTheme(themeName),
}));

// Mock ALMQuestionRenderer
jest.mock('../../../almLib/components/ALMFeedbackV2/components/ALMQuestionRenderer', () => ({
  ALMQuestionRenderer: ({ question, locale, onAnswerChange, order }: any) => (
    <div data-testid={`question-${question.id}`}>
      <span data-testid={`question-text-${question.id}`}>{question.questionText}</span>
      <span data-testid={`question-order-${question.id}`}>{order}</span>
      <input
        data-testid={`question-input-${question.id}`}
        onChange={(e) => onAnswerChange(question.id, e.target.value)}
      />
    </div>
  ),
}));

// Mock React Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  Provider: ({ children, locale, theme, UNSAFE_style }: any) => (
    <div
      data-testid="provider"
      data-locale={locale}
      data-theme={theme}
      style={UNSAFE_style}
    >
      {children}
    </div>
  ),
  Form: ({ children, validationBehavior, onSubmit, ref }: any) => (
    <form
      data-testid="form"
      data-validation-behavior={validationBehavior}
      onSubmit={onSubmit}
      ref={ref}
    >
      {children}
    </form>
  ),
  Divider: ({ size, marginTop, marginBottom }: any) => (
    <hr
      data-testid="divider"
      data-size={size}
      data-margin-top={marginTop}
      data-margin-bottom={marginBottom}
    />
  ),
  Flex: ({ children, direction, justifyContent, gap, marginTop, marginBottom }: any) => (
    <div
      data-testid="flex"
      data-direction={typeof direction === 'object' ? JSON.stringify(direction) : direction}
      data-justify-content={typeof justifyContent === 'object' ? JSON.stringify(justifyContent) : justifyContent}
      data-gap={gap}
      data-margin-top={marginTop}
      data-margin-bottom={marginBottom}
    >
      {children}
    </div>
  ),
  darkTheme: 'dark-theme',
  lightTheme: 'light-theme',
}));

describe('FormRenderer', () => {
  const mockFeedbackForm = {
    id: 'feedback-1',
    title: 'Course Feedback',
    questions: [
      {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        required: true,
        maxLength: 500,
        translations: {},
      },
      {
        id: 'q2',
        type: QuestionType.NPS,
        questionText: 'How likely are you to recommend?',
        required: true,
        min: 0,
        max: 10,
        translations: {},
      },
    ],
  };

  const defaultProps = {
    feedbackForm: mockFeedbackForm,
    locale: 'en',
    onFormSubmit: mockOnFormSubmit,
    onCancel: mockOnCancel,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: { [key: string]: string } = {
        'alm.feedback.text.cancel': 'Cancel',
        'alm.feedback.text.submit': 'Submit',
      };
      return translations[key] || key;
    });
    
    mockGetALMConfig.mockReturnValue({
      themeData: { name: 'light' },
    });
    
    mockGetModalTheme.mockReturnValue('light-theme');
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByTestId('form').getAttribute('data-validation-behavior')).toBe('native');
    });

    it('should render Provider component with locale', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByTestId('provider').getAttribute('data-locale')).toBe('en');
    });

    it('should render all questions with their text', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.getByTestId('question-text-q2').textContent).toBe('How likely are you to recommend?');
    });

    it('should render cancel button with correct type', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByText('Cancel').getAttribute('type')).toBe('button');
    });

    it('should render submit button with correct type', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByText('Submit').getAttribute('type')).toBe('submit');
    });
  });

  describe('Provider Configuration', () => {
    it('should set Provider locale from props', () => {
      render(<FormRenderer {...defaultProps} locale="fr" />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-locale')).toBe('fr');
    });

    it('should call getALMConfig to get theme data', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should call getModalTheme with theme name', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(mockGetModalTheme).toHaveBeenCalledWith('light');
    });

    it('should set Provider theme', () => {
      render(<FormRenderer {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-theme')).toBe('light-theme');
    });

    it('should set Provider background to transparent', () => {
      render(<FormRenderer {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      expect(provider.style.backgroundColor).toBe('transparent');
    });

    it('should handle dark theme', () => {
      mockGetALMConfig.mockReturnValue({
        themeData: { name: 'dark' },
      });
      mockGetModalTheme.mockReturnValue('dark-theme');
      
      render(<FormRenderer {...defaultProps} />);
      expect(mockGetModalTheme).toHaveBeenCalledWith('dark');
    });
  });

  describe('Form Configuration', () => {
    it('should set form validationBehavior to native', () => {
      render(<FormRenderer {...defaultProps} />);
      const form = screen.getByTestId('form');
      expect(form.getAttribute('data-validation-behavior')).toBe('native');
    });

    it('should render form container with transparent background', () => {
      const { container } = render(<FormRenderer {...defaultProps} />);
      const formContainer = container.querySelector('.form-container');
      expect(formContainer).toBeTruthy();
      expect((formContainer as HTMLElement)?.style.backgroundColor).toBe('transparent');
    });
  });

  describe('Questions Rendering', () => {
    it('should render questions in order', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByTestId('question-order-q1').textContent).toBe('1');
      expect(screen.getByTestId('question-order-q2').textContent).toBe('2');
    });

    it('should pass correct locale to questions', () => {
      render(<FormRenderer {...defaultProps} locale="es" />);
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.getByTestId('question-text-q2').textContent).toBe('How likely are you to recommend?');
    });

    it('should render question text correctly', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.getByTestId('question-text-q2').textContent).toBe('How likely are you to recommend?');
    });

    it('should render dividers between questions', () => {
      render(<FormRenderer {...defaultProps} />);
      const dividers = screen.getAllByTestId('divider');
      expect(dividers).toHaveLength(1); // One divider between two questions
    });

    it('should not render divider after last question', () => {
      const singleQuestionForm = {
        ...mockFeedbackForm,
        questions: [mockFeedbackForm.questions[0]],
      };
      render(<FormRenderer {...defaultProps} feedbackForm={singleQuestionForm} />);
      expect(screen.queryByTestId('divider')).toBeNull();
    });

    it('should render divider with correct props', () => {
      render(<FormRenderer {...defaultProps} />);
      const divider = screen.getByTestId('divider');
      expect(divider.getAttribute('data-size')).toBe('S');
      expect(divider.getAttribute('data-margin-top')).toBe('size-250');
      expect(divider.getAttribute('data-margin-bottom')).toBe('size-150');
    });

    it('should handle multiple questions', () => {
      const manyQuestionsForm = {
        ...mockFeedbackForm,
        questions: [
          ...mockFeedbackForm.questions,
          {
            id: 'q3',
            type: QuestionType.LIKERT,
            questionText: 'I am satisfied',
            required: true,
            translations: {},
          },
        ],
      };
      render(<FormRenderer {...defaultProps} feedbackForm={manyQuestionsForm} />);
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.getByTestId('question-text-q2').textContent).toBe('How likely are you to recommend?');
      expect(screen.getByTestId('question-text-q3').textContent).toBe('I am satisfied');

      const dividers = screen.getAllByTestId('divider');
      expect(dividers).toHaveLength(2); // Two dividers between three questions
    });
  });

  describe('Answer Change Handler', () => {
    it('should update response state when answer changes', () => {
      render(<FormRenderer {...defaultProps} />);
      const input1 = screen.getByTestId('question-input-q1');
      
      fireEvent.change(input1, { target: { value: 'My answer' } });
      
      // Verify by checking if subsequent submit would include the answer
      const form = screen.getByTestId('form');
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'My answer',
      });
    });

    it('should handle multiple answers', () => {
      render(<FormRenderer {...defaultProps} />);
      const input1 = screen.getByTestId('question-input-q1');
      const input2 = screen.getByTestId('question-input-q2');
      
      fireEvent.change(input1, { target: { value: 'Answer 1' } });
      fireEvent.change(input2, { target: { value: 'Answer 2' } });
      
      const form = screen.getByTestId('form');
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'Answer 1',
        q2: 'Answer 2',
      });
    });

    it('should update existing answer when changed', () => {
      render(<FormRenderer {...defaultProps} />);
      const input1 = screen.getByTestId('question-input-q1');
      
      fireEvent.change(input1, { target: { value: 'First answer' } });
      fireEvent.change(input1, { target: { value: 'Updated answer' } });
      
      const form = screen.getByTestId('form');
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'Updated answer',
      });
    });
  });

  describe('Form Submission', () => {
    it('should call onFormSubmit when form is submitted', () => {
      render(<FormRenderer {...defaultProps} />);
      const form = screen.getByTestId('form');
      
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalled();
    });

    it('should pass response data to onFormSubmit', () => {
      render(<FormRenderer {...defaultProps} />);
      const input1 = screen.getByTestId('question-input-q1');
      const input2 = screen.getByTestId('question-input-q2');
      
      fireEvent.change(input1, { target: { value: 'Text response' } });
      fireEvent.change(input2, { target: { value: '8' } });
      
      const form = screen.getByTestId('form');
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'Text response',
        q2: '8',
      });
    });

    it('should prevent default form submission', () => {
      render(<FormRenderer {...defaultProps} />);
      const form = screen.getByTestId('form');
      
      const event = new Event('submit', { bubbles: true, cancelable: true });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      
      form.dispatchEvent(event);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should handle submission with empty responses', () => {
      render(<FormRenderer {...defaultProps} />);
      const form = screen.getByTestId('form');
      
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({});
    });

    it('should handle submission via submit button', () => {
      render(<FormRenderer {...defaultProps} />);
      const submitButton = screen.getByText('Submit');
      
      fireEvent.click(submitButton);
      
      expect(mockOnFormSubmit).toHaveBeenCalled();
    });
  });

  describe('Cancel Handler', () => {
    it('should call onCancel when cancel button is clicked', () => {
      render(<FormRenderer {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      
      fireEvent.click(cancelButton);
      
      expect(mockOnCancel).toHaveBeenCalled();
    });

    it('should be a button of type button (not submit)', () => {
      render(<FormRenderer {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      
      expect(cancelButton.getAttribute('type')).toBe('button');
    });

    it('should not trigger form submission when cancel is clicked', () => {
      render(<FormRenderer {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      
      fireEvent.click(cancelButton);
      
      expect(mockOnFormSubmit).not.toHaveBeenCalled();
      expect(mockOnCancel).toHaveBeenCalled();
    });
  });

  describe('Buttons Layout', () => {
    it('should render buttons in Flex container with gap', () => {
      render(<FormRenderer {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-gap')).toBe('size-200');
    });

    it('should set Flex direction responsively', () => {
      render(<FormRenderer {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      const direction = flex.getAttribute('data-direction');
      expect(direction).toContain('column');
      expect(direction).toContain('row');
    });

    it('should set Flex justifyContent responsively', () => {
      render(<FormRenderer {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      const justifyContent = flex.getAttribute('data-justify-content');
      expect(justifyContent).toContain('start');
      expect(justifyContent).toContain('end');
    });

    it('should set Flex gap', () => {
      render(<FormRenderer {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-gap')).toBe('size-200');
    });

    it('should set Flex margins', () => {
      render(<FormRenderer {...defaultProps} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-margin-top')).toBe('size-300');
      expect(flex.getAttribute('data-margin-bottom')).toBe('size-115');
    });

    it('should apply feedback_cancel_button class to a button of type button', () => {
      const { container } = render(<FormRenderer {...defaultProps} />);
      const cancelButton = container.querySelector('.feedback_cancel_button');
      expect(cancelButton?.getAttribute('type')).toBe('button');
    });

    it('should apply feedback_submit_button class to a button of type submit', () => {
      const { container } = render(<FormRenderer {...defaultProps} />);
      const submitButton = container.querySelector('.feedback_submit_button');
      expect(submitButton?.getAttribute('type')).toBe('submit');
    });
  });

  describe('Translations', () => {
    it('should call GetTranslation for cancel button', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.cancel');
    });

    it('should call GetTranslation for submit button', () => {
      render(<FormRenderer {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.submit');
    });

    it('should display translated text on buttons', () => {
      mockGetTranslation.mockImplementation((key: string) => {
        if (key === 'alm.feedback.text.cancel') return 'Annuler';
        if (key === 'alm.feedback.text.submit') return 'Soumettre';
        return key;
      });

      render(<FormRenderer {...defaultProps} />);
      expect(screen.getByText('Annuler').getAttribute('type')).toBe('button');
      expect(screen.getByText('Soumettre').getAttribute('type')).toBe('submit');
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale', () => {
      render(<FormRenderer {...defaultProps} locale="en" />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-locale')).toBe('en');
    });

    it('should render with French locale', () => {
      render(<FormRenderer {...defaultProps} locale="fr" />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-locale')).toBe('fr');
    });

    it('should render with German locale', () => {
      render(<FormRenderer {...defaultProps} locale="de" />);
      const provider = screen.getByTestId('provider');
      expect(provider.getAttribute('data-locale')).toBe('de');
    });
  });

  describe('Edge Cases', () => {
    it('should handle single question', () => {
      const singleQuestionForm = {
        ...mockFeedbackForm,
        questions: [mockFeedbackForm.questions[0]],
      };
      render(<FormRenderer {...defaultProps} feedbackForm={singleQuestionForm} />);
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.queryByTestId('divider')).toBeNull();
    });

    it('should handle many questions', () => {
      const questions = Array.from({ length: 5 }, (_, i) => ({
        id: `q${i + 1}`,
        type: QuestionType.TEXT,
        questionText: `Question ${i + 1}`,
        required: false,
        maxLength: 500,
        translations: {},
      }));

      const manyQuestionsForm = {
        ...mockFeedbackForm,
        questions,
      };

      render(<FormRenderer {...defaultProps} feedbackForm={manyQuestionsForm} />);

      questions.forEach((q, i) => {
        expect(screen.getByTestId(`question-text-${q.id}`).textContent).toBe(`Question ${i + 1}`);
        expect(screen.getByTestId(`question-order-${q.id}`).textContent).toBe((i + 1).toString());
      });
      
      const dividers = screen.getAllByTestId('divider');
      expect(dividers).toHaveLength(4); // 4 dividers between 5 questions
    });

    it('should handle missing theme data gracefully', () => {
      mockGetALMConfig.mockReturnValue(null);

      const { container } = render(<FormRenderer {...defaultProps} />);
      expect(container.firstChild).not.toBeNull();
    });

    it('should handle undefined themeData name', () => {
      mockGetALMConfig.mockReturnValue({
        themeData: {},
      });

      const { container } = render(<FormRenderer {...defaultProps} />);
      expect(container.firstChild).not.toBeNull();
    });
  });

  describe('Integration', () => {
    it('should render complete form with all elements', () => {
      render(<FormRenderer {...defaultProps} />);

      // Check Provider locale
      expect(screen.getByTestId('provider').getAttribute('data-locale')).toBe('en');

      // Check Form validation behavior
      expect(screen.getByTestId('form').getAttribute('data-validation-behavior')).toBe('native');

      // Check all questions render their text
      expect(screen.getByTestId('question-text-q1').textContent).toBe('What did you think?');
      expect(screen.getByTestId('question-text-q2').textContent).toBe('How likely are you to recommend?');

      // Check divider between two questions
      expect(screen.getAllByTestId('divider')).toHaveLength(1);

      // Check buttons have correct types
      expect(screen.getByText('Cancel').getAttribute('type')).toBe('button');
      expect(screen.getByText('Submit').getAttribute('type')).toBe('submit');

      // Check button container gap
      expect(screen.getByTestId('flex').getAttribute('data-gap')).toBe('size-200');
    });

    it('should handle full user flow: answer and submit', () => {
      render(<FormRenderer {...defaultProps} />);
      
      // Answer questions
      const input1 = screen.getByTestId('question-input-q1');
      const input2 = screen.getByTestId('question-input-q2');
      
      fireEvent.change(input1, { target: { value: 'Great course!' } });
      fireEvent.change(input2, { target: { value: '9' } });
      
      // Submit form
      const submitButton = screen.getByText('Submit');
      fireEvent.click(submitButton);
      
      // Verify submission
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'Great course!',
        q2: '9',
      });
    });

    it('should handle full user flow: answer and cancel', () => {
      render(<FormRenderer {...defaultProps} />);
      
      // Answer questions
      const input1 = screen.getByTestId('question-input-q1');
      fireEvent.change(input1, { target: { value: 'Some feedback' } });
      
      // Cancel
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);
      
      // Verify cancel was called and submit was not
      expect(mockOnCancel).toHaveBeenCalled();
      expect(mockOnFormSubmit).not.toHaveBeenCalled();
    });

    it('should maintain state across re-renders', () => {
      const { rerender } = render(<FormRenderer {...defaultProps} />);
      
      const input1 = screen.getByTestId('question-input-q1');
      fireEvent.change(input1, { target: { value: 'My answer' } });
      
      // Re-render with same props
      rerender(<FormRenderer {...defaultProps} />);
      
      // Submit and verify state was maintained
      const form = screen.getByTestId('form');
      fireEvent.submit(form);
      
      expect(mockOnFormSubmit).toHaveBeenCalledWith({
        q1: 'My answer',
      });
    });
  });
});

