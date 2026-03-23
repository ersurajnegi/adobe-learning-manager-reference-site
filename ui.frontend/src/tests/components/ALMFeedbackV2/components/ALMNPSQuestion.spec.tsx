import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ALMNPSQuestionComponent } from '../../../../almLib/components/ALMFeedbackV2/components/ALMNPSQuestion';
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

jest.mock('@adobe/react-spectrum', () => ({
  useProvider: () => mockUseProvider(),
  lightTheme: 'light-theme',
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

describe('ALMNPSQuestionComponent', () => {
  const mockQuestion = {
    id: 'nps-question-123',
    type: QuestionType.NPS,
    questionText: 'How likely are you to recommend this course?',
    required: true,
    min: 0,
    max: 10,
  };

  const defaultProps = {
    question: mockQuestion,
    questionText: 'How likely are you to recommend this course?',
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
      if (key === 'alm.feedback.text.nps.description') {
        return `Rate from ${params.min} to ${params.max}`;
      }
      return key;
    });
    
    mockUseProvider.mockReturnValue({ theme: 'light-theme' });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(screen.getByText('How likely are you to recommend this course?').tagName).toBe('LABEL');
    });

    it('should render question label with correct text', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const label = screen.getByText('How likely are you to recommend this course?');
      expect(label.tagName).toBe('LABEL');
    });

    it('should render question label with question id', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const label = container.querySelector('#nps-question-123');
      expect(label?.tagName).toBe('LABEL');
    });

    it('should render question label with locale attribute', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} locale="fr" />);
      const label = container.querySelector('label[lang="fr"]');
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render RadioGroup', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group').getAttribute('role')).toBe('radiogroup');
    });

    it('should render radio buttons from min to max', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      for (let i = 0; i <= 10; i++) {
        expect(screen.getByTestId(`radio-${i}`).tagName).toBe('LABEL');
      }
    });
  });

  describe('Question Text and Labels', () => {
    it('should render aria-hidden question text span', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const questionSpan = container.querySelector('#nps-question-123-question-text');
      expect(questionSpan).toBeTruthy();
      expect(questionSpan?.textContent).toContain('Question 1');
      expect(questionSpan?.textContent).toContain('How likely are you to recommend this course?');
    });

    it('should render aria-hidden info span', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const infoSpan = container.querySelector('#nps-question-123-info');
      expect(infoSpan).toBeTruthy();
      expect(infoSpan?.textContent).toContain('Rate from 0 to 10');
    });

    it('should call GetTranslationsReplaced for question text with correct order', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should call GetTranslationsReplaced for description with min and max', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.nps.description',
        { min: 0, max: 10 }
      );
    });
  });

  describe('RadioGroup Configuration', () => {
    it('should set RadioGroup width to 100%', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('width')).toBe('100%');
    });

    it('should set RadioGroup orientation to horizontal', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-orientation')).toBe('horizontal');
    });

    it('should set RadioGroup as required when question is required', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should not set RadioGroup as required when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      render(<ALMNPSQuestionComponent {...defaultProps} question={optionalQuestion} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('false');
    });

    it('should set correct aria-labelledby', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('aria-labelledby')).toBe('nps-question-123-question-text nps-question-123-info');
    });

    it('should not be disabled by default', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('false');
    });

    it('should be disabled when disabled prop is true', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} disabled={true} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('true');
    });
  });

  describe('Radio Buttons with Default Scale (0-10)', () => {
    it('should render 11 radio buttons for 0-10 scale', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(11);
    });

    it('should render radio buttons with values from min to max', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      for (let i = 0; i <= 10; i++) {
        const radio = screen.getByTestId(`radio-input-${i}`);
        expect(radio.getAttribute('value')).toBe(i.toString());
      }
    });

    it('should render radio button labels with numbers', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      for (let i = 0; i <= 10; i++) {
        const radioLabel = screen.getByTestId(`radio-${i}`);
        expect(radioLabel.textContent).toContain(i.toString());
      }
    });

    it('should apply correct CSS classes to radio buttons in light theme', () => {
      mockUseProvider.mockReturnValue({ theme: 'light-theme' });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button');
      expect(radio.className).toContain('nps_radio_button_light');
    });

    it('should apply correct CSS classes to radio buttons in dark theme', () => {
      mockUseProvider.mockReturnValue({ theme: 'dark-theme' });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button');
      expect(radio.className).toContain('nps_radio_button_dark');
    });
  });

  describe('Radio Buttons with Custom Scale', () => {
    it('should render correct number of radio buttons for 1-5 scale', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 5 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(5);
    });

    it('should render radio buttons with values 1-5', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 5 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      for (let i = 1; i <= 5; i++) {
        expect(screen.getByTestId(`radio-${i}`).tagName).toBe('LABEL');
      }
    });

    it('should render correct number of radio buttons for 1-10 scale', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 10 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(10);
    });

    it('should render radio buttons with values 1-10', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 10 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      for (let i = 1; i <= 10; i++) {
        expect(screen.getByTestId(`radio-${i}`).tagName).toBe('LABEL');
      }
    });

    it('should render correct number of radio buttons for 0-5 scale', () => {
      const customQuestion = { ...mockQuestion, min: 0, max: 5 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(6);
    });

    it('should call GetTranslationsReplaced with custom min and max', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 5 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.nps.description',
        { min: 1, max: 5 }
      );
    });
  });

  describe('Answer Change Handler', () => {
    it('should call onAnswerChange when RadioGroup onChange is triggered', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      userEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('nps-question-123', '5');
    });

    it('should pass correct question id to onAnswerChange', () => {
      const customQuestion = { ...mockQuestion, id: 'custom-nps-id' };
      render(
        <ALMNPSQuestionComponent
          {...defaultProps}
          question={customQuestion}
        />
      );
      const radioGroup = screen.getByTestId('radio-group');
      userEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('custom-nps-id', '5');
    });

    it('should handle answer change for different question ids', () => {
      const customQuestion = { ...mockQuestion, id: 'nps-001' };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      const radioGroup = screen.getByTestId('radio-group');
      userEvent.click(radioGroup);
      expect(mockOnAnswerChange).toHaveBeenCalledWith('nps-001', '5');
    });
  });

  describe('Helper Text', () => {
    it('should render "Not at all likely" text', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(screen.getByText('Not at all likely').textContent).toBe('Not at all likely');
    });

    it('should render "Extremely likely" text', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(screen.getByText('Extremely likely').textContent).toBe('Extremely likely');
    });

    it('should call GetTranslation for helper texts', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.notAtAllLikely');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.feedback.text.extremelyLikely');
    });

    it('should render helper texts in Text components', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const textComponents = screen.getAllByTestId('text');
      expect(textComponents).toHaveLength(2);
    });
  });

  describe('Required Field Handling', () => {
    it('should apply feedback_mandatory class when question is required', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label?.tagName).toBe('LABEL');
    });

    it('should not apply feedback_mandatory class when question is not required', () => {
      const optionalQuestion = { ...mockQuestion, required: false };
      const { container } = render(
        <ALMNPSQuestionComponent {...defaultProps} question={optionalQuestion} />
      );
      const label = container.querySelector('label#nps-question-123');
      expect(label?.className).toBe('');
    });
  });

  describe('Error Message Handler', () => {
    it('should have error message handler configured', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(screen.getByTestId('radio-group').getAttribute('role')).toBe('radiogroup');
    });

    it('should display error message when validation fails', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const errorHandler = screen.getByTestId('error-message-handler');
      expect(errorHandler.textContent).toBe('This field is required');
    });
  });

  describe('Layout and Flex Components', () => {
    it('should render Flex containers', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      expect(flexComponents.length).toBeGreaterThan(0);
    });

    it('should render column direction flex for main container', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      const columnFlex = flexComponents.find(f => f.getAttribute('data-direction') === 'column');
      expect(columnFlex?.getAttribute('data-direction')).toBe('column');
    });

    it('should render flex with space-between justification for helper text', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      const spaceBetweenFlex = flexComponents.find(
        f => f.getAttribute('data-justify-content') === 'space-between'
      );
      expect(spaceBetweenFlex?.getAttribute('data-justify-content')).toBe('space-between');
    });

    it('should render flex with marginTop for helper text container', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const flexComponents = screen.getAllByTestId('flex');
      const marginTopFlex = flexComponents.find(
        f => f.getAttribute('data-margin-top') === 'size-50'
      );
      expect(marginTopFlex?.getAttribute('data-margin-top')).toBe('size-50');
    });
  });

  describe('Different Locales', () => {
    it('should render with English locale', () => {
      const { container } = render(
        <ALMNPSQuestionComponent {...defaultProps} locale="en" />
      );
      const label = container.querySelector('label[lang="en"]');
      expect(label?.getAttribute('lang')).toBe('en');
    });

    it('should render with French locale', () => {
      const { container } = render(
        <ALMNPSQuestionComponent {...defaultProps} locale="fr" />
      );
      const label = container.querySelector('label[lang="fr"]');
      expect(label?.getAttribute('lang')).toBe('fr');
    });

    it('should render with German locale', () => {
      const { container } = render(
        <ALMNPSQuestionComponent {...defaultProps} locale="de" />
      );
      const label = container.querySelector('label[lang="de"]');
      expect(label?.getAttribute('lang')).toBe('de');
    });

    it('should render with Spanish locale', () => {
      const { container } = render(
        <ALMNPSQuestionComponent {...defaultProps} locale="es" />
      );
      const label = container.querySelector('label[lang="es"]');
      expect(label?.getAttribute('lang')).toBe('es');
    });
  });

  describe('Question Order', () => {
    it('should handle order 1', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} order={1} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 1 });
    });

    it('should handle order 5', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} order={5} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 5 });
    });

    it('should handle order 10', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} order={10} />);
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith('alm.feedback.text.question', { n: 10 });
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty question text', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} questionText="" />);
      expect(screen.getByTestId('radio-group').getAttribute('role')).toBe('radiogroup');
    });

    it('should handle very long question text', () => {
      const longText = 'This is a very long question text that might wrap across multiple lines in the UI';
      render(<ALMNPSQuestionComponent {...defaultProps} questionText={longText} />);
      expect(screen.getByText(longText).tagName).toBe('LABEL');
    });

    it('should handle special characters in question text', () => {
      const specialText = "How likely are you to recommend this course? (Rate 0-10, where 0 is 'not at all' and 10 is 'extremely')";
      render(<ALMNPSQuestionComponent {...defaultProps} questionText={specialText} />);
      expect(screen.getByText(specialText).tagName).toBe('LABEL');
    });

    it('should handle missing theme', () => {
      mockUseProvider.mockReturnValue({ theme: undefined });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button_dark');
    });

    it('should handle single value scale (min equals max)', () => {
      const singleValueQuestion = { ...mockQuestion, min: 5, max: 5 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={singleValueQuestion} />);
      const radioButtons = screen.getAllByTestId(/^radio-\d+$/);
      expect(radioButtons).toHaveLength(1);
      expect(screen.getByTestId('radio-5').tagName).toBe('LABEL');
    });
  });

  describe('CSS Classes', () => {
    it('should apply feedback_mandatory class to label when required', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const label = container.querySelector('.feedback_mandatory');
      expect(label?.className).toContain('feedback_mandatory');
    });

    it('should apply aria_hidden class to question text span', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#nps-question-123-question-text.aria_hidden');
      expect(span?.className).toContain('aria_hidden');
    });

    it('should apply aria_hidden class to info span', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const span = container.querySelector('#nps-question-123-info.aria_hidden');
      expect(span?.className).toContain('aria_hidden');
    });

    it('should apply both nps_radio_button and theme-specific classes', () => {
      mockUseProvider.mockReturnValue({ theme: 'light-theme' });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button');
      expect(radio.className).toContain('nps_radio_button_light');
    });
  });

  describe('Accessibility', () => {
    it('should have proper label-input association', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const label = container.querySelector('label#nps-question-123');
      expect(label?.tagName).toBe('LABEL');
    });

    it('should have aria-labelledby on RadioGroup', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      const ariaLabel = radioGroup.getAttribute('aria-labelledby');
      expect(ariaLabel).toContain('nps-question-123-question-text');
      expect(ariaLabel).toContain('nps-question-123-info');
    });

    it('should mark RadioGroup as required when question is required', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-required')).toBe('true');
    });

    it('should have role="radiogroup"', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radioGroup = screen.getByRole('radiogroup');
      expect(radioGroup.getAttribute('role')).toBe('radiogroup');
    });
  });

  describe('Theme Handling', () => {
    it('should use light theme styles when theme is lightTheme', () => {
      mockUseProvider.mockReturnValue({ theme: 'light-theme' });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button_light');
    });

    it('should use dark theme styles when theme is not lightTheme', () => {
      mockUseProvider.mockReturnValue({ theme: 'dark-theme' });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button_dark');
    });

    it('should call useProvider to get theme', () => {
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      expect(mockUseProvider).toHaveBeenCalled();
    });

    it('should handle null theme', () => {
      mockUseProvider.mockReturnValue({ theme: null });
      render(<ALMNPSQuestionComponent {...defaultProps} />);
      const radio = screen.getByTestId('radio-0');
      expect(radio.className).toContain('nps_radio_button_dark');
    });
  });

  describe('Min and Max Destructuring', () => {
    it('should correctly destructure min and max from question', () => {
      const customQuestion = { ...mockQuestion, min: 2, max: 8 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />);
      
      // Check that description has correct min and max
      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.feedback.text.nps.description',
        { min: 2, max: 8 }
      );
      
      // Check that radio buttons range from 2 to 8
      for (let i = 2; i <= 8; i++) {
        expect(screen.getByTestId(`radio-${i}`).tagName).toBe('LABEL');
      }
    });

    it('should handle min=0 and max=0', () => {
      const zeroQuestion = { ...mockQuestion, min: 0, max: 0 };
      render(<ALMNPSQuestionComponent {...defaultProps} question={zeroQuestion} />);
      expect(screen.getByTestId('radio-0').tagName).toBe('LABEL');
    });
  });

  describe('Integration', () => {
    it('should render complete component with all elements', () => {
      const { container } = render(<ALMNPSQuestionComponent {...defaultProps} />);

      // Check label
      expect(container.querySelector('label#nps-question-123')?.tagName).toBe('LABEL');

      // Check radio group
      expect(screen.getByTestId('radio-group').getAttribute('role')).toBe('radiogroup');

      // Check all radio buttons (0-10)
      for (let i = 0; i <= 10; i++) {
        expect(screen.getByTestId(`radio-${i}`).tagName).toBe('LABEL');
      }

      // Check helper texts
      expect(screen.getByText('Not at all likely').tagName).toBe('SPAN');
      expect(screen.getByText('Extremely likely').tagName).toBe('SPAN');
    });

    it('should maintain consistent structure across renders', () => {
      const { rerender } = render(<ALMNPSQuestionComponent {...defaultProps} />);
      const initialRadios = screen.getAllByTestId(/^radio-\d+$/);
      
      rerender(<ALMNPSQuestionComponent {...defaultProps} questionText="Updated question" />);
      const updatedRadios = screen.getAllByTestId(/^radio-\d+$/);
      
      expect(updatedRadios).toHaveLength(initialRadios.length);
    });

    it('should handle all props together', () => {
      const customQuestion = { ...mockQuestion, min: 1, max: 5, required: false, id: 'custom-id' };
      const { container } = render(
        <ALMNPSQuestionComponent
          question={customQuestion}
          questionText="Custom question"
          onAnswerChange={mockOnAnswerChange}
          locale="fr"
          disabled={true}
          order={3}
        />
      );
      
      // Check all aspects
      expect(container.querySelector('label#custom-id[lang="fr"]')).toBeTruthy();
      const radioGroup = screen.getByTestId('radio-group');
      expect(radioGroup.getAttribute('data-disabled')).toBe('true');
      expect(radioGroup.getAttribute('data-required')).toBe('false');
      
      // Check correct number of radio buttons (1-5)
      const radios = screen.getAllByTestId(/^radio-\d+$/);
      expect(radios).toHaveLength(5);
    });

    it('should work with different scale ranges', () => {
      const scales = [
        { min: 0, max: 10, expected: 11 },
        { min: 1, max: 10, expected: 10 },
        { min: 1, max: 5, expected: 5 },
        { min: 0, max: 5, expected: 6 },
      ];

      scales.forEach(({ min, max, expected }) => {
        const customQuestion = { ...mockQuestion, min, max };
        const { unmount } = render(
          <ALMNPSQuestionComponent {...defaultProps} question={customQuestion} />
        );
        
        const radios = screen.getAllByTestId(/^radio-\d+$/);
        expect(radios).toHaveLength(expected);
        
        unmount();
      });
    });
  });
});

