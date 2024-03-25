import { useState, useEffect, useCallback } from "react";
import { JsonApiParse } from "../../../utils/jsonAPIAdapter";

import { GetTranslation } from "../../../utils/translationService";
import { GetSkillsPageLink } from "../../../utils/widgets/base/EventHandlingBase";
import { Widget, WidgetType } from "../../../utils/widgets/common";
import { GetThemePrimaryColor } from "../../../utils/widgets/themes";
import {
  GetPrimeUser,
  GetPrimeApiBasePath,
  GetPrimeObj,
  SetUserAccount,
} from "../../../utils/widgets/windowWrapper";
import { getALMUser } from "../../../utils/global";
import {
  PrimeAccount,
  PrimeRecommendationCriteriaStrip,
  PrimeUser,
} from "../../../models";
import { makeStripsConfig } from "./recommendations.helper";
import { DOWN_ARROW_FILLED } from "../../../utils/inline_svg";
import { RestAdapter } from "../../../utils/widgets/base/reastAdapter";
import { ALMPrimeStrip } from "../ALMPrimeStrip";

const FOOTER_MIN_WIDTH = 300;
const FOOTER_HEIGHT = 100;
const WIDGET_REF = "com.adobe.captivateprime.recommendations";
export const WIDGET_NAME = "prime-recommendations";
let MAX_STRIPS_TO_SHOW = 12;
let STRIPS_TO_LOAD_COUNT = 4;

