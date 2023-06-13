import { useState, useEffect } from "react";
import APIServiceInstance from "../../common/APIService";
import { QueryParams } from "../../utils/restAdapter";
import { PrimeUserBadge } from "../../models";
import { getALMObject, getALMUser } from "../../utils/global";

const queryParams: QueryParams = {
  "page[offset]": 0,
  "page[limit]": 10,
  include: "badge,model,model.skill",
  sort: "-dateAchieved",
};

export const useBadges = () => {
  const [badgeList, setBadgeList] = useState<PrimeUserBadge[] | undefined>(
    undefined
  );

  const getUserId = async () => {
    if (!getALMObject().isPrimeUserLoggedIn()) {
      return;
    }
    const userResponse = await getALMUser();
    return userResponse?.user?.id;
  };

  const getBadgesList = async () => {
    const userId = await getUserId();
    if (!userId) {
      setBadgeList([]);
      return;
    }

    try {
      const badges = await APIServiceInstance.getUsersBadges(
        userId,
        queryParams
      );
      setBadgeList(badges);
    } catch (e) {
      console.error("Error fetching badges:", e);
      setBadgeList([]);
    }
  };

  useEffect(() => {
    getBadgesList();
  }, []);

  return {badgeList};
};

export default useBadges;
