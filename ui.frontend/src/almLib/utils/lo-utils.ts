import {
  JsonApiResponse,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
} from "../models";
import APIServiceInstance from "../common/APIService";
import { QueryParams, RestAdapter } from "./restAdapter";
import { DEFAULT_INCLUDE_LO_OVERVIEW, JOBAID, OTHER } from "./constants";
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
