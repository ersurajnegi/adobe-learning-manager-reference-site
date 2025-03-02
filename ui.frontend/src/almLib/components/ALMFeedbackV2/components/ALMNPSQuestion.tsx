import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { NpsQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import { Text } from "@react-spectrum/text";
import styles from "./index.module.css";
import { useDeviceTypeContext } from "../../../contextProviders/DeviceContextProvider";
interface NPSQuestionProps extends QuestionRendererProps {
  question: NpsQuestion;
  questionText: string;
}

export function ALMNPSQuestionComponent({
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

  const isMobile = useDeviceTypeContext().isMobile;
  return (
    <>
      <label id={question.id} lang={locale}>
        {questionText}
      </label>
      <Flex direction={{ base: "column", M: "row" }} alignItems={{ base: "start", M: "center" }}>
        <Text> {GetTranslation("alm.feedback.text.notAtAllLikely")}</Text>
        <RadioGroup
          isDisabled={disabled}
          isRequired={question.required}
          aria-labelledby={question.id}
          aria-label={questionText}
          orientation={isMobile ? "vertical" : "horizontal"}
          onChange={handleAnswerChange}
        >
          {Array.from({ length: max - min + 1 }, (_, i) => i + min).map(i => (
            <Radio UNSAFE_className={styles.nps_radio_button} value={i + ""} key={i}>
              {i}
            </Radio>
          ))}
        </RadioGroup>
        <Text marginStart={"size-150"}> {GetTranslation("alm.feedback.text.extremelyLikely")}</Text>
      </Flex>
    </>
  );
}
