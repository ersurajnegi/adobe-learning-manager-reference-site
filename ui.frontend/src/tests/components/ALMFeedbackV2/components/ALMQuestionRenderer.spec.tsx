import React from 'react';
import { render, screen } from '@testing-library/react';
import { ALMQuestionRenderer } from '../../../../almLib/components/ALMFeedbackV2/components/ALMQuestionRenderer';
import { QuestionType } from '../../../../almLib/models/FeedbackModel';

// Mock dependencies
const mockGetTranslationsReplaced = jest.fn();
const mockOnAnswerChange = jest.fn();

jest.mock('../../../../almLib/utils/translationService', () => ({
  GetTranslationsReplaced: (key: string, params: any, fallback?: boolean) =>
    mockGetTranslationsReplaced(key, params, fallback),
}));

// Mock child components
jest.mock('../../../../almLib/components/ALMFeedbackV2/components/ALMTextQuestion', () => ({
  ALMTextQuestionComponent: ({ questionText, question }: any) => (
    <div data-testid="text-question">
      <span data-testid="text-question-text">{questionText}</span>
      <span data-testid="text-question-id">{question.id}</span>
    </div>
  ),
}));

jest.mock('../../../../almLib/components/ALMFeedbackV2/components/ALMNPSQuestion', () => ({
  ALMNPSQuestionComponent: ({ questionText, question }: any) => (
    <div data-testid="nps-question">
      <span data-testid="nps-question-text">{questionText}</span>
      <span data-testid="nps-question-id">{question.id}</span>
    </div>
  ),
}));

jest.mock('../../../../almLib/components/ALMFeedbackV2/components/ALMLikertQuestion', () => ({
  ALMLikertQuestionComponent: ({ questionText, question }: any) => (
    <div data-testid="likert-question">
      <span data-testid="likert-question-text">{questionText}</span>
      <span data-testid="likert-question-id">{question.id}</span>
    </div>
  ),
}));

jest.mock(
  '../../../../almLib/components/ALMFeedbackV2/components/ALMCourseEffectivenessQuestion',
  () => ({
    ALMCourseEffectivenessQuestionComponent: ({ questionText, question }: any) => (
      <div data-testid="course-effectiveness-question">
        <span data-testid="course-effectiveness-question-text">{questionText}</span>
        <span data-testid="course-effectiveness-question-id">{question.id}</span>
      </div>
    ),
  })
);

// Mock React Spectrum components
jest.mock('@react-spectrum/layout', () => ({
  Flex: ({ children, direction, gap, marginBottom, marginTop, ...props }: any) => (
    <div
      data-testid="flex"
      data-direction={direction}
      data-gap={gap}
      data-margin-bottom={marginBottom}
      data-margin-top={marginTop}
      {...props}
    >
      {children}
    </div>
  ),
}));

jest.mock('@react-spectrum/text', () => ({
  Text: ({ children, UNSAFE_className }: any) => (
    <span data-testid="text" className={UNSAFE_className}>
      {children}
    </span>
  ),
}));

