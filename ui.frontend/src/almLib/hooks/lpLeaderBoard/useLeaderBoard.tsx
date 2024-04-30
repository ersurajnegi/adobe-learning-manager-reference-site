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
  trainingInstanceId: PrimeLearningObjectInstance,
  showLeaderBoard: boolean
) => {
  const baseApiUrl = getALMConfig().primeApiURL;
  const headers = { "content-type": "application/json" };
  const [leaderBoardList, setLeaderBoardList] = useState([] as PrimeUser[]);
  const [currentUser, setCurrentUser] = useState({} as PrimeUser);
  const [gamificationSettingsList, setGamificationSettingsList] = useState(
    [] as PrimeGamificationSettings[]
  );
  const url = `${baseApiUrl}learningObjects/${training.id}/instances/${trainingInstanceId.id}`;
  useEffect(() => {
    if (showLeaderBoard) {
      fetchLeaderBoardResults();
      fetchCurrentUserRank();
    }
  }, []);

  const getResponse = async (url: string) => {
    const response = await RestAdapter.ajax({
      url: url,
      method: "GET",
      headers: headers,
    });
    return JsonApiParse(response);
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
    setGamificationSettingsList(parsedResponse.gamificationSettingsList);
  };
  return {
    leaderBoardList,
    fetchLeaderBoardResults,
    currentUser,
    fetchLoRules,
    gamificationSettingsList,
  };
};
