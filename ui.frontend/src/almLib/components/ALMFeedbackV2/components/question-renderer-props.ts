import { Question, QuestionType } from '../../../models/FeedbackModel';
import { GetTranslation } from '../../../utils/translationService';

export interface QuestionRendererProps {
  locale: string;
  question: Question;
  onAnswerChange: (questionId: string, answer: any) => void;
  disabled?: boolean;
  order: number;
}

export function getErrorMessagehandler(questionType: QuestionType) {
  if (questionType === QuestionType.TEXT) {
    return (error: { isInvalid: boolean }) => {
      if (error.isInvalid) {
        return GetTranslation('alm.feedback.text.required');
      }
      return null;
    };
  } else {
    return (error: { isInvalid: boolean }) => {
      if (error.isInvalid) {
        return GetTranslation('alm.feedback.text.likert.required');
      }
      return null;
    };
  }
}