const ALMPrimeRecommendations: React.FC<{
  widget: Widget;
  doRefresh: boolean;
}> = ({ widget, doRefresh }) => {
  const [user, setUser] = useState(null as PrimeUser | null);
  const [account, setAccount] = useState(null as PrimeAccount | null);
  const [recommendationCriteriaStripList, setRecommendationCriteriaStripList] =
    useState([] as any[]);
  const [
    allRecommendationCriteriaStripList,
    setAllRecommendationCriteriaStripList,
  ] = useState([]);
  const [doRefreshState, setDoRefreshState] = useState(false);
  useEffect(() => {
    (async () => {
      const response = await getALMUser();
      //NEGI for widgets, will remove thiis
      SetUserAccount(response?.user!, response?.user?.account!);
      setAccount(response?.user?.account || ({} as PrimeAccount));
      setUser(response?.user || ({} as PrimeUser));
    })();
  }, []);

  useEffect(() => {
    recommendationCriteriaStripList.forEach((strip) => {
      strip.layoutAttributes = {
        ...widget.layoutAttributes,
        id: strip.layoutAttributes.id,
      };
    });
    console.log(widget, recommendationCriteriaStripList);
    setDoRefreshState((prev) => !prev);
  }, [doRefresh]);
  useEffect(() => {
    async function fetchData() {
      const response = await getRecommendationStrips(user?.id!);
      // const parsedResponse = JsonApiParse(response, WidgetType.RECOMMENDATIONS);
      const parsedResponse = JsonApiParse(response);
      // ... rest of your logic here

      let allRecommendationCriteriaStripList = [];
      if (
        account?.recommendationAccountType === "CPENEW" &&
        !account.prlCriteria.enabled
      ) {
        MAX_STRIPS_TO_SHOW = 5;
        STRIPS_TO_LOAD_COUNT = 2;
        const ignoreStrip = new Set(["DISCOVERY_STRIP"]);

        allRecommendationCriteriaStripList = (
          parsedResponse as any
        ).recommendationCriteriaStripList.filter(
          (response: any) => !ignoreStrip.has(response.stripType)
        );
        if (widget.attributes?.view === "consolidated") {
          allRecommendationCriteriaStripList =
            allRecommendationCriteriaStripList.filter(
              (response: any) => response.stripType == "SUPER_RELEVANT_STRIP"
            );
        } else if (widget.attributes?.view === "individual") {
          allRecommendationCriteriaStripList =
            allRecommendationCriteriaStripList.filter(
              (response: any) => response.stripType != "SUPER_RELEVANT_STRIP"
            );
        }
        allRecommendationCriteriaStripList =
          allRecommendationCriteriaStripList.slice(0, MAX_STRIPS_TO_SHOW);
      } else {
        allRecommendationCriteriaStripList = (
          parsedResponse as any
        ).recommendationCriteriaStripList.slice(0, MAX_STRIPS_TO_SHOW);
      }
      const nextStripsSet = allRecommendationCriteriaStripList.splice(
        0,
        STRIPS_TO_LOAD_COUNT
      );
      const configuresStrips = makeStripsConfig(nextStripsSet);
      setRecommendationCriteriaStripList(configuresStrips);
      setAllRecommendationCriteriaStripList(allRecommendationCriteriaStripList);
    }
    if (user && user.id && account) {
      fetchData();
    }
  }, [user, account]);

  const getRecommendationStrips = (userId: string) => {
    const url = `${GetPrimeApiBasePath()}/users/${userId}/recommendationStrips`;
    return RestAdapter.ajax({
      url,
      method: "GET",
    });
  };

  const handleLoadMore = useCallback(() => {
    let nextStripsSet: PrimeRecommendationCriteriaStrip[] = [];
    if (
      account?.recommendationAccountType === "CPENEW" &&
      !account?.prlCriteria.enabled
    ) {
      nextStripsSet = allRecommendationCriteriaStripList.splice(0, 3);
    } else {
      nextStripsSet = allRecommendationCriteriaStripList.splice(
        0,
        STRIPS_TO_LOAD_COUNT
      );
    }

    const configuresStrips = makeStripsConfig(nextStripsSet);
    setRecommendationCriteriaStripList((prev) => [
      ...prev,
      ...configuresStrips,
    ]);
  }, [allRecommendationCriteriaStripList.length, account, user]);

  const renderLoadMore = useCallback(() => {
    if (allRecommendationCriteriaStripList.length <= 0) {
      return "";
    }
    return (
      <button className="primelxp-load-more" onClick={handleLoadMore}>
        {/* {GetTranslation('viewMore')}  */}
        View More
        {DOWN_ARROW_FILLED()}
      </button>
    );
  }, [allRecommendationCriteriaStripList.length]);
  const showSkillInterestViewUpdate = useCallback(() => {
    let showSkillInterestViewUpdate = false;
    if (
      account?.recommendationAccountType === "CPENEW" &&
      !account.prlCriteria.enabled
    ) {
      widget.attributes?.view === "individual" &&
      !GetPrimeObj().commonConfig.isMobile &&
      account.exploreSkills
        ? (showSkillInterestViewUpdate = true)
        : (showSkillInterestViewUpdate = false);
    }

    return (
      showSkillInterestViewUpdate &&
      !GetPrimeObj().commonConfig.hideSkillInterestViewUpdate
    );
  }, [account, user, widget.attributes?.view]);

  return (
    <>
      {recommendationCriteriaStripList.map((strip: any, index: number) => {
        return (
          <ALMPrimeStrip
            widget={strip}
            doRefresh={doRefreshState}
            key={index}
          />
        );
      })}
      <div>
        {showSkillInterestViewUpdate() && (
          <span>
            <a
              href="#"
              data-automationid="primelxp-view-skills"
              data-reflink={`${GetSkillsPageLink()}?mode=view`}
              className="primelxp-skillLink-reco"
              // style={{ color: GetThemePrimaryColor(), marginLeft: "20px" }}
            >
              {GetTranslation("lo.strip.view")}
              "lo.strip.view"
            </a>
            /
            <a
              href="#"
              data-automationid="primelxp-update-skills"
              data-reflink={`${GetSkillsPageLink()}?mode=update`}
              className="primelxp-skillLink-reco"
              // style={{ color: GetThemePrimaryColor() }}
            >
              {GetTranslation("lo.strip.update")}
              "lo.strip.update"
            </a>
          </span>
        )}
        {allRecommendationCriteriaStripList.length > 0 && (
          <div className="primelxp-recommendations">{renderLoadMore()}</div>
        )}
      </div>
    </>
  );
};

export default ALMPrimeRecommendations;
