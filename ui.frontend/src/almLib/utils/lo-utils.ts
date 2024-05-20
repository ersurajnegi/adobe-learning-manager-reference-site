import { JsonApiResponse, PrimeLearningObject, PrimeLearningObjectInstance } from "../models";
import APIServiceInstance from "../common/APIService";
import { QueryParams, RestAdapter } from "./restAdapter";
import { DEFAULT_INCLUDE_LO_OVERVIEW, JOBAID, LO_TYPES, OTHER, SNIPPET_TYPES } from "./constants";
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

export const getTraining = async (loId: string): Promise<PrimeLearningObject | undefined> => {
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
    const resource = parsedResponse?.learningObject?.instances[0]?.loResources[0]?.resources[0];
    if (resource.contentType === OTHER) {
      return resource.location;
    }
    return "";
  } catch (e) {
    console.log("Error while calling job aid " + e);
  }
};

const lpCertSet = new Set([LO_TYPES.LEARNING_PROGRAM, LO_TYPES.CERTIFICATION]);
const courseSet = new Set([LO_TYPES.COURSE]);
const DISALLOWED_LO_TYPES: Record<string, Set<string>> = {
  [SNIPPET_TYPES.CERTIFICATION_NAME]: lpCertSet,

  [SNIPPET_TYPES.COURSE_NAME]: courseSet,
  [SNIPPET_TYPES.COURSE_DESCRIPTION]: lpCertSet,
  [SNIPPET_TYPES.COURSE_OVERVIEW]: lpCertSet,

  [SNIPPET_TYPES.LP_NAME]: lpCertSet,
  [SNIPPET_TYPES.JOB_AID_DESCRIPTION]: new Set([...lpCertSet, ...courseSet]),
  [SNIPPET_TYPES.JOB_AID_NAME]: new Set([LO_TYPES.JOB_AID]),
};

export const canAddSnippet = (snippetType: string, training: PrimeLearningObject) => {
  const disallowedLoTypes = DISALLOWED_LO_TYPES[snippetType];
  return !(disallowedLoTypes && disallowedLoTypes.has(training.loType));
};

export const getInstanceSummary = async (trainingInstance: PrimeLearningObjectInstance) => {
  return await APIServiceInstance.getTrainingInstanceSummary(
    trainingInstance.learningObject.id,
    trainingInstance.id
  )
    .then(response => response?.loInstanceSummary)
    .catch(error => console.log(error));
};

export const defaultCartValues = { redirectionUrl: "", error: [""] };

export const extractTrainingIdNum = (trainingId: string) => {
  if (!trainingId) {
    return "";
  }
  return trainingId.split(":")[1];
};
