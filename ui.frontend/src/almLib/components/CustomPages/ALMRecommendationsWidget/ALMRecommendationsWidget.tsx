import { useState, useEffect, useCallback } from 'react';
import { JsonApiParse } from '../../../utils/jsonAPIAdapter';
import { GetTranslation } from '../../../utils/translationService';
import { getALMObject, getALMConfig } from '../../../utils/global';
import { PrimeAccount } from '../../../models';
import { makeStripsConfig } from './recommendations.helper';
import { DOWN_ARROW_FILLED } from '../../../utils/inline_svg';
import { RestAdapter } from '../../../utils/restAdapter';
import { CPENEW, update, VIEW } from '../../../utils/constants';
import { useUserContext } from '../../../contextProviders/userContextProvider';
import ALMCoursePathWidget from '../ALMCoursePathWidget/ALMCoursePathWidget';
import styles from './ALMRecommendationsWidget.module.css';

export const WIDGET_NAME = 'recommendations';
let MAX_STRIPS_TO_SHOW = 12;
let STRIPS_TO_LOAD_COUNT = 4;

const ALMRecommendationsWidget: React.FC<{
  widget: any;
  disableLinks?: boolean;
  isInspectMode?: boolean;
}> = ({ widget, disableLinks = false, isInspectMode = false }) => {
  const { user } = useUserContext() || {};
  const account = user?.account as PrimeAccount;

  const [recommendationCriteriaStripList, setRecommendationCriteriaStripList] = useState<any[]>([]);
  const [allRecommendationCriteriaStripList, setAllRecommendationCriteriaStripList] = useState<
    any[]
  >([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!user?.id || !account || isLoading) {
        return;
      }

      setIsLoading(true);

      try {
        const response = await getRecommendationStrips(user.id);
        const parsedResponse = JsonApiParse(response);

        let allRecommendationCriteriaStripList = [];

        if (account?.recommendationAccountType === CPENEW && !account.prlCriteria.enabled) {
          MAX_STRIPS_TO_SHOW = 5;
          STRIPS_TO_LOAD_COUNT = 2;
          const ignoreStrip = new Set(['DISCOVERY_STRIP']);

          allRecommendationCriteriaStripList = (
            parsedResponse as any
          ).recommendationCriteriaStripList.filter(
            (response: any) => !ignoreStrip.has(response.stripType)
          );

          allRecommendationCriteriaStripList = allRecommendationCriteriaStripList.slice(
            0,
            MAX_STRIPS_TO_SHOW
          );
        } else {
          allRecommendationCriteriaStripList = (
            parsedResponse as any
          ).recommendationCriteriaStripList.slice(0, MAX_STRIPS_TO_SHOW);
        }

        const nextStripsSet = allRecommendationCriteriaStripList.splice(0, STRIPS_TO_LOAD_COUNT);
        const configuredStrips = makeStripsConfig(nextStripsSet, widget.attributes);

        setRecommendationCriteriaStripList(configuredStrips);
        setAllRecommendationCriteriaStripList(allRecommendationCriteriaStripList);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [user?.id, account?.id]);

  const getRecommendationStrips = (userId: string) => {
    const url = `${getALMConfig().primeApiURL}/users/${userId}/recommendationStrips`;
    return RestAdapter.ajax({
      url,
      method: 'GET',
    });
  };

  const handleLoadMore = useCallback(() => {
    const loadCount =
      account?.recommendationAccountType === CPENEW && !account?.prlCriteria.enabled
        ? 3
        : STRIPS_TO_LOAD_COUNT;

    const nextStripsSet = allRecommendationCriteriaStripList.slice(0, loadCount);
    const remainingStrips = allRecommendationCriteriaStripList.slice(loadCount);

    const configuredStrips = makeStripsConfig(nextStripsSet, widget.attributes);

    setRecommendationCriteriaStripList(prev => [...prev, ...configuredStrips]);
    setAllRecommendationCriteriaStripList(remainingStrips);
  }, [allRecommendationCriteriaStripList, account, widget.attributes]);

  const renderLoadMore = useCallback(() => {
    if (allRecommendationCriteriaStripList.length <= 0) {
      return null;
    }

    return (
      <button className={styles.loadMoreButton} onClick={handleLoadMore}>
        {GetTranslation('viewMore')}
        {DOWN_ARROW_FILLED()}
      </button>
    );
  }, [allRecommendationCriteriaStripList.length, handleLoadMore]);

  const showSkillInterestViewUpdate = useCallback(() => {
    let showSkillInterestViewUpdate = false;

    if (account?.recommendationAccountType === CPENEW && !account.prlCriteria.enabled) {
      if (!account.exploreSkills) {
        showSkillInterestViewUpdate = false;
      } else {
        showSkillInterestViewUpdate = true;
      }
    }

    return showSkillInterestViewUpdate;
  }, [account]);

  return (
    <>
      {recommendationCriteriaStripList.map((strip: any) => {
        return (
          <div key={strip.id || strip.layoutAttributes?.id} className={styles.recoStripContainer}>
            <ALMCoursePathWidget
              widget={strip}
              disableLinks={disableLinks}
              isInspectMode={isInspectMode}
            />
          </div>
        );
      })}
      <div className={styles.extraActionContainer}>
        {showSkillInterestViewUpdate() && (
          <span>
            <a
              href="javascript:void(0)"
              data-automationid="primelxp-view-skills"
              className={styles.skillLinkReco}
              onClick={() => {
                getALMObject().navigateToSkillsPage(VIEW);
              }}
            >
              {GetTranslation('lo.strip.view')}
            </a>
            /
            <a
              href="javascript:void(0)"
              data-automationid="primelxp-update-skills"
              className={styles.skillLinkReco}
              onClick={() => {
                getALMObject().navigateToSkillsPage(update);
              }}
            >
              {GetTranslation('lo.strip.update')}
            </a>
          </span>
        )}
        {allRecommendationCriteriaStripList.length > 0 && (
          <div className={styles.loadMoreButtonContainer}>{renderLoadMore()}</div>
        )}
      </div>
    </>
  );
};

export default ALMRecommendationsWidget;
