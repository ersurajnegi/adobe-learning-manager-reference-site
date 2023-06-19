import { useEffect, useCallback, useState } from "react";
import APIServiceInstance from "../../common/APIService";
import { QueryParams } from "../../utils/restAdapter";
import { PrimeUserBadge } from "../../models";
import { getALMObject, getALMUser } from "../../utils/global";
import { useDispatch, useSelector } from "react-redux";
import { State } from "../../store/state";
import { loadBadges, paginateBadges } from "../../store/actions/badge/action";

const queryParams: QueryParams = {
  "page[offset]": 0,
  "page[limit]": 10,
  include: "badge,model,model.skill",
  sort: "-dateAchieved",
};

export const useBadges = () => {
  const { badges, next } = useSelector((state: State) => state.badge);
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useDispatch();
  const getUserId = async () => {
    if (!getALMObject().isPrimeUserLoggedIn()) {
      return;
    }
    const userResponse = await getALMUser();
    return userResponse?.user?.id;
  };

  const getBadgesList = useCallback(async () => {
    const userId = await getUserId();
    if (!userId) {
      return;
    }

    try {
      setIsLoading(true);
      const response = await APIServiceInstance.getUsersBadges(
        userId,
        queryParams
      );
      dispatch(
        loadBadges({
          badges: response?.badgeList || [],
          next: response?.links?.next || "",
        })
      );
      setIsLoading(false);
    } catch (e) {
      console.error("Error fetching badges: ", e);
      dispatch(
        loadBadges({
          badges: [] as PrimeUserBadge[],
          next: "",
        })
      );
      setIsLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    getBadgesList();
  }, [getBadgesList]);

  //pagination
  const loadMoreBadge = useCallback(async () => {
    if (!next) return;
    const parsedResponse = await APIServiceInstance.loadMore(next);
    dispatch(
      paginateBadges({
        badges: parsedResponse!.userBadgeList || [],
        next: parsedResponse!.links?.next || "",
      })
    );
  }, [dispatch, next]);

  return { badges, loadMoreBadge, isLoading };
};

export default useBadges;
