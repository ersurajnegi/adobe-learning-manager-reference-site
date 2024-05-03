import {
  KeyboardEventHandler,
  MouseEventHandler,
  useEffect,
  useMemo,
  useRef,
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
import { PrimeEvent } from "../../utils/widgets/common";
import { SendMessageToParent } from "../../utils/widgets/base/EventHandlingBase";
import {
  GetTranslation,
  getPreferredLocalizedMetadata,
} from "../../utils/translationService";
import styles from "./PrimeFeedback.module.css";
import { LEARNING_PROGRAM } from "../../utils/constants";
import { useFeedback } from "../../hooks/feedback/useFeedback";
import { GetPrimeEmitEventLinks } from "../../utils/global";
import PrimeFeedbackForm from "./PrimeFeedbackForm";
import CrossIcon from "../../assets/images/close_gray_normal.png";

const PrimeFeedbackDialog: React.FC<{
  training: PrimeLearningObject;
  userNotification: PrimeUserNotification;
  trainingInstanceId: string;
  closeFeedbackPopUp: () => void;
}> = ({
  training,
  userNotification,
  trainingInstanceId,
  closeFeedbackPopUp,
}) => {
  const { submitL1Feedback, closeL1Feedback, showError } = useFeedback();
  const { locale } = useIntl();
  const [enrolledInstance, setEnrolledInstance] =
    useState<PrimeLearningObjectInstance>();
  const [state, setState] = useState({
    loName: "",
    questions: [] as PrimeFeedbackQuestion[],
    likeabilityQuestionValues: [] as string[],
    scaleTenQuestionValues: [] as number[],
  });
  const [submitFeedback, setSubmitFeedback] = useState(false);
  const isLp = training.loType === LEARNING_PROGRAM;
  const connectedCallback = () => {
    const newEnrolledInstance = trainingInstanceId
      ? training.instances.find((i) => i.id === trainingInstanceId)
      : training.enrollment.loInstance;
    setEnrolledInstance(newEnrolledInstance);
    newEnrolledInstance &&
      launchL1Feedback(training, newEnrolledInstance.l1FeedbackInfo);
  };
  useEffect(() => {
    connectedCallback();
  }, [training, trainingInstanceId]);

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
    SendMessageToParent(
      { type: PrimeEvent.L1_FEEDBACK_DIALOG_LAUNCHED },
      GetPrimeEmitEventLinks()
    );
    const localizedData = getPreferredLocalizedMetadata(
      training.localizedMetadata,
      locale
    );
    const scaleTenQuestions: number[] = [];
    const name = localizedData.name;
    const questions = l1FeedbackInfo.questions;
    const likeabilityQuestionValues =
      "text.strongly.disagree,text.disagree,text.ok,text.agree,text.strongly.agree"
        .split(",")
        .map((item) => GetTranslation(item));
    for (let i = 1; i <= 10; i++) {
      scaleTenQuestions.push(i);
    }
    setState((prevState) => ({
      ...prevState,
      loName: name,
      questions: questions,
      likeabilityQuestionValues: likeabilityQuestionValues,
      scaleTenQuestionValues: scaleTenQuestions,
    }));
  };

  const handleSubmitButton = () => {
    submitL1Feedback(
      state.questions,
      state.scaleTenQuestionValues,
      state.likeabilityQuestionValues,
      userNotificationBody,
      userNotification
    );
  };
  const getHeaderDetails = () => {
    return (
      <div className={styles.feedback_header}>
        <h3
          className={styles.feedback_feedbackHeader}
          data-automationid="modal-heading"
        >
          <button
            aria-label={GetTranslation("text.closeFeedbackModal")}
            className={styles.feedback_close}
            onClick={closeFeedbackPopUp}
          >
            <img src={CrossIcon} alt="Close" />
          </button>
          <div>
            {isLp
              ? GetTranslation("text.programFeedback", true)
              : GetTranslation("heading.courseFeedback", true)}
          </div>
          <div className={styles.feedback_smallMarginTop}>
            <div className={styles.feedback_subtleText}>
              {isLp
                ? GetTranslation("header.program", true)
                : GetTranslation("text.course", true)}
              :{state.loName}
            </div>
          </div>
        </h3>
      </div>
    );
  };

  return (
    <div tabIndex={-1} className={styles.feedback_overlay}>
      <div className={styles.feedback_dialog} role="dialog" aria-modal="true">
        {getHeaderDetails()}
        <div className={styles.feedback_body}>
          {state.questions.map((questionItem, index) => (
            <PrimeFeedbackForm
              questionItem={questionItem}
              isMandatory={questionItem.mandatory}
              scaleTenQuestionValues={state.scaleTenQuestionValues}
              likeabilityQuestionValues={state.likeabilityQuestionValues}
              index={index}
              key={questionItem.id}
            />
          ))}
          {/* {showError ? (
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
          )} */}
        </div>
        {/* <div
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
        </div> */}
        {/* <div
          id="l1-fb-status-error"
          data-automationId="l1-fb-status-error"
          role="alert"
          aria-live="assertive"
          aria-label={GetTranslation("errMsg.L1feedback")}
          className="primelxp-alert primelxp-alert-danger primelxp-hidden"
        >
          <p aria-hidden="true">${GetTranslation("errMsg.L1feedback")}</p>
        </div> */}
        {/* <div className="primelxp-l1feedback-footer">
          {isMobile_lxpv ? "" : <div className="primelxp-tenCols"></div>} */}
        {/* Add mobile code  */}
        <div className={styles.feedback_l1feedback_footer}>
          <div className={styles.feedback_twoCols}>
            <button
              type="button"
              id="l1Feedback-submit"
              data-automationid="l1Feedback-submit"
              className={styles.feedback_doneButton}
              onClick={handleSubmitButton}
            >
              {GetTranslation("text.done")}
            </button>
          </div>
        </div>
        {/* </div> */}
      </div>
    </div>
  );
};

export default PrimeFeedbackDialog;
