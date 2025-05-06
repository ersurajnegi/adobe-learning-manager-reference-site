/* eslint-disable jsx-a11y/anchor-is-valid */
import { useCallback, useEffect, useState } from "react";
import { CARD_WIDTH, PrimeEvent, WidgetTypeNew } from "../../../utils/widgets/common";
import { getHeading } from "../../../utils/widgets/utils";

import { CategoryWidgetAttributes, PrimeAccount, PrimeLearningObject } from "../../../models";
import { PrimeDispatchEvent } from "../../../utils/widgets/base/EventHandlingBase";
import { getWidgetConfig } from "../../../utils/global";
import styles from "./ALMLearningObjectWidget.module.css";
import PrimeTrainingCardV2 from "../../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2";
import {
  isAnnouncementRecoUGWLinkEnable,
  showAuthorInfo,
  showBookmark,
  showDontRecommend,
  showEffectivenessIndex,
  showPRLInfo,
  showProgressBar,
  showRating,
  showRecommendedReason,
  showSkills,
} from "../../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper";
import { JOBAID } from "../../../utils/constants";
import {
  handleLinkCLick,
  canShowPrice,
  launchPlayerHandler,
  openJobAid,
} from "../../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper";
import { PrimeFeedbackWrapper } from "../../ALMFeedback";
import { useFeedback } from "../../../hooks/feedback";
import { useLearningObjectWidget } from "../../../hooks/customPages/useLearningObjectWidget";
import { useStripScroll } from "../../../hooks/customPages/useStripScroll";
import StripHeader from "../ALMCategoryWidget/StripHeader";
import { GetTranslation } from "../../../utils/translationService";
import { useUserContext } from "../../../contextProviders/userContextProvider";

export const EXTRA_PADDING = 36;
const ROLL_SCROLL_TIME = 1000;

export interface IPrimeStripElementMeta {
  numRows?: number;
  itemsPerRow: number;
  heightPerRow: number;
}

const nameId = "cb-name";
const leftArrowId = "cb-leftNav";
const rightArrowId = "cb-rightNav";
const cardContainerId = "cb-cardHolder";

