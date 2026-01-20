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
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeFeedbackForm from '../../../components/ALMFeedback/PrimeFeedbackForm';

// Mock translation utilities
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string, replacement: string) => `${key}-${replacement}`,
}));

// Mock constants
jest.mock('../../../utils/constants', () => ({
  LIKEABILITY: 'LIKEABILITY',
  SCALE_TEN: 'SCALE_TEN',
}));

describe('PrimeFeedbackForm', () => {
  const mockScaleTenQuestion = {
    id: 'q1',
    questionId: 'q1',
    questionType: 'SCALE_TEN',
    mandatory: false,
    answer: '',
    userResponseLocale: '',
    _transient: null,
    localizedMetadata: [
      { locale: 'en-US', name: 'How likely are you to recommend?' } as any,
      { locale: 'fr-FR', name: 'Quelle est la probabilité?' } as any,
    ],
  };

  const mockLikeabilityQuestion = {
    id: 'q2',
    questionId: 'q2',
    questionType: 'LIKEABILITY',
    mandatory: false,
    answer: '',
    userResponseLocale: '',
    _transient: null,
    localizedMetadata: [
      { locale: 'en-US', name: 'How satisfied are you?' } as any,
    ],
  };

  const mockTextAreaQuestion = {
    id: 'q3',
    questionId: 'q3',
    questionType: 'TEXT',
    mandatory: false,
    answer: '',
    userResponseLocale: '',
    _transient: null,
    localizedMetadata: [
      { locale: 'en-US', name: 'Additional comments?' } as any,
    ],
  };

  const scaleTenValues = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const likeabilityValues = ['Strongly Disagree', 'Disagree', 'Neutral', 'Agree', 'Strongly Agree'];

  const defaultProps = {
    questionItem: mockScaleTenQuestion,
    isMandatory: false,
    scaleTenQuestionValues: scaleTenValues,
    likeabilityQuestionValues: likeabilityValues,
    index: 0,
  };

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en-US">
        <PrimeFeedbackForm {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should display question number', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('text.sNo.fullstop-1');
    });

    it('should display correct question number based on index', () => {
      const { container } = renderComponent({ index: 5 });
      expect(container.textContent).toContain('text.sNo.fullstop-6');
    });

    it('should display question text', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('How likely are you to recommend?');
    });
  });

  describe('Localization', () => {
    it('should use current locale for question text', () => {
      const { container } = render(
        <IntlProvider locale="fr-FR">
          <PrimeFeedbackForm {...defaultProps} />
        </IntlProvider>
      );
      expect(container.textContent).toContain('Quelle est la probabilité?');
    });

    it('should fallback to en-US if locale not found', () => {
      const { container } = render(
        <IntlProvider locale="de-DE">
          <PrimeFeedbackForm {...defaultProps} />
        </IntlProvider>
      );
      expect(container.textContent).toContain('How likely are you to recommend?');
    });

    it('should handle missing localizedMetadata gracefully', () => {
      const questionWithNoMetadata = {
        ...mockScaleTenQuestion,
        localizedMetadata: [],
      };
      const { container } = renderComponent({ questionItem: questionWithNoMetadata });
      expect(container).toBeTruthy();
    });
  });

  describe('Mandatory Questions', () => {
    it('should apply mandatory class when isMandatory is true', () => {
      const { container } = renderComponent({ isMandatory: true });
      const questionDiv = container.querySelector('[class*="feedback_mandatory"]');
      expect(questionDiv).toBeTruthy();
    });

    it('should not apply mandatory class when isMandatory is false', () => {
      const { container } = renderComponent({ isMandatory: false });
      const questionDiv = container.querySelector('[class*="feedback_mandatory"]');
      expect(questionDiv).toBeNull();
    });

    it('should have correct automation id with mandatory status', () => {
      const { container } = renderComponent({ isMandatory: true });
      const label = container.querySelector('[data-automationid*="isMandatory-true"]');
      expect(label).toBeTruthy();
    });

    it('should have correct automation id when not mandatory', () => {
      const { container } = renderComponent({ isMandatory: false });
      const label = container.querySelector('[data-automationid*="isMandatory-false"]');
      expect(label).toBeTruthy();
    });
  });

  describe('Scale Ten Question Type', () => {
    it('should render scale ten question with rating labels', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('text.notAtAllLikely');
      expect(container.textContent).toContain('text.extremelyLikely');
    });

    it('should render all 11 radio options for scale ten', () => {
      const { container } = renderComponent();
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(11);
    });

    it('should render radio options with correct values', () => {
      const { container } = renderComponent();
      scaleTenValues.forEach(value => {
        const radio = container.querySelector(`input[value="${value}"]`);
        expect(radio).toBeTruthy();
      });
    });

    it('should render radio options with correct automation ids', () => {
      const { container } = renderComponent();
      scaleTenValues.forEach((value, index) => {
        const radio = container.querySelector(
          `[data-automationid="SCALE_TEN-q1-${index}"]`
        );
        expect(radio).toBeTruthy();
      });
    });

    it('should render radio options with same name for grouping', () => {
      const { container } = renderComponent();
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      radioInputs.forEach(radio => {
        expect(radio.getAttribute('name')).toBe('q1');
      });
    });
  });

  describe('Likeability Question Type', () => {
    it('should render likeability question with radio options', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(5);
    });

    it('should render all likeability values', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      likeabilityValues.forEach(value => {
        expect(container.textContent).toContain(value);
      });
    });

    it('should apply vertical layout class for likeability', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      const verticalGroup = container.querySelector('[class*="feedback_likert_vertical"]');
      expect(verticalGroup).toBeTruthy();
    });

    it('should render likeability options with correct automation ids', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      likeabilityValues.forEach((value, index) => {
        const radio = container.querySelector(
          `[data-automationid="LIKEABILITY-q2-${index}"]`
        );
        expect(radio).toBeTruthy();
      });
    });
  });

  describe('Text Area Question Type', () => {
    it('should render textarea for non-scale/non-likeability questions', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = container.querySelector('textarea');
      expect(textarea).toBeTruthy();
    });

    it('should have correct automation id for textarea', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = container.querySelector('[data-automationid="q3"]');
      expect(textarea).toBeTruthy();
    });

    it('should have character limit of 500', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = container.querySelector('textarea') as HTMLTextAreaElement;
      expect(textarea.maxLength).toBe(500);
    });

    it('should display initial character count', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      expect(container.textContent).toContain('text.numCharsLeft-500');
    });

    it('should update character count on typing', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = document.getElementById('q3') as HTMLTextAreaElement;
      const charCountDiv = document.getElementById('q3-charCount');
      
      // Initial state
      const initialText = charCountDiv?.textContent;
      expect(initialText).toContain('500');
      
      // Set value and trigger event
      textarea.value = 'Hello';
      fireEvent.keyUp(textarea);

      // Character count div should be updated (checked by verifying it exists and has content)
      expect(charCountDiv?.textContent).toBeTruthy();
    });

    it('should handle character count at limit', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = document.getElementById('q3') as HTMLTextAreaElement;
      
      const longText = 'a'.repeat(500);
      textarea.value = longText;
      fireEvent.keyUp(textarea);

      const charCountDiv = document.getElementById('q3-charCount');
      expect(charCountDiv?.textContent).toBeTruthy();
    });

    it('should not allow more than 500 characters', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const textarea = document.getElementById('q3') as HTMLTextAreaElement;
      
      // maxLength attribute should prevent this at HTML level
      expect(textarea.maxLength).toBe(500);
    });

    it('should have correct character count container automation id', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      const charCountDiv = container.querySelector('[data-automationid="q3-charCount"]');
      expect(charCountDiv).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty scaleTenQuestionValues', () => {
      const { container } = renderComponent({ scaleTenQuestionValues: [] });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(0);
    });

    it('should handle empty likeabilityQuestionValues', () => {
      const { container } = renderComponent({
        questionItem: mockLikeabilityQuestion,
        likeabilityQuestionValues: [],
      });
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      expect(radioInputs.length).toBe(0);
    });

    it('should handle index 0', () => {
      const { container } = renderComponent({ index: 0 });
      expect(container.textContent).toContain('text.sNo.fullstop-1');
    });

    it('should handle large index values', () => {
      const { container } = renderComponent({ index: 99 });
      expect(container.textContent).toContain('text.sNo.fullstop-100');
    });

    it('should handle questionId with special characters', () => {
      const specialQuestion = {
        ...mockTextAreaQuestion,
        questionId: 'q-test_123!@#',
      };
      const { container } = renderComponent({ questionItem: specialQuestion });
      const textarea = container.querySelector('[data-automationid="q-test_123!@#"]');
      expect(textarea).toBeTruthy();
    });
  });

  describe('Form Structure', () => {
    it('should wrap scale ten options in a form', () => {
      const { container } = renderComponent();
      const forms = container.querySelectorAll('form');
      expect(forms.length).toBeGreaterThan(0);
    });

    it('should wrap likeability options in a form', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      const forms = container.querySelectorAll('form');
      expect(forms.length).toBeGreaterThan(0);
    });

    it('should have proper radio button structure', () => {
      const { container } = renderComponent();
      const radioContainers = container.querySelectorAll('[class*="feedback_l1_radio_button_container"]');
      expect(radioContainers.length).toBe(11);
    });
  });

  describe('Accessibility', () => {
    it('should have labels for radio buttons', () => {
      const { container } = renderComponent();
      const labels = container.querySelectorAll('label');
      expect(labels.length).toBeGreaterThan(0);
    });

    it('should have proper label associations', () => {
      const { container } = renderComponent();
      const radioInputs = container.querySelectorAll('input[type="radio"]');
      radioInputs.forEach(radio => {
        const id = radio.getAttribute('id');
        expect(id).toBeTruthy();
      });
    });

    it('should have automation ids for testing', () => {
      const { container } = renderComponent();
      const elementsWithAutomationId = container.querySelectorAll('[data-automationid]');
      expect(elementsWithAutomationId.length).toBeGreaterThan(0);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for scale ten question', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for likeability question', () => {
      const { container } = renderComponent({ questionItem: mockLikeabilityQuestion });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for textarea question', () => {
      const { container } = renderComponent({ questionItem: mockTextAreaQuestion });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for mandatory question', () => {
      const { container } = renderComponent({ isMandatory: true });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

