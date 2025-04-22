import { useCallback, useState } from "react";
import { CategorySource, CategoryWidgetAttributes, PrimeAccount, PrimeRecommendation } from "../../models";
import { Widget, WidgetType } from "../../utils/widgets/common";
import { GetTrimmedValues } from "../../utils/widgets/utils";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { getALMConfig } from "../../utils/global";
import { IRestAdapterAjaxOptions, QueryParams, RestAdapter } from "../../utils/restAdapter";
import { getMaxItemsToFetchForWidget, getPageLimitForWidget } from "../../components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";

export const useALMCategoryWidget = (widget: Widget, account: PrimeAccount) => {
  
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
    containerHeight: "",
    itemsPerPage: 4,
    enableArrows: true,
    searchString: "",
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
    numberOfResults,
    callNumber,
    containerHeight,
    itemsPerPage,
    enableArrows,
    searchString,
    hideList,
  } = state;

  const incrementCallNumber = 1;
  const optionNumberLimit = 10;

  const getApiOptions = async (query: string, widget: Widget) => {
    let params: QueryParams = {};
    let body: QueryParams = {};
    let method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE" = "GET";
    
    const catalogEndPoint = "/catalogs";
    const recommendationProductsEndPoint = "recommendationProducts";
    const recommendationRolesEndPoint = "recommendationRoles";
    let endpoint = "/recommendations";
    let maxItemToFetch = undefined;
    let pageLimit = 10;
    
    // Category widget specific logic
    let widgetInfo = widget.attributes as CategoryWidgetAttributes;
    let source = widgetInfo?.source;
    let showAllIds = widgetInfo?.fetchAll;
    if (widgetInfo?.sourceIds && widgetInfo.sourceIds.length > 0) {
      let sourceIds = widgetInfo?.sourceIds as string[];
      if (source === CategorySource.PRODUCTS) {
        sourceIds = sourceIds.map(id => `recommendationProduct:${id}`);
      } else if (source === CategorySource.ROLES) {
        sourceIds = sourceIds?.map(id => `recommendationRole:${id}`);
      }      // Get the next 10 sourceIds based on currentOffset
      const startIndex = currentOffset ? parseInt(currentOffset) : 0;
      const paginatedSourceIds = sourceIds.slice(pageLimit*callNumber, pageLimit*callNumber + pageLimit);
      params["ids"] = paginatedSourceIds;
    }
    
    if (source == CategorySource.CATALOGS) {
      endpoint = catalogEndPoint;
      params["sort"] = "-dateCreated";
    }
    if (source == CategorySource.PRODUCTS) {
      endpoint = recommendationProductsEndPoint;
      params["filter.showAllRecommendationCriteria"] = false;
    }
    if (source == CategorySource.ROLES) {
      endpoint = recommendationRolesEndPoint;
      params["filter.showAllRecommendationCriteria"] = false;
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

  const fetchMore = async (query: string = "") => {
    if ((!hasMoreResults()) || fetchingData) {
      return;
    }
    let widgetInfo = widget.attributes as CategoryWidgetAttributes;
    if(widgetInfo.sourceIds && widgetInfo.sourceIds.length < optionNumberLimit*callNumber){
      return;
    }
    
    let apiOptions = await getApiOptions(query, widget);
    let tempOptions = { ...options, ...apiOptions };

    if (currentCursor) {
      tempOptions.params["page[cursor]"] = currentCursor;
    } else if (currentOffset) {
      tempOptions.params["page[offset]"] = currentOffset;
    }

    tempOptions.params["page[limit]"] = tempOptions.pageLimit;

    let runningPromise;
    setState(prevState => ({ ...prevState, fetchingData: true }));
    
    if (tempOptions.method as any == "POST") {
      runningPromise = RestAdapter.ajax({
        ...tempOptions,
        headers: { "content-type": "application/vnd.api+json" },
      });
    } else {
      runningPromise = RestAdapter.get(tempOptions);
    }

    runningPromise
      .then(response => {
        parseResponse(response, tempOptions);
      })
      .catch(reason => {
        console.log("Result fetching failed", reason);
        setState(prevState => ({ ...prevState, callFailed: true }));
        const dummyResponse = { data: [] };
        parseResponse(dummyResponse, tempOptions);
      });
  };

  const parseResponse = (
    response: any,
    options: IRestAdapterAjaxOptions
  ) => {
    let tempResponse;
    if(response){
      tempResponse = JSON.parse(response);
    }
    if (tempResponse?.data) {
      tempResponse.data.forEach((item: any) => {
        if (item.relationships) {
          item.attributes.pageId = item.relationships.pages?.data[0]?.id;
        }
      });
    }
    else{
      // increment call number
      setState(prevState => ({ ...prevState, callNumber: prevState.callNumber + incrementCallNumber }));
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
      if(options?.params?.ids){
        tempFetchedAll = false;
      } else {
        tempFetchedAll = true;
      }
    } else {
      const url = new URL(nextLink);

      if (tempCursorBased === undefined) {
        tempCursorBased = url.searchParams.get("page[cursor]") ? true : false;
      }

      if (tempCursorBased) {
        tempCurrentCursor = url.searchParams.get("page[cursor]");
      } else {
        tempCurrentOffset = url.searchParams.get("page[offset]")!;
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
    setState,
  };
}; 