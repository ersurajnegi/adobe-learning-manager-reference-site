import { useCallback, useState } from "react";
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
import { getUserId } from "../../utils/widgets/utils";
import { AlmModalDialog } from "../../components/Common/AlmModalDialog";
import { useIntl } from "react-intl";

export const useFeedback = (widget?: Widget) => {
  const COURSE_L1_FEEDBACK_CHANNEL = "course::l1FeedbackPrompt";
  const LP_L1_FEEDBACK_CHANNEL = "learningProgram::l1Feedback";
  const baseApiUrl = getALMConfig().primeApiURL;
  const { GetNotificationsForUser, updateNotification } = useNotifications();
  const [notificationsReceived, setNotificationsReceived] = useState(false);
  const [numRetries, setNumRetries] = useState(0);
  const [loNotificationMap, setLoNotificationMap] = useState<
    Map<string, PrimeUserNotification>
  >(new Map());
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
  const [closeL1Feedback, setCloseL1Feedback] = useState(true);
  const [launchL1FeedbackDialog, setLaunchL1FeedbackDialog] = useState(false);
  const showL1Feedback = widget?.attributes?.showL1Feedback;
  const { locale } = useIntl();

  const getFilteredNotificationForFeedback = async (
    notificationParams: QueryParams
  ) => {
    const notificationResponse = await GetNotificationsForUser(
      notificationParams
    );
    const parsedNotificationResponse = JsonApiParse(notificationResponse);
    return parsedNotificationResponse.userNotificationList;
  };

  const fetchCurrentLo = async (trainingId: string) => {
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
    return parsedResponse.learningObject;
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
      answeredQuestion.userResponseLocale = locale.replace("-", "_");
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
    fetchCurrentLo,
    orderedFeedbackLO,
    learningObject,
    submitL1Feedback,
    closeL1Feedback,
    showError,
    loNotificationMap,
    launchL1FeedbackDialog,
    getFilteredNotificationForFeedback,
  };
};
