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
import { useEffect, useMemo, useState } from "react";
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
  searchFilterValue,
} from "../../utils/filters";
import {
  getALMConfig,
  getALMObject,
  getQueryParamsFromUrl,
  needsLearnerDesktopUrlChange,
  updateURLParams,
  getALMAttribute,
} from "../../utils/global";
import { convertToReactParams } from "../../utils/urlConv";
import {
  convertStringToObject,
  debounce,
  getFilterNames,
  filterObjectByTruthyValues,
  getTruePropertiesAsString,
  hasKeys,
} from "../../utils/catalog";
import { RestAdapter } from "../../utils/restAdapter";
import store from "../../../store/APIStore";
import { GetTranslation } from "../../utils/translationService";
import { FILTER } from "../../utils/constants";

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
    const queryParams = urlParams || (hasKeys(payload) ? payload : "");
    updateURLParams({ [data.filterType as string]: queryParams });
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
    let payloadForSearchableFilters;
    if (isMySkillChecked) {
      payloadForSearchableFilters = { ...userSkills, ...selectedSkills };
    } else {
      Object.keys(userSkills).forEach(key => {
        selectedSkills[key] = false;
      });
      payloadForSearchableFilters = { ...selectedSkills };
    }
    payloadForSearchableFilters = filterObjectByTruthyValues(payloadForSearchableFilters);
    payload = getTruePropertiesAsString(payloadForSearchableFilters);

    const updatedSkillList = (filterState.skillName.list || []).map((item: any) => {
      const shouldItemBeChecked =
        (item.label === mySkillsLabel && isMySkillChecked) ||
        (item.value && payload?.includes(item.value));
      const shouldIncludeInPayload = shouldItemBeChecked;

      return {
        ...item,
        checked: shouldIncludeInPayload,
      };
    });
    filterState.skillName.list = updatedSkillList;
    setFiltersAndDispatch(data, filterState.skillName, payloadForSearchableFilters, payload);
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
      if (item.checked && item.value) {
        payload = payload ? `${payload},${item.value}` : `${item.value}`;

        payloadForSearchableFilters[item.value] = true;
      } else if (filters.canSearch && item.value) {
        payloadForSearchableFilters[item.value] = false;
      }
    });
    if (data.filterType === FILTER.SKILL_NAME) {
      const selectedSkills = store.getState().catalog.filterState?.skillName;
      payloadForSearchableFilters = { ...selectedSkills, ...payloadForSearchableFilters };
      payloadForSearchableFilters = filterObjectByTruthyValues(payloadForSearchableFilters);
      payload = getTruePropertiesAsString(payloadForSearchableFilters);
      setFiltersAndDispatch(data, filters, payloadForSearchableFilters, payload);
      return;
    }
    if (data.filterType === FILTER.TAG_NAME) {
      const selectedTags = store.getState().catalog.filterState?.tagName;
      payloadForSearchableFilters = { ...selectedTags, ...payloadForSearchableFilters };
      payloadForSearchableFilters = filterObjectByTruthyValues(payloadForSearchableFilters);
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
            const userSkillsObj = userSkills.reduce((obj: any, skill) => {
              obj[skill] = true;
              return obj;
            }, {});
            dispatch(loadUserSkills(userSkillsObj));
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
      if (updatedFilters.tagName && hasKeys(updatedFilters.tagName)) {
        updatedFilters.tagName = convertStringToObject(updatedFilters.tagName as any);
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
    if (queryParams.tagName && hasKeys(queryParams.tagName)) {
      queryParams.tagName = convertStringToObject(queryParams.tagName as any);
    }
    return { ...filtersFromState, ...queryParams };
  }, [filtersFromState]);

  const clearSkillNameSearch = async () => {
    const baseApiUrl = getALMConfig().primeApiURL;
    let updatedskillFilterState = { ...filterState.skillName, isLoading: true };
    setFilterState({ ...filterState, skillName: { ...updatedskillFilterState } });
    //save in window object else call API
    let allSkillNames: any = [];
    if ((window as any).skillFilterOptions) {
      allSkillNames = (window as any).skillFilterOptions;
    } else {
      const allSkillsResponse = await RestAdapter.get({
        url: `${baseApiUrl}data?filter.skillName=true`,
      });
      allSkillNames = getFilterNames(allSkillsResponse) || [];
    }
    const currSkillNameObj = filterState.skillName;
    const qp = getQueryParamsFromUrl();

    const selectedSkills = qp.skillName;
    const skillList = [
      {
        value: "",
        label: GetTranslation("alm.text.mySkills", true),
        checked: false,
      },
    ];
    let list = allSkillNames?.map((skillName: any) => {
      const isSelectedSkill = selectedSkills?.includes(skillName);

      return {
        value: skillName,
        label: skillName,
        checked: isSelectedSkill || false,
      };
    });
    list = [...skillList, ...list];
    const updatedskillName = { ...currSkillNameObj, list: list, isLoading: false };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
  };

  const searchSkillName = debounce(async (query: string, skillName: any) => {
    if (query.length < 3) return;
    //display loader
    let updatedskillName = { ...skillName, isLoading: true };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
    const response = await searchFilterValue(query, "skill");
    const searchedSkillNamesList = response?.skillList?.map((skill: any) => {
      return { label: skill.name, value: skill.name, checked: selectedSkills[skill.name] || false };
    });
    //remove loader
    updatedskillName = { ...skillName, list: skillNamesList, isLoading: false };
    setFilterState({ ...filterState, skillName: { ...updatedskillName } });
  });

  const searchTagName = debounce(async (query: string, tagName: any) => {
    if (query.length < 3) {
      return;
    }
    //display loader
    let updatedTagName = { ...tagName, isLoading: true };
    setFilterState({ ...filterState, tagName: { ...updatedTagName } });
    const response = await searchFilterValue(query, "tag");
    const tagNamesList = response?.tagList?.map((skill: any) => {
      return { label: skill.name, value: skill.name, checked: selectedSkills[skill.name] || false };
    });
    //remove loader
    updatedTagName = { ...tagName, list: tagNamesList, isLoading: false };
    setFilterState({ ...filterState, tagName: { ...updatedTagName } });
  });

  const clearTagNameSearch = async () => {
    const baseApiUrl = getALMConfig().primeApiURL;
    let updatedTagFilterState = { ...filterState.tagName, isLoading: true };
    setFilterState({ ...filterState, tagName: { ...updatedTagFilterState } });
    //save in window object else call API
    const tagsResponse = await RestAdapter.get({
      url: `${baseApiUrl}data?filter.tagName=true&page[limit]=100`,
    });
    const allTagsNames: any = getFilterNames(tagsResponse) || [];
    const currTagObj = filterState.tagName;

    const tagNameFromStore = store.getState().catalog.filterState.tagName;
    const list = allTagsNames?.map((tagName: any) => {
      const isSelectedTag = tagNameFromStore[tagName] || false;

      return {
        value: tagName,
        label: tagName,
        checked: isSelectedTag || false,
      };
    });
    const updatedTagName = { ...currTagObj, list: list, isLoading: false };
    setFilterState({ ...filterState, tagName: { ...updatedTagName } });
  };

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
    searchTagName,
    clearTagNameSearch,
  };
};
