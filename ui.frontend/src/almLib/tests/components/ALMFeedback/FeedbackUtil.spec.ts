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
import { mapQuestionType, getPrimeFeedbackAnswer } from '../../../components/ALMFeedback/FeedbackUtil';
import { QuestionType } from '../../../models/FeedbackModel';
import { PrimeFeedbackQuestion } from '../../../models';

// Mock constants
jest.mock('../../../utils/constants', () => ({
  SCALE_TEN: 'SCALE_TEN',
  LIKEABILITY: 'LIKEABILITY',
  L1_QUALITATIVE: 'L1_QUALITATIVE',
  NPS: 'NPS',
}));

describe('FeedbackUtil', () => {
  describe('mapQuestionType', () => {
    const baseQuestion: PrimeFeedbackQuestion = {
      id: 'q1',
      questionId: 'q1',
      questionType: 'SCALE_TEN',
      mandatory: true,
      localizedMetadata: [
        { locale: 'en-US', name: 'How would you rate this course?' } as any,
        { locale: 'fr-FR', name: 'Comment évalueriez-vous ce cours?' } as any,
      ],
      answer: '',
      userResponseLocale: '',
      _transient: null,
    };

    describe('SCALE_TEN Question Type', () => {
      it('should map SCALE_TEN to COURSE_EFFECTIVENESS', () => {
        const result = mapQuestionType(baseQuestion);
        
        expect(result).toBeTruthy();
        expect(result?.type).toBe(QuestionType.COURSE_EFFECTIVENESS);
      });

      it('should include question id', () => {
        const result = mapQuestionType(baseQuestion);
        
        expect(result?.id).toBe('q1');
      });

      it('should include question text from first localized metadata', () => {
        const result = mapQuestionType(baseQuestion);
        
        expect(result?.questionText).toBe('How would you rate this course?');
      });

      it('should include translations for all locales', () => {
        const result = mapQuestionType(baseQuestion);
        
        expect(result?.translations['en-US']).toBe('How would you rate this course?');
        expect(result?.translations['fr-FR']).toBe('Comment évalueriez-vous ce cours?');
      });

      it('should set required flag based on mandatory', () => {
        const result = mapQuestionType(baseQuestion);
        
        expect(result?.required).toBe(true);
      });

      it('should handle non-mandatory questions', () => {
        const nonMandatoryQuestion = { ...baseQuestion, mandatory: false };
        const result = mapQuestionType(nonMandatoryQuestion);
        
        expect(result?.required).toBe(false);
      });
    });

    describe('LIKEABILITY Question Type', () => {
      const likeabilityQuestion: PrimeFeedbackQuestion = {
        ...baseQuestion,
        questionType: 'LIKEABILITY',
        localizedMetadata: [
          { locale: 'en-US', name: 'How satisfied are you?' } as any,
        ],
      };

      it('should map LIKEABILITY to LIKERT', () => {
        const result = mapQuestionType(likeabilityQuestion);
        
        expect(result?.type).toBe(QuestionType.LIKERT);
      });

      it('should include all base question properties', () => {
        const result = mapQuestionType(likeabilityQuestion);
        
        expect(result?.id).toBe('q1');
        expect(result?.questionText).toBe('How satisfied are you?');
        expect(result?.required).toBe(true);
      });
    });

    describe('L1_QUALITATIVE Question Type', () => {
      const textQuestion: PrimeFeedbackQuestion = {
        ...baseQuestion,
        questionType: 'L1_QUALITATIVE',
        localizedMetadata: [
          { locale: 'en-US', name: 'Additional comments?' } as any,
        ],
      };

      it('should map L1_QUALITATIVE to TEXT', () => {
        const result = mapQuestionType(textQuestion);
        
        expect(result?.type).toBe(QuestionType.TEXT);
      });

      it('should include maxLength of 500', () => {
        const result = mapQuestionType(textQuestion) as any;
        
        expect(result?.maxLength).toBe(500);
      });

      it('should include all base question properties', () => {
        const result = mapQuestionType(textQuestion);
        
        expect(result?.id).toBe('q1');
        expect(result?.questionText).toBe('Additional comments?');
        expect(result?.required).toBe(true);
      });
    });

    describe('NPS Question Type', () => {
      const npsQuestion: PrimeFeedbackQuestion = {
        ...baseQuestion,
        questionType: 'NPS',
        rangeStart: 0,
        rangeEnd: 10,
        localizedMetadata: [
          { locale: 'en-US', name: 'How likely are you to recommend?' } as any,
        ],
      };

      it('should map NPS to NPS type', () => {
        const result = mapQuestionType(npsQuestion);
        
        expect(result?.type).toBe(QuestionType.NPS);
      });

      it('should include min from rangeStart', () => {
        const result = mapQuestionType(npsQuestion) as any;
        
        expect(result?.min).toBe(0);
      });

      it('should include max from rangeEnd', () => {
        const result = mapQuestionType(npsQuestion) as any;
        
        expect(result?.max).toBe(10);
      });

      it('should handle different range values', () => {
        const customRange = { ...npsQuestion, rangeStart: 1, rangeEnd: 5 };
        const result = mapQuestionType(customRange) as any;
        
        expect(result?.min).toBe(1);
        expect(result?.max).toBe(5);
      });
    });

    describe('Unknown Question Type', () => {
      it('should return null for unknown question type', () => {
        const unknownQuestion = { ...baseQuestion, questionType: 'UNKNOWN_TYPE' };
        const result = mapQuestionType(unknownQuestion);
        
        expect(result).toBeNull();
      });
    });

    describe('Edge Cases', () => {
      it('should throw error for empty localizedMetadata array', () => {
        const emptyMetadata = { ...baseQuestion, localizedMetadata: [] };
        
        expect(() => mapQuestionType(emptyMetadata)).toThrow();
      });

      it('should handle single locale', () => {
        const singleLocale = {
          ...baseQuestion,
          localizedMetadata: [{ locale: 'en-US', name: 'Question?' } as any],
        };
        const result = mapQuestionType(singleLocale as any);
        
        expect(result?.translations).toEqual({ 'en-US': 'Question?' });
      });

      it('should handle multiple locales', () => {
        const multiLocale = {
          ...baseQuestion,
          localizedMetadata: [
            { locale: 'en-US', name: 'English' } as any,
            { locale: 'fr-FR', name: 'French' } as any,
            { locale: 'de-DE', name: 'German' } as any,
          ],
        };
        const result = mapQuestionType(multiLocale as any);
        
        expect(Object.keys(result?.translations || {}).length).toBe(3);
      });

      it('should handle special characters in question text', () => {
        const specialChars = {
          ...baseQuestion,
          localizedMetadata: [
            { locale: 'en-US', name: 'Question with <html> & "quotes"?' } as any,
          ],
        };
        const result = mapQuestionType(specialChars as any);
        
        expect(result?.questionText).toBe('Question with <html> & "quotes"?');
      });
    });
  });

  describe('getPrimeFeedbackAnswer', () => {
    const mockQuestions: PrimeFeedbackQuestion[] = [
      {
        id: 'q1',
        questionId: 'q1',
        questionType: 'SCALE_TEN',
        mandatory: true,
        localizedMetadata: [],
        answer: '',
        userResponseLocale: '',
        _transient: null,
      },
      {
        id: 'q2',
        questionId: 'q2',
        questionType: 'LIKEABILITY',
        mandatory: false,
        localizedMetadata: [],
        answer: '',
        userResponseLocale: '',
        _transient: null,
      },
      {
        id: 'q3',
        questionId: 'q3',
        questionType: 'L1_QUALITATIVE',
        mandatory: true,
        localizedMetadata: [],
        answer: '',
        userResponseLocale: '',
        _transient: null,
      },
    ];

    describe('Basic Functionality', () => {
      it('should map user answers to questions', () => {
        const userAnswers = {
          q1: '8',
          q2: 'Agree',
          q3: 'Great course!',
        };

        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result).toHaveLength(3);
        expect(result[0].answer).toBe('8');
        expect(result[1].answer).toBe('Agree');
        expect(result[2].answer).toBe('Great course!');
      });

      it('should preserve question IDs', () => {
        const userAnswers = { q1: '8', q2: 'Agree', q3: 'Good' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].questionId).toBe('q1');
        expect(result[1].questionId).toBe('q2');
        expect(result[2].questionId).toBe('q3');
      });

      it('should preserve mandatory flags', () => {
        const userAnswers = { q1: '8', q2: 'Agree', q3: 'Good' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].mandatory).toBe(true);
        expect(result[1].mandatory).toBe(false);
        expect(result[2].mandatory).toBe(true);
      });

      it('should preserve question types', () => {
        const userAnswers = { q1: '8', q2: 'Agree', q3: 'Good' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].questionType).toBe('SCALE_TEN');
        expect(result[1].questionType).toBe('LIKEABILITY');
        expect(result[2].questionType).toBe('L1_QUALITATIVE');
      });
    });

    describe('Locale Handling', () => {
      it('should replace hyphen with underscore in locale', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].userResponseLocale).toBe('en_US');
      });

      it('should handle different locales', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'fr-FR');

        expect(result[0].userResponseLocale).toBe('fr_FR');
      });

      it('should handle locale without hyphen', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en');

        expect(result[0].userResponseLocale).toBe('en');
      });

      it('should handle complex locale codes', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'zh-Hans-CN');

        expect(result[0].userResponseLocale).toBe('zh_Hans-CN');
      });
    });

    describe('Missing or Undefined Answers', () => {
      it('should handle undefined answers', () => {
        const userAnswers = { q1: '8' }; // q2 and q3 not provided
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toBe('8');
        expect(result[1].answer).toBeUndefined();
        expect(result[2].answer).toBeUndefined();
      });

      it('should handle empty string answers', () => {
        const userAnswers = { q1: '', q2: '', q3: '' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toBe('');
        expect(result[1].answer).toBe('');
        expect(result[2].answer).toBe('');
      });

      it('should handle null answers', () => {
        const userAnswers = { q1: null, q2: null, q3: null };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toBeNull();
        expect(result[1].answer).toBeNull();
        expect(result[2].answer).toBeNull();
      });
    });

    describe('Edge Cases', () => {
      it('should handle empty questions array', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, [], 'en-US');

        expect(result).toHaveLength(0);
      });

      it('should handle empty user answers', () => {
        const userAnswers = {};
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result).toHaveLength(3);
        result.forEach(answer => {
          expect(answer.answer).toBeUndefined();
        });
      });

      it('should handle numeric answers', () => {
        const userAnswers = { q1: 10, q2: 5 };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toBe(10);
        expect(result[1].answer).toBe(5);
      });

      it('should handle boolean answers', () => {
        const userAnswers = { q1: true, q2: false };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toBe(true);
        expect(result[1].answer).toBe(false);
      });

      it('should handle array answers', () => {
        const userAnswers = { q1: ['option1', 'option2'] };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toEqual(['option1', 'option2']);
      });

      it('should handle object answers', () => {
        const userAnswers = { q1: { rating: 8, comment: 'Good' } };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].answer).toEqual({ rating: 8, comment: 'Good' });
      });

      it('should handle very long text answers', () => {
        const longText = 'a'.repeat(1000);
        const userAnswers = { q3: longText };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[2].answer).toBe(longText);
      });

      it('should handle special characters in answers', () => {
        const specialAnswer = '<script>alert("XSS")</script>';
        const userAnswers = { q3: specialAnswer };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[2].answer).toBe(specialAnswer);
      });
    });

    describe('Return Value Structure', () => {
      it('should return array of PrimeFeedbackQuestion objects', () => {
        const userAnswers = { q1: '8' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(Array.isArray(result)).toBe(true);
        result.forEach(item => {
          expect(item).toHaveProperty('questionId');
          expect(item).toHaveProperty('mandatory');
          expect(item).toHaveProperty('questionType');
          expect(item).toHaveProperty('answer');
          expect(item).toHaveProperty('userResponseLocale');
        });
      });

      it('should maintain order of questions', () => {
        const userAnswers = { q1: 'a', q2: 'b', q3: 'c' };
        const result = getPrimeFeedbackAnswer(userAnswers, mockQuestions, 'en-US');

        expect(result[0].questionId).toBe('q1');
        expect(result[1].questionId).toBe('q2');
        expect(result[2].questionId).toBe('q3');
      });
    });
  });
});

