import { useEffect, useState } from "react";
import {
  PrimeLearningObject,
  PrimeUserNotification,
} from "../../models/PrimeModels";
import PrimeFeedbackDialog from "./PrimeFeedbackDialog";
import { Prime, PrimeEvent } from "../../utils/widgets/common";
import { SendMessageToParent } from "../../utils/widgets/base/EventHandlingBase";
import { GetPrimeEmitEventLinks } from "../../utils/global";
import { useFeedback } from "../../hooks/feedback/useFeedback";
import { LEARNING_PROGRAM } from "../../utils/constants";

const PrimeFeedbackWrapper: React.FC<{
  trainingId: string;
  trainingInstanceId: string;
  playerLaunchTimeStamp: number;
}> = ({ trainingId, trainingInstanceId, playerLaunchTimeStamp }) => {
  const [notificationIds, setNotificationIds] = useState([] as string[]);
  const { fetchLo, orderedFeedbackLO, learningObject, loNotificationMap } =
    useFeedback();

  const connectedCallback = () => {
    fetchLo(trainingId, trainingInstanceId, playerLaunchTimeStamp);
    // document.addEventListener(
    //   PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED,
    //   onL1FeedbackClose
    // );
    // document.addEventListener(
    //   "PrimeEvent.MODAL_DIALOG_CLOSED",
    //   onModalClose_lxpv
    // );
  };
  const disconnectedCallback = () => {
    // document.removeEventListener(
    //   "PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED",
    //   onL1FeedbackClose
    // );
    // document.removeEventListener(
    //   "PrimeEvent.MODAL_DIALOG_CLOSED",
    //   onModalClose_lxpv
    // );
  };
  useEffect(() => {
    connectedCallback();
    return () => {
      disconnectedCallback();
    };
  }, []);

  const launchL1Feedback = () => {
    const learningObject = orderedFeedbackLO.shift();
    if (!learningObject) {
      return;
    }
    const userNotification =
      loNotificationMap.get(learningObject.id) || ({} as PrimeUserNotification);
    const feedbackContainer = document.createElement("div");
    feedbackContainer.id = "primeFeedbackContainer";
    feedbackContainer.style.zIndex = "100";
    feedbackContainer.setAttribute("tabindex", "-1");
    document.body.style.overflow = "hidden";
    document.body.appendChild(feedbackContainer);
    <PrimeFeedbackDialog
      training={learningObject}
      userNotification={userNotification}
      trainingInstanceId={trainingInstanceId}
    ></PrimeFeedbackDialog>;
  };
  const onL1FeedbackClose = (event: CustomEvent) => {
    const eventDetail = event.detail;
    const { parentLoId, notificationId } = eventDetail;

    if (notificationId && notificationId.length > 0) {
      setNotificationIds((prevIds) => [...prevIds, notificationId]);
    }
    if (
      orderedFeedbackLO.length > 0 &&
      parentLoId === learningObject?.id &&
      learningObject?.loType === LEARNING_PROGRAM
    ) {
      launchL1Feedback();
    } else {
      // onModalClose_lxpv();
    }
  };

  // function onModalClose() {
  //   SendMessageToParent(
  //     {
  //       type: PrimeEvent.L1_FEEDBACK_CLOSED,
  //       notificationIds: notificationIds,
  //     },
  //     GetPrimeEmitEventLinks()
  //   );
  //   // CloseL1Feedback();
  // }
  return <div></div>;
};
export default PrimeFeedbackWrapper;
