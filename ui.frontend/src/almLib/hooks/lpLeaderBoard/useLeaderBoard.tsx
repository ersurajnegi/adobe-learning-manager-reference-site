import { useEffect, useState } from "react";
import {
  PrimeGamificationSettings,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeUser,
} from "../../models";
import { getALMConfig } from "../../utils/global";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";
import { get } from "http";

export const useLeaderBoard = (
  training: PrimeLearningObject,
  trainingInstanceId: PrimeLearningObjectInstance
) => {
  const baseApiUrl = getALMConfig().primeApiURL;
  const headers = { "content-type": "application/json" };
  const [leaderBoardList, setLeaderBoardList] = useState([] as PrimeUser[]);
  const [currentUser, setCurrentUser] = useState({} as PrimeUser);
  const [isGamificationEnabled, setIsGamificationEnabled] = useState(false);
  const [gamificationRules, setGamificationRules] = useState(
    [] as PrimeGamificationSettings[]
  );
  const url = `${baseApiUrl}learningObjects/${training.id}/instances/${trainingInstanceId.id}`;

  useEffect(() => {
    if (isGamificationEnabled) {
      fetchLeaderBoardResults();
      fetchLoRules();
      fetchCurrentUserRank();
    }
  }, [isGamificationEnabled]);

  useEffect(() => {
    getIsGamificationEnabled();
  }, []);

  const getResponse = async (url: string) => {
    const response = await RestAdapter.ajax({
      url: url,
      method: "GET",
      headers: headers,
    });
    return JsonApiParse(response);
  };

  const getIsGamificationEnabled = async () => {
    const parsedResponse = await getResponse(url);
    setIsGamificationEnabled(
      parsedResponse.learningObjectInstance.gamificationEnabled
    );
  };

  const fetchCurrentUserRank = async () => {
    const fetchCurrentUserRankUrl = `${url}/leaderboard/myRank`;
    const parsedResponse = await getResponse(fetchCurrentUserRankUrl);
    setCurrentUser(parsedResponse.leaderBoardUser);
  };

  const fetchLeaderBoardResults = async () => {
    const fetchLeaderBoardReultsUrl = `${url}/leaderboard`;
    const parsedResponse = await getResponse(fetchLeaderBoardReultsUrl);
    setLeaderBoardList(parsedResponse.leaderBoardUserList);
  };

  const fetchLoRules = async () => {
    const fetchLoRulesUrl = `${url}/gamificationSettings`;
    const parsedResponse = await getResponse(fetchLoRulesUrl);
    setGamificationRules(parsedResponse.gamificationSettingsList);
  };
  return {
    leaderBoardList,
    fetchLeaderBoardResults,
    currentUser,
    fetchLoRules,
    gamificationRules,
  };
};
