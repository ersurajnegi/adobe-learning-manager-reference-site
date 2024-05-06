import {
  JsonApiResponse,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
} from "../models";
import APIServiceInstance from "../common/APIService";
import { QueryParams, RestAdapter } from "./restAdapter";
import {
  DEFAULT_INCLUDE_LO_OVERVIEW,
  JOBAID,
  LO_TYPES,
  OTHER,
  SNIPPET_TYPES,
} from "./constants";
import { getALMConfig } from "./global";
import { JsonApiParse } from "./jsonAPIAdapter";

export const enrollTraining = async (
  loId: string,
  loInstanceId: string,
  headers = {}
): Promise<JsonApiResponse | undefined> => {
  const queryParam: QueryParams = {
    loId,
    loInstanceId,
  };
  return await APIServiceInstance.enrollToTraining(queryParam, headers);
};

export const getTraining = async (
  loId: string
): Promise<PrimeLearningObject | undefined> => {
  const queryParam: QueryParams = {
    loId,
    include: DEFAULT_INCLUDE_LO_OVERVIEW,
    useCache: true,
    "filter.ignoreEnhancedLP": false,
  };
  return await APIServiceInstance.getTraining(loId, queryParam);
};

export const fetchJobAidResource = async (training: PrimeLearningObject) => {
  if (!training || training.loType !== JOBAID) {
    return "";
  }
  const params: QueryParams = {};
  params["include"] = "instances.loResources.resources";
  try {
    const response = await RestAdapter.get({
      url: `${getALMConfig().primeApiURL}/learningObjects/${training.id}`,
      params: params,
    });
    const parsedResponse = JsonApiParse(response);
    const resource =
      parsedResponse?.learningObject?.instances[0]?.loResources[0]
        ?.resources[0];
    if (resource.contentType === OTHER) {
      return resource.location;
    }
    return "";
  } catch (e) {
    console.log("Error while calling job aid " + e);
  }
};

export const canAddSnippet = (
  snippetType: string,
  training: PrimeLearningObject
) => {
  let addSnippet = true;
  switch (snippetType) {
    case SNIPPET_TYPES.CERTIFICATION_NAME:
      if (
        training.loType === LO_TYPES.LEARNING_PROGRAM ||
        training.loType === LO_TYPES.CERTIFICATION
      )
        addSnippet = false;
      break;
    case SNIPPET_TYPES.COURSE_NAME:
      if (training.loType === LO_TYPES.COURSE) addSnippet = false;
      break;
    case SNIPPET_TYPES.COURSE_DESCRIPTION:
    case SNIPPET_TYPES.COURSE_OVERVIEW:
      if (
        training.loType === LO_TYPES.LEARNING_PROGRAM ||
        training.loType === LO_TYPES.CERTIFICATION
      )
        addSnippet = false;
      break;
    case SNIPPET_TYPES.LP_NAME:
      if (
        training.loType === LO_TYPES.LEARNING_PROGRAM ||
        training.loType === LO_TYPES.CERTIFICATION
      ) {
        addSnippet = false;
      }
      break;
    case SNIPPET_TYPES.JOB_AID_DESCRIPTION:
      if (
        training.loType === LO_TYPES.LEARNING_PROGRAM ||
        training.loType === LO_TYPES.CERTIFICATION ||
        training.loType === LO_TYPES.COURSE
      ) {
        addSnippet = false;
      }
      break;
    case SNIPPET_TYPES.JOB_AID_NAME:
      if (training.loType === LO_TYPES.JOB_AID) addSnippet = false;
      break;
    default:
      break;
  }
  return addSnippet;
};
export const getInstanceSummary = async (
  trainingInstance: PrimeLearningObjectInstance
) => {
  return await APIServiceInstance.getTrainingInstanceSummary(
    trainingInstance.learningObject.id,
    trainingInstance.id
  )
    .then((response) => response?.loInstanceSummary)
    .catch((error) => console.log(error));
};
