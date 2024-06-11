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
  getMySkills,
  searchSkills,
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
import {
  convertStringToObject,
  debounce,
  getFilterNames,
  getObjectWithTrueProperties,
  getTruePropertiesAsString,
  hasKeys,
} from "../../utils/catalog";
import { RestAdapter } from "../../utils/restAdapter";
import store from "../../../store/APIStore";
import { GetTranslation } from "../../utils/translationService";

export const useFilter = (props?: any) => {
  const emptyFilterState = {} as FilterState;
  const [learnerDesktopParamsConverted, setLearnerDesktopParamsConverted] = useState(false);
  const [filterState, setFilterState] = useState(() => emptyFilterState);
  const filtersFromState = useSelector((state: State) => state.catalog.filterState);
  let selectedSkills = useSelector((state: State) => state.catalog.filterState.skillName);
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
    payload: any,
    urlParams?: string
  ) => {
    updateURLParams({ [data.filterType as string]: urlParams || payload });
    setFilterState({ ...filterState, [data.filterType]: { ...filters } });
    const action = ACTION_MAP[data.filterType as keyof ActionMap];

    if (action && action instanceof Function) dispatch(action(payload));
  };

  // const getMySkillsList = () => {
  //   let p: any = [];
  //   const userSkillsList = async () => {
  //     const userResponse = await getALMUser();
  //     const user = userResponse?.user;
  //     const parsedResponse = await getMySkills(user!);
  //     p = parsedResponse;
  //     // console.log(p.userSkillList[0].skill.name);
  //     return parsedResponse;
  //   };
  //   const userSkillListRes: any = userSkillsList();

  //   // const skill = userSkillListRes?.userSkillList[0].skill;
  // };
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
    let payload: string | { [key: string]: boolean };
    let payloadForSearchableFilters: { [key: string]: boolean } = {};
    payload = "";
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
        payloadForSearchableFilters[item.value] = true;
      } else if (filters.canSearch) {
        payloadForSearchableFilters[item.value] = false;
      }
    });
    if (data.filterType === "skillName") {
      const selectedSkills = store.getState().catalog.filterState?.skillName;
      payloadForSearchableFilters = { ...selectedSkills, ...payloadForSearchableFilters };
      payloadForSearchableFilters = getObjectWithTrueProperties(payloadForSearchableFilters);
      payload = getTruePropertiesAsString(payloadForSearchableFilters);
      setFiltersAndDispatch(data, filters, payloadForSearchableFilters, payload);
      return;
    }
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
    let userSkills: string[] | null = [];
    if (catalogAttributes?.skillName && !isMyLearning) {
      userSkills = await userSkillsList();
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
          if (userSkills) {
            dispatch(loadUserSkills(userSkills));
          }
        } catch (error) {
          console.log(error);
        }
      };
      getFilters();
      queryParams = getQueryParamsFromUrl(); // get updated query params
      const updatedFilters = { ...filtersFromState, ...queryParams };
      //[MONIKA]:need to change here for skills and tags format
      if (updatedFilters.skillName && hasKeys(updatedFilters.skillName)) {
        updatedFilters.skillName = convertStringToObject(updatedFilters.skillName as any);
      }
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
    //[MONIKA]:need to change here for skills and tags format
    if (queryParams.skillName && hasKeys(queryParams.skillName)) {
      queryParams.skillName = convertStringToObject(queryParams.skillName as any);
    }
    return { ...filtersFromState, ...queryParams };
  }, [filtersFromState]);

  // const searchSkillName = debounce(async (query: string, skillName: any) => {
  //   if (query.length < 3) return;
  //   const response = await searchSkills(query);
  //   // if (response) {
  //   //   setLoadingOptions(false);
  //   // }
  //   const skillNamesList = response?.skillList?.map((skill: any) => {
  //     // const matchingSkill = skillName?.list.find((item: any) => item.label === skill.name);
  //     // if (matchingSkill) {
  //     //   return matchingSkill;
  //     // }
  //     const matchingSkill = selectedSkills.includes(skill.name);
  //     if (matchingSkill) {
  //       return { label: skill.name, value: skill.name, checked: true };
  //     }
  //     return { label: skill.name, value: skill.name, checked: false };
  //   });
  //   const updatedskillName = { ...skillName, list: skillNamesList };
  //   setFilterState({ ...filterState, skillName: { ...updatedskillName } });
  // });
  const clearSkillNameSearch = async () => {
    const baseApiUrl = getALMConfig().primeApiURL;
    let updatedskillFilterState = { ...filterState.skillName, isLoading: true };
    setFilterState({ ...filterState, skillName: { ...updatedskillFilterState } });
    //save in window object else call API
    const allSkillsResponse = await RestAdapter.get({
      url: `${baseApiUrl}data?filter.skillName=true`,
    });
    const allSkillNames: any = getFilterNames(allSkillsResponse) || [];
    const currSkillNameObj = filterState.skillName;
    const qp = getQueryParamsFromUrl();

    const selectedSkills = qp.skillName;
    const list = allSkillNames?.map((skillName: any) => {
      const isSelectedSkill = selectedSkills?.includes(skillName);

      return {
        value: skillName,
        label: skillName,
        checked: isSelectedSkill || false,
      };
    });
    const updatedskillName = { ...currSkillNameObj, list: list, isLoading: false };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
  };

  const searchSkillName = debounce(async (query: string, skillName: any) => {
    if (query.length < 3) return;
    //display loader
    let updatedskillName = { ...skillName, isLoading: true };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
    const response = await searchSkills(query);
    const skillNamesList = response?.skillList?.map((skill: any) => {
      return { label: skill.name, value: skill.name, checked: selectedSkills[skill.name] || false };
    });
    //remove loader
    updatedskillName = { ...skillName, list: skillNamesList, isLoading: false };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
  });

  // const debouncedSearchSkillName = debounce(searchSkillName, 300);
  return {
    filterState,
    updateFilters,
    areFiltersLoading,
    filters: computedFilters,
    updatePriceRangeFilter,
    setFilterState,
    resetFilterList,
    searchSkillName,
    clearSkillNameSearch,
  };
};