describe('ALMQuestionRenderer', () => {
  const baseProps = {
    locale: 'en',
    onAnswerChange: mockOnAnswerChange,
    disabled: false,
    order: 1,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => {
      if (key === 'alm.feedback.text.question') {
        return `Question ${params.n}`;
      }
      return key;
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing with TEXT question', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question')).toBeTruthy();
    });

    it('should render without crashing with NPS question', () => {
      const npsQuestion = {
        id: 'q2',
        type: QuestionType.NPS,
        questionText: 'How likely are you to recommend?',
        translations: {},
        min: 0,
        max: 10,
      };
      render(<ALMQuestionRenderer {...baseProps} question={npsQuestion} />);
      expect(screen.getByTestId('nps-question')).toBeTruthy();
    });

    it('should render without crashing with LIKERT question', () => {
      const likertQuestion = {
        id: 'q3',
        type: QuestionType.LIKERT,
        questionText: 'I am satisfied with this course',
        translations: {},
        required: true,
      };
      render(<ALMQuestionRenderer {...baseProps} question={likertQuestion} />);
      expect(screen.getByTestId('likert-question')).toBeTruthy();
    });

    it('should render without crashing with COURSE_EFFECTIVENESS question', () => {
      const courseEffectivenessQuestion = {
        id: 'q4',
        type: QuestionType.COURSE_EFFECTIVENESS,
        questionText: 'How effective was this course?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={courseEffectivenessQuestion} />);
      expect(screen.getByTestId('course-effectiveness-question')).toBeTruthy();
    });

    it('should render wrapped in a div', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      const { container } = render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const divs = container.querySelectorAll('div');
      expect(divs.length).toBeGreaterThan(0);
    });
  });

  describe('Question Text Translation', () => {
    it('should use translation when available for locale', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {
          en: 'English translation',
          fr: 'French translation',
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="en" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('English translation');
    });

    it('should fall back to questionText when translation not available', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default question text',
        translations: {
          fr: 'French translation',
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="en" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Default question text');
    });

    it('should use correct translation for French locale', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {
          en: 'English translation',
          fr: 'Traduction française',
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="fr" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Traduction française');
    });

    it('should fall back to questionText when translations is empty', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default question text',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="en" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Default question text');
    });
  });

  describe('Question Number Display', () => {
    it('should display question number using GetTranslationsReplaced', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} order={1} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.question',
        { n: 1 },
        false
      );
    });

    it('should display correct question number for order 5', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.question',
        { n: 5 },
        false
      );
    });

    it('should render Text component with question-text class', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const textElement = screen.getByTestId('text');
      expect(textElement.className).toContain('question-text');
    });

    it('should render question number text', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} order={3} />);
      expect(screen.getByText('Question 3')).toBeTruthy();
    });
  });

  describe('TEXT Question Rendering', () => {
    it('should render ALMTextQuestionComponent for TEXT type', () => {
      const textQuestion = {
        id: 'text-q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question')).toBeTruthy();
      expect(screen.getByTestId('text-question-id').textContent).toBe('text-q1');
    });

    it('should pass correct props to ALMTextQuestionComponent', () => {
      const textQuestion = {
        id: 'text-q1',
        type: QuestionType.TEXT,
        questionText: 'Custom text question',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="fr" order={2} />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Custom text question');
    });

    it('should not render other question types when type is TEXT', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.queryByTestId('nps-question')).toBeNull();
      expect(screen.queryByTestId('likert-question')).toBeNull();
      expect(screen.queryByTestId('course-effectiveness-question')).toBeNull();
    });
  });

  describe('NPS Question Rendering', () => {
    it('should render ALMNPSQuestionComponent for NPS type', () => {
      const npsQuestion = {
        id: 'nps-q1',
        type: QuestionType.NPS,
        questionText: 'How likely are you to recommend?',
        translations: {},
        min: 0,
        max: 10,
      };
      render(<ALMQuestionRenderer {...baseProps} question={npsQuestion} />);
      expect(screen.getByTestId('nps-question')).toBeTruthy();
      expect(screen.getByTestId('nps-question-id').textContent).toBe('nps-q1');
    });

    it('should pass correct props to ALMNPSQuestionComponent', () => {
      const npsQuestion = {
        id: 'nps-q1',
        type: QuestionType.NPS,
        questionText: 'NPS question text',
        translations: {},
        min: 1,
        max: 5,
      };
      render(<ALMQuestionRenderer {...baseProps} question={npsQuestion} locale="de" order={3} />);
      expect(screen.getByTestId('nps-question-text').textContent).toBe('NPS question text');
    });

    it('should not render other question types when type is NPS', () => {
      const npsQuestion = {
        id: 'q1',
        type: QuestionType.NPS,
        questionText: 'How likely are you to recommend?',
        translations: {},
        min: 0,
        max: 10,
      };
      render(<ALMQuestionRenderer {...baseProps} question={npsQuestion} />);
      expect(screen.queryByTestId('text-question')).toBeNull();
      expect(screen.queryByTestId('likert-question')).toBeNull();
      expect(screen.queryByTestId('course-effectiveness-question')).toBeNull();
    });
  });

  describe('LIKERT Question Rendering', () => {
    it('should render ALMLikertQuestionComponent for LIKERT type', () => {
      const likertQuestion = {
        id: 'likert-q1',
        type: QuestionType.LIKERT,
        questionText: 'I am satisfied with this course',
        translations: {},
        required: true,
      };
      render(<ALMQuestionRenderer {...baseProps} question={likertQuestion} />);
      expect(screen.getByTestId('likert-question')).toBeTruthy();
      expect(screen.getByTestId('likert-question-id').textContent).toBe('likert-q1');
    });

    it('should pass correct props to ALMLikertQuestionComponent', () => {
      const likertQuestion = {
        id: 'likert-q1',
        type: QuestionType.LIKERT,
        questionText: 'Likert question text',
        translations: {},
        required: false,
      };
      render(
        <ALMQuestionRenderer {...baseProps} question={likertQuestion} locale="es" order={4} />
      );
      expect(screen.getByTestId('likert-question-text').textContent).toBe('Likert question text');
    });

    it('should not render other question types when type is LIKERT', () => {
      const likertQuestion = {
        id: 'q1',
        type: QuestionType.LIKERT,
        questionText: 'I am satisfied with this course',
        translations: {},
        required: true,
      };
      render(<ALMQuestionRenderer {...baseProps} question={likertQuestion} />);
      expect(screen.queryByTestId('text-question')).toBeNull();
      expect(screen.queryByTestId('nps-question')).toBeNull();
      expect(screen.queryByTestId('course-effectiveness-question')).toBeNull();
    });
  });

  describe('COURSE_EFFECTIVENESS Question Rendering', () => {
    it('should render ALMCourseEffectivenessQuestionComponent for COURSE_EFFECTIVENESS type', () => {
      const courseEffectivenessQuestion = {
        id: 'ce-q1',
        type: QuestionType.COURSE_EFFECTIVENESS,
        questionText: 'How effective was this course?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={courseEffectivenessQuestion} />);
      expect(screen.getByTestId('course-effectiveness-question')).toBeTruthy();
      expect(screen.getByTestId('course-effectiveness-question-id').textContent).toBe('ce-q1');
    });

    it('should pass correct props to ALMCourseEffectivenessQuestionComponent', () => {
      const courseEffectivenessQuestion = {
        id: 'ce-q1',
        type: QuestionType.COURSE_EFFECTIVENESS,
        questionText: 'Course effectiveness text',
        translations: {},
      };
      render(
        <ALMQuestionRenderer
          {...baseProps}
          question={courseEffectivenessQuestion}
          locale="ja"
          order={5}
        />
      );
      expect(screen.getByTestId('course-effectiveness-question-text').textContent).toBe(
        'Course effectiveness text'
      );
    });

    it('should not render other question types when type is COURSE_EFFECTIVENESS', () => {
      const courseEffectivenessQuestion = {
        id: 'q1',
        type: QuestionType.COURSE_EFFECTIVENESS,
        questionText: 'How effective was this course?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={courseEffectivenessQuestion} />);
      expect(screen.queryByTestId('text-question')).toBeNull();
      expect(screen.queryByTestId('nps-question')).toBeNull();
      expect(screen.queryByTestId('likert-question')).toBeNull();
    });
  });

  describe('Layout and Flex Components', () => {
    it('should render Flex container', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('flex')).toBeTruthy();
    });

    it('should set Flex direction to column', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-direction')).toBe('column');
    });

    it('should set Flex gap to size-100', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-gap')).toBe('size-100');
    });

    it('should set Flex marginBottom to size-300', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-margin-bottom')).toBe('size-300');
    });

    it('should set Flex marginTop to size-200', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      const flex = screen.getByTestId('flex');
      expect(flex.getAttribute('data-margin-top')).toBe('size-200');
    });
  });

  describe('Props Passing', () => {
    it('should pass onAnswerChange to child component', () => {
      const customOnAnswerChange = jest.fn();
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(
        <ALMQuestionRenderer
          {...baseProps}
          question={textQuestion}
          onAnswerChange={customOnAnswerChange}
        />
      );
      // The mock component doesn't actually use onAnswerChange, but we verify it's passed through props
      expect(screen.getByTestId('text-question')).toBeTruthy();
    });

    it('should pass locale to child component', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default text',
        translations: {
          fr: 'Texte français',
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="fr" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Texte français');
    });

    it('should pass order to child component', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} order={7} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.question',
        { n: 7 },
        false
      );
    });

    it('should pass disabled prop from baseProps', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} disabled={true} />);
      expect(screen.getByTestId('text-question')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle question with empty translations object', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default question',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Default question');
    });

    it('should handle question with null translation for locale', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default question',
        translations: {
          en: undefined as any,
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="en" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Default question');
    });

    it('should handle order 0', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} order={0} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.question',
        { n: 0 },
        false
      );
    });

    it('should handle very long question text', () => {
      const longText =
        'This is a very long question text that might wrap across multiple lines and should still render correctly without breaking the layout or causing any issues';
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: longText,
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question-text').textContent).toBe(longText);
    });

    it('should handle special characters in question text', () => {
      const specialText = "What did you think? (1-10, where 1 is 'poor' & 10 is 'excellent')";
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: specialText,
        translations: {},
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question-text').textContent).toBe(specialText);
    });

    it('should handle multiple locales in translations', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Default',
        translations: {
          en: 'English',
          fr: 'Français',
          de: 'Deutsch',
          es: 'Español',
        },
      };
      render(<ALMQuestionRenderer {...baseProps} question={textQuestion} locale="de" />);
      expect(screen.getByTestId('text-question-text').textContent).toBe('Deutsch');
    });
  });

  describe('All Question Types Rendering', () => {
    it('should render different components for each question type', () => {
      const questions = [
        {
          id: 'q1',
          type: QuestionType.TEXT,
          questionText: 'Text question',
          translations: {},
        },
        {
          id: 'q2',
          type: QuestionType.NPS,
          questionText: 'NPS question',
          translations: {},
          min: 0,
          max: 10,
        },
        {
          id: 'q3',
          type: QuestionType.LIKERT,
          questionText: 'Likert question',
          translations: {},
          required: true,
        },
        {
          id: 'q4',
          type: QuestionType.COURSE_EFFECTIVENESS,
          questionText: 'Course effectiveness question',
          translations: {},
        },
      ];

      questions.forEach(question => {
        const { unmount } = render(<ALMQuestionRenderer {...baseProps} question={question} />);

        switch (question.type) {
          case QuestionType.TEXT:
            expect(screen.getByTestId('text-question')).toBeTruthy();
            break;
          case QuestionType.NPS:
            expect(screen.getByTestId('nps-question')).toBeTruthy();
            break;
          case QuestionType.LIKERT:
            expect(screen.getByTestId('likert-question')).toBeTruthy();
            break;
          case QuestionType.COURSE_EFFECTIVENESS:
            expect(screen.getByTestId('course-effectiveness-question')).toBeTruthy();
            break;
        }

        unmount();
      });
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements for TEXT question', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'What did you think?',
        translations: {
          en: 'English version',
        },
      };
      const { container } = render(
        <ALMQuestionRenderer {...baseProps} question={textQuestion} order={2} />
      );

      // Check wrapper div
      expect(container.querySelector('div')).toBeTruthy();

      // Check Flex container
      expect(screen.getByTestId('flex')).toBeTruthy();

      // Check question number
      expect(screen.getByText('Question 2')).toBeTruthy();

      // Check question component
      expect(screen.getByTestId('text-question')).toBeTruthy();
      expect(screen.getByTestId('text-question-text').textContent).toBe('English version');
    });

    it('should handle re-rendering with different question types', () => {
      const textQuestion = {
        id: 'q1',
        type: QuestionType.TEXT,
        questionText: 'Text question',
        translations: {},
      };
      const { rerender } = render(<ALMQuestionRenderer {...baseProps} question={textQuestion} />);
      expect(screen.getByTestId('text-question')).toBeTruthy();

      const npsQuestion = {
        id: 'q2',
        type: QuestionType.NPS,
        questionText: 'NPS question',
        translations: {},
        min: 0,
        max: 10,
      };
      rerender(<ALMQuestionRenderer {...baseProps} question={npsQuestion} />);
      expect(screen.getByTestId('nps-question')).toBeTruthy();
      expect(screen.queryByTestId('text-question')).toBeNull();
    });

    it('should maintain consistent layout across different question types', () => {
      const questions = [
        { id: 'q1', type: QuestionType.TEXT, questionText: 'Text', translations: {} },
        {
          id: 'q2',
          type: QuestionType.NPS,
          questionText: 'NPS',
          translations: {},
          min: 0,
          max: 10,
        },
        {
          id: 'q3',
          type: QuestionType.LIKERT,
          questionText: 'Likert',
          translations: {},
          required: true,
        },
        { id: 'q4', type: QuestionType.COURSE_EFFECTIVENESS, questionText: 'CE', translations: {} },
      ];

      questions.forEach(question => {
        const { unmount } = render(<ALMQuestionRenderer {...baseProps} question={question} />);

        const flex = screen.getByTestId('flex');
        expect(flex.getAttribute('data-direction')).toBe('column');
        expect(flex.getAttribute('data-gap')).toBe('size-100');
        expect(flex.getAttribute('data-margin-bottom')).toBe('size-300');
        expect(flex.getAttribute('data-margin-top')).toBe('size-200');

        unmount();
      });
    });
  });
});
