import { useState } from 'react';
import { CategoryWidgetAttributes, PrimeRecommendation } from '../../models';
import { Widget } from '../../utils/widgets/common';
import { JsonApiParse } from '../../utils/jsonAPIAdapter';
import { getALMConfig } from '../../utils/global';
import { GET_REQUEST } from '../../utils/constants';
import { IRestAdapterAjaxOptions, QueryParams, RestAdapter } from '../../utils/restAdapter';
import {
  getMaxItemsToFetchForWidget,
  getPageLimitForWidget,
} from '../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';
import APIServiceInstance from '../../common/APIService';
import { calculatePaginationState } from '../../utils/widgets/utils';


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

  const fetchMore = async (query: string = '') => {
    if (!hasMoreResults() || fetchingData) {
      return;
    }
    let widgetInfo = widget.attributes as CategoryWidgetAttributes;
    if (widgetInfo.sourceIds && widgetInfo.sourceIds.length < optionNumberLimit * callNumber) {
      return;
    }

    setState(prevState => ({ ...prevState, fetchingData: true }));

    const { source, sourceIds } = widgetInfo;
    const isSelectedSourceIds = sourceIds ? true : false;

    // Prepare filter parameters
    let paginatedSourceIds = undefined;
    if (sourceIds && sourceIds.length > 0) {
      paginatedSourceIds = sourceIds.slice(
        pageLimit * callNumber,
        pageLimit * callNumber + pageLimit
      );
    }

    const filters = {
      sourceIds: paginatedSourceIds,
      source: source || '',
      fetchAll: widgetInfo.fetchAll,
    };

    const pagination = {
      cursor: currentCursor,
      offset: currentOffset,
      pageLimit,
      page: callNumber,
    };

    try {
      const response = await APIServiceInstance.getCategoryWidgetData(filters, pagination);
      if (response) {
        parseResponseFromAPI(response, isSelectedSourceIds);
      } else {
        setState(prevState => ({ ...prevState, callFailed: true, fetchingData: false }));
        const dummyResponse = { categories: [], next: '' };
        parseResponseFromAPI(dummyResponse, isSelectedSourceIds);
      }
    } catch (reason) {
      console.log('Result fetching failed', reason);
      setState(prevState => ({ ...prevState, callFailed: true, fetchingData: false }));
      const dummyResponse = { categories: [], next: '' };
      parseResponseFromAPI(dummyResponse, isSelectedSourceIds);
    }
  };

  const parseResponseFromAPI = (
    response: { categories: PrimeRecommendation[]; next: string; meta?: any },
    isSelectedSourceIds: boolean
  ) => {
    const { categories, next, meta } = response;

    // Add pageId to items if available from relationships
    const processedCategories = categories.map((item: any) => {
      if (item?.relationships?.pages?.data?.[0]?.id && item.attributes) {
        return {
          ...item,
          attributes: {
            ...item.attributes,
            pageId: item.relationships.pages.data[0].id,
          },
        };
      }
      return item;
    });

    if (!processedCategories || (processedCategories.length === 0 && isSelectedSourceIds)) {
      // If no data and we have selected source IDs, increment call number and fetch more
      setState(prevState => ({
        ...prevState,
        callNumber: prevState.callNumber + incrementCallNumber,
      }));
      fetchMore();
      return;
    }

    // Continue with response processing - calculate pagination state using utility function
    const {
      totalFetched: tempTotalFetched,
      fetchedAll: tempFetchedAll,
      currentCursor: tempCurrentCursor,
      currentOffset: tempCurrentOffset,
      cursorBased: tempCursorBased,
    } = calculatePaginationState(
      next,
      isSelectedSourceIds,
      totalFetched,
      pageLimit,
      maxItemToFetch,
      currentCursor,
      currentOffset,
      cursorBased
    );

    const numberOfResults = meta?.formalCount || 0;

    setState(prevState => ({
      ...prevState,
      fetchingData: false,
      totalFetched: tempTotalFetched,
      fetchedAll: tempFetchedAll,
      currentCursor: tempCurrentCursor,
      currentOffset: tempCurrentOffset,
      cursorBased: tempCursorBased,
      items: [...prevState.items, ...processedCategories],
      firstFetchDone: true,
      numberOfResults,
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
