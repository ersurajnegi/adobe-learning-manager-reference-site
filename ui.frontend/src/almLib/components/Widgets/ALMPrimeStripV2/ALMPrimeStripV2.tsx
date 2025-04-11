/* eslint-disable jsx-a11y/anchor-is-valid */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CARD_WIDTH,
  WidgetType,
} from "../../../utils/widgets/common";
import {
  handleLinkClick,
  sliceArrayIntoChunks,
} from "../../../utils/widgets/utils";

import { usePrimeStripV2 } from "../../../hooks/widgets/usePrimeStripV2";

import {
  LEFT_ARROW_SVG,
} from "../../../utils/inline_svg";
import {CategorySource, CategoryWidgetAttributes, CustomWidget, PrimeAccount, PrimeLearningObject } from "../../../models";

import {
  getALMConfig,

  getWidgetConfig,

} from "../../../utils/global";
import styles from "./ALMPrimeStripV2.module.css";
import { GetTranslation } from "../../../utils/translationService";


import { PrimeFeedbackWrapper } from "../../ALMFeedback";
import { useFeedback } from "../../../hooks/feedback";
import { debounce } from "../../../utils/catalog";
import { ALMCategoryCard } from "../../ALMCategoryCard";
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

const ALMPrimeStripV2: React.FC<{
  widget: CustomWidget;
}> = ({ widget }) => {
  const { user } = useUserContext() || {};
  const account = user.account as PrimeAccount;
  const rollContainer = useRef<HTMLDivElement>(null);
  const {
    fetchedAll,
    fetchingData,
    items,
    fetchMore,
    firstFetchDone,
  } = usePrimeStripV2(widget as any, account);
  const [state, setState] = useState({
    // containerWidth: "",
    containerHeight: "",
    numRows: 1,
    itemsPerPage: 1,
    enableArrows: true,
    // cardContainerWidth: "",
    searchString: "",
    firstVisibleItemPosition: 0,
    loadingItemsNeeded: 0, //at max = itemsPerPage
    noResultsItemsNeeded: getWidgetConfig()?.isMobile ? 2 : 5,
    hideList: false,
    isSmoothScrolling: false,
    maxScrollWidthAvailable: Number.POSITIVE_INFINITY, //caching this instead of querying dom
    disableRightNavIcon: false,
    disableLeftNavIcon: false,
  });
  const {
    containerHeight,
    numRows,
    itemsPerPage,
    searchString,
    firstVisibleItemPosition,
    hideList,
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


  const scrollTimeout = useRef<NodeJS.Timeout | null>(null);
  useEffect(() => {
    fetchMore(searchString);
  }, []);
  useEffect(() => {
    if (
      firstFetchDone &&
      items.length === 0 &&
      (
        widget.widgetRef === WidgetType.CATEGORY
    ) ){
      setState(prevState => {
        return { ...prevState, hideList: true };
      });
    }
  }, [firstFetchDone, items.length]);


  const debouncedFetchSearchResults = useCallback(
    debounce((newSearchString: string) => fetchMore(newSearchString)),
    [fetchMore]
  );

  const handleSearchInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const searchInput = e.target.value;
      // console.log("handleSearchInput called, searchInput = ", searchInput);
      setState(prevState => ({
        ...prevState,
        searchString: searchInput,
      }));
      debouncedFetchSearchResults(searchInput);
    },
    [debouncedFetchSearchResults]
  );

  const getLoadingCards = useCallback(() => {
    const arr = getRowArrsByPageArr(Array.from({ length: itemsPerPage * numRows }));

    return arr.map((rowArrs, _pageIdx) => {
      return (
        <div
          className={styles.stripCardContainerPage}
          style={{
            // width: cardContainerWidth,
            height: containerHeight,
          }}
          data-page-index={_pageIdx}
        >
          {rowArrs.map((rowArr, _rowIdx) => {
            return (
              <div
                className={styles.stripCardContainerPageRow}
                style={{ paddingTop: `${_rowIdx > 0 ? 20 : 0}px` }}
                key={_pageIdx + "_" + _rowIdx}
              >
                <ul>
                  {rowArr.map((element, idx) => {
                    return (
                      <li
                        key={_pageIdx + "_" + _rowIdx + "_" + idx}
                        data-index={_pageIdx + "_" + _rowIdx + "_" + idx}
                      >
                        <div className={styles.loadingCard}>
                          {getALMConfig()._cardProperties.cardLoadingImage}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      );
    });
  }, [itemsPerPage, numRows]);

  const rowTemplate =useCallback((items :any) =>{
    return (
        
              <div
                className={styles.stripCardContainerPageRow}
                // style={{ paddingTop: `${_card_index > 0 ? EXTRA_PADDING : 0}px` }}
              >
                <ul className={styles.cardRow}>
                  {items.map((item:any, idx: number) => {
                    return (
                      <li
                        key={`${item.id}_${widget.widgetRef}`}
                        data-index={idx}
                      >
                        <div className={`${styles.loCard} ${styles.catalogCard }`}>
                          {getItemTemplate(item, idx)}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>

    )

  }, [])


  const getRowArrsByPageArr = useCallback(
    items => {
      const rowArrsByPageArr: any[][][] = [];
      const itemsPerRow = itemsPerPage / numRows;
      const pageSlicedElementsArr: any[][] = sliceArrayIntoChunks(items, itemsPerPage);
      for (let ii = 0; ii < pageSlicedElementsArr.length; ii++) {
        const rowSlicedElementsArrPerPage: any[] = sliceArrayIntoChunks(
          pageSlicedElementsArr[ii],
          itemsPerRow
        );
        rowArrsByPageArr.push(rowSlicedElementsArrPerPage);
      }
      return rowArrsByPageArr;
    },
    [itemsPerPage, numRows, items.length]
  );

  const fetchIfNeeded = useCallback(
    (firstVisibleItemPosition: number) => {
      if (
        !fetchingData &&
        items.length &&
        items.length - firstVisibleItemPosition < itemsPerPage * 2
      ) {
        fetchMore(searchString);
      }
    },
    [itemsPerPage, items.length, fetchingData]
  );

  useEffect(() => {
    fetchIfNeeded(firstVisibleItemPosition);
  }, [items.length, firstVisibleItemPosition]);


  const getFirstVisibleItemAfterSwipe = useCallback(
    (offsetLeftToUse: number): number => {
      //get the page which contains it
      const itemsPerRow = itemsPerPage / numRows;
      const oneItemWidth = cardWidth;
      const numItems = Math.round(offsetLeftToUse / oneItemWidth);
      const numPages = Math.floor(numItems / itemsPerRow);
      const retval = numPages * itemsPerPage + (numItems % itemsPerRow);
      return retval;
    },
    [itemsPerPage, numRows, cardWidth]
  );
  const rollAPage = useCallback(
    (right: boolean) => {
      let firstVisibleItemPosition_local = firstVisibleItemPosition;
      if (right) {
        firstVisibleItemPosition_local += itemsPerPage;
        fetchIfNeeded(firstVisibleItemPosition);
      } else {
        firstVisibleItemPosition_local -= itemsPerPage;
      }
      if (firstVisibleItemPosition < 0) {
        firstVisibleItemPosition_local = 0;
      }
      scrollTo(firstVisibleItemPosition_local, false, ROLL_SCROLL_TIME);
    },
    [firstVisibleItemPosition, itemsPerPage, items.length, fetchIfNeeded]
  );
  const scrollTo = useCallback(
    (firstVisibleItemPosition: number, smoothScrolling: boolean, scrollTime: number) => {
      const positionToUse = getItemOffsetLeft(
        firstVisibleItemPosition,
        smoothScrolling,
        itemsPerPage,
        numRows
      );
      if (positionToUse != rollContainer.current?.scrollLeft) {
        rollContainer.current?.scrollTo({
          left: positionToUse,
          behavior: "smooth",
        });
      }
      setState(prevState => ({
        ...prevState,
        firstVisibleItemPosition,
      }));
    },
    [itemsPerPage, numRows, cardWidth]
  );

  const getItemOffsetLeft = useCallback(
    (
      firstVisibleItemPosition: number,
      smoothScrolling: boolean,
      itemsPerPage: number,
      numRows: number
    ): number => {
      //get the page which contains it
      const itemsPerRow = itemsPerPage / numRows;
      const pageIdx = firstVisibleItemPosition / itemsPerPage;
      let smoothScrollingPartialCards = 0;
      if (smoothScrolling) {
        //find the nearest card
        smoothScrollingPartialCards = firstVisibleItemPosition % itemsPerRow;
        //console.log("smoothScrollingPartialCards", smoothScrollingPartialCards);
      }
      return (pageIdx * itemsPerRow + smoothScrollingPartialCards) * cardWidth;
    },
    [itemsPerPage, numRows, cardWidth]
  );
  const onScroll = useCallback(
    (event: any) => {
      if (fetchingData) return;
      const { target } = event;
      if ((items.length - (itemsPerPage + 5)) * cardWidth < target.scrollLeft) {
        fetchMore(searchString);
      }
      if (scrollTimeout.current) {
        clearTimeout(scrollTimeout.current);
      }
      //this will be exexuted once the scrolls stops
      scrollTimeout.current = setTimeout(() => {
        setState(prevState => {
          const { scrollLeft, offsetWidth, scrollWidth } = target;
          const disableLeftNavIcon = scrollLeft === 0;
          const disableRightNavIcon = scrollLeft + offsetWidth === scrollWidth;
          const firstVisibleItemPosition = disableLeftNavIcon
            ? 0
            : getFirstVisibleItemAfterSwipe(scrollLeft);
          //NOTE: THis is to handle HAlf visible cards
          // if (scrollLeft !== firstVisibleItemPosition * CARD_WIDTH) {
          //   const positionToScroll = getFirstVisibleItemAfterSwipe(target.scrollLeft);
          //   scrollTo(positionToScroll, true, ROLL_SCROLL_TIME);
          // }
          return {
            ...prevState,
            disableRightNavIcon,
            firstVisibleItemPosition,
            disableLeftNavIcon,
          };
        });
      }, 100);
    },
    [
      itemsPerPage,
      items.length,
      fetchingData,
      firstVisibleItemPosition,
      fetchMore,
      getFirstVisibleItemAfterSwipe,
      cardWidth,
    ]
  );

  const isLeftNavIconDisabled = useCallback((): boolean => {
    return firstVisibleItemPosition === 0 || disableLeftNavIcon;
  }, [firstVisibleItemPosition, disableLeftNavIcon]);

  const isRightNavIconDisabled = useCallback((): boolean => {
    //if the list contains less items than itemsper page * numRows, then disable
    return (
      items.length <= itemsPerPage ||
      (firstVisibleItemPosition + itemsPerPage >= items.length && fetchedAll) ||
      disableRightNavIcon
    );
  }, [
    firstVisibleItemPosition,
    items.length,
    itemsPerPage,
    numRows,
    disableRightNavIcon,
  ]);


  const containerHeadWithIconsHtml = () => {
    return (
      <>
        {/* This is for Search */}
        {heading ? (
          <div className={styles.stripHeader}>
            <div className={styles.stripHeaderLeft}>
              <h2>
                <a
                  href="#"
                  className={`${styles.stripContainerName} ${heading}`}
                  role="heading"
                  id={nameId}
                  data-automationid={heading}
                  title={heading}
                  style={{
                    cursor: heading ? "pointer" : "",
                  }}
                  dangerouslySetInnerHTML={{ __html: heading }}
                  onClick={event => handleLinkClick(event, heading)}
                  data-skip-link-target={widget.id}
                />
              </h2>
            </div>
            <div className={styles.stripHeaderRight}>
              {getNavIcons()}
            </div>
          </div>
        ) : null}
      </>
    );
  };

  const getNavIcons = () => {
    const rightNavIconDisabled = isRightNavIconDisabled();
    const leftNavIconDisabled = isLeftNavIconDisabled();
    if (rightNavIconDisabled && leftNavIconDisabled) return null;
    return (
      <div>
        <button
          id={leftArrowId}
          data-automationid={leftArrowId}
          disabled={leftNavIconDisabled}
          aria-label={GetTranslation("text.leftNavigation")}
          aria-disabled={leftNavIconDisabled}
          onClick={() => rollAPage(false)}
          className={`${styles.navIcon} ${styles.left}`}
        >
          {LEFT_ARROW_SVG()}
        </button>
        <button
          id={rightArrowId}
          data-automationid={rightArrowId}
          disabled={rightNavIconDisabled}
          aria-label={GetTranslation("text.rightNavigation")}
          aria-disabled={rightNavIconDisabled}
          onClick={() => rollAPage(true)}
          className={`${styles.navIcon}`}
        >
          {LEFT_ARROW_SVG()}
        </button>
      </div>
    );
  };

  const getItemTemplate = (item: any, index: number) => {
    const isCategoryWidget = widget.widgetRef === "com.adobe.captivateprime.category";
    if (isCategoryWidget) {
      const attributes = widget.attributes as CategoryWidgetAttributes;
      const hideImage = !(attributes?.showImage);
      const hideDescription = !(attributes?.showDescription)
      return (
        <ALMCategoryCard 
        item={item}
        index={index}
        source={attributes?.source as CategorySource}
        hideDescription={hideDescription} 
        hideImage={hideImage} 
        />
      );
    }
  };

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
      <section
        style={{
          display: hideList ? "none" : "",
        }}
        role="region"
        aria-labelledby={nameId}
        className={styles.stripContainer}
      >
        {containerHeadWithIconsHtml()}
        <div className={styles.stripDescription}>
          {widgetDescription && widgetDescription}
        </div>
        <div
          id={cardContainerId}
          data-automationid={cardContainerId}
          className={styles.stripCardContainer}
          ref={rollContainer}
          onScroll={onScroll}
          style={{
            height: containerHeight,
          }}
        >

          {rowTemplate(items)}

          {fetchingData && getLoadingCards()}
        </div>
      </section>
    </>
  );
};

export default ALMPrimeStripV2;