const ALMLearningObjectWidget: React.FC<{
  widget: any;
  disableLinks?: boolean;
}> = ({ widget, disableLinks = false }) => {
  const { user } = useUserContext() || {};
  const account = user.account as PrimeAccount;

  const {
    fetchedAll,
    fetchingData,
    items,
    maxStripCount,
    skillName,
    fetchMore,
    firstFetchDone,
    containerHeight,
    itemsPerPage,
    searchString,
    hideList,
    addBookmarkHandler,
    removeBookmarkHandler,
    removeItemFromList,
    blockLORecommendationHandler,
    unblockLORecommendationHandler,
    enrollmentHandler,
    updateLearningObject,
    updateState,
  } = useLearningObjectWidget(widget, account);
  const [state, setState] = useState({
    numRows: 1,
    enableArrows: true,
    cardContainerWidth: "",
    firstVisibleItemPosition: 0,
    loadingItemsNeeded: 0, //at max = itemsPerPage
    noResultsItemsNeeded: getWidgetConfig()?.isMobile ? 2 : 5,
    isSmoothScrolling: false,
    maxScrollWidthAvailable: Number.POSITIVE_INFINITY, //caching this instead of querying dom
    disableRightNavIcon: false,
    disableLeftNavIcon: false,
  });
  const {
    numRows,
    enableArrows,
    cardContainerWidth,
    firstVisibleItemPosition,
    disableRightNavIcon,
    disableLeftNavIcon,
  } = state;
  const {
    feedbackTrainingId,
    trainingInstanceId,
    playerLaunchTimeStamp,
    shouldLaunchFeedback,
    handleL1FeedbackLaunch,
    fetchCurrentLo,
    getFilteredNotificationForFeedback,
    submitL1Feedback,
    closeFeedbackWrapper,
  } = useFeedback();

  const cardWidth = CARD_WIDTH;
  const heading = GetTranslation(`${widget.id}.title`);
  const widgetDescription = GetTranslation(`${widget.id}.description`);

  const { rollContainer, onScroll, rollAPage, isLeftNavIconDisabled, isRightNavIconDisabled } =
    useStripScroll({
      itemsPerPage,
      cardWidth,
      items,
      fetchingData,
      fetchMore,
      searchString,
    });

  useEffect(() => {
    fetchMore();
  }, []);
  useEffect(() => {
    const { attributes, type, layoutAttributes } = widget;
    const numberOfCardsLoaded = items.length || 0;
    attributes!.numberOfCardsLoaded = numberOfCardsLoaded;
    const canHideList = [
      WidgetTypeNew.ADMIN_RECO,
      WidgetTypeNew.RECOMMENDATIONS_STRIP,
      WidgetTypeNew.BOOKMARKS,
      WidgetTypeNew.AOI_RECO,
      WidgetTypeNew.CATALOG_BROWSER,
      WidgetTypeNew.CATALOG,
    ].includes(type as WidgetTypeNew);

    if (firstFetchDone && numberOfCardsLoaded === 0 && canHideList) {
      setState(prevState => ({ ...prevState, hideList: true }));
      attributes!.isStripHidden = true;
    }

    if (
      fetchedAll &&
      type === WidgetTypeNew.MYLEARNING &&
      layoutAttributes?.cardsToShow! >= numberOfCardsLoaded &&
      layoutAttributes?.isFullRow === false
    ) {
      widget.layoutAttributes!.overrideCardsToShow = true;
      PrimeDispatchEvent(document, PrimeEvent.ALM_RESIZE_STRIP, false);
    }
  }, [firstFetchDone, items.length, fetchedAll]);

  useEffect(() => {
    if (!account) {
      return;
    }
    let stripMetaInfo: any;
    if (!heading || skillName) {
      stripMetaInfo = getHeading(widget, account, searchString, {
        skillName: skillName,
      });
      if (stripMetaInfo && widget.attributes!.disableLinks) {
        stripMetaInfo.link = undefined;
        stripMetaInfo.seeAllLink = undefined;
      }
    }
  }, [widget, skillName, account]);

  const fetchIfNeeded = useCallback(
    (firstVisibleItemPosition: number) => {
      if (
        !fetchingData &&
        items.length &&
        items.length - firstVisibleItemPosition < itemsPerPage * 2
      ) {
        fetchMore();
      }
    },
    [itemsPerPage, items.length, fetchingData]
  );

  useEffect(() => {
    fetchIfNeeded(firstVisibleItemPosition);
  }, [items.length, firstVisibleItemPosition]);

  const handleAddBookmark = async (loId: string) => {
    return addBookmarkHandler && (await addBookmarkHandler(loId));
  };
  const handleRemoveBookmark = async (loId: string) => {
    return removeBookmarkHandler && (await removeBookmarkHandler(loId));
  };

  const handleBlockLORecommendation = async (loId: string) => {
    return blockLORecommendationHandler && (await blockLORecommendationHandler(loId));
  };
  const handleUnblockLORecommendation = async (loId: string) => {
    return unblockLORecommendationHandler && (await unblockLORecommendationHandler(loId));
  };
  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };

  const handleLoNameClick = (training: PrimeLearningObject, resourceLocation?: string) => {
    if (training.loType === JOBAID) {
      openJobAid(training, resourceLocation);
      return;
    }
    handleLinkCLick(training, widget);
  };
  const handleActionClick = (training: PrimeLearningObject) => {
    handleLinkCLick(training, widget);
  };

  const categoryWidgetWidth = rollContainer.current?.clientWidth;

  const rowTemplate = useCallback((items: any) => {
    return (
      <div className={styles.stripCardContainerRow}>
        <ul className={styles.cardRow}>
          {items.map((item: any, idx: number) => {
            return (
              <li key={`${item.id}_${widget.widgetRef}`} data-index={idx}>
                <div className={`${styles.loCard} ${styles.catalogCard}`}>
                  {getItemTemplate(item, idx)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    );
  }, []);

  const getItemTemplate = (item: any, index: number) => {
    const attributes = widget.attributes as CategoryWidgetAttributes;
    const hideImage = !attributes?.showImage;
    const hideDescription = !attributes?.showDescription;
    return (
      <PrimeTrainingCardV2
        widget={widget}
        training={item}
        showProgressBar={showProgressBar(item)}
        showDontRecommend={false}
        showBookmark={showBookmark(widget)}
        showSkills={showSkills(widget)}
        showPRLInfo={showPRLInfo(widget)}
        showRating={showRating(item, account)}
        showEffectivenessIndex={showEffectivenessIndex(item, account)}
        showRecommendedReason={showRecommendedReason(widget, item)}
        showAuthorInfo={showAuthorInfo(item)}
        showPrice={canShowPrice(item, account)}
        enableAnnouncementRecoUGWLink={isAnnouncementRecoUGWLinkEnable(widget, account)}
        account={account}
        user={user}
        handleAddBookmark={disableLinks ? (() => {}) : handleAddBookmark}
        handleRemoveBookmark={disableLinks ? (() => {}) : handleRemoveBookmark}
        removeItemFromList={disableLinks ? (() => {}) : removeItemFromList}
        handleBlockLORecommendation={disableLinks ? (() => {}) : handleBlockLORecommendation}
        handleUnblockLORecommendation={disableLinks ? (() => {}) : handleUnblockLORecommendation}
        handleLoEnrollment={disableLinks ? (() => {}) : handleLoEnrollment}
        updateLearningObject={disableLinks ? (() => {}) : updateLearningObject}
        handleLoNameClick={disableLinks ? (() => {}) : handleLoNameClick}
        handleActionClick={disableLinks ? (() => {}) : handleActionClick}
        handlePlayerLaunch={disableLinks ? (() => {}) : launchPlayerHandler}
        handleL1FeedbackLaunch={disableLinks ? (() => {}) : handleL1FeedbackLaunch}
      ></PrimeTrainingCardV2>
    );
  };

  useEffect(() => {
    const noCardsWithGap = categoryWidgetWidth ? Math.floor(categoryWidgetWidth / 308) : 0;
    const cardWithoutGap = categoryWidgetWidth
      ? Math.floor((categoryWidgetWidth - noCardsWithGap * 308) / 288)
      : 0;
    updateState({ itemsPerPage: categoryWidgetWidth ? noCardsWithGap + cardWithoutGap : 0 });
  }, [categoryWidgetWidth]);

  return (
    <>
      {shouldLaunchFeedback && (
        <PrimeFeedbackWrapper
          trainingId={feedbackTrainingId}
          trainingInstanceId={trainingInstanceId}
          playerLaunchTimeStamp={playerLaunchTimeStamp}
          fetchCurrentLo={fetchCurrentLo}
          getFilteredNotificationForFeedback={getFilteredNotificationForFeedback}
          submitL1Feedback={submitL1Feedback}
          closeFeedbackWrapper={closeFeedbackWrapper}
        />
      )}
      <section role="region" aria-labelledby={nameId}>
        <StripHeader
          heading={heading}
          widgetId={widget.id}
          widgetDescription={widgetDescription}
          isLeftNavIconDisabled={isLeftNavIconDisabled()}
          isRightNavIconDisabled={isRightNavIconDisabled()}
          rollAPage={rollAPage}
        />
        <div
          id={cardContainerId}
          data-automationid={cardContainerId}
          className={styles.stripCardContainer}
          tabIndex={-1}
          ref={rollContainer}
          onScroll={onScroll}
          style={{
            height: containerHeight,
          }}
        >
          {rowTemplate(items)}
        </div>
      </section>
    </>
  );
};

export default ALMLearningObjectWidget;
