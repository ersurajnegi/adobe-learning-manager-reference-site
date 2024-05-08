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
  let { trainings } = useSelector((state: State) => state.catalog);
  const [totalTrainings, setTotalTrainings] = useState(0);
  const [authorDetails, setAuthorDetails] = useState({} as PrimeUser);
  const { next } = useSelector((state: State) => state.catalog);
  const baseApiUrl = getALMConfig().primeApiURL;
  const { query, handleSearch, resetSearch, getSearchSuggestions } =
    useSearch();
  const dispatch = useDispatch();
  const fetchTrainings = useCallback(
    async (selectedKey) => {
      try {
        setState({ isLoading: true, errorCode: "" });
        const response = await APIServiceInstance.getTrainingsForAuthor(
          authorId,
          authorType,
          selectedKey
        );
        dispatch(loadTrainings(response));
        const meta = response?.meta || {};
        setTotalTrainings((meta as any).count);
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

      const list = [...trainings!];
      const index = list.findIndex((item) => item.id === loId);
      list[index] = response!;

      trainings = [...list];

      return response!;
    } catch (error) {
      throw new Error();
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
  const loadMoreTraining = useCallback(
    async (selectedKey = "-date") => {
      if (!next) return;
      try {
        const parsedResponse = await APIServiceInstance.getTrainingsForAuthor(
          authorId,
          authorType,
          selectedKey,
          next
        );
        dispatch(
          paginateTrainings({
            trainings: parsedResponse!.trainings || [],
            next: parsedResponse!.next || "",
          })
        );
      } catch (error: any) {
        setState({ isLoading: false, errorCode: error.status });
      }
    }, // eslint-disable-next-line react-hooks/exhaustive-deps
    [dispatch, next, query]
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
    isLoading,
    errorCode,
    hasMoreItems: Boolean(next),
    fetchTrainings,
    authorDetails,
  };
};
