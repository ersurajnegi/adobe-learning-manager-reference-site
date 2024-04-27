import {
  KeyboardEventHandler,
  MouseEventHandler,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useIntl } from "react-intl";
import {
  PrimeFeedbackInfo,
  PrimeFeedbackQuestion,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeUserNotification,
} from "../../models";
import { Prime, PrimeEvent } from "../../utils/widgets/common";
import {
  GetDefaultEventTarget,
  PrimeDispatchEvent,
} from "../../utils/widgets/base/EventHandlingBase";
import {
  GetTranslation,
  GetTranslationReplaced,
  getPreferredLocalizedMetadata,
} from "../../utils/translationService";
import styles from "./PrimeFeedback.module.css";
import {
  LEARNING_PROGRAM,
  LIKEABILITY,
  SCALE_TEN,
} from "../../utils/constants";
import { useFeedback } from "../../hooks/feedback/useFeedback";
import { assignUniqueKeysToParts } from "react-intl/src/utils";

const PrimeFeedbackDialog: React.FC<{
  training: PrimeLearningObject;
  userNotification: PrimeUserNotification;
  trainingInstanceId: string;
}> = ({ training, userNotification, trainingInstanceId }) => {
  const { submitL1Feedback, closeL1Feedback, showError } = useFeedback();
  const { locale } = useIntl();
  const [enrolledInstance, setEnrolledInstance] =
    useState<PrimeLearningObjectInstance>();
  const [loName, setLoName] = useState("");
  const [questions, setQuestions] = useState([] as PrimeFeedbackQuestion[]);
  const [likeabilityQuestionValues, setLikeabilityQuestionValues] = useState(
    [] as string[]
  );
  const [scaleTenQuestionValues, setScaleTenQuestionValues] = useState(
    [] as number[]
  );
  const [submitFeedback, setSubmitFeedback] = useState(false);
  useEffect(() => {
    const newEnrolledInstance = trainingInstanceId
      ? training.instances.find((i) => i.id === trainingInstanceId)
      : training.enrollment.loInstance;

    setEnrolledInstance(newEnrolledInstance);
  }, [training, trainingInstanceId]);
  useEffect(() => {
    if (enrolledInstance) {
      launchL1Feedback(training, enrolledInstance.l1FeedbackInfo);
    }
  }, [enrolledInstance, training]);

  const userNotificationBody = useMemo(() => {
    let userNotificationData: PrimeUserNotification =
      {} as PrimeUserNotification;
    userNotificationData.channel = userNotification.channel;
    userNotificationData.modelIds = userNotification.modelIds;
    userNotification.dateCreated = userNotification.dateCreated;
    userNotification.actionTaken = true;
    userNotification.message = userNotification.message;
    userNotification.modelNames = userNotification.modelNames;
    userNotification.modelTypes = userNotification.modelTypes;
    userNotification.read = userNotification.read;
    userNotification.role = userNotification.role;
    const notificationData: any = {};
    notificationData["id"] = userNotification.id;
    notificationData["type"] = "userNotification";
    notificationData["attributes"] = userNotification;
    const requestBody: any = {};
    requestBody["data"] = notificationData;
    return requestBody;
  }, [userNotification]);

  const launchL1Feedback = (
    training: PrimeLearningObject,
    l1FeedbackInfo: PrimeFeedbackInfo
  ) => {
    PrimeDispatchEvent(
      GetDefaultEventTarget(),
      PrimeEvent.L1_FEEDBACK_DIALOG_LAUNCHED,
      false
    );
    const localizedData = getPreferredLocalizedMetadata(
      training.localizedMetadata,
      locale
    );
    setLoName(localizedData.name);
    setQuestions(l1FeedbackInfo.questions);
    setLikeabilityQuestionValues(
      "text.strongly.disagree,text.disagree,text.ok,text.agree,text.strongly.agree"
        .split(",")
        .map((item) => GetTranslation(item))
    );
    const scaleTenQuestionValues = [];
    for (let i = 1; i <= 10; i++) {
      scaleTenQuestionValues.push(i);
    }
    setScaleTenQuestionValues(scaleTenQuestionValues);
  };

  const closeL1FeedbackPopUp: MouseEventHandler<HTMLButtonElement> = (
    event
  ) => {
    const feedbackContainer = document.getElementById("primeFeedbackContainer");
    if (feedbackContainer) {
      feedbackContainer.style.display = "none";
      feedbackContainer.remove();
      const eventDetail = {
        parentLoId: training.id,
        notificationId: "",
      };
      if (userNotification.id && userNotification.id.length > 0) {
        eventDetail.notificationId = userNotification.id;
      }
      document.body.style.overflow = "";
      document.body.style.overflowX = "hidden";
    }
  };
  const countChar: KeyboardEventHandler<HTMLTextAreaElement> = (e) => {
    const eventTarget = e.target as HTMLTextAreaElement;
    const id = eventTarget?.id;
    const textAreaElement = document.getElementById(id) as HTMLTextAreaElement;
    if (!textAreaElement) return;
    const len = Math.min(textAreaElement.value.length, 500);
    const divElement = document.getElementById(
      `${id}-charCount`
    ) as HTMLDivElement;
    if (divElement) {
      divElement.innerText = GetTranslationReplaced(
        "text.numCharsLeft",
        (500 - len).toString()
      );
    }
  };
  const handleSubmitButton = () => {
    submitL1Feedback(
      questions,
      scaleTenQuestionValues,
      likeabilityQuestionValues,
      userNotificationBody,
      userNotification
    );
  };
  return (
    <div tabIndex={-1} className={styles.feedback_overlay}>
      <div className={styles.feedback_dialog} role="dialog" aria-modal="true">
        <div className={styles.feedback_header}>
          <h3
            className={styles.feedback_feedbackHeader}
            data-automationId="modal-heading"
          >
            <button
              aria-label={GetTranslation("text.closeFeedbackModal")}
              className={styles.feedback_close}
              onClick={closeL1FeedbackPopUp}
            ></button>
            {training.loType == LEARNING_PROGRAM ? (
              <>
                <div>{GetTranslation("text.programFeedback", true)}</div>
                <div className={styles.feedback_smallMarginTop}>
                  <div className={styles.feedback_subtleText}>
                    {GetTranslation("header.program", true)}:{loName}
                  </div>
                </div>
              </>
            ) : (
              <>
                <div>{GetTranslation("heading.courseFeedback", true)}</div>
                <div className={styles.feedback_smallMarginTop}>
                  <div className={styles.feedback_subtleText}>
                    {GetTranslation("text.course", true)}:{loName}
                  </div>
                </div>
              </>
            )}
          </h3>
        </div>
        <div className={styles.feedback_body}>
          {questions.map((questionItem, index) => {
            let questionText = questionItem.localizedMetadata.find(
              (text) => text.locale == "en_US"
            )?.name;
            if (!questionText) {
              questionText = questionItem.localizedMetadata.find(
                (text) => text.locale == "en-US"
              )?.name;
            }
            <div
              className={`${styles.feedback_l1_question} ${
                questionItem.mandatory ? styles.feedback_mandatory : ""
              }`}
            >
              $
              {GetTranslationReplaced(
                "text.sNo.fullstop",
                (index + 1).toString()
              )}
              <span>
                <label data-automationId="${questionText}-isMandatory-true">
                  {questionText}
                </label>
              </span>
            </div>;
            <div
              className={`${styles.feedback_l1_answer} ${styles.feedback_clearfix}`}
            >
              {questionItem.questionType == SCALE_TEN ? (
                <>
                  <div className={styles.feedback_l1_rating}>
                    <span
                      className={`${styles.feedback_leftAligned} ${styles.feedback_l1_rating_text} ${styles.feedback_subtleText}`}
                    >
                      {GetTranslation("text.notAtAllLikely")}
                    </span>
                    <span
                      className={`${styles.feedback_rightAligned} ${styles.feedback_l1_rating_text} ${styles.feedback_subtleText}`}
                    >
                      {GetTranslation("text.extremelyLikely")}
                    </span>
                  </div>
                  <form className={styles.feedback_leftAligned}>
                    <div className={styles.feedback_l1_radio_buttons_group}>
                      {scaleTenQuestionValues.map((item, index) => {
                        return (
                          <span
                            className={
                              styles.feedback_l1_radio_button_container
                            }
                          >
                            <label className={styles.feedback_radioLabel}>
                              <input
                                className={styles.feedback_input_radio}
                                type="radio"
                                name={questionItem.questionId}
                                id={`${questionItem.questionType}-${questionItem.questionId}-${index}`}
                                data-automationId={`${questionItem.questionType}-${questionItem.questionId}-${index}`}
                                value={item}
                              />

                              <label
                                className={styles.feedback_radio}
                                htmlFor="${questionItem.questionType}-${questionItem.questionId}-${index}"
                              ></label>
                            </label>
                            <span>{item}</span>
                          </span>
                        );
                      })}
                    </div>
                  </form>
                  <span
                    className={`${styles.feedback_leftAligned} ${styles.feedback_l1_rating_text} ${styles.feedback_subtleText} ${styles.feedback_rating_bottom} ${styles.feedback_mobile_only}`}
                  >
                    {GetTranslation("text.extremelyLikely")}
                  </span>
                </>
              ) : questionItem.questionType == LIKEABILITY ? (
                <form>
                  <div className={styles.feedback_l1_radio_buttons_group}>
                    {likeabilityQuestionValues.map((item, index) => {
                      <span
                        className={styles.feedback_l1_radio_button_container}
                      >
                        <label className={styles.feedback_radioLabel}>
                          <input
                            className={styles.feedback_input_radio}
                            type="radio"
                            aria-label={item}
                            name={questionItem.questionId}
                            id="${questionItem.questionType}-${questionItem.questionId}-${index}"
                            data-automationId="${questionItem.questionType}-${questionItem.questionId}-${index}"
                            value={item}
                          />
                          <label
                            className={styles.feedback_radio}
                            htmlFor="${questionItem.questionType}-${questionItem.questionId}-${index}"
                          ></label>
                           ̰
                        </label>
                        <span>{item}</span>
                      </span>;
                    })}
                  </div>
                </form>
              ) : (
                <div className={styles.feedback_textAreaContainer}>
                  <textarea
                    id={questionItem.questionId}
                    data-automationId={questionItem.questionId}
                    className={styles.feedback_textArea}
                    maxLength={500}
                    onKeyUp={countChar}
                  ></textarea>
                  <div
                    className={styles.feedback_subtleText}
                    id="${questionItem.questionId}-charCount"
                    data-automationId="${questionItem.questionId}-charCount"
                  >
                    {GetTranslationReplaced("text.numCharsLeft", "500")}
                  </div>
                </div>
              )}
            </div>;
          })}
          {showError ? (
            <div>
              <span>
                <label
                  role="alert"
                  id="l1-fb-error-msg"
                  aria-live="assertive"
                  aria-label={GetTranslation("text.mandatory.question.error")}
                  className={styles.feedback_errorMsg_label}
                >
                  {GetTranslation("text.mandatory.question.error")}
                </label>
              </span>
            </div>
          ) : (
            ""
          )}
        </div>
        <div
          id="l1-fb-status-success"
          data-automationId="l1-fb-status-success"
          role="alert"
          aria-live="assertive"
          aria-label={GetTranslation("succMsg.L1Feedback.submitted")}
          className="primelxp-alert primelxp-alert-success primelxp-hidden"
        >
          <p aria-hidden="true">
            {GetTranslation("succMsg.L1Feedback.submitted")}
          </p>
        </div>
        <div
          id="l1-fb-status-error"
          data-automationId="l1-fb-status-error"
          role="alert"
          aria-live="assertive"
          aria-label={GetTranslation("errMsg.L1feedback")}
          className="primelxp-alert primelxp-alert-danger primelxp-hidden"
        >
          <p aria-hidden="true">${GetTranslation("errMsg.L1feedback")}</p>
        </div>
        {/* <div className="primelxp-l1feedback-footer">
          {isMobile_lxpv ? "" : <div className="primelxp-tenCols"></div>} */}
        {/* Add mobile code  */}
        <div className={styles.feedback_twoCols}>
          <button
            type="button"
            id="l1Feedback-submit"
            data-automationId="l1Feedback-submit"
            className="primelxp-doneButton"
            onClick={handleSubmitButton}
          >
            {GetTranslation("text.done")}
          </button>
        </div>
        {/* </div> */}
      </div>
    </div>
  );
};

export default PrimeFeedbackDialog;
