import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { CourseEffectivenessQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import { Text } from "@react-spectrum/text";
interface CourseEffectivenessQuestionProps extends QuestionRendererProps {
  question: CourseEffectivenessQuestion;
  questionText: string;
}

export function CourseEffectivenessQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: CourseEffectivenessQuestionProps) {
  const max = 10;
  const min = 1;
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };
  return (
    <>
      <label id={question.id} lang={locale}>
        {questionText}
      </label>
      <Flex direction="row" alignItems={"center"}>
        <Text marginEnd={"size-160"}> {GetTranslation("feedback.text.notAtAllLikely")}</Text>
        <RadioGroup
          isDisabled={disabled}
          isRequired={true}
          aria-labelledby={question.id}
          aria-label={questionText}
          orientation="horizontal"
          onChange={handleAnswerChange}
        >
          {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(i => (
            <Radio UNSAFE_className={"nps_radio_button"} value={i + ""} key={i}>
              {i}
            </Radio>
          ))}
        </RadioGroup>
        <Text> {GetTranslation("feedback.text.extremelyLikely")}</Text>
      </Flex>
    </>
  );
}
