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

import { useState } from "react";
import { useIntl } from "react-intl";

import {
  AOI_VIEW_TYPE_CONSOLIDATED,
  Widget,
  WidgetType,
} from "../../utils/widgets/common";
import {
  JsonApiResponse,
  PrimeLearningObject,
  PrimeRecommendations,
} from "../../models";
import { GetPrimeObj } from "../../utils/widgets/windowWrapper";
import { GetTrimmedValues } from "../../utils/widgets/utils";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";

import {
  getALMAccount,
  getALMConfig,
  getWidgetConfig,
} from "../../utils/global";
import {
  IRestAdapterAjaxOptions,
  QueryParams,
  RestAdapter,
} from "../../utils/restAdapter";
// export const PRIME_WIDGETS_LAYOUT_NAME = "prime-widgets";
export interface IJsonApiPaginatee {
  consumeResults(results: JsonApiResponse): void;
}

const getApiOptions = async (query: string, widget: Widget) => {
  let params: QueryParams = {};
  let body: QueryParams = {};
  let method: "GET" | "POST" | "PATCH" | "PUT" | "DELETE" = "GET";
  params["filter.loTypes"] = [
    "course",
    "learningProgram",
    "certification",
    "jobAid",
  ];
  params["include"] = [
    "learningObject.instances",
    "learningObject.skills.skillLevel.skill",
  ];
  params["useCache"] = true;
  params["filter.ignoreEnhancedLP"] = false;
  if (widget.widgetRef === WidgetType.BOOKMARKS) {
    params["filter.bookmarks"] = true;
  }
  const loEndPoint = "/learningObjects";
  let endpoint = "/recommendations";
  let maxItemToFetch = undefined;
  let pageLimit = 10;
  params["enforcedFields[learningObject]"] = "extensionOverrides";
  switch (widget.widgetRef) {
    case WidgetType.BOOKMARKS:
      params["include"] = [
        "enrollment",
        "skills.skillLevel.skill",
        "instances.enrollment",
      ];
      // params["filter.learnerState"] = "enrolled,started";
      params["sort"] = "name";
      endpoint = loEndPoint;
      break;
    case WidgetType.MYLEARNING: {
      params["include"] = [
        "enrollment.loInstance",
        "skills.skillLevel.skill",
        "instances.enrollment",
      ];
      params["filter.learnerState"] = ["enrolled", "started"];
      params["sort"] = "-dateEnrolled";
      endpoint = loEndPoint;
      break;
    }
    case WidgetType.ADMIN_RECO:
      params["filter.recType"] = "announcement";
      break;
    case WidgetType.TRENDING_RECO:
      params["filter.recType"] = "peer_group";
      break;
    case WidgetType.AOI_RECO:
      const view = widget.attributes?.view || AOI_VIEW_TYPE_CONSOLIDATED;
      if (view == AOI_VIEW_TYPE_CONSOLIDATED) {
        params["filter.recType"] = "skill_interest";
      } else {
        params["filter.recType"] = "multi_skill_interest";
        params["strip"] = widget.attributes?.stripNum || 1;
      }
      break;
    case WidgetType.CATALOG:
      const catalogIds = widget.attributes!.catalogIds;
      const sortToUse = widget.attributes?.sort || "name";
      const skillName = widget.attributes?.skillName;
      const tagName = widget.attributes?.tagName;
      const loTypes = widget.attributes?.loTypes;
      const sortPartition = widget.attributes?.preferredSortPartitionOrder;
      const learnerState = widget.attributes?.learnerState || [
        "enrolled",
        "started",
        "notenrolled",
      ];
      endpoint = loEndPoint;
      params["include"] = [
        "enrollment",
        "instances.enrollment",
        "skills.skillLevel.skill",
      ];
      params["filter.ignoreHigherOrderLOEnrollment"] =
        getWidgetConfig()?.ignoreHigherOrderLOEnrollment || false;
      if (catalogIds) {
        params["filter.catalogIds"] = Array.isArray(catalogIds)
          ? catalogIds.toString()
          : GetTrimmedValues(catalogIds);
      }
      if (skillName) {
        params["filter.skillName"] = Array.isArray(skillName)
          ? skillName.toString()
          : GetTrimmedValues(skillName);
      }
      if (tagName) {
        params["filter.tagName"] = Array.isArray(tagName)
          ? tagName.toString()
          : GetTrimmedValues(tagName);
      }
      if (loTypes) {
        params["filter.loTypes"] = Array.isArray(loTypes)
          ? loTypes.toString()
          : GetTrimmedValues(loTypes);
      }
      if (sortToUse == "progress" && sortPartition) {
        params["preferredSortPartitionOrder"] = Array.isArray(sortPartition)
          ? sortPartition.toString()
          : GetTrimmedValues(sortPartition);
      } else {
        params["sort"] = sortToUse;
      }
      params["filter.learnerState"] = Array.isArray(learnerState)
        ? learnerState.toString()
        : GetTrimmedValues(learnerState);
      break;
    case WidgetType.SEARCH:
      params["filter.ignoreHigherOrderLOEnrollment"] = true; //for CPRIME-55584
      if (query) {
        endpoint = "/search";
        params["include"] = [
          "model.instances",
          "model.enrollment",
          "model.skills.skillLevel.skill",
        ];
        params["query"] = query;
      } else {
        params["include"] = [
          "enrollment",
          "instances",
          "skills.skillLevel.skill",
        ];
        params["sort"] = "-date";
        endpoint = loEndPoint;
      }
      break;
    case WidgetType.DISCOVERY_RECO:
    case WidgetType.RECOMMENDATIONS_STRIP:
      endpoint = "/learningObjects/query";
      maxItemToFetch = 15;
      pageLimit = 5;
      body = {
        ...params,
      };
      delete body["include"];
      params = {};
      const products = widget.attributes?.recommendationConfig?.products;
      const roles = widget.attributes?.recommendationConfig?.roles;
      const skills = widget.attributes?.recommendationConfig?.skills;
      if (products) {
        body["filter.recommendationProducts"] = products.map(
          (product: PrimeRecommendations) => {
            return {
              name: product.name,
              levels: product.levels,
            };
          }
        );
      }
      if (roles) {
        body["filter.recommendationRoles"] = roles.map(
          (role: PrimeRecommendations) => {
            return {
              name: role.name,
              levels: role.levels,
            };
          }
        );
      }
      if (skills) {
        body["filter.skillName"] = skills.map((skill: PrimeRecommendations) => {
          return skill.name;
        });
      }

      params["sort"] = "-recommendationScore";
      body["filter.lang.subLOs"] = false;
      body["filter.learnerState"] = ["notenrolled"];
      body["filter.externalCertifications"] = false;
      body["filter.enrollmentType"] = ["SELF_ENROLL", "AUTO_ENROLL"];
      params["include"] = "instances";
      const account = await getALMAccount();
      if (
        account.recommendationAccountType != "CPENEW" ||
        account.prlCriteria.enabled
      ) {
        params["enforcedFields[learningObject]"] =
          "products,roles,extensionOverrides";
        body["filter.excludeIgnoredRecommendations"] = true;
      } else {
        body["filter.loTypes"] = ["course", "learningProgram", "certification"];
        params["include"] = "instances,skills.skillLevel.skill";
      }
      method = "POST";
      break;

    default:
      break;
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
export const useAPIPaginator = (
  widget: Widget
  // options: IRestAdapterAjaxOptions,
  // pageLimit: number,
  // maxItemToFetch: number | undefined
) => {
  const [state, setState] = useState({
    options_lxpv: {} as IRestAdapterAjaxOptions,
    currentOffset_lxpv: null as string | null,
    currentCursor_lxpv: null as string | null,
    pageLimit_lxpv: 10,
    cursorBased_lxpv: undefined as boolean | undefined,
    fetchedAll_lxpv: false,
    callFailed_lxpv: false,
    callee_lxpv: {} as IJsonApiPaginatee,
    maxItemToFetch_lxpv: undefined as number | undefined,
    totalFetched_lxpv: 0,
    fetchingData_lxpv: false,
    learningObjectList_lxpv: [] as PrimeLearningObject[],
    maxStripCount_lxpv: 5,
    skillName_lxpv: "",
  });
  const {
    options_lxpv,
    currentOffset_lxpv,
    currentCursor_lxpv,
    pageLimit_lxpv,
    cursorBased_lxpv,
    fetchedAll_lxpv,
    callFailed_lxpv,
    callee_lxpv,
    maxItemToFetch_lxpv,
    totalFetched_lxpv,
    fetchingData_lxpv,
    learningObjectList_lxpv,
    maxStripCount_lxpv,
  } = state;

  const fetchMore = async () => {
    if (!hasMoreResults() || fetchingData_lxpv) {
      return;
    }
    let apiOptions = await getApiOptions("", widget);
    let options = { ...options_lxpv, ...apiOptions };

    if (currentCursor_lxpv) {
      options.params["page[cursor]"] = currentCursor_lxpv;
    } else if (currentOffset_lxpv) {
      options.params["page[offset]"] = currentOffset_lxpv;
    }

    options.params["page[limit]"] = options.pageLimit;

    let runningPromise;
    setState((prevState) => ({ ...prevState, fetchingData_lxpv: true }));
    if (options.method == "POST") {
      runningPromise = RestAdapter.ajax({
        ...options,
        headers: { "content-type": "application/vnd.api+json" },
      });
    } else {
      runningPromise = RestAdapter.get(options);
    }

    runningPromise
      .then((response) => {
        parseResponse(response, options);
      })
      .catch((reason) => {
        console.log("Result fetching failed", reason);
        setState((prevState) => ({ ...prevState, callFailed_lxpv: true })); //failure case, end further fetching
        const dummyResponse = { data: [] };
        parseResponse(dummyResponse, options);
      });
  };

  const parseResponse = (response: any, options: IRestAdapterAjaxOptions) => {
    const parsedResponse: JsonApiResponse = JsonApiParse(response);
    const links = parsedResponse.links;
    const nextLink = links?.next;
    let totalFetched = totalFetched_lxpv + pageLimit_lxpv;
    let fetchedAll = fetchedAll_lxpv;
    let currentCursor = currentCursor_lxpv;
    let currentOffset = currentOffset_lxpv;
    let cursorBased = cursorBased_lxpv;
    let maxStripCount = maxStripCount_lxpv;

    if (
      !nextLink ||
      (maxItemToFetch_lxpv && totalFetched >= maxItemToFetch_lxpv)
    ) {
      fetchedAll = true;
    } else {
      const url = new URL(nextLink);

      if (cursorBased === undefined) {
        cursorBased = url.searchParams.get("page[cursor]") ? true : false;
      }

      if (cursorBased) {
        currentCursor = url.searchParams.get("page[cursor]");
      } else {
        currentOffset = url.searchParams.get("page[offset]")!;
      }
    }
    const meta = (parsedResponse as any)?.meta || {};
    maxStripCount = meta.stripCount || 5;
    const skillName = meta.skillName || "";

    setState((prevState) => ({
      ...prevState,
      fetchingData_lxpv: false,
      options_lxpv: { ...options },
      totalFetched_lxpv: totalFetched,
      fetchedAll_lxpv: fetchedAll,
      currentCursor_lxpv: currentCursor,
      currentOffset_lxpv: currentOffset,
      cursorBased_lxpv: cursorBased,
      learningObjectList_lxpv: [
        ...prevState.learningObjectList_lxpv,
        ...(parsedResponse.learningObjectList ||
          parsedResponse.recommendationList ||
          []),
      ],
      maxStripCount_lxpv: maxStripCount,
      skillName_lxpv: skillName,
    }));
  };
  const hasMoreResults = (): boolean => {
    return !fetchedAll_lxpv;
  };

  return { ...state, fetchMore, hasMoreResults };
};
