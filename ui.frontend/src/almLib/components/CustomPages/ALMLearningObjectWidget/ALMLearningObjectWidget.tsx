/* eslint-disable jsx-a11y/anchor-is-valid */
import {useCallback, useEffect} from 'react';
import {CARD_WIDTH} from '../../../utils/widgets/common';

import {PrimeAccount, PrimeLearningObject} from '../../../models';
import styles from './ALMLearningObjectWidget.module.css';
import PrimeTrainingCardV2 from '../../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2';
import {
  isAnnouncementRecoUGWLinkEnable,
  showAuthorInfo,
  showBookmark,
  showEffectivenessIndex,
  showPRLInfo,
  showProgressBar,
  showRating,
  showRecommendedReason,
  showSkills,
} from '../../Widgets/ALMPrimeStrip/ALMPrimeStrip.helper';
import {JOBAID} from '../../../utils/constants';
import {
  handleLinkCLick,
  canShowPrice,
  launchPlayerHandler,
  openJobAid,
} from '../../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper';
import {PrimeFeedbackWrapper} from '../../ALMFeedback';
import {useFeedback} from '../../../hooks/feedback';
import {useLearningObjectWidget} from '../../../hooks/customPages/useLearningObjectWidget';
import {useStripScroll} from '../../../hooks/customPages/useStripScroll';
import StripHeader from '../ALMCategoryWidget/StripHeader';
import {GetTranslation} from '../../../utils/translationService';
import {useUserContext} from '../../../contextProviders/userContextProvider';

const nameId = 'cb-name';
const cardContainerId = 'cb-cardHolder';

const ALMLearningObjectWidget: React.FC<{
  widget: any;
  disableLinks?: boolean;
}> = ({widget, disableLinks = false}) => {
  const {user} = useUserContext() || {};
  const account = user.account as PrimeAccount;

  const {
    fetchingData,
    items,
    fetchMore,
    containerHeight,
    itemsPerPage,
    searchString,
    addBookmarkHandler,
    removeBookmarkHandler,
    enrollmentHandler,
    updateLearningObject,
    updateState,
  } = useLearningObjectWidget(widget, account);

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

  const {rollContainer, onScroll, rollAPage, isLeftNavIconDisabled, isRightNavIconDisabled} =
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

  const handleAddBookmark = async (loId: string) => {
    return addBookmarkHandler && (await addBookmarkHandler(loId));
  };
  const handleRemoveBookmark = async (loId: string) => {
    return removeBookmarkHandler && (await removeBookmarkHandler(loId));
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
        handleAddBookmark={handleAddBookmark}
        handleRemoveBookmark={handleRemoveBookmark}
        handleLoEnrollment={handleLoEnrollment}
        updateLearningObject={updateLearningObject}
        handleLoNameClick={handleLoNameClick}
        handleActionClick={handleActionClick}
        handlePlayerLaunch={launchPlayerHandler}
        handleL1FeedbackLaunch={handleL1FeedbackLaunch}
      ></PrimeTrainingCardV2>
    );
  };

  useEffect(() => {
    const noCardsWithGap = categoryWidgetWidth ? Math.floor(categoryWidgetWidth / 308) : 0;
    const cardWithoutGap = categoryWidgetWidth
      ? Math.floor((categoryWidgetWidth - noCardsWithGap * 308) / 288)
      : 0;
    updateState({itemsPerPage: categoryWidgetWidth ? noCardsWithGap + cardWithoutGap : 0});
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
