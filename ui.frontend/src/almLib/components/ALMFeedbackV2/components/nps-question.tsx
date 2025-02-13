import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { NpsQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import { Text } from "@react-spectrum/text";
import styles from "./index.module.css";
interface NPSQuestionProps extends QuestionRendererProps {
  question: NpsQuestion;
  questionText: string;
}

export function NPSQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: NPSQuestionProps) {
  const { max: max, min: min } = question;
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };
  return (
    <>
      <label id={question.id} lang={locale}>
        {questionText}
      </label>
      <Flex direction="row" alignItems={"center"}>
        <Text> {GetTranslation("feedback.text.notAtAllLikely")}</Text>
        <RadioGroup
          isDisabled={disabled}
          isRequired={question.required}
          aria-labelledby={question.id}
          aria-label={questionText}
          orientation="horizontal"
          onChange={handleAnswerChange}
        >
          {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(i => (
            <Radio UNSAFE_className={styles.nps_radio_button} value={i + ""} key={i}>
              {i}
            </Radio>
          ))}
        </RadioGroup>
        <Text marginStart={"size-150"}> {GetTranslation("feedback.text.extremelyLikely")}</Text>
      </Flex>
    </>
  );
}
