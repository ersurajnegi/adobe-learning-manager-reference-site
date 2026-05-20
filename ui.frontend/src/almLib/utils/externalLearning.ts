import { getALMConfig } from './global';
import { JsonApiParse } from './jsonAPIAdapter';
import { QueryParams, RestAdapter } from './restAdapter';
import { JsonApiResponse } from '../models/PrimeModels';

export const fetchExternalLearningSettings = async (): Promise<any> => {
  const response = await RestAdapter.get({
    url: `${getALMConfig().primeApiURL}externalLearningSettings`,
  });
  return JSON.parse(response as string);
};

export const fetchExternalLearnings = async (params: QueryParams): Promise<JsonApiResponse> => {
  const response = await RestAdapter.get({
    url: `${getALMConfig().primeApiURL}externalLearnings`,
    params,
  });
  return JsonApiParse(response) as JsonApiResponse;
};

export const fetchExternalLearningsByUrl = async (url: string): Promise<JsonApiResponse> => {
  const response = await RestAdapter.get({ url });
  return JsonApiParse(response) as JsonApiResponse;
};

export const fetchExternalLearningById = async (id: string): Promise<JsonApiResponse> => {
  const response = await RestAdapter.get({
    url: `${getALMConfig().primeApiURL}externalLearnings/${id}`,
  });
  return JsonApiParse(response) as JsonApiResponse;
};

export const updateExternalLearning = async (id: string, payload: object): Promise<void> => {
  await RestAdapter.ajax({
    url: `${getALMConfig().primeApiURL}/externalLearnings/${id}`,
    method: 'PUT',
    body: JSON.stringify(payload),
    headers: { 'Content-Type': 'application/json' },
  });
};
