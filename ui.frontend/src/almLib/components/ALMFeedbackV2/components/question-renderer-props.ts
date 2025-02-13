import { Question } from "../../../models/FeedbackModel";

export interface QuestionRendererProps {
  locale: string;
  question: Question;
  onAnswerChange: (questionId: string, answer: any) => void;
  disabled?: boolean;
  order: number;
}
