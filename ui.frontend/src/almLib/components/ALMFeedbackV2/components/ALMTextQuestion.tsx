import React from "react";
import { getErrorMessagehandler, QuestionRendererProps } from "./question-renderer-props";
import { TextArea } from "@react-spectrum/textfield";
import { TextQuestion, QuestionType } from "../../../models/FeedbackModel";
import styles from "./index.module.css";
import { GetTranslation } from "../../../utils/translationService";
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
      <label
        id={question.id}
        lang={locale}
        className={question.required ? styles.feedback_mandatory : ""}
      >
        {questionText}
      </label>
      <TextArea
        errorMessage={getErrorMessagehandler(QuestionType.TEXT)}
        UNSAFE_className={styles.alm_feedback_textarea}
        placeholder={GetTranslation("feedback.text.placeholder")}
        minHeight={100}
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
