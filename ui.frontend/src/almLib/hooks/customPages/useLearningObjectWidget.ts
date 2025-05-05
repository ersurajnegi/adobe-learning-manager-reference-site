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

import {JsonApiDataRef, Widget, WidgetType} from '../../utils/widgets/common';
import {
  CategorySource,
  CategoryWidgetAttributes,
  CoursesAndPathWidgetAttributes,
  JsonApiResponse,
  PrimeAccount,
  PrimeLearningObject,
  PrimeRecommendation,
  PrimeRecommendations,
  WidgetLayoutAttributes,
} from '../../models';
import {GetTrimmedValues} from '../../utils/widgets/utils';
import {JsonApiParse, JsonApiRelationshipUpdate} from '../../utils/jsonAPIAdapter';

import {getALMAccount, getALMConfig} from '../../utils/global';
import {IRestAdapterAjaxOptions, QueryParams, RestAdapter} from '../../utils/restAdapter';
import {CPENEW} from '../../utils/constants';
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
function setCatalogParams(widget: any, params: any) {
  const catalogIds = widget.attributes!.catalogIds;
  const sortToUse = widget.attributes?.sort || 'name';
  const skillName = widget.attributes?.skillName;
  const tagName = widget.attributes?.tagName;
  const loTypes = widget.attributes?.loTypes;
  const sortPartition = widget.attributes?.preferredSortPartitionOrder;
  const learnerState = widget.attributes?.learnerState || ['enrolled', 'started', 'notenrolled'];

  if (catalogIds) {
    params['filter.catalogIds'] = Array.isArray(catalogIds)
      ? catalogIds.toString()
      : GetTrimmedValues(catalogIds);
  }
  if (skillName) {
    params['filter.skillName'] = Array.isArray(skillName)
      ? skillName.toString()
      : GetTrimmedValues(skillName);
  }
  if (tagName) {
    params['filter.tagName'] = Array.isArray(tagName)
      ? tagName.toString()
      : GetTrimmedValues(tagName);
  }
  if (loTypes) {
    params['filter.loTypes'] = Array.isArray(loTypes)
      ? loTypes.toString()
      : GetTrimmedValues(loTypes);
  }
  if (sortToUse == 'progress' && sortPartition) {
    params['preferredSortPartitionOrder'] = Array.isArray(sortPartition)
      ? sortPartition.toString()
      : GetTrimmedValues(sortPartition);
  } else {
    params['sort'] = sortToUse;
  }
  params['filter.learnerState'] = Array.isArray(learnerState)
    ? learnerState.toString()
    : GetTrimmedValues(learnerState);
}

