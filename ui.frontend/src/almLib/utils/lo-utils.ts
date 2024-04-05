import { JsonApiResponse, PrimeLearningObject } from "../models";
import APIServiceInstance from "../common/APIService";
import { QueryParams } from "./restAdapter";
import { DEFAULT_INCLUDE_LO_OVERVIEW } from "./constants";

export const enrollTraining = async (
    loId: string,
    loInstanceId: string,
    headers = {}
): Promise<JsonApiResponse | undefined> => {
    let queryParam: QueryParams = {
        loId,
        loInstanceId,
    };
    return await APIServiceInstance.enrollToTraining(
        queryParam,
        headers
    );
}


export const getTraining = async (loId: string): Promise<PrimeLearningObject | undefined> => {
    let queryParam: QueryParams = {
        loId,
        include: DEFAULT_INCLUDE_LO_OVERVIEW,
        useCache: true,
        "filter.ignoreEnhancedLP": false
    };
    return await APIServiceInstance.getTraining(loId, queryParam);
}