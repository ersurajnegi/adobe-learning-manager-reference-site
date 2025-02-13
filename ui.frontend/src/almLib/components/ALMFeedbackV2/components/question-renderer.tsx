import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";

import { NPSQuestionComponent } from "../components/nps-question";
import { TextQuestionComponent } from "../components/text-question";
import { LikertQuestionComponent } from "../components/likert-question";
import { CourseEffectivenessQuestionComponent } from "../components/course-effectiveness-question";

import { Flex } from "@react-spectrum/layout";
import { Text } from "@react-spectrum/text";
import {
  QuestionType,
  TextQuestion,
  NpsQuestion,
  LikertQuestion,
  CourseEffectivenessQuestion,
} from "../../../models/FeedbackModel";
import { GetTranslationsReplaced } from "../../../utils/translationService";

export function QuestionRenderer(props: QuestionRendererProps) {
  const { locale, onAnswerChange, question } = props;

  const questionText = question.translations[locale] || question.questionText;

  const _props = { questionText, onAnswerChange, locale, order: props.order };

  return (
    <div>
      <Flex direction="column" gap="size-100" marginBottom="size-300" marginTop="size-200">
        <Text UNSAFE_className="question-text">
          {GetTranslationsReplaced("feedback.text.question", { n: props.order }, false)}
        </Text>
        {question.type == QuestionType.TEXT && (
          <TextQuestionComponent {..._props} question={question as TextQuestion} />
        )}
        {question.type == QuestionType.NPS && (
          <NPSQuestionComponent {..._props} question={question as NpsQuestion} />
        )}
        {question.type == QuestionType.LIKERT && (
          <LikertQuestionComponent {..._props} question={question as LikertQuestion} />
        )}
        {question.type == QuestionType.COURSE_EFFECTIVENESS && (
          <CourseEffectivenessQuestionComponent
            {..._props}
            question={question as CourseEffectivenessQuestion}
          />
        )}
      </Flex>
    </div>
  );
}
