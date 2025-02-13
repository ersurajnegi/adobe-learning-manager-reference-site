import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { LikertQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import styles from "./index.module.css";
interface LikertQuestionProps extends QuestionRendererProps {
  question: LikertQuestion;
  questionText: string;
}

export function LikertQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: LikertQuestionProps) {
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };

  const likertScale = React.useMemo(() => {
    return (
      <Flex direction="row" justifyContent="space-between">
        <RadioGroup
          isDisabled={disabled}
          isRequired={question.required}
          orientation="horizontal"
          labelPosition={"top"}
          aria-labelledby={question.id}
          onChange={handleAnswerChange}
        >
          <Radio UNSAFE_className={styles.radio_label} value="2">
            {GetTranslation("feedback.text.stronglyagree")}
          </Radio>
          <Radio marginStart={"size-400"} UNSAFE_className={styles.radio_label} value="1">
            {GetTranslation("feedback.text.agree")}
          </Radio>
          <Radio marginStart={"size-400"} UNSAFE_className={styles.radio_label} value="0">
            {GetTranslation("feedback.text.neutral")}
          </Radio>
          <Radio marginStart={"size-400"} UNSAFE_className={styles.radio_label} value="-1">
            {GetTranslation("feedback.text.disagree")}
          </Radio>
          <Radio marginStart={"size-400"} UNSAFE_className={styles.radio_label} value="-2">
            {GetTranslation("feedback.text.stronglydisagree")}
          </Radio>
        </RadioGroup>
      </Flex>
    );
  }, [onAnswerChange]);
  return (
    <>
      <label id={question.id} lang={locale}>
        {questionText}
      </label>
      {likertScale}
    </>
  );
}
