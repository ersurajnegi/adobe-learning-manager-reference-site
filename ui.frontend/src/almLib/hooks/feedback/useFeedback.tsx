import { useState } from "react";
import {
  PrimeFeedbackQuestion,
  PrimeLearningObject,
  PrimeUserNotification,
  PrimeLearningObjectInstance,
  PrimeLearningObjectInstanceEnrollment,
  PrimeFeedbackInfo,
} from "../../models";
import {
  GetPrimeEmitEventLinks,
  getALMConfig,
  getALMObject,
  getWidgetConfig,
} from "../../utils/global";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { GetTranslation } from "../../utils/translationService";
import { SendMessageToParent } from "../../utils/widgets/base/EventHandlingBase";
import { PrimeEvent, WidgetTypeNew, Widget } from "../../utils/widgets/common";
import { useNotifications } from "../notifications/useNotifications";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import {
  L1_QUALITATIVE,
  LEARNING_PROGRAM,
  LIKEABILITY,
  SCALE_TEN,
} from "../../utils/constants";
// import { onModalClose } from "../../components/ALMFeedback/PrimeFeedbackWrapper";
const { fetchNotifications, updateNotification } = useNotifications();

export const useFeedback = (widget?: Widget) => {
  const COURSE_L1_FEEDBACK_CHANNEL = "course::l1FeedbackPrompt";
  const LP_L1_FEEDBACK_CHANNEL = "learningProgram::l1Feedback";
  const baseApiUrl = getALMConfig().primeApiURL;
  const [notificationsReceived, setNotificationsReceived] = useState(false);
  const [numRetries, setNumRetries] = useState(0);
  const [loNotificationMap, setLoNotificationMap] = useState<
    Map<string, PrimeUserNotification>
  >(new Map());
  const [allNotificationsReceived, setAllNotificationsReceived] =
    useState(false);
  const [orderedFeedbackLO, setOrderedFeedbackLO] = useState(
    [] as PrimeLearningObject[]
  );
  const [learningObject, setLearningObject] = useState<PrimeLearningObject>();
  const [progressPercent, setProgressPercent] = useState(0);
  const [showError, setShowError] = useState(false);
  const [enrollment, setEnrollment] =
    useState<PrimeLearningObjectInstanceEnrollment>();
  const [enrolledInstance, setEnrolledInstance] =
    useState<PrimeLearningObjectInstance>();
  const [closeL1Feedback, setCloseL1Feedback] = useState(false);
  const showL1Feedback = widget?.attributes?.showL1Feedback;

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

  const getNotificationsForLos = (
    learningObjects: PrimeLearningObject[],
    notificationParams: QueryParams
  ) => {
    setNotificationsReceived(false);
    setNumRetries(0);
    if (learningObjects.length === 0) {
      //   onModalClose;
      return;
    }
    SendMessageToParent(
      { type: PrimeEvent.L1_FEEDBACK_LAUNCHED },
      GetPrimeEmitEventLinks()
    );
    // showFeedbackLoader(
    //   true,
    //   false,
    //   false,
    //   GetTranslation("text.provideFeedback"),
    //   GetTranslation("text.generatingFeedback")
    // );
    getAndRetryNotificationsForLOs(learningObjects, notificationParams);
    console.log("Setting interval for lo");
    if (notificationsReceived || loNotificationMap.size >= 10) {
      //   hideFeedbackLoader();
      //   launchL1FeedbackDialog();
      return;
    }
    const interval = setInterval(async () => {
      if (numRetries == 2) {
        clearInterval(interval);
        //   hideFeedbackLoader();
        console.log("Max retries done interval for lo");
        setNumRetries(0);

        if (loNotificationMap.size > 0) {
          //launchL1FeedbackDialog();
          return;
        }
        //   showFeedbackLoader(
        //     false,
        //     true,
        //     true,
        //     GetTranslation("text.feedbackTakingLonger"),
        //     GetTranslation("text.sendNotification")
        //   );
      } else {
        setNumRetries((prevNumRetries) => prevNumRetries + 1);
        await getAndRetryNotificationsForLOs(
          learningObjects,
          notificationParams
        );
        if (notificationsReceived || loNotificationMap.size >= 10) {
          clearInterval(interval);
          //   hideFeedbackLoader();
          //   launchL1FeedbackDialog();
          return;
        }
      }
    }, 3000);
  };

  const getAndRetryNotificationsForLOs = (
    learningObjects: PrimeLearningObject[],
    notificationParams: QueryParams
  ) => {
    if (notificationsReceived || loNotificationMap.size >= 10) {
      return;
    }
    const updatedLoNotificationMap = new Map(loNotificationMap);
    const orderedFeedbackLO_lxpv = [] as PrimeLearningObject[];
    fetchNotifications().then((notificationResponse) => {
      const parsedNotificationResponse = JsonApiParse(notificationResponse);
      const notifications = parsedNotificationResponse.userNotificationList;
      setAllNotificationsReceived(true);
      setOrderedFeedbackLO([]);
      learningObjects.forEach((lo) => {
        const filteredNotification = notifications.filter((notification) => {
          return notification.modelIds.indexOf(lo.id) != -1;
        });
        if (filteredNotification) {
          filteredNotification.map((filterNotif) => {
            if (!filterNotif.actionTaken) {
              updatedLoNotificationMap.set(lo.id, filterNotif);
              orderedFeedbackLO_lxpv.push(lo);
            }
          });
        } else {
          setAllNotificationsReceived(false);
        }
      });
      if (allNotificationsReceived) {
        setNotificationsReceived(true);
      }
      setLoNotificationMap(updatedLoNotificationMap);
      setOrderedFeedbackLO(orderedFeedbackLO_lxpv);
    });
  };

  const fetchLo = async (
    trainingId: string,
    trainingInstanceId: string,
    playerLaunchTimeStamp: number
  ) => {
    const params: QueryParams = {};
    params["include"] =
      "subLOs.enrollment.loInstance.l1FeedbackInfo,enrollment.loInstance.l1FeedbackInfo,instances.enrollment.loInstance.l1FeedbackInfo";
    const notificationParams: QueryParams = {};
    notificationParams["userSelectedChannels"] = COURSE_L1_FEEDBACK_CHANNEL;

    const response = await RestAdapter.get({
      url: `${baseApiUrl}/learningObjects/${trainingId}`,
      params: params,
    }).catch((e) => {
      if (e.status == 400) {
        // showFlyoverNotification(
        //   GetTranslation("text.feedbackErrorMessage"),
        //   FlyoverNotficationStatus.ERROR
        // );
        // onModalClose;
      }
    });
    const parsedResponse = JsonApiParse(response);
    const learningObject = parsedResponse.learningObject;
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
      await getNotificationsForLos(feedbackEnabledSubLOs, notificationParams);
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
      const subLOs = parsedResponse.learningObject.subLOs;
      feedbackEnabledSubLos = getFeedbackEnabledSubLOs_lxpv(
        playerLaunchTimeStamp,
        subLOs
      );
    }
    if (
      l1FeedbackInfo &&
      (l1FeedbackInfo.showAutomatically || showL1Feedback)
    ) {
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
      await getNotificationsForLos(feedbackEnabledSubLos, notificationParams);
    }
    return;
  };

  const submitL1Feedback = async (
    questions: PrimeFeedbackQuestion[],
    scaleTenQuestionValues: number[],
    likeabilityQuestionValues: string[],
    userNotificationBody: PrimeUserNotification,
    userNotification: PrimeUserNotification
  ) => {
    setShowError(false);
    let score = 0;
    const answeredQuestions: PrimeFeedbackQuestion[] = [];
    questions.forEach((question: PrimeFeedbackQuestion) => {
      const questionId = `${question.questionType}-${question.questionId}`;
      const isMandatory = question.mandatory;
      const questionType = question.questionType;
      let answer = "";
      const answeredQuestion: PrimeFeedbackQuestion = {
        id: "",
        _transient: null,
        answer: "",
        mandatory: false,
        questionId: "",
        questionType: "",
        localizedMetadata: [],
        userResponseLocale: "",
      };

      if (questionType === SCALE_TEN) {
        for (let i = 0; i < scaleTenQuestionValues.length; i++) {
          const inputElement = document.getElementById(
            `${questionId}-${i}`
          ) as HTMLInputElement;
          if (inputElement && inputElement.checked) {
            answer = inputElement.value;
            score = parseInt(answer) * 10;
          }
        }
      } else if (questionType === LIKEABILITY) {
        for (let i = 0; i < likeabilityQuestionValues.length; i++) {
          const inputElement = document.getElementById(
            `${questionId}-${i}`
          ) as HTMLInputElement;
          if (inputElement && inputElement.checked) {
            answer = inputElement.value;
          }
        }
      } else if (questionType === L1_QUALITATIVE) {
        const textAreaElement = document.getElementById(
          questionId
        ) as HTMLTextAreaElement;
        const answerText = textAreaElement.value;
        if (answerText && answerText.length > 0) {
          answer = answerText;
        }
      }
      if (isMandatory && answer.length === 0) {
        setShowError(false);
      }
      answeredQuestion.answer = answer;
      answeredQuestion.questionId = question.questionId;
      answeredQuestion.mandatory = isMandatory;
      answeredQuestion.questionType = questionType;
      // answeredQuestion.userResponseLocale = GetUserLocale().replace("-", "_");
      if (answer.length > 0) {
        answeredQuestions.push(answeredQuestion);
      }
    });
    if (showError) {
      return;
    }
    document.getElementById("l1Feedback-submit")!.style.display = "none";
    const feedbackInfo: PrimeFeedbackInfo = {
      id: "",
      _transient: null,
      score: 0,
      showAutomatically: false,
      type: "",
      questions: [],
    };
    feedbackInfo.showAutomatically =
      enrollment?.loInstance.l1FeedbackInfo.showAutomatically || false;
    feedbackInfo.questions = answeredQuestions;
    feedbackInfo.score = score;
    let feedbackBody: any;
    feedbackBody["id"] = enrollment?.id;
    feedbackBody["type"] = "learningObjectInstanceEnrollment";
    feedbackBody["attributes"] = feedbackInfo;
    let requestBody: any;
    requestBody["data"] = feedbackBody;
    const headers = {
      "content-type": "application/vnd.api+json;charset=UTF-8",
    };
    try {
      await RestAdapter.ajax({
        url: `${baseApiUrl}/enrollments/${enrollment?.id}/l1Feedback`,
        method: "POST",
        body: JSON.stringify(requestBody),
        headers: headers,
      });
      const successElement = document.getElementById("#l1-fb-status-success");
      successElement?.classList.remove("primelxp-hidden");
      // updateNotification(
      //   GetPrimeUser().id,
      //   userNotification.id,
      //   userNotificationBody
      // );
      setTimeout(() => {
        setCloseL1Feedback(true);
      }, 2000);
    } catch (error: any) {
      const errorInfo = JSON.parse((error as any).responseText).source.info;
      if (errorInfo == "Feedback for the LO is already given.") {
        // updateNotification(
        //   GetPrimeUser().id,
        //   userNotification.id,
        //   userNotificationBody
        // );
        const errorElement = document.getElementById("#l1-fb-status-error");
        errorElement?.classList.remove("primelxp-hidden");
        setTimeout(() => {
          setCloseL1Feedback(true);
        }, 2000);
      }
    }
  };
  return {
    fetchLo,
    orderedFeedbackLO,
    learningObject,
    submitL1Feedback,
    closeL1Feedback,
    showError,
    loNotificationMap,
  };
};
