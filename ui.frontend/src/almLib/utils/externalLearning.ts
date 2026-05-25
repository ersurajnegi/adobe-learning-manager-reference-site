import APIServiceInstance from '../common/APIService';
import { QueryParams } from './restAdapter';
import { JsonApiResponse } from '../models/PrimeModels';

export const fetchExternalLearningSettings = async (): Promise<any> => {
  return APIServiceInstance.getExternalLearningSettings();
};

export const fetchExternalLearnings = async (params: QueryParams): Promise<JsonApiResponse> => {
  return APIServiceInstance.getExternalLearnings(params) as Promise<JsonApiResponse>;
};

export const fetchExternalLearningsByUrl = async (url: string): Promise<JsonApiResponse> => {
  return APIServiceInstance.getExternalLearningsByUrl(url) as Promise<JsonApiResponse>;
};

export const fetchExternalLearningById = async (id: string): Promise<JsonApiResponse> => {
  return APIServiceInstance.getExternalLearningById(id) as Promise<JsonApiResponse>;
};

export const updateExternalLearning = async (id: string, payload: object): Promise<void> => {
  await APIServiceInstance.updateExternalLearning(id, payload);
};
