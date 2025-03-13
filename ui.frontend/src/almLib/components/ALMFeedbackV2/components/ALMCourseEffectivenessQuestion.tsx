import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { CourseEffectivenessQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import { Text } from "@react-spectrum/text";
import { useDeviceTypeContext } from "../../../contextProviders/DeviceContextProvider";
import styles from "./index.module.css";
interface CourseEffectivenessQuestionProps extends QuestionRendererProps {
  question: CourseEffectivenessQuestion;
  questionText: string;
}

const MAX = 10;
const MIN = 1;

export function ALMCourseEffectivenessQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: CourseEffectivenessQuestionProps) {
  const isMobile = useDeviceTypeContext().isMobile;
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };

  return (
    <>
      <label id={question.id} lang={locale} className={styles.feedback_mandatory}>
        {questionText}
      </label>
      <Flex direction={{ base: "column", M: "row" }} alignItems={{ base: "start", M: "center" }}>
        <Text marginEnd={"size-160"}> {GetTranslation("alm.feedback.text.notAtAllLikely")}</Text>
        <RadioGroup
          isDisabled={disabled}
          isRequired={true}
          aria-labelledby={question.id}
          aria-label={questionText}
          orientation={isMobile ? "vertical" : "horizontal"}
          onChange={handleAnswerChange}
          errorMessage={error => {
            if (error.isInvalid) {
              return GetTranslation("alm.feedback.text.likert.required");
            }
            return null;
          }}
        >
          {Array.from({ length: MAX - MIN + 1 }, (_, i) => i + MIN).map(i => (
            <Radio UNSAFE_className={"nps_radio_button"} value={i + ""} key={i}>
              {i}
            </Radio>
          ))}
        </RadioGroup>
        <Text> {GetTranslation("alm.feedback.text.extremelyLikely")}</Text>
      </Flex>
    </>
  );
}
