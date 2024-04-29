import { useEffect, useState } from "react";
import { PrimeLearningObject, PrimeUser } from "../../models";
import { getALMConfig } from "../../utils/global";
import { QueryParams, RestAdapter } from "../../utils/restAdapter";
import { JsonApiParse } from "../../utils/jsonAPIAdapter";

export const useLeaderBoard = (
  training: PrimeLearningObject,
  trainingInstanceId: string
) => {
  const baseApiUrl = getALMConfig().primeApiURL;
  const headers = { "content-type": "application/json" };
  const [leaderBoardList, setLeaderBoardList] = useState([] as PrimeUser[]);
  const [currentUser, setCurrentUser] = useState({} as PrimeUser);

  useEffect(() => {
    fetchLeaderBoardResults();
    fetchCurrentUserRank();
  }, []);

  const fetchCurrentUserRank = async () => {
    const url = `${baseApiUrl}learningObjects/${training.id}/instances/${trainingInstanceId}/leaderboard/myRank`;
    const response = await RestAdapter.ajax({
      url: url,
      method: "GET",
      headers: headers,
    });
    const parsedResponse = JsonApiParse(response);
    setCurrentUser(parsedResponse.leaderBoardUser);
  };

  const fetchLeaderBoardResults = async () => {
    const params: QueryParams = {};
    const url = `${baseApiUrl}learningObjects/${training.id}/instances/${trainingInstanceId}/leaderboard`;
    const response = await RestAdapter.ajax({
      url: url,
      method: "GET",
      headers: headers,
    });
    const parsedResponse = JsonApiParse(response);
    setLeaderBoardList(parsedResponse.leaderBoardUserList);
  };
  return { leaderBoardList, fetchLeaderBoardResults, currentUser };
};
