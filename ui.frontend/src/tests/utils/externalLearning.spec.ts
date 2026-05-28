/*
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

jest.mock('@utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://api.test.com/',
    locale: 'en-US',
  })),
}));

jest.mock('@utils/restAdapter', () => ({
  RestAdapter: {
    get: jest.fn(),
    ajax: jest.fn(),
  },
}));

jest.mock('@utils/jsonAPIAdapter', () => ({
  JsonApiParse: jest.fn(),
}));

import {
  fetchExternalLearningSettings,
  fetchExternalLearnings,
  fetchExternalLearningsByUrl,
  fetchExternalLearningById,
  updateExternalLearning,
} from '@utils/externalLearning';
import * as globalUtils from '@utils/global';
import { RestAdapter } from '@utils/restAdapter';
import { JsonApiParse } from '@utils/jsonAPIAdapter';

const mockGetALMConfig = globalUtils.getALMConfig as jest.MockedFunction<typeof globalUtils.getALMConfig>;
const mockRestAdapterGet = RestAdapter.get as jest.MockedFunction<typeof RestAdapter.get>;
const mockRestAdapterAjax = RestAdapter.ajax as jest.MockedFunction<typeof RestAdapter.ajax>;
const mockJsonApiParse = JsonApiParse as jest.MockedFunction<typeof JsonApiParse>;

const BASE_URL = 'https://api.test.com/';

describe('externalLearning utils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue({
      primeApiURL: BASE_URL,
      locale: 'en-US',
    } as any);
  });

  describe('fetchExternalLearningSettings', () => {
    it('fetchSettings_success_returnsJsonParsedResponse', async () => {
      const raw = JSON.stringify({ data: { attributes: { enabled: true, coreFields: [] } } });
      mockRestAdapterGet.mockResolvedValue(raw as any);

      const result = await fetchExternalLearningSettings();

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${BASE_URL}externalLearningSettings`,
      });
      expect(result).toEqual(JSON.parse(raw));
    });

    it('fetchSettings_apiError_throwsError', async () => {
      mockRestAdapterGet.mockRejectedValue(new Error('Network Error'));
      await expect(fetchExternalLearningSettings()).rejects.toThrow('Network Error');
    });

    it('fetchSettings_returnsDataWithAttributes', async () => {
      const settings = { enabled: true, coreFields: [{ id: 'title', type: 'TEXT' }], customFields: [] };
      mockRestAdapterGet.mockResolvedValue(JSON.stringify({ data: { attributes: settings } }) as any);

      const result = await fetchExternalLearningSettings();

      expect(result.data.attributes).toEqual(settings);
    });
  });

  describe('fetchExternalLearnings', () => {
    it('fetchLearnings_success_returnsJsonApiParsedResponse', async () => {
      const rawResponse = '{"data": []}';
      const parsed = { externalLearningList: [], links: {} };
      mockRestAdapterGet.mockResolvedValue(rawResponse as any);
      mockJsonApiParse.mockReturnValue(parsed as any);

      const params = { 'page[offset]': '0', 'page[limit]': '10' };
      const result = await fetchExternalLearnings(params);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${BASE_URL}externalLearnings`,
        params,
      });
      expect(mockJsonApiParse).toHaveBeenCalledWith(rawResponse);
      expect(result).toBe(parsed);
    });

    it('fetchLearnings_apiError_throwsError', async () => {
      mockRestAdapterGet.mockRejectedValue(new Error('Server Error'));
      await expect(fetchExternalLearnings({ 'page[offset]': '0' })).rejects.toThrow('Server Error');
    });

    it('fetchLearnings_withPagination_passesParamsCorrectly', async () => {
      const parsed = { externalLearningList: [] };
      mockRestAdapterGet.mockResolvedValue('{}' as any);
      mockJsonApiParse.mockReturnValue(parsed as any);

      const params = { 'page[offset]': '10', 'page[limit]': '5' };
      await fetchExternalLearnings(params);

      expect(mockRestAdapterGet).toHaveBeenCalledWith(
        expect.objectContaining({ params })
      );
    });
  });

  describe('fetchExternalLearningsByUrl', () => {
    it('fetchByUrl_success_returnsJsonApiParsedResponse', async () => {
      const rawResponse = '{"data": []}';
      const parsed = { externalLearningList: [{ id: 'sub:1' }], links: { next: 'https://next.url' } };
      mockRestAdapterGet.mockResolvedValue(rawResponse as any);
      mockJsonApiParse.mockReturnValue(parsed as any);

      const url = 'https://api.test.com/externalLearnings?page[offset]=10';
      const result = await fetchExternalLearningsByUrl(url);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({ url });
      expect(result).toBe(parsed);
    });

    it('fetchByUrl_apiError_throwsError', async () => {
      mockRestAdapterGet.mockRejectedValue(new Error('Timeout'));
      await expect(fetchExternalLearningsByUrl('https://example.com')).rejects.toThrow('Timeout');
    });
  });

  describe('fetchExternalLearningById', () => {
    it('fetchById_success_returnsJsonApiParsedResponse', async () => {
      const rawResponse = '{"data": {"id": "sub:1"}}';
      const parsed = { externalLearning: { id: 'sub:1', status: 'PENDING' } };
      mockRestAdapterGet.mockResolvedValue(rawResponse as any);
      mockJsonApiParse.mockReturnValue(parsed as any);

      const result = await fetchExternalLearningById('sub:1');

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${BASE_URL}externalLearnings/sub:1`,
      });
      expect(result).toBe(parsed);
    });

    it('fetchById_constructsUrlCorrectly_withSlash', async () => {
      mockRestAdapterGet.mockResolvedValue('{}' as any);
      mockJsonApiParse.mockReturnValue({} as any);

      await fetchExternalLearningById('abc:123');

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${BASE_URL}externalLearnings/abc:123`,
      });
    });

    it('fetchById_apiError_throwsError', async () => {
      mockRestAdapterGet.mockRejectedValue({ status: 404, message: 'Not Found' });
      await expect(fetchExternalLearningById('missing:1')).rejects.toMatchObject({ status: 404 });
    });
  });

  describe('updateExternalLearning', () => {
    it('update_success_callsAjaxWithPutMethod', async () => {
      mockRestAdapterAjax.mockResolvedValue(undefined as any);
      const payload = { data: { type: 'externalLearning', attributes: { fields: [] } } };

      await updateExternalLearning('sub:1', payload);

      expect(mockRestAdapterAjax).toHaveBeenCalledWith({
        url: `${BASE_URL}externalLearnings/sub:1`,
        method: 'PUT',
        body: JSON.stringify(payload),
        headers: { 'Content-Type': 'application/json' },
      });
    });

    it('update_noLeadingSlashInUrl_usesConsistentBaseUrl', async () => {
      mockRestAdapterAjax.mockResolvedValue(undefined as any);

      await updateExternalLearning('sub:99', {});

      const calledUrl = (mockRestAdapterAjax.mock.calls[0][0] as any).url;
      expect(calledUrl).not.toContain('//externalLearnings');
      expect(calledUrl).toBe(`${BASE_URL}externalLearnings/sub:99`);
    });

    it('update_apiError_throwsError', async () => {
      mockRestAdapterAjax.mockRejectedValue(new Error('PUT failed'));
      await expect(updateExternalLearning('sub:1', {})).rejects.toThrow('PUT failed');
    });

    it('update_serialisesPayloadAsJson', async () => {
      mockRestAdapterAjax.mockResolvedValue(undefined as any);
      const payload = { data: { type: 'externalLearning', attributes: { submissionUrl: 'https://file.com/doc.pdf', fields: [{ id: 'title', value: 'Test' }] } } };

      await updateExternalLearning('sub:1', payload);

      expect(mockRestAdapterAjax).toHaveBeenCalledWith(
        expect.objectContaining({ body: JSON.stringify(payload) })
      );
    });
  });
});
