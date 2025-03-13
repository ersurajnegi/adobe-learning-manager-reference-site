import React from "react";
import { QuestionRendererProps } from "./question-renderer-props";
import { Flex } from "@react-spectrum/layout";
import { Radio, RadioGroup } from "@react-spectrum/radio";
import { LikertQuestion } from "../../../models/FeedbackModel";
import { GetTranslation } from "../../../utils/translationService";
import styles from "./index.module.css";
import { useDeviceTypeContext } from "../../../contextProviders/DeviceContextProvider";
interface LikertQuestionProps extends QuestionRendererProps {
  question: LikertQuestion;
  questionText: string;
}

export function ALMLikertQuestionComponent({
  question,
  questionText,
  onAnswerChange,
  locale,
  disabled,
}: LikertQuestionProps) {
  const handleAnswerChange = (value: string) => {
    onAnswerChange(question.id, value);
  };

  const isMobile = useDeviceTypeContext().isMobile;

  const likertScale = React.useMemo(() => {
    const radioLabelProps = {
      UNSAFE_className: isMobile ? "" : styles.radio_label,
      marginStart: isMobile ? "" : "size-400",
    };
    return (
      <Flex direction={{ base: "column", M: "row" }} alignItems={{ base: "start", M: "center" }}>
        <RadioGroup
          errorMessage={error => {
            if (error.isInvalid) {
              return GetTranslation("alm.feedback.text.likert.required");
            }
            return null;
          }}
          isDisabled={disabled}
          isRequired={question.required}
          orientation={isMobile ? "vertical" : "horizontal"}
          labelPosition={isMobile ? "side" : "top"}
          aria-labelledby={question.id}
          onChange={handleAnswerChange}
        >
          <Radio
            UNSAFE_className={isMobile ? "" : styles.radio_label}
            value={GetTranslation("text.strongly.agree")}
          >
            {GetTranslation("alm.feedback.text.stronglyagree")}
          </Radio>
          <Radio {...radioLabelProps} value={GetTranslation("text.agree")}>
            {GetTranslation("alm.feedback.text.agree")}
          </Radio>
          <Radio {...radioLabelProps} value={GetTranslation("text.ok")}>
            {GetTranslation("alm.feedback.text.neutral")}
          </Radio>
          <Radio {...radioLabelProps} value={GetTranslation("text.disagree")}>
            {GetTranslation("alm.feedback.text.disagree")}
          </Radio>
          <Radio {...radioLabelProps} value={GetTranslation("text.strongly.disagree")}>
            {GetTranslation("alm.feedback.text.stronglydisagree")}
          </Radio>
        </RadioGroup>
      </Flex>
    );
  }, [onAnswerChange]);
  return (
    <>
      <label
        id={question.id}
        lang={locale}
        className={question.required ? styles.feedback_mandatory : ""}
      >
        {questionText}
      </label>
      {likertScale}
    </>
  );
}
