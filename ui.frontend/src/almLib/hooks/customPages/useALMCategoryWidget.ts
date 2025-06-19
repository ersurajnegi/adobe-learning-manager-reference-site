import { useState } from 'react';
import { CategorySource, CategoryWidgetAttributes, PrimeRecommendation } from '../../models';
import { Widget } from '../../utils/widgets/common';
import { JsonApiParse } from '../../utils/jsonAPIAdapter';
import { getALMConfig } from '../../utils/global';
import { GET_REQUEST } from '../../utils/constants';
import { IRestAdapterAjaxOptions, QueryParams, RestAdapter } from '../../utils/restAdapter';
import {
  getMaxItemsToFetchForWidget,
  getPageLimitForWidget,
} from '../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';

export const useALMCategoryWidget = (widget: Widget) => {
  const [state, setState] = useState({
    options: {} as IRestAdapterAjaxOptions,
    currentOffset: null as string | null,
    currentCursor: null as string | null,
    pageLimit: getPageLimitForWidget(widget) as number,
    cursorBased: undefined as boolean | undefined,
    fetchedAll: false,
    callFailed: false,
    maxItemToFetch: getMaxItemsToFetchForWidget(widget) as number | undefined,
    totalFetched: 0,
    fetchingData: false,
    items: [] as PrimeRecommendation[],
    firstFetchDone: false,
    numberOfResults: 0,
    callNumber: 0,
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
    callNumber,
  } = state;

  const updateState = (newState: Partial<typeof state>) => {
    setState(prevState => ({ ...prevState, ...newState }));
  };

  const incrementCallNumber = 1;
  const optionNumberLimit = 10;

  const getApiOptions = (query: string, widget: Widget) => {
    let params: QueryParams = {};
    let body: QueryParams = {};

    const catalogEndPoint = '/catalogs';
    const recommendationProductsEndPoint = 'recommendationProducts';
    const recommendationRolesEndPoint = 'recommendationRoles';
    let endpoint = '/recommendations';
    let maxItemToFetch = undefined;
    let pageLimit = 10;

    // Category widget specific logic
    let widgetInfo = widget.attributes as CategoryWidgetAttributes;
    let source = widgetInfo?.source;
    if (widgetInfo?.sourceIds && widgetInfo.sourceIds.length > 0) {
      let sourceIds = widgetInfo?.sourceIds as string[];
      if (source === CategorySource.PRODUCTS) {
        sourceIds = sourceIds.map(id => `recommendationProduct:${id}`);
      } else if (source === CategorySource.ROLES) {
        sourceIds = sourceIds?.map(id => `recommendationRole:${id}`);
      }
      const paginatedSourceIds = sourceIds.slice(
        pageLimit * callNumber,
        pageLimit * callNumber + pageLimit
      );
      params['ids'] = paginatedSourceIds;
    }

    if (source == CategorySource.CATALOGS) {
      endpoint = catalogEndPoint;
      params['sort'] = '-dateCreated';
    } else if (source == CategorySource.PRODUCTS) {
      endpoint = recommendationProductsEndPoint;
      params['filter.showAllRecommendationCriteria'] = false;
    } else if (source == CategorySource.ROLES) {
      endpoint = recommendationRolesEndPoint;
      params['filter.showAllRecommendationCriteria'] = false;
    }

    return {
      url: `${getALMConfig().primeApiURL}${endpoint}`,
      params: params,
      body: JSON.stringify(body),
      GET_REQUEST,
      pageLimit,
      maxItemToFetch,
    };
  };

  const fetchMore = async (query: string = '') => {
    if (!hasMoreResults() || fetchingData) {
      return;
    }
    let widgetInfo = widget.attributes as CategoryWidgetAttributes;
    if (widgetInfo.sourceIds && widgetInfo.sourceIds.length < optionNumberLimit * callNumber) {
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

    let runningPromise = RestAdapter.get(tempOptions);
    const isSelectedSourceIds = widgetInfo?.sourceIds ? true : false;

    runningPromise
      .then(response => {
        parseResponse(response, tempOptions, isSelectedSourceIds);
      })
      .catch(reason => {
        console.log('Result fetching failed', reason);
        setState(prevState => ({ ...prevState, callFailed: true, fetchingData: false }));
        const dummyResponse = { data: [] };
        parseResponse(dummyResponse, tempOptions, isSelectedSourceIds);
      });
  };

  const parseResponse = (
    response: any,
    options: IRestAdapterAjaxOptions,
    isSelectedSourceIds: boolean
  ) => {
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
    } else if (isSelectedSourceIds) {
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
      if (options?.params?.ids) {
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

    const meta = (parsedResponse as any)?.meta || {};
    const numberOfResults = meta.formalCount || 0;

    let items =
      parsedResponse.recommendationList ||
      parsedResponse.recommendationRoleList ||
      parsedResponse.recommendationProductList ||
      parsedResponse.catalogList?.filter(item => !item.isDefault) ||
      [];

    setState(prevState => ({
      ...prevState,
      fetchingData: false,
      options: { ...options },
      totalFetched: tempTotalFetched,
      fetchedAll: tempFetchedAll,
      currentCursor: tempCurrentCursor,
      currentOffset: tempCurrentOffset,
      cursorBased: tempCursorBased,
      items: [...prevState.items, ...items],
      firstFetchDone: !firstFetchDone || true,
      numberOfResults: numberOfResults,
      callNumber: prevState.callNumber + incrementCallNumber,
    }));
  };

  const hasMoreResults = (): boolean => {
    return !fetchedAll;
  };

  return {
    ...state,
    fetchMore,
    updateState,
  };
};
