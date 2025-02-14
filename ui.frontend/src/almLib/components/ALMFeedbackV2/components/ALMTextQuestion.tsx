import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { TextArea } from "@react-spectrum/textfield";
import { TextQuestion } from "../../../models/FeedbackModel";

interface TextQuestionProps extends QuestionRendererProps {
  question: TextQuestion;
  questionText: string;
}

export function ALMTextQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: TextQuestionProps) {
  const { maxLength } = question;
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };
  return (
    <>
      <label id={question.id} lang={locale}>
        {questionText}
      </label>
      <TextArea
        height={"size-800"}
        width={"100%"}
        name={question.id}
        isRequired={question.required}
        aria-labelledby={question.id}
        aria-label={questionText}
        maxLength={maxLength}
        onChange={handleAnswerChange}
        isDisabled={disabled}
      />
    </>
  );
}
