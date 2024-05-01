import { useCallback, useEffect, useState } from "react";
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectInstanceEnrollment,
  PrimeUserNotification,
} from "../../models/PrimeModels";
import PrimeFeedbackDialog from "./PrimeFeedbackDialog";
import { Prime, PrimeEvent } from "../../utils/widgets/common";
import { SendMessageToParent } from "../../utils/widgets/base/EventHandlingBase";
import {
  GetPrimeEmitEventLinks,
  getALMObject,
  getWidgetConfig,
} from "../../utils/global";
import { useFeedback } from "../../hooks/feedback/useFeedback";
import { LEARNING_PROGRAM } from "../../utils/constants";
import { AlmModalDialog } from "../Common/AlmModalDialog";
import { QueryParams } from "../../utils/restAdapter";
import { GetTranslation } from "../../utils/translationService";
import styles from "./PrimeFeedback.module.css";
import { ALMLoader } from "../Common/ALMLoader";
import ReactDOM from "react-dom";

const PrimeFeedbackWrapper: React.FC<{
  trainingId: string;
  trainingInstanceId: string;
  playerLaunchTimeStamp: number;
}> = ({ trainingId, trainingInstanceId, playerLaunchTimeStamp }) => {
  const COURSE_L1_FEEDBACK_CHANNEL = "course::l1FeedbackPrompt";
  const LP_L1_FEEDBACK_CHANNEL = "learningProgram::l1Feedback";
  const [notificationIds, setNotificationIds] = useState([] as string[]);
  const [learningObject, setLearningObject] = useState<PrimeLearningObject>();
  const [enrolledInstance, setEnrolledInstance] =
    useState<PrimeLearningObjectInstance>();
  const [progressPercent, setProgressPercent] = useState(0);
  const [enrollment, setEnrollment] =
    useState<PrimeLearningObjectInstanceEnrollment>();
  const [notificationsReceived, setNotificationsReceived] = useState(false);
  const [numRetries, setNumRetries] = useState(0);
  const [loNotificationMap, setLoNotificationMap] = useState<
    Map<string, PrimeUserNotification>
  >(new Map());
  const [orderedFeedbackLO, setOrderedFeedbackLO] = useState(
    [] as PrimeLearningObject[]
  );
  const [generatingFeedback, setGeneratingFeedback] = useState(false);
  const [isFeedbackTakingLonger, setIsFeedbackTakingLonger] = useState(false);
  const [launchFeedbackDialog, setLaunchFeedbackDialog] = useState(false);
  const { fetchCurrentLo, getFilteredNotificationForFeedback } = useFeedback();
  const feedbackTitle = GetTranslation("text.feedbackRequest");
  const getFeedbackEnabledSubLOs_lxpv = (
    playerLaunchTimeStamp: number,
    subLOs: PrimeLearningObject[]
  ) => {
    const playerLaunchTimeStampValue =
      playerLaunchTimeStamp || getALMObject().playerLaunchTimeStamp || 0;
    return subLOs.filter((subLo) => {
      return (
        subLo.enrollment.progressPercent === 100 &&
        new Date(subLo.enrollment.dateCompleted).getTime() >
          playerLaunchTimeStampValue &&
        subLo.enrollment.loInstance.l1FeedbackInfo &&
        subLo.enrollment.loInstance.l1FeedbackInfo.showAutomatically
      );
    });
  };
  const connectedCallback = () => {
    fetchLoDetails();
    document.addEventListener(
      PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED,
      onL1FeedbackClose
    );
    // document.addEventListener(
    //   "PrimeEvent.MODAL_DIALOG_CLOSED",
    //   onModalClose_lxpv
    // );
  };
  const disconnectedCallback = () => {
    document.removeEventListener(
      "PrimeEvent.L1_FEEDBACK_DIALOG_CLOSED",
      onL1FeedbackClose
    );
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

  const modalDialogBody = (
    showLoader: boolean,
    text1: string,
    text2: string
  ) => {
    return (
      <div>
        {text1}
        <br />
        <br />
        {text2}
        {showLoader && (
          <div className={styles.modalLoader}>
            <ALMLoader />
          </div>
        )}
      </div>
    );
  };

  const openAlmModalDialog = (
    showCrossButton: boolean,
    showCloseButton: boolean,
    body: any
  ) => {
    const primeModalDialogContainer = document.createElement("div");
    primeModalDialogContainer.id = "primeModalDialogContainer";
    primeModalDialogContainer.style.zIndex = "100";
    document.body.style.overflow = "hidden";
    document.body.appendChild(primeModalDialogContainer);
    const modalContainer =
      document.getElementById("primeModalDialogContainer") ??
      document.createElement("div");
    return ReactDOM.createPortal(
      <AlmModalDialog
        title={feedbackTitle}
        showCrossButton={showCrossButton}
        showCloseButton={showCloseButton}
        body={body}
      />,
      modalContainer
    );
  };

  const fetchLoDetails = async () => {
    const notificationParams: QueryParams = {};
    notificationParams["userSelectedChannels"] = COURSE_L1_FEEDBACK_CHANNEL;
    const learningObject = await fetchCurrentLo(trainingId);
    setLearningObject(learningObject);
    const enrolledInstance = trainingInstanceId
      ? (learningObject.instances || []).find(
          (instance) => instance.id === trainingInstanceId
        )
      : learningObject.enrollment.loInstance;
    setEnrolledInstance(enrolledInstance);
    const enrollment = enrolledInstance?.enrollment
      ? enrolledInstance.enrollment
      : learningObject.enrollment;
    setEnrollment(enrollment);
    setProgressPercent(enrollment.progressPercent);
    if (
      learningObject.loType === LEARNING_PROGRAM &&
      progressPercent != 100 &&
      enrolledInstance?.enabledL1FeedbackForEachCourse
    ) {
      const feedbackEnabledSubLOs = getFeedbackEnabledSubLOs_lxpv(
        playerLaunchTimeStamp,
        learningObject.subLOs
      );
      await getNotificationsForLOs(feedbackEnabledSubLOs, notificationParams);
      return;
    }
    const l1FeedbackInfo = enrolledInstance?.l1FeedbackInfo;
    let feedbackEnabledSubLos: PrimeLearningObject[] = [];
    if (learningObject.loType == LEARNING_PROGRAM) {
      notificationParams["userSelectedChannels"] = LP_L1_FEEDBACK_CHANNEL;
    }
    if (enrolledInstance && enrolledInstance.enabledL1FeedbackForEachCourse) {
      notificationParams[
        "userSelectedChannels"
      ] = `${LP_L1_FEEDBACK_CHANNEL},${COURSE_L1_FEEDBACK_CHANNEL}`;
      const subLOs = learningObject.subLOs;
      feedbackEnabledSubLos = getFeedbackEnabledSubLOs_lxpv(
        playerLaunchTimeStamp,
        subLOs
      );
    }
    if (l1FeedbackInfo && l1FeedbackInfo.showAutomatically) {
      feedbackEnabledSubLos = [learningObject, ...feedbackEnabledSubLos];
    }
    if (getWidgetConfig().emitL1FeedbackLaunchEvent) {
      SendMessageToParent(
        {
          type: PrimeEvent.HANDLE_L1_FEEDBACK,
          loId: learningObject.id,
          loType: learningObject.loType,
        },
        GetPrimeEmitEventLinks()
      );
    } else {
      await getNotificationsForLOs(feedbackEnabledSubLos, notificationParams);
    }
    return;
  };
  const getNotificationsForLOs = async (
    learningObjects: PrimeLearningObject[],
    notificationParams: QueryParams
  ) => {
    setNotificationsReceived(false);
    setNumRetries(0);
    if (learningObjects.length === 0) {
      // onModalClose();
      return;
    }
    SendMessageToParent(
      { type: PrimeEvent.L1_FEEDBACK_LAUNCHED },
      GetPrimeEmitEventLinks()
    );

    setGeneratingFeedback(true);
    await getAndRetryNotificationsForLOs(learningObjects, notificationParams);
    console.log("Setting interval for LO");

    if (notificationsReceived || loNotificationMap.size >= 10) {
      setGeneratingFeedback(false);
      setLaunchFeedbackDialog(true);
      return;
    }
    const interval = setInterval(async () => {
      if (numRetries === 2) {
        clearInterval(interval);
        setGeneratingFeedback(false);
        console.log("Max retries done interval for LO");
        setNumRetries(0);

        if (loNotificationMap.size > 0) {
          setLaunchFeedbackDialog(true);
          return;
        }
        setGeneratingFeedback(false);
        setIsFeedbackTakingLonger(true);
      } else {
        setNumRetries(numRetries + 1);
        await getAndRetryNotificationsForLOs(
          learningObjects,
          notificationParams
        );

        if (notificationsReceived || loNotificationMap.size >= 10) {
          clearInterval(interval);
          setGeneratingFeedback(false);
          setLaunchFeedbackDialog(true);
          return;
        }
      }
    }, 3000);
  };
  const getAndRetryNotificationsForLOs = async (
    learningObjects: PrimeLearningObject[],
    notificationParams: QueryParams
  ) => {
    if (notificationsReceived || loNotificationMap.size >= 10) {
      return;
    }
    const notifications = await getFilteredNotificationForFeedback(
      notificationParams
    );
    let allNotificationsReceived = true;
    setOrderedFeedbackLO([]);

    learningObjects.forEach((lo: PrimeLearningObject) => {
      const filteredNotification = notifications.filter((notification) => {
        return notification.modelIds.indexOf(lo.id) !== -1;
      });

      if (filteredNotification.length > 0) {
        filteredNotification.forEach((filterNotif) => {
          if (!filterNotif.actionTaken) {
            setLoNotificationMap((prevMap) => prevMap.set(lo.id, filterNotif));
            setOrderedFeedbackLO((prevLOs) => [...prevLOs, lo]);
          }
        });
      } else {
        allNotificationsReceived = false;
      }
    });
    if (allNotificationsReceived) {
      setNotificationsReceived(true);
    }
  };

  const launchL1Feedback = () => {
    const learningObject = orderedFeedbackLO.shift();
    if (!learningObject) {
      return;
    }
    const userNotification =
      loNotificationMap.get(learningObject.id) || ({} as PrimeUserNotification);
    // const feedbackContainer = document.createElement("div");
    // feedbackContainer.id = "primeFeedbackContainer";
    // feedbackContainer.style.zIndex = "100";
    // feedbackContainer.setAttribute("tabindex", "-1");
    // document.body.style.overflow = "hidden";
    // document.body.appendChild(feedbackContainer);
    return (
      <PrimeFeedbackDialog
        training={learningObject}
        userNotification={userNotification}
        trainingInstanceId={trainingInstanceId}
      ></PrimeFeedbackDialog>
    );
  };
  const onL1FeedbackClose = (event: any) => {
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
      setLaunchFeedbackDialog(true);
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
  return (
    <>
      {generatingFeedback &&
        openAlmModalDialog(
          false,
          false,
          modalDialogBody(
            true,
            GetTranslation("text.provideFeedback"),
            GetTranslation("text.generatingFeedback")
          )
        )}
      {isFeedbackTakingLonger &&
        openAlmModalDialog(
          true,
          true,
          modalDialogBody(
            false,
            GetTranslation("text.feedbackTakingLonger"),
            GetTranslation("text.sendNotification")
          )
        )}
      {launchFeedbackDialog && launchL1Feedback()}
    </>
  );
};
export default PrimeFeedbackWrapper;