export const useLearningObjectWidget = (widget: Widget, account: PrimeAccount) => {
  const [state, setState] = useState({
    options: {} as IRestAdapterAjaxOptions,
    currentOffset: null as string | null,
    currentCursor: null as string | null,
    pageLimit: getPageLimitForWidget(widget) as number,
    cursorBased: undefined as boolean | undefined,
    fetchedAll: false,
    callFailed: false,
    callee: {} as IJsonApiPaginatee,
    maxItemToFetch: getMaxItemsToFetchForWidget(widget) as number | undefined,
    totalFetched: 0,
    fetchingData: false,
    items: [] as PrimeLearningObject[] | PrimeRecommendation[],
    maxStripCount: 5,
    skillName: '',
    firstFetchDone: false,
    isPrimeLearningObjectList: false,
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
    isPrimeLearningObjectList,
  } = state;

  const incrementCallNumber = 1;
  const optionNumberLimit = 10;

  const updateState = (newState: Partial<typeof state>) => {
    setState(prevState => ({...prevState, ...newState}));
  };

  const fetchProducts = async (productId: string) => {
    try {
      let params: QueryParams = {};
      params['ids'] = `recommendationProduct:${productId}`;
      // params["filter.showAllRecommendationCriteria"]=false;
      const productsResponse = await RestAdapter.get({
        url: `${getALMConfig().primeApiURL}/recommendationProducts`,
        params,
        headers: {'content-type': 'application/vnd.api+json'},
      });

      const parsedResponse = JsonApiParse(productsResponse);
      return parsedResponse.recommendationProductList || [];
    } catch (error) {
      console.error('Error fetching products:', error);
      return [];
    }
  };

  const fetchRoles = async (rolesId: string) => {
    try {
      let params: QueryParams = {};
      params['ids'] = `recommendationRole:${rolesId}`;
      // params["filter.showAllRecommendationCriteria"]=false;
      const rolesResponse = await RestAdapter.get({
        url: `${getALMConfig().primeApiURL}/recommendationRoles`,
        params,
        headers: {'content-type': 'application/vnd.api+json'},
      });

      const parsedResponse = JsonApiParse(rolesResponse);
      return parsedResponse.recommendationRoleList || [];
    } catch (error) {
      console.error('Error fetching roles:', error);
      return [];
    }
  };

  const getApiOptions = async (query: string, widget: any) => {
    let params: QueryParams = {};
    let body: QueryParams = {};

    let endpoint = '/recommendations';
    let maxItemToFetch = undefined;
    let pageLimit = 10;
    let method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE' = 'GET';
    // Category widget specific logic
    let widgetInfo = widget.attributes as CoursesAndPathWidgetAttributes;
    if (widgetInfo?.loIds && widgetInfo.loIds.length > 0) {
      let loIds = widgetInfo?.loIds as string[];
      const paginatedLoIds = loIds.slice(pageLimit*callNumber, pageLimit*callNumber + pageLimit);
      body['ids'] = paginatedLoIds;
    }

    if (widget.widgetRef === WidgetType.COURSES_AND_PATHS) {
      endpoint = '/learningObjects/query';
      maxItemToFetch = undefined;
      params = {};
      const source = widget.attributes?.source;
      if (source === 'PRODUCTS') {
        const product = await fetchProducts(widget.attributes?.sourceId);
        body['filter.recommendationProducts'] = product.map((product: any) => {
          return {
            name: product.name,
            levels: [],
          };
        });
      }
      if (source === 'ROLES') {
        const role = await fetchRoles(widget.attributes?.sourceId);
        body['filter.recommendationRoles'] = role.map((role: any) => {
          return {
            name: role.name,
            levels: [],
          };
        });
      }
      if (source === 'CATALOGS') {
        const catalogIds = widget.attributes?.sourceId as string[];
        body['filter.catalogIds'] = [catalogIds];
      }

      body['filter.loTypes'] = ['course', 'learningProgram', 'certification', 'jobAid'];
      body['filter.ignoreEnhancedLP'] = false;
      params['sort'] = '-recommendationScore';
      params['enforcedFields[learningObject]'] = 'products,roles,extensionOverrides,effectivenessData',
      params["include"] = 'instances.loResources.resources,enrollment.loResourceGrades,skills.skillLevel.skill'
      method = 'POST';
    }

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
    if (widgetInfo.loIds && widgetInfo.loIds.length < optionNumberLimit * callNumber) {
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

    let items =
      parsedResponse.recommendationList ||
      parsedResponse.recommendationRoleList ||
      parsedResponse.recommendationProductList ||
      parsedResponse.catalogList?.filter(item => !item.isDefault) ||
      parsedResponse.learningObjectList ||
      [];

    setState(prevState => ({
      ...prevState,
      fetchingData: false,
      options: {...options},
      totalFetched: tempTotalFetched,
      fetchedAll: tempFetchedAll,
      currentCursor: tempCurrentCursor,
      currentOffset: tempCurrentOffset,
      cursorBased: tempCursorBased,
      items: [...prevState.items, ...items] as PrimeLearningObject[] | PrimeRecommendation[],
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
        const list = updateLOBookmark([...items], loId, true, isPrimeLearningObjectList);

        setState(prevState => {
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
        const list = updateLOBookmark([...items], loId, false, isPrimeLearningObjectList);

        setState(prevState => {
          return {...prevState, items: list};
        });
      } catch {
        throw new Error();
      }
    },
    [items.length]
  );

  const removeItemFromList = useCallback(
    (id: string) => {
      setState((prevState: any) => {
        return {
          ...prevState,
          items: prevState.items.filter((item: PrimeLearningObject) => item.id !== id),
        };
      });
    },
    [items.length]
  );

  const blockLORecommendationHandler = async (loId: string) => {
    try {
      await RestAdapter.post({
        url: `${
          getALMConfig().primeApiURL
        }/recommendationPreferences/learningObjects/${loId}/ignore`,
        method: 'POST',
      });
    } catch {
      throw new Error();
    }
  };
  const unblockLORecommendationHandler = async (loId: string) => {
    try {
      await RestAdapter.delete({
        url: `${
          getALMConfig().primeApiURL
        }/recommendationPreferences/learningObjects/${loId}/ignore`,
        method: 'DELETE',
      });
    } catch {
      throw new Error();
    }
  };

  const updateLearningObject = async (loId: string): Promise<PrimeLearningObject | Error> => {
    try {
      const response = await getTraining(loId);
      setState(prevState => {
        const list = [...prevState.items] as PrimeLearningObject[] | PrimeRecommendation[];
        const index = getItemIndexFromList(list, loId, isPrimeLearningObjectList);
        if (isPrimeLearningObjectList) {
          (list[index] as PrimeLearningObject) = response!;
        } else {
          //if it a recommnedations object then update the relationship for LO enrollment
          const training = (list[index] as PrimeRecommendation).learningObject;
          JsonApiRelationshipUpdate(
            new JsonApiDataRef('learningObject', training.id),
            new JsonApiDataRef('learningObjectInstanceEnrollment', response?.enrollment?.id!),
            'enrollment'
          );
        }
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
    removeItemFromList,
    blockLORecommendationHandler,
    unblockLORecommendationHandler,
    enrollmentHandler,
    updateLearningObject,
    updateState,
  };
};
