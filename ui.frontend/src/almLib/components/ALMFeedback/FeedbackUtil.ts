import { PrimeFeedbackQuestion } from '../../models';
import {
  QuestionType,
  BaseQuestion,
  Question,
  CourseEffectivenessQuestion,
  LikertQuestion,
  TextQuestion,
  NpsQuestion,
} from '../../models/FeedbackModel';
import { L1_QUALITATIVE, NPS, LIKEABILITY, SCALE_TEN } from '../../utils/constants';

function createBaseQuestion(question: PrimeFeedbackQuestion, type: QuestionType): BaseQuestion {
  return {
    id: question.questionId,
    questionText: question.localizedMetadata[0].name,
    translations: question.localizedMetadata.reduce((acc: Record<string, string>, curr) => {
      acc[curr.locale] = curr.name;
      return acc;
    }, {}),
    required: question.mandatory,
    type: type,
  };
}

export function mapQuestionType(question: PrimeFeedbackQuestion): Question | null {
  const questionType = question.questionType;

  switch (questionType) {
    case SCALE_TEN:
      return createBaseQuestion(
        question,
        QuestionType.COURSE_EFFECTIVENESS
      ) as CourseEffectivenessQuestion;

    case LIKEABILITY:
      return createBaseQuestion(question, QuestionType.LIKERT) as LikertQuestion;

    case L1_QUALITATIVE:
      return {
        ...createBaseQuestion(question, QuestionType.TEXT),
        maxLength: 500,
      } as TextQuestion;

    case NPS:
      return {
        ...createBaseQuestion(question, QuestionType.NPS),
        min: question.rangeStart,
        max: question.rangeEnd,
      } as NpsQuestion;
  }

  return null;
}

export function getPrimeFeedbackAnswer(
  userAnswers: Record<string, any>,
  questions: PrimeFeedbackQuestion[],
  locale: string
): PrimeFeedbackQuestion[] {
  const answeredQuestions: PrimeFeedbackQuestion[] = questions.map(question => {
    return {
      questionId: question.questionId,
      mandatory: question.mandatory,
      questionType: question.questionType,
      answer: userAnswers[question.questionId],
      userResponseLocale: locale.replace('-', '_'),
    } as PrimeFeedbackQuestion;
  });

  return answeredQuestions;
}
