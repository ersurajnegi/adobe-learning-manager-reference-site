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

import { useCallback, useState } from 'react';

import { Widget, WidgetType } from '../../utils/widgets/common';
import { CoursesAndPathWidgetAttributes, PrimeLearningObject } from '../../models';
import { JsonApiParse } from '../../utils/jsonAPIAdapter';

import { getALMConfig } from '../../utils/global';
import { IRestAdapterAjaxOptions, QueryParams, RestAdapter } from '../../utils/restAdapter';
import { enrollTraining, getTraining } from '../../utils/lo-utils';
import { GetTranslation } from '../../utils/translationService';
import {
  getItemIndexFromList,
  getMaxItemsToFetchForWidget,
  getPageLimitForWidget,
  updateLOBookmark,
} from '../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';
import {
  LO_TYPES,
  SORT_DATE_ENROLLED_PARAM,
  SORT_MOST_RECOMMENDED_PARAM,
  WIDGET_SOURCE,
} from '../../utils/constants';
import { DEFUALT_LO_INCLUDE } from '../../common/ALMCustomHooks';

export const useCoursePathWidget = (widget: Widget) => {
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
  const isMyLearningStrip = widget.widgetRef === WidgetType.MYLEARNING;

  const updateState = (newState: Partial<typeof state>) => {
    setState(prevState => ({ ...prevState, ...newState }));
  };

  const getApiOptions = async (query: string, widget: any) => {
    let params: QueryParams = {};
    let body: QueryParams = {};
    let maxItemToFetch = undefined;
    let pageLimit = 10;
    let method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' = 'GET';
    let endpoint = '/learningObjects/query';

    const { source, sourceDetails, loIds } = widget?.attributes || {};

    if (loIds && loIds.length > 0) {
      const paginatedLoIds = loIds.slice(
        pageLimit * callNumber,
        pageLimit * callNumber + pageLimit
      );
      body['ids'] = paginatedLoIds;
    } else {
      if (source === WIDGET_SOURCE.PRODUCT_SOURCE) {
        body['filter.recommendationProducts'] = [
          {
            name: sourceDetails.name,
            levels: [],
          },
        ];
      } else if (source === WIDGET_SOURCE.ROLE_SOURCE) {
        body['filter.recommendationRoles'] = [
          {
            name: sourceDetails.name,
            levels: [],
          },
        ];
      } else if (source === WIDGET_SOURCE.CATALOG_SOURCE) {
        const catalogIds = widget.attributes?.sourceDetails?.id as string[];
        body['filter.catalogIds'] = [catalogIds];
      }
    }
    body['filter.loTypes'] = [
      LO_TYPES.COURSE,
      LO_TYPES.LEARNING_PROGRAM,
      LO_TYPES.CERTIFICATION,
      LO_TYPES.JOB_AID,
    ];
    body['filter.ignoreEnhancedLP'] = false;

    params['enforcedFields[learningObject]'] =
      'products,roles,extensionOverrides,effectivenessData';
    params['include'] = DEFUALT_LO_INCLUDE;
    let sortParam = SORT_MOST_RECOMMENDED_PARAM;

    if (isMyLearningStrip) {
      // For my learning strip, we want to sort by date enrolled
      body['filter.learnerState'] = ['enrolled', 'started'];
      sortParam = SORT_DATE_ENROLLED_PARAM;
    }

    params['sort'] = sortParam;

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
    let tempOptions = { ...options, ...apiOptions };

    if (currentCursor) {
      tempOptions.params['page[cursor]'] = currentCursor;
    } else if (currentOffset) {
      tempOptions.params['page[offset]'] = currentOffset;
    }

    tempOptions.params['page[limit]'] = tempOptions.pageLimit;
    setState(prevState => ({ ...prevState, fetchingData: true }));
    const isSelectedLoIds = widgetInfo?.loIds ? true : false; // check for loIds so to avoid fetching data again

    let runningPromise;
    setState(prevState => ({ ...prevState, fetchingData: true }));
    runningPromise = RestAdapter.ajax({
      ...tempOptions,
      headers: { 'content-type': 'application/vnd.api+json' },
    })
      .then(response => {
        parseResponse(response, tempOptions, isSelectedLoIds);
      })
      .catch(reason => {
        console.log('Result fetching failed', reason);
        setState(prevState => ({ ...prevState, callFailed: true, fetchingData: false }));
        const dummyResponse = { data: [] };
        parseResponse(dummyResponse, tempOptions, isSelectedLoIds);
      });
  };

  const parseResponse = (
    response: any,
    options: IRestAdapterAjaxOptions,
    isSelectedLoIds: boolean
  ) => {
    const tempResponse = response ? JSON.parse(response) : undefined;

    if (!tempResponse?.data && !isSelectedLoIds) {
      // If no data, increment call number and fetch more, then exit early
      setState(prevState => ({
        ...prevState,
        callNumber: prevState.callNumber + incrementCallNumber,
      }));
      fetchMore();
      return;
    }

    // Continue with response processing
    const parsedResponse = JsonApiParse(JSON.stringify(tempResponse));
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
      options: { ...options },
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
          return { ...prevState, items: list };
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
          return { ...prevState, items: list };
        });
      } catch {
        throw new Error();
      }
    },
    [items.length]
  );

  const updateLearningObject = async (loId: string): Promise<PrimeLearningObject | Error> => {
    try {
      const response = await getTraining(loId, DEFUALT_LO_INCLUDE);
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
