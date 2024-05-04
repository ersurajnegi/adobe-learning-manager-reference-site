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
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import APIServiceInstance from "../../common/APIService";
import { PrimeLearningObject, PrimeUser } from "../../models/PrimeModels";
import {
  loadTrainings,
  paginateTrainings,
} from "../../store/actions/catalog/action";
import { defaultSearchInDropdownList } from "../../store/reducers/catalog";
import { State } from "../../store/state";
import { getALMConfig } from "../../utils/global";
import { enrollTraining, getTraining } from "../../utils/lo-utils";

import { useFilter } from "../catalog/useFilter";
import { useSearch } from "../catalog/useSearch";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { GetTranslation } from "../../utils/translationService";
import { INTERNAL_STR } from "../../utils/constants";

export const useAuthor = (authorId: string, authorType: string) => {
  //To Do: need to check a better way of doing this
  const [state, setState] = useState<{
    isLoading: boolean;
    errorCode: string;
  }>({ isLoading: false, errorCode: "" });
  const { isLoading, errorCode } = state;
  const [trainings, setTrainings] = useState([] as PrimeLearningObject[]);
  const [totalTrainings, setTotalTrainings] = useState(0);
  const [authorDetails, setAuthorDetails] = useState({} as PrimeUser);
  const { sort, next } = useSelector((state: State) => state.catalog);
  const baseApiUrl = getALMConfig().primeApiURL;
  const { query, handleSearch, resetSearch, getSearchSuggestions } =
    useSearch();
  const { filters, filterState, updateFilters, updatePriceRangeFilter } =
    useFilter();
  const dispatch = useDispatch();
  const fetchTrainings = useCallback(
    async (selectedKey) => {
      try {
        const queryParam: QueryParams = {};
        const postBody = {
          "filter.authors": [
            {
              authorId: parseInt(authorId),
              authorType: authorType,
            },
          ],
        };
        const headers = { "content-type": "application/json" };
        queryParam["sort"] = selectedKey;
        queryParam["include"] = "skills.skillLevel.skill";
        const url = `${baseApiUrl}learningObjects/query`;
        const response = await RestAdapter.ajax({
          url: url,
          method: "POST",
          params: queryParam,
          body: JSON.stringify(postBody),
          headers: headers,
        });
        const parsedResponse = JsonApiParse(response);
        setTrainings(parsedResponse.learningObjectList);
        setTotalTrainings((parsedResponse as any)?.meta.count);
        setState({ isLoading: false, errorCode: "" });
      } catch (error: any) {
        dispatch(loadTrainings([] as PrimeLearningObject[]));
        setState({ isLoading: false, errorCode: error.status });
      }
    },
    [dispatch, authorId]
  );
  const getUserDetails = async (userId: string) => {
    try {
      const url = `${baseApiUrl}users/${userId}`;
      const response = await RestAdapter.ajax({
        url: url,
        method: "GET",
      });
      const parsedResponse = JsonApiParse(response);
      setAuthorDetails(parsedResponse.user);
    } catch (error) {
      throw new Error("Failed to get user details");
    }
  };
  useEffect(() => {
    if (authorType === INTERNAL_STR) {
      getUserDetails(authorId);
    }
    fetchTrainings("-date");
  }, [fetchTrainings]);
  const updateLearningObject = async (
    loId: string
  ): Promise<PrimeLearningObject | Error> => {
    try {
      const response = await getTraining(loId);
      setTrainings((prevState) => {
        const list = [...prevState];
        const index = list.findIndex((item) => item.id === loId);
        list[index] = response!;
        return list;
      });
      return response!;
    } catch (error) {
      throw new Error("Updation of learning object failed");
    }
  };
  const enrollmentHandler = useCallback(
    async (
      loId,
      loInstanceId,
      headers = {}
    ): Promise<PrimeLearningObject | Error> => {
      try {
        await enrollTraining(loId, loInstanceId, headers);
        return updateLearningObject(loId);
      } catch (error: any) {
        throw new Error(
          error.responseText
            ? JSON.parse(error.responseText)
            : GetTranslation("alm.enrollment.error")
        );
      }
    },
    []
  );
  //for pagination
  const loadMoreTraining = useCallback(
    async () => {
      if (!next) return;
      try {
        const parsedResponse = await APIServiceInstance.loadMoreTrainings(
          filters,
          sort,
          query,
          next
        );
        dispatch(
          paginateTrainings({
            trainings: parsedResponse!.learningObjectList || [],
            next: parsedResponse!.links?.next || "",
          })
        );
      } catch (error: any) {
        setState({ isLoading: false, errorCode: error.status });
      }
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [dispatch, next, query, sort]
  );

  return {
    trainings,
    totalTrainings,
    loadMoreTraining,
    enrollmentHandler,
    updateLearningObject,
    query,
    handleSearch,
    resetSearch,
    getSearchSuggestions,
    filters,
    filterState,
    updateFilters,
    sort,
    isLoading,
    errorCode,
    hasMoreItems: Boolean(next),
    updatePriceRangeFilter,
    fetchTrainings,
    authorDetails,
  };
};
