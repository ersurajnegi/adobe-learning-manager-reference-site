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
import { loadUserSkills, updateFiltersOnLoad } from "../../store/actions/catalog/action";
import { State } from "../../store/state";
import {
  ActionMap,
  ACTION_MAP,
  filtersDefaultState,
  FilterState,
  FilterType,
  UpdateFiltersEvent,
  userSkillsList,
} from "../../utils/filters";
import {
  getALMConfig,
  getALMObject,
  getQueryParamsFromUrl,
  needsLearnerDesktopUrlChange,
  updateURLParams,
  getALMAttribute,
} from "../../utils/global";
import { convertJsonToUri, convertToReactParams } from "../../utils/urlConv";
import { GetTranslation } from "../../utils/translationService";

import store from "../../../store/APIStore";

export const useFilter = (props?: any) => {
  const emptyFilterState = {} as FilterState;
  const [learnerDesktopParamsConverted, setLearnerDesktopParamsConverted] = useState(false);
  const [filterState, setFilterState] = useState(() => emptyFilterState);
  const filtersFromState = useSelector((state: State) => state.catalog.filterState);
  const isLearnerDesktopApp = getALMConfig().learnerDesktopApp;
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

  const selectUserSkills = async (
    data: UpdateFiltersEvent,
    payload: string,
    isMySkillChecked: boolean
  ) => {
    const {
      catalog: { userSkills },
    } = store.getState();
    const mySkillsLabel = GetTranslation("alm.text.mySkills", true);
    const updatedSkillList = (filterState.skillName.list || []).map((item: any) => {
      const shouldItemBeChecked = item.label === mySkillsLabel || userSkills?.includes(item.value);
      const shouldIncludeInPayload = isMySkillChecked && shouldItemBeChecked;
      if (shouldIncludeInPayload) {
        payload = payload ? `${payload},${item.value}` : `${item.value}`;
      }
      return {
        ...item,
        checked: shouldIncludeInPayload,
      };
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

  const getUserSkills = async (isMyLearning: boolean) => {
    const catalogAttributes = getALMAttribute("catalogAttributes") || {};

    let userSkills = [];
    if (catalogAttributes?.skillName && !isMyLearning) {
      const userSkillListRes: any = await userSkillsList();
      userSkills = userSkillListRes?.userSkillList?.map((item: any) => item.skill.name);
    }

    return userSkills;
  };

  useEffect(() => {
    //props is only sent when useFilter hook is used to resetFilters
    if (!props || !props.isResetFilters) {
      const getFilters = async () => {
        try {
          const filters = await APIServiceInstance.getFilters();
          setFilterState(filters);
          setAreFiltersLoading(false);
          const isMyLearning = queryParams.myLearning === "true";
          const userSkills = await getUserSkills(isMyLearning);
          if (userSkills.length > 0) {
            dispatch(loadUserSkills(userSkills));
          }
        } catch (error) {
          console.log(error);
        }
      };
      getFilters();
      queryParams = getQueryParamsFromUrl(); // get updated query params
      const updatedFilters = { ...filtersFromState, ...queryParams };
      dispatch(updateFiltersOnLoad(updatedFilters));
    }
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
      updateURLParams(queryParams);
      setLearnerDesktopParamsConverted(true);
    }
    return queryParams;
  };

  const computedFilters = useMemo(() => {
    let queryParams = getQueryParamsFromUrl();
    if (isLearnerDesktopApp && !learnerDesktopParamsConverted) {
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
