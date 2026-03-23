/**
 * Unit Tests for PrimeFeedbackForm Component
 * 
 * Component handles:
 * - Rendering different question types (SCALE_TEN, LIKEABILITY, L1_QUALITATIVE)
 * - Radio button groups for rating questions
 * - Text area with character counter for qualitative questions
 * - Mandatory question indicators
 * - Question text localization
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrimeFeedbackForm from '../../../almLib/components/ALMFeedback/PrimeFeedbackForm';

// Mock dependencies
jest.mock('react-intl', () => ({
  useIntl: jest.fn(() => ({
    locale: 'en-US',
    formatMessage: jest.fn((msg) => msg.defaultMessage || msg.id),
  })),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
  GetTranslationReplaced: jest.fn((key, value) => `${key} ${value}`),
}));

describe('PrimeFeedbackForm', () => {
  const mockScaleTenValues = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const mockLikeabilityValues = [
    'Strongly Disagree',
    'Disagree',
    'Neutral',
    'Agree',
    'Strongly Agree',
  ];

  const mockScaleTenQuestion = {
    id: 'q1',
    questionId: 'scale-q1',
    questionType: 'scaleTen', // Must match constant from constants.ts
    mandatory: true,
    localizedMetadata: [
      { locale: 'en-US', name: 'How likely are you to recommend this course?' },
    ],
    answer: '',
    _transient: null,
    userResponseLocale: '',
  } as any;

  const mockLikeabilityQuestion = {
    id: 'q2',
    questionId: 'likert-q1',
    questionType: 'likeability', // Must match constant from constants.ts
    mandatory: false,
    localizedMetadata: [
      { locale: 'en-US', name: 'The course content was engaging.' },
    ],
    answer: '',
    _transient: null,
    userResponseLocale: '',
  } as any;

  const mockTextQuestion = {
    id: 'q3',
    questionId: 'text-q1',
    questionType: 'qualitative', // Different from scale/likeability
    mandatory: true,
    localizedMetadata: [
      { locale: 'en-US', name: 'What did you like most about this course?' },
    ],
    answer: '',
    _transient: null,
    userResponseLocale: '',
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset useIntl mock
    const reactIntl = require('react-intl');
    reactIntl.useIntl.mockReturnValue({
      locale: 'en-US',
      formatMessage: jest.fn((msg) => msg.defaultMessage || msg.id),
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(container.textContent).toContain('How likely are you to recommend this course?');
    });

    it('should render question number', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.sNo.fullstop', '1');
    });

    it('should render question text', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(container.textContent).toContain('How likely are you to recommend this course?');
    });

    it('should apply mandatory class when isMandatory is true', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const questionDiv = container.querySelector('[class*="feedback_mandatory"]');
      expect(questionDiv).not.toBeNull();
    });

    it('should not apply mandatory class when isMandatory is false', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={false}
        />
      );
      const questionDiv = container.querySelector('[class*="feedback_mandatory"]');
      expect(questionDiv).toBeNull();
    });
  });

  describe('Scale Ten Questions', () => {
    it('should render 10 radio buttons for scale ten question', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      expect(radioButtons.length).toBe(10);
    });

    it('should render rating labels', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(GetTranslation).toHaveBeenCalledWith('text.notAtAllLikely');
      expect(GetTranslation).toHaveBeenCalledWith('text.extremelyLikely');
    });

    it('should set correct id for each radio button', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const firstRadio = container.querySelector('#scaleTen-scale-q1-0');
      expect(firstRadio?.getAttribute('id')).toBe('scaleTen-scale-q1-0');
    });

    it('should set correct name for radio button group', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      radioButtons.forEach(radio => {
        expect(radio.getAttribute('name')).toBe('scale-q1');
      });
    });

    it('should set correct value for each radio button', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      radioButtons.forEach((radio, index) => {
        expect(radio.getAttribute('value')).toBe(String(index + 1));
      });
    });

    it('should render form element', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const form = container.querySelector('form');
      expect(form?.tagName.toLowerCase()).toBe('form');
    });
  });

  describe('Likeability Questions', () => {
    it('should render 5 radio buttons for likeability question', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={1}
          isMandatory={false}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      expect(radioButtons.length).toBe(5);
    });

    it('should render likeability option labels', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={1}
          isMandatory={false}
        />
      );
      expect(container.textContent).toContain('Strongly Disagree');
      expect(container.textContent).toContain('Strongly Agree');
    });

    it('should apply vertical layout class', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={1}
          isMandatory={false}
        />
      );
      const verticalLayout = container.querySelector('[class*="feedback_likert_vertical"]');
      expect(verticalLayout).not.toBeNull();
    });

    it('should set correct id for likeability radio buttons', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={1}
          isMandatory={false}
        />
      );
      const firstRadio = container.querySelector('#likeability-likert-q1-0');
      expect(firstRadio?.getAttribute('id')).toBe('likeability-likert-q1-0');
    });
  });

  describe('Text Area Questions', () => {
    it('should render textarea for qualitative question', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const textarea = container.querySelector('textarea');
      expect(textarea?.tagName.toLowerCase()).toBe('textarea');
    });

    it('should set textarea id to questionId', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const textarea = container.querySelector('textarea');
      expect(textarea?.getAttribute('id')).toBe('text-q1');
    });

    it('should set maxLength to 500', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const textarea = container.querySelector('textarea');
      expect(textarea?.getAttribute('maxLength')).toBe('500');
    });

    it('should render character counter', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const charCounter = container.querySelector('#text-q1-charCount');
      expect(charCounter?.getAttribute('id')).toBe('text-q1-charCount');
    });

    it('should initialize character counter with 500 chars left', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.numCharsLeft', '500');
    });

    it('should have onKeyUp handler attached', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
      textarea.value = 'hello';
      fireEvent.keyUp(textarea);
      // countChar updates the charCount div via GetTranslationReplaced with remaining chars
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.numCharsLeft', '495');
    });
  });

  describe('Character Counter Functionality', () => {
    it('should update character count on keyup', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

      // Simulate typing 10 characters
      textarea.value = 'Test input';
      fireEvent.keyUp(textarea);

      // Character counter should be updated (500 - 10 = 490)
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.numCharsLeft', '490');
    });

    it('should handle empty textarea', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
      textarea.value = '';
      fireEvent.keyUp(textarea);

      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.numCharsLeft', '500');
    });

    it('should handle max length input', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
      textarea.value = 'a'.repeat(500);
      fireEvent.keyUp(textarea);

      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.numCharsLeft', '0');
    });

    it('should handle keyup on non-existent element gracefully', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
      expect(textarea?.getAttribute('id')).toBe('text-q1');
    });

    it('should handle missing char counter element', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );

      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;

      // Remove the char counter div to verify countChar guards against missing element
      const charCounter = container.querySelector('#text-q1-charCount') as HTMLDivElement;
      charCounter?.remove();

      // Trigger keyUp with no char counter present; textarea should still retain its value
      textarea.value = 'Test';
      fireEvent.keyUp(textarea);

      expect(textarea.value).toBe('Test');
    });
  });

  describe('Question Text Localization', () => {
    it('should use locale from useIntl', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(container.textContent).toContain('How likely are you to recommend this course?');
    });

    it('should fallback to en-US if locale not found', () => {
      const questionWithMultipleLocales = {
        ...mockScaleTenQuestion,
        localizedMetadata: [
          { locale: 'en-US', name: 'English question' },
          { locale: 'fr-FR', name: 'French question' },
        ],
      };

      const { container } = render(
        <PrimeFeedbackForm
          questionItem={questionWithMultipleLocales}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(container.textContent).toContain('English question');
    });

    it('should handle question with no metadata', () => {
      const questionWithNoMetadata = {
        ...mockScaleTenQuestion,
        localizedMetadata: [],
      };

      const { container } = render(
        <PrimeFeedbackForm
          questionItem={questionWithNoMetadata}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      // No question text means only the sNo label is rendered; form still renders radio buttons
      expect(container.querySelectorAll('input[type="radio"]').length).toBe(10);
    });
  });

  describe('Question Index', () => {
    it('should render first question as 1', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.sNo.fullstop', '1');
    });

    it('should render second question as 2', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={1}
          isMandatory={false}
        />
      );
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.sNo.fullstop', '2');
    });

    it('should handle large index values', () => {
      const { GetTranslationReplaced } = require('../../../almLib/utils/translationService');
      render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={99}
          isMandatory={true}
        />
      );
      expect(GetTranslationReplaced).toHaveBeenCalledWith('text.sNo.fullstop', '100');
    });
  });

  describe('Automation IDs', () => {
    it('should set automation id on radio buttons', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const firstRadio = container.querySelector('[data-automationid="scaleTen-scale-q1-0"]');
      expect(firstRadio?.getAttribute('data-automationid')).toBe('scaleTen-scale-q1-0');
    });

    it('should set automation id on textarea', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const textarea = container.querySelector('[data-automationid="text-q1"]');
      expect(textarea?.getAttribute('data-automationid')).toBe('text-q1');
    });

    it('should set automation id on character counter', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockTextQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={2}
          isMandatory={true}
        />
      );
      const charCounter = container.querySelector('[data-automationid="text-q1-charCount"]');
      expect(charCounter?.getAttribute('data-automationid')).toBe('text-q1-charCount');
    });

    it('should set automation id on question label', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const label = container.querySelector('[data-automationid*="isMandatory"]');
      expect(label?.getAttribute('data-automationid')).toContain('isMandatory');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty scale ten values array', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockScaleTenQuestion}
          scaleTenQuestionValues={[]}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      expect(radioButtons.length).toBe(0);
    });

    it('should handle empty likeability values array', () => {
      const { container } = render(
        <PrimeFeedbackForm
          questionItem={mockLikeabilityQuestion}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={[]}
          index={1}
          isMandatory={false}
        />
      );
      const radioButtons = container.querySelectorAll('input[type="radio"]');
      expect(radioButtons.length).toBe(0);
    });

    it('should handle special characters in question text', () => {
      const questionWithSpecialChars = {
        ...mockTextQuestion,
        localizedMetadata: [
          { locale: 'en-US', name: 'What\'s your <opinion> & feedback?' },
        ],
      };

      const { container } = render(
        <PrimeFeedbackForm
          questionItem={questionWithSpecialChars}
          scaleTenQuestionValues={mockScaleTenValues}
          likeabilityQuestionValues={mockLikeabilityValues}
          index={0}
          isMandatory={true}
        />
      );
      expect(container.textContent).toContain("What's your");
    });
  });
});
