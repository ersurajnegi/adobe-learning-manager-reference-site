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
import { useCallback, useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import APIServiceInstance from "../../common/APIService";
import { updateFiltersOnLoad } from "../../store/actions/catalog/action";
import { State } from "../../store/state";
import {
  ActionMap,
  ACTION_MAP,
  filtersDefaultState,
  FilterState,
  FilterType,
  UpdateFiltersEvent,
  getMySkills,
} from "../../utils/filters";
import {
  getALMConfig,
  getALMObject,
  getQpFromHash,
  getALMUser,
  getQueryParamsFromUrl,
  isNotEmptyStr,
  needsLearnerDesktopUrlChange,
  updateURLParams,
  getALMAttribute,
  isMyLearningPage,
} from "../../utils/global";
import { convertJsonToUri, convertToReactParams } from "../../utils/urlConv";
import { GetTranslation } from "../../utils/translationService";
import { loadUserSkills } from "../../store/actions/social";
import store from "../../../store/APIStore";

export const useFilter = () => {
  const emptyFilterState = {} as FilterState;
  const [learnerDesktopParamsConverted, setLearnerDesktopParamsConverted] = useState(false);
  const [filterState, setFilterState] = useState(() => emptyFilterState);
  const filtersFromState = useSelector((state: State) => state.catalog.filterState);
  ///------------ Handling Learner Desktop URI conversion ------------
  var queryParams = getQueryParamsFromUrl();
  if (queryParams.instancePage) {
    window.history.replaceState(null, "", "/catalog/index?");
    getALMObject().navigateToInstancePage(queryParams.instancePage);
  }
  //----------------------------------------------
  const [areFiltersLoading, setAreFiltersLoading] = useState(true);
  const dispatch = useDispatch();

  const setFiltersAndDispatch = (
    data: UpdateFiltersEvent,
    filters: FilterType,
    payload: string
  ) => {
    updateURLParams({ [data.filterType as string]: payload });
    setFilterState({ ...filterState, [data.filterType]: { ...filters } });
    const action = ACTION_MAP[data.filterType as keyof ActionMap];

    if (action && action instanceof Function) dispatch(action(payload));
  };

  const selectUserSkills = async (data: UpdateFiltersEvent, payload: string, checked: boolean) => {
    const {
      catalog: { userSkills },
    } = store.getState();

    const updatedSkillList =
      filterState.skillName.list?.map((item: any) => {
        if (
          item.label === GetTranslation("alm.text.mySkills", true) ||
          userSkills?.includes(item.value)
        ) {
          return { ...item, checked: checked };
        }
        return item;
      }) ?? [];

    updatedSkillList.forEach(item => {
      if (item.checked) {
        payload = payload ? `${payload},${item.value}` : `${item.value}`;
      }
    });
    filterState.skillName.list = updatedSkillList;
    setFiltersAndDispatch(data, filterState.skillName, payload);
  };

  const updateFilters = (data: UpdateFiltersEvent, setToFalse?: boolean) => {
    const filters = setToFalse
      ? filtersDefaultState[data.filterType as keyof FilterState]
      : filterState[data.filterType as keyof FilterState]!;
    let payload = "";
    if (data.label === GetTranslation("alm.text.mySkills", true)) {
      selectUserSkills(data, payload, data.checked!);
      return;
    }
    filters.list?.forEach(item => {
      if (item.label === data.label) {
        item.checked = setToFalse ? false : !item.checked;
      }
      if (item.checked) {
        payload = payload ? `${payload},${item.value}` : `${item.value}`;
      }
    });
    setFiltersAndDispatch(data, filters, payload);
  };

  const updatePriceRangeFilter = (data: UpdateFiltersEvent) => {
    const filters = filterState[data.filterType as keyof FilterState]!;
    let payload = `${data.data.start}-${data.data.end}`;
    if (filters.list?.length) {
      filters.list[0].value = data.data.start;
      filters.list[1].value = data.data.end;
    }
    setFiltersAndDispatch(data, filters, payload);
  };

  const getUserSkills = async () => {
    const catalogAttributes = getALMAttribute("catalogAttributes");
    const userSkillsList = async () => {
      const userResponse = await getALMUser();
      const user = userResponse?.user;
      const parsedSkillsResponse = await getMySkills(user!);
      return parsedSkillsResponse;
    };

    let userSkills = [];
    if (catalogAttributes?.skillName && !isMyLearningPage()) {
      const userSkillListRes: any = await userSkillsList();
      userSkills = userSkillListRes?.userSkillList?.map((item: any) => item.skill.name);
    }

    return userSkills;
  };

  useEffect(() => {
    const getFilters = async () => {
      try {
        const filters = await APIServiceInstance.getFilters();
        setFilterState(filters);
        setAreFiltersLoading(false);
        const userSkills = await getUserSkills();
        dispatch(loadUserSkills(userSkills));
      } catch (error) {
        console.log(error);
      }
    };

    getFilters();
    queryParams = getQueryParamsFromUrl(); // get updated query params
    const updatedFilters = { ...filtersFromState, ...queryParams };
    dispatch(updateFiltersOnLoad(updatedFilters));

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const resetFilterList = (filterType: string) => {
    updateURLParams({ [filterType as string]: "" });
    const filters = filterState[filterType as keyof FilterState]!;
    filters.list?.forEach(item => (item.checked = false));
    setFilterState({ ...filterState, [filterType]: { ...filters } });
  };

  const getReactQueryParams = (queryParams: any) => {
    queryParams = convertToReactParams(queryParams);
    const url = new URL(window.location.href);
    if (needsLearnerDesktopUrlChange(url.hash)) {
      window.history.replaceState(null, "null", convertJsonToUri(queryParams));
      updateURLParams(queryParams);
      setLearnerDesktopParamsConverted(true);
    }
    return queryParams;
  };

  const computedFilters = useMemo(() => {
    let queryParams = getQueryParamsFromUrl();
    if (!learnerDesktopParamsConverted && queryParams.isEmber === "true") {
      let hashQueryParams = getQpFromHash();
      if (hashQueryParams.length > 0) {
        hashQueryParams.forEach(param => {
          let [key, value] = param.split("=");
          if (isNotEmptyStr(value)) {
            queryParams[key] = value;
          }
        });
      }
      queryParams = getReactQueryParams(queryParams);
    }
    return { ...filtersFromState, ...queryParams };
  }, [filtersFromState]);

  return {
    filterState,
    updateFilters,
    areFiltersLoading,
    filters: computedFilters,
    updatePriceRangeFilter,
    setFilterState,
    resetFilterList,
  };
};
