/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
/* eslint-disable no-script-url */
/* eslint-disable jsx-a11y/anchor-is-valid */

import {useCallback, useState} from 'react';

import {Widget} from '../../utils/widgets/common';
import {
  CoursesAndPathWidgetAttributes,
  JsonApiResponse,
  PrimeAccount,
  PrimeLearningObject,
} from '../../models';
import {JsonApiParse} from '../../utils/jsonAPIAdapter';

import {getALMConfig} from '../../utils/global';
import {IRestAdapterAjaxOptions, QueryParams, RestAdapter} from '../../utils/restAdapter';
import {enrollTraining, getTraining} from '../../utils/lo-utils';
import {GetTranslation} from '../../utils/translationService';
import {
  getItemIndexFromList,
  getMaxItemsToFetchForWidget,
  getPageLimitForWidget,
  updateLOBookmark,
} from '../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';

export interface IJsonApiPaginatee {
  consumeResults(results: JsonApiResponse): void;
}

export const useLearningObjectWidget = (widget: Widget, account: PrimeAccount) => {
  const [state, setState] = useState({
    options: {} as IRestAdapterAjaxOptions,
    currentOffset: null as string | null,
    currentCursor: null as string | null,
    cursorBased: undefined as boolean | undefined,
    pageLimit: getPageLimitForWidget(widget) as number,
    fetchedAll: false,
    callFailed: false,
    maxItemToFetch: getMaxItemsToFetchForWidget(widget) as number | undefined,
    totalFetched: 0,
    fetchingData: false,
    items: [] as PrimeLearningObject[],
    firstFetchDone: false,
    callNumber: 0,
    containerHeight: '',
    itemsPerPage: 4,
    enableArrows: true,
    searchString: '',
    hideList: false,
  });
  const {
    options,
    currentOffset,
    currentCursor,
    pageLimit,
    cursorBased,
    fetchedAll,
    maxItemToFetch,
    totalFetched,
    fetchingData,
    firstFetchDone,
    items,
    callNumber,
  } = state;

  const incrementCallNumber = 1;
  const optionNumberLimit = 10;

  const updateState = (newState: Partial<typeof state>) => {
    setState(prevState => ({...prevState, ...newState}));
  };

  const getApiOptions = async (query: string, widget: any) => {
    let params: QueryParams = {};
    let body: QueryParams = {};
    let maxItemToFetch = undefined;
    let pageLimit = 10;
    let method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' = 'GET';
    let endpoint = '/learningObjects/query';
    let widgetInfo = widget?.attributes as CoursesAndPathWidgetAttributes;

    const source = widget.attributes?.source;
    const sourceDetails = widget.attributes?.sourceDetails;

    if (widgetInfo?.loIds && widgetInfo.loIds.length > 0) {
      let loIds = widgetInfo?.loIds as string[];
      const paginatedLoIds = loIds.slice(
        pageLimit * callNumber,
        pageLimit * callNumber + pageLimit
      );
      body['ids'] = paginatedLoIds;
    } else {
      if (source === 'PRODUCTS') {
        body['filter.recommendationProducts'] = [
          {
            name: sourceDetails.name,
            levels: [],
          },
        ];
      } else if (source === 'ROLES') {
        body['filter.recommendationRoles'] = [
          {
            name: sourceDetails.name,
            levels: [],
          },
        ];
      } else if (source === 'CATALOGS') {
        const catalogIds = widget.attributes?.sourceDetails?.id as string[];
        body['filter.catalogIds'] = [catalogIds];
      }
    }
    body['filter.loTypes'] = ['course', 'learningProgram', 'certification', 'jobAid'];
    body['filter.ignoreEnhancedLP'] = false;
    params['sort'] = '-recommendationScore';
    (params['enforcedFields[learningObject]'] =
      'products,roles,extensionOverrides,effectivenessData'),
      (params['include'] =
        'instances.loResources.resources,enrollment.loResourceGrades,skills.skillLevel.skill');
    method = 'POST';

    return {
      url: `${getALMConfig().primeApiURL}${endpoint}`,
      params: params,
      body: JSON.stringify(body),
      method,
      pageLimit,
      maxItemToFetch,
    };
  };

  const fetchMore = async (query: string = '') => {
    if (!hasMoreResults() || fetchingData) {
      return;
    }
    let widgetInfo = widget.attributes as CoursesAndPathWidgetAttributes;
    if (widgetInfo.loIds?.length && widgetInfo.loIds.length < optionNumberLimit * callNumber) {
      return;
    }

    let apiOptions = await getApiOptions(query, widget);
    let tempOptions = {...options, ...apiOptions};

    if (currentCursor) {
      tempOptions.params['page[cursor]'] = currentCursor;
    } else if (currentOffset) {
      tempOptions.params['page[offset]'] = currentOffset;
    }

    tempOptions.params['page[limit]'] = tempOptions.pageLimit;
    setState(prevState => ({...prevState, fetchingData: true}));

    let runningPromise;
    setState(prevState => ({...prevState, fetchingData: true}));
    if (tempOptions.method == 'POST') {
      runningPromise = RestAdapter.ajax({
        ...tempOptions,
        headers: {'content-type': 'application/vnd.api+json'},
      });
    } else {
      runningPromise = RestAdapter.get(tempOptions);
    }

    runningPromise
      .then(response => {
        parseResponse(response, tempOptions);
      })
      .catch(reason => {
        console.log('Result fetching failed', reason);
        setState(prevState => ({...prevState, callFailed: true}));
        const dummyResponse = {data: []};
        parseResponse(dummyResponse, tempOptions);
      });
  };

  const parseResponse = (response: any, options: IRestAdapterAjaxOptions) => {
    let tempResponse;
    if (response) {
      tempResponse = JSON.parse(response);
    }
    if (tempResponse?.data) {
      tempResponse.data.forEach((item: any) => {
        if (item?.relationships?.pages?.data?.[0]?.id && item.attributes) {
          item.attributes.pageId = item.relationships.pages.data[0].id;
        }
      });
    } else {
      // increment call number
      setState(prevState => ({
        ...prevState,
        callNumber: prevState.callNumber + incrementCallNumber,
      }));
      fetchMore();
    }
    response = JSON.stringify(tempResponse);
    const parsedResponse = JsonApiParse(response);
    const links = parsedResponse.links;
    const nextLink = links?.next;
    let tempTotalFetched = totalFetched + pageLimit;
    let tempFetchedAll = fetchedAll;
    let tempCurrentCursor = currentCursor;
    let tempCurrentOffset = currentOffset;
    let tempCursorBased = cursorBased;

    if (!nextLink || (maxItemToFetch && tempTotalFetched >= maxItemToFetch)) {
      if (options?.body && JSON.parse(options.body).ids) {
        tempFetchedAll = false;
      } else {
        tempFetchedAll = true;
      }
    } else {
      const url = new URL(nextLink);

      if (tempCursorBased === undefined) {
        tempCursorBased = url.searchParams.get('page[cursor]') ? true : false;
      }

      if (tempCursorBased) {
        tempCurrentCursor = url.searchParams.get('page[cursor]');
      } else {
        tempCurrentOffset = url.searchParams.get('page[offset]')!;
      }
    }

    let items = parsedResponse.learningObjectList || [];

    setState(prevState => ({
      ...prevState,
      fetchingData: false,
      options: {...options},
      totalFetched: tempTotalFetched,
      fetchedAll: tempFetchedAll,
      currentCursor: tempCurrentCursor,
      currentOffset: tempCurrentOffset,
      cursorBased: tempCursorBased,
      items: [...prevState.items, ...items] as PrimeLearningObject[],
      firstFetchDone: !firstFetchDone || true,
      callNumber: prevState.callNumber + 1,
    }));
  };

  const hasMoreResults = (): boolean => {
    return !fetchedAll;
  };

  const addBookmarkHandler = useCallback(
    async (loId: string) => {
      try {
        await RestAdapter.post({
          url: `${getALMConfig().primeApiURL}/learningObjects/${loId}/bookmark`,
          method: 'POST',
        });

        setState(prevState => {
          const list = updateLOBookmark([...prevState.items], loId, true, true);
          return {...prevState, items: list};
        });
      } catch {
        throw new Error();
      }
    },
    [items.length]
  );

  const removeBookmarkHandler = useCallback(
    async (loId: string) => {
      try {
        await RestAdapter.delete({
          url: `${getALMConfig().primeApiURL}/learningObjects/${loId}/bookmark`,
          method: 'DELETE',
        });

        setState(prevState => {
          const list = updateLOBookmark([...prevState.items], loId, false, true);
          return {...prevState, items: list};
        });
      } catch {
        throw new Error();
      }
    },
    [items.length]
  );

  const updateLearningObject = async (loId: string): Promise<PrimeLearningObject | Error> => {
    try {
      const response = await getTraining(loId);
      setState(prevState => {
        const list = [...prevState.items] as PrimeLearningObject[];
        const index = getItemIndexFromList(list, loId, true);
        (list[index] as PrimeLearningObject) = response!;
        return {
          ...prevState,
          items: list,
        };
      });
      return response!;
    } catch (error) {
      throw new Error();
    }
  };

  const enrollmentHandler = useCallback(
    async (loId, loInstanceId, headers = {}): Promise<PrimeLearningObject | Error> => {
      try {
        await enrollTraining(loId, loInstanceId, headers);
        return updateLearningObject(loId);
      } catch (error: any) {
        throw new Error(GetTranslation('alm.enrollment.error'));
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items]
  );
  return {
    ...state,
    fetchMore,
    hasMoreResults,
    addBookmarkHandler,
    removeBookmarkHandler,
    enrollmentHandler,
    updateLearningObject,
    updateState,
  };
};
