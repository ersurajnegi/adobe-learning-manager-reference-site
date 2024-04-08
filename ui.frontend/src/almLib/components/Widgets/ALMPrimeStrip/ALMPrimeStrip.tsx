import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CARD_HEIGHT_UPDATED,
  CARD_WIDTH_UPDATED,
  PrimeEvent,
  Widget,
  WidgetType,
  WidgetTypeNew,
} from "../../../utils/widgets/common";
import { GetPrimeWindow } from "../../../utils/widgets/windowWrapper";
import {
  BASE_AOI_STRIP_COUNT,
  IPrimeStripHeading,
  MAX_AOI_STRIP_COUNT,
  getHeading,
  handleKeyDownEvent,
  handleLinkClick,
  isPrimeLearningObject,
  isSkillInterestViewUpdate,
  sliceArrayIntoChunks,
} from "../../../utils/widgets/utils";
import { DEFAULT_MAX_CARDS } from "../../../utils/widgets/base/PrimeComponentBase";
import { usePrimeStrip } from "../../../hooks";
import {
  DOWN_ARROW_FILLED,
  LEFT_ARROW_SVG,
  RIGHT_ARROW_SVG,
  SEARCH_ICON_SVG,
} from "../../../utils/inline_svg";
import { PrimeAccount, PrimeLearningObject, PrimeUser } from "../../../models";
import {
  GetSkillsPageLink,
  PrimeDispatchEvent,
} from "../../../utils/widgets/base/EventHandlingBase";
import {
  IsFlexibleWidth,
  getALMConfig,
  getWidgetConfig,
} from "../../../utils/global";
import styles from "./ALMPrimeStrip.module.css";
import { GetTranslation } from "../../../utils/translationService";
import PrimeTrainingCardV2 from "../../Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2";
import {
  isAnnouncementRecoUGWLinkEnable,
  showAuthorInfo,
  showBookmark,
  showDontRecommend,
  showPRLInfo,
  showProgressBar,
  showRating,
  showRecommendedReason,
  showSkills,
} from "./ALMPrimeStrip.helper";

const MYINTEREST_RECO_WIDGET_REF =
  "com.adobe.captivateprime.lostrip.myinterest";
const MYBOOKMARK_WIDGET_REF = "com.adobe.captivateprime.lostrip.mybookmarks";

export const HEADING_HEIGHT = 20;

export const CARD_HEIGHT =
  getALMConfig()?._cardProperties?.height || CARD_HEIGHT_UPDATED;
export const LEFT_RIGHT_PADDDING = 10;
const ROLL_SCROLL_TIME = 1000;
const SNAP_SCROLL_TIME = 100;
export const PRIME_STRIP_WIDGET_NAME = "prime-strip";

//const AOI_STRIP = "primelxp-aoi";
const AOI_VIEW_TYPE_INDIVIDUAL = "individual";
//const AOI_VIEW_TYPE_CONSOLIDATED = "consolidated"

export interface PseudoElement {
  isLoading: boolean;
  isDummy: boolean;
  isActionElement: boolean;
  hasNoResults: boolean;
  actionElementRowNum: number;
  paddedHeading: boolean;
}
export interface IPrimeStripElementMeta {
  numRows?: number;
  itemsPerRow: number;
  heightPerRow: number;
}

//Negi

const nameId = "cb-name";
const leftArrowId = "cb-leftNav";
const rightArrowId = "cb-rightNav";
const cardContainerId = "cb-cardHolder";

const ALMPrimeStrip: React.FC<{
  widget: Widget;
  doRefresh: boolean;
  aoiStripCount?: number;
  account: PrimeAccount;
  user: PrimeUser;
}> = ({ widget, doRefresh, aoiStripCount, account, user }) => {
  const rollContainer = useRef<HTMLDivElement>(null);
  const {
    options,
    currentOffset,
    currentCursor,
    pageLimit,
    cursorBased,
    fetchedAll,
    callFailed,
    callee,
    maxItemToFetch,
    totalFetched,
    fetchingData,
    learningObjectList,
    maxStripCount,
    skillName,
    hasMoreResults,
    fetchMore,
    firstFetchDone,
    addBookmarkHandler,
    removeBookmarkHandler,
    removeItemFromList,
    blockLORecommendationHandler,
    unblockLORecommendationHandler,
    enrollmentHandler,
    updateLearningObject,
  } = usePrimeStrip(widget);
  // console.log("wdget : ", widget, account, user);
  const [state, setState] = useState({
    leftArrowPseudoVisible: true,
    leftArrowVisible: "",
    rightArrowPseudoVisible: true,
    rightArrowVisible: "",
    lastUpdated: undefined as Date | undefined,
    rightArrowDisabled: false,
    elements: [] as any[],
    loadingElements: [] as PseudoElement[],
    heading: undefined as IPrimeStripHeading | undefined,
    containerWidth: "",
    containerHeight: "",
    numRows: 1,
    itemsPerPage: 1,
    scrollLeftPosition: 0,
    enableArrows: true,
    cardContainerWidth: "",
    searchString: "",
    firstVisibleItemPosition: 0,
    totalKnownItems: -1,
    loadingItemsNeeded: 0, //at max = itemsPerPage
    noResultsItemsNeeded: getWidgetConfig()?.isMobile ? 2 : 5,
    // rollContainer: undefined as HTMLElement | undefined,
    leftNav: undefined as HTMLElement | undefined,
    rightNav: undefined as HTMLElement | undefined,
    apiPagintor: undefined as any | undefined,
    hideList: false,
    isSmoothScrolling: false,
    maxScrollWidthAvailable: Number.POSITIVE_INFINITY, //caching this instead of querying dom
  });
  const {
    leftArrowPseudoVisible,
    leftArrowVisible,
    rightArrowPseudoVisible,
    rightArrowVisible,
    lastUpdated,
    rightArrowDisabled,
    elements,
    loadingElements,
    heading,
    containerWidth,
    containerHeight,
    numRows,
    itemsPerPage,
    scrollLeftPosition,
    enableArrows,
    cardContainerWidth,
    searchString,
    firstVisibleItemPosition,
    hideList,
  } = state;

  useEffect(() => {
    fetchMore();
  }, []);
  useEffect(() => {
    if (
      firstFetchDone &&
      learningObjectList.length === 0 &&
      (widget.type == WidgetTypeNew.ADMIN_RECO ||
        widget.type == WidgetTypeNew.RECOMMENDATIONS_STRIP ||
        widget.type == WidgetTypeNew.BOOKMARKS ||
        widget.type == WidgetTypeNew.AOI_RECO)
    ) {
      setState((prevState) => {
        return { ...prevState, hideList: true };
      });
    }
  }, [firstFetchDone, learningObjectList.length]);

  useEffect(() => {
    async function fetchHeadingInfo() {
      let headingForStrip: any;
      if (!heading || skillName) {
        headingForStrip = await getHeading(widget, searchString, {
          skillName: skillName,
        });
        if (headingForStrip && widget.attributes!.disableLinks) {
          headingForStrip.link = undefined;
          headingForStrip.seeAllLink = undefined;
        }
        //NEGI
        // this.setAttribute('automationid', headingForStrip?.current.automationid);
      }
      const lastUpdated = new Date();
      setState((prevState) => ({
        ...prevState,
        heading: headingForStrip,
        lastUpdated: lastUpdated,
      }));
    }
    fetchHeadingInfo();
  }, [widget, skillName]);
  const onResizeInternal = useCallback(() => {
    //for now taking the entire width, but this should change
    const stripMetaInfo = getStripMetaInfo(widget);
    const numRows = stripMetaInfo.numRows || 1;

    let numCardsToConsider =
      (widget?.layoutAttributes as any)?.cardsToShow || DEFAULT_MAX_CARDS;

    if (IsFlexibleWidth()) {
      const isMobile = getWidgetConfig()?.isMobile;
      if (isMobile && widget?.layoutAttributes?.isFullRow) {
        numCardsToConsider = 2;
      }
    }
    const itemsPerPage = numCardsToConsider * numRows;

    const containerWidth =
      Math.min(
        GetPrimeWindow().innerWidth,
        numCardsToConsider * CARD_WIDTH_UPDATED
      ) + "px";
    const cardContainerWidth = numCardsToConsider * CARD_WIDTH_UPDATED + "px";
    const containerHeight = numRows * stripMetaInfo.heightPerRow;
    const containerHeightPx = containerHeight + (numRows - 1) * 20 + "px";

    setState((prevState) => ({
      ...prevState,
      numRows,
      itemsPerPage,
      containerWidth,
      cardContainerWidth,
      containerHeight: containerHeightPx,
      enableArrows,
    }));
    // updateTotalItems();
  }, [
    numRows,
    itemsPerPage,
    containerWidth,
    cardContainerWidth,
    containerHeight,
    enableArrows,
  ]);
  useEffect(() => {
    onResizeInternal();
  }, [doRefresh]);

  const getLoadingCards = useCallback(() => {
    const arr = getRowArrsByPageArr(
      Array.from({ length: itemsPerPage * numRows })
    );

    return arr.map((rowArrs, _pageIdx) => {
      return (
        <div
          className={styles.stripCardContainerPage}
          style={{
            width: cardContainerWidth,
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
                        <div className={styles.emptyCard}>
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
  const pageTemplate = useCallback(
    (rowsArrByPage: any[][], _pageIdx: number, widgetType: WidgetTypeNew) => {
      return (
        <div
          className={styles.stripCardContainerPage}
          style={{
            width: cardContainerWidth,
            height: containerHeight,
          }}
          data-page-index={_pageIdx}
          key={_pageIdx}
        >
          {rowsArrByPage.map((rowArr, _rowIdx) => {
            return (
              <div
                className={styles.stripCardContainerPageRow}
                style={{ paddingTop: `${_rowIdx > 0 ? 20 : 0}px` }}
                key={_pageIdx + "_" + _rowIdx}
              >
                <ul>
                  {rowArr.map((element, idx) => {
                    const lo = isPrimeLearningObject(element.learningObject)
                      ? (element.learningObject as PrimeLearningObject)
                      : element;
                    return (
                      <li
                        key={`${lo.id}_${widgetType}`}
                        data-index={_pageIdx + "_" + _rowIdx + "_" + idx}
                      >
                        <div className={styles.loCard}>
                          <PrimeTrainingCardV2
                            widget={widget}
                            training={lo}
                            showProgressBar={showProgressBar(widget, lo)}
                            showDontRecommend={showDontRecommend(
                              widget,
                              account
                            )}
                            showBookmark={showBookmark(widget)}
                            showSkills={showSkills(widget)}
                            showPRLInfo={showPRLInfo(widget)}
                            showRating={showRating(lo, account)}
                            showRecommendedReason={showRecommendedReason(
                              widget,
                              lo
                            )}
                            showAuthorInfo={showAuthorInfo(lo)}
                            enableAnnouncementRecoUGWLink={isAnnouncementRecoUGWLinkEnable(
                              widget,
                              account
                            )}
                            recoReason={element?.reason}
                            recoReasonModel={element?.reasonModel}
                            account={account}
                            user={user}
                            handleAddBookmark={handleAddBookmark}
                            handleRemoveBookmark={handleRemoveBookmark}
                            removeItemFromList={removeItemFromList}
                            handleBlockLORecommendation={
                              handleBlockLORecommendation
                            }
                            handleUnblockLORecommendation={
                              handleUnblockLORecommendation
                            }
                            handleLoEnrollment={handleLoEnrollment}
                            updateLearningObject={updateLearningObject}
                          ></PrimeTrainingCardV2>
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
    },
    [learningObjectList.length, cardContainerWidth, containerHeight]
  );
  const getRowArrsByPageArr = useCallback(
    (learningObjectList) => {
      const rowArrsByPageArr: any[][][] = [];
      const itemsPerRow = itemsPerPage / numRows;
      const pageSlicedElementsArr: any[][] = sliceArrayIntoChunks(
        learningObjectList,
        itemsPerPage
      );
      for (let ii = 0; ii < pageSlicedElementsArr.length; ii++) {
        const rowSlicedElementsArrPerPage: any[] = sliceArrayIntoChunks(
          pageSlicedElementsArr[ii],
          itemsPerRow
        );
        rowArrsByPageArr.push(rowSlicedElementsArrPerPage);
      }
      return rowArrsByPageArr;
    },
    [itemsPerPage, numRows, learningObjectList.length]
  );

  const getStripMetaInfo = (widget: Widget): IPrimeStripElementMeta => {
    let numRows = widget.attributes?.numStrips;
    // let numRows = widget.attributes?.numStrips;
    if (!numRows) {
      //NEGI
      if (
        widget.widgetRef == WidgetType.TRENDING_RECO ||
        widget.widgetRef == WidgetType.DISCOVERY_RECO
      )
        numRows = 2;
      else numRows = 1;

      numRows = 1;
    }

    const retval: IPrimeStripElementMeta = {
      numRows: numRows,
      itemsPerRow:
        widget.attributes?.numCards ||
        widget.layoutAttributes?.cardsToShow ||
        DEFAULT_MAX_CARDS,
      heightPerRow: getALMConfig()?._cardProperties?.height || CARD_HEIGHT,
    };
    return retval;
  };

  const fetchIfNeeded = useCallback(
    (firstVisibleItemPosition: number) => {
      if (
        !fetchingData &&
        learningObjectList.length &&
        learningObjectList.length - firstVisibleItemPosition < itemsPerPage * 2
      ) {
        fetchMore();
      }
    },
    [itemsPerPage, learningObjectList.length, fetchingData]
  );

  useEffect(() => {
    fetchIfNeeded(firstVisibleItemPosition);
  }, [learningObjectList.length]);
  const resetSearch = () => {
    //Negi
    // (this.shadowRoot?.getElementById('search-input') as HTMLInputElement).value = '';
    // this.onInit();
  };

  const getFirstVisibleItemAfterSwipe = (offsetLeftToUse: number): number => {
    //get the page which contains it
    const itemsPerRow = itemsPerPage / numRows;
    const oneItemWidth = CARD_WIDTH_UPDATED;
    const numItems = Math.round(offsetLeftToUse / oneItemWidth);
    const numPages = Math.floor(numItems / itemsPerRow);
    const retval = numPages * itemsPerPage + (numItems % itemsPerRow);
    //console.log("getFirstVisibleItemAfterSwipe offsetLeftToUse: ", offsetLeftToUse, "numItems: ", numItems, " firstVisibleReturned:", retval);
    return retval;
  };

  const rollAPage = useCallback(
    (right: boolean) => {
      let firstVisibleItemPosition_local = firstVisibleItemPosition;
      if (right) {
        firstVisibleItemPosition_local += itemsPerPage;
        //Negi
        fetchIfNeeded(firstVisibleItemPosition);
      } else {
        firstVisibleItemPosition_local -= itemsPerPage;
      }
      if (firstVisibleItemPosition < 0) firstVisibleItemPosition_local = 0;
      if (firstVisibleItemPosition >= learningObjectList.length - 1) {
        firstVisibleItemPosition_local = learningObjectList.length - 1;
      }
      doScroll(firstVisibleItemPosition_local, false, ROLL_SCROLL_TIME);
    },
    [
      firstVisibleItemPosition,
      itemsPerPage,
      learningObjectList.length,
      fetchIfNeeded,
    ]
  );
  const doScroll = useCallback(
    (
      firstVisibleItemPosition: number,
      smoothScrolling: boolean,
      scrollTime: number
    ) => {
      const positionToUse = getItemOffsetLeft(
        firstVisibleItemPosition,
        smoothScrolling,
        itemsPerPage,
        numRows
      );
      scrollContainer(positionToUse, scrollTime);
      setState((prevState) => ({
        ...prevState,
        firstVisibleItemPosition: firstVisibleItemPosition,
      }));
    },
    [itemsPerPage, numRows]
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
      const pageIdx = Math.floor(firstVisibleItemPosition / itemsPerPage);
      let smoothScrollingPartialCards = 0;
      if (smoothScrolling) {
        //find the nearest card
        smoothScrollingPartialCards = firstVisibleItemPosition % itemsPerRow;
        //console.log("smoothScrollingPartialCards", smoothScrollingPartialCards);
      }
      return (
        (pageIdx * itemsPerRow + smoothScrollingPartialCards) *
        CARD_WIDTH_UPDATED
      );

      // return (this.rollContainer.querySelector(`div[data-page-index="${pageIdx}"]`) as HTMLElement).offsetLeft;
    },
    [itemsPerPage, numRows]
  );

  const scrollContainer = (positionToUse: number, scrollTime: number) => {
    if (positionToUse != rollContainer.current?.scrollLeft) {
      rollContainer.current?.scrollTo({
        // top: 100,
        left: positionToUse,
        behavior: "smooth",
      });
    }
  };

  const onScroll = useCallback(
    (event: any) => {
      // console.log(event.target.scrollLeft);
      if (fetchingData) return;

      //NEGI: need tocheck when to call api for next set
      if (
        (learningObjectList.length - (itemsPerPage + 2)) * CARD_WIDTH_UPDATED <
        event.target.scrollLeft
      ) {
        fetchMore();
      }
    },
    [itemsPerPage, learningObjectList.length, fetchingData]
  );
  const setNavVisibility = (
    leftNavVisibilityStr: string,
    rightNavVisbilityStr: string,
    rightNavDisabled: boolean,
    loadingItemsNeeded: number
  ): void => {
    // this.rightArrowVisible = rightNavVisbilityStr;
    let rightArrowVisible = rightNavVisbilityStr;
    // this.rightArrowPseudoVisible = true;
    let rightArrowPseudoVisible = true;

    if (enableArrows) {
      if (rightNavVisbilityStr == "none") {
        rightArrowVisible = "inline-block";
        rightArrowPseudoVisible = false;
      }
    } else {
      rightArrowVisible = "none";
    }
    // this.rightArrowDisabled = rightNavDisabled;
    let rightArrowDisabled = rightNavDisabled;

    // this.leftArrowVisible = leftNavVisibilityStr;
    // this.leftArrowPseudoVisible = true;
    let leftArrowVisible = leftNavVisibilityStr;
    let leftArrowPseudoVisible = true;
    if (enableArrows) {
      if (leftNavVisibilityStr == "none") {
        leftArrowVisible = "inline-block";
        leftArrowPseudoVisible = false;
      }
    } else {
      leftArrowVisible = "none";
    }
    // if (this.loadingElements.length != loadingItemsNeeded && loadingItemsNeeded) {
    if (loadingElements.length != loadingItemsNeeded && loadingItemsNeeded) {
      // this.loadingElements = new Array(loadingItemsNeeded).fill({isLoading: true});
      // this.updateElementsToRender();
      let loadingElements = new Array(loadingItemsNeeded).fill({
        isLoading: true,
      });
      //Negi
      // updateElementsToRender();
    }
    setState((prevState) => ({
      ...prevState,
      rightArrowVisible,
      rightArrowPseudoVisible,
      leftArrowVisible,
      leftArrowPseudoVisible,
      loadingElements,
    }));
  };

  // const requireActionElementsPerRow = (): boolean => {
  //   const account = GetPrimeAccount();
  //   const prlLive = account.prlCriteria?.enabled;
  //   if (
  //     (widget.widgetRef == WidgetType.RECOMMENDATIONS_STRIP && prlLive) ||
  //     widget.widgetRef == WidgetType.ADMIN_RECO
  //   ) {
  //     return false;
  //   }
  //   return getALMConfig()._cardProperties.showActionElement;
  // };

  const containerHeadWithIconsHtml = (setCustomNavIconColor: boolean) => {
    let headerStyle: any = {};
    if (heading?.name) {
      headerStyle.padding = `0 ${LEFT_RIGHT_PADDDING}px`;
    }

    let showViewUpdate = true;
    if (heading?.needPaddedHeading) {
      if (
        widget.widgetRef == MYINTEREST_RECO_WIDGET_REF &&
        widget.attributes &&
        widget.attributes.view == AOI_VIEW_TYPE_INDIVIDUAL
      ) {
        showViewUpdate = false;
      }
    }
    const headerAriaLabel = heading?.headerAriaLabel || heading?.name;

    return (
      <div>
        {/* NEGI: This is for Search */}
        {heading?.automationid === "primelxp-search" ? (
          <div className={styles.searchField}>
            {SEARCH_ICON_SVG()}
            <input
              className={styles.searchInput}
              id="search-input"
              data-automationid="search-input"
              // placeholder={GetTranslation('catalog.search', true)}
              // onInput={onInit}
            />
            <button className={styles.searchClear} onClick={resetSearch}>
              {/* Negi */}
              {/* {CLOSE_ICON_SVG()} */}
            </button>
          </div>
        ) : null}
        {/* NEGI: Check below commented code */}
        {!setCustomNavIconColor || heading?.name ? (
          <div className={styles.stripHeader} style={headerStyle}>
            <div className={styles.stripHeaderLeft}>
              <h2>
                <a
                  href="#"
                  className={`${styles.stripContainerName} ${heading?.headingClass}`}
                  role="heading"
                  id={nameId}
                  data-automationid={headerAriaLabel}
                  title={headerAriaLabel}
                  style={{
                    cursor: heading?.link ? "pointer" : "",
                  }}
                  dangerouslySetInnerHTML={{ __html: heading?.name! }}
                  onClick={(event) => handleLinkClick(event, heading?.link)}
                />
              </h2>
            </div>
            <div className={styles.stripHeaderRight}>
              {heading?.seeAllLink ? (
                <span
                  className={styles.seeAll}
                  tabIndex={0}
                  role="button"
                  id={`${nameId}-see-all`}
                  aria-label={GetTranslation("text.seeAll")}
                  onClick={(event) => handleLinkClick(event, heading?.link)}
                  onKeyDown={(event) =>
                    handleKeyDownEvent(event, heading?.link)
                  }
                >
                  {GetTranslation("text.seeAll")}
                </span>
              ) : null}
              {!setCustomNavIconColor ? getNavIcons(false) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const getNavIcons = (isCustom: boolean) => {
    if (!isCustom) {
      return (
        <div className="primelxp-container-nav-icons">
          {getNavButtons(false)}
        </div>
      );
    }
    return getNavButtons(true);
  };

  const getNavButtons = (isCustom: boolean) => {
    return (
      <>
        <div
          style={
            isCustom
              ? { margin: "40px 0 0 10px", position: "absolute" }
              : undefined
          }
        >
          <button
            id={leftArrowId}
            data-automationid={leftArrowId}
            className={`primelxp-nav-icon ${
              leftArrowPseudoVisible ? "" : "primelxp-nav-icon-hidden"
            } ${isCustom ? "primelxp-nav-icon-custom" : ""}`}
            style={
              !leftArrowPseudoVisible && isCustom
                ? { display: "none" }
                : { display: state.leftArrowVisible }
            }
            disabled={firstVisibleItemPosition == 0}
            // aria-label={GetTranslation('text.leftNavigation')}
            aria-disabled={leftArrowPseudoVisible ? "false" : "true"}
            tabIndex={leftArrowPseudoVisible ? 0 : -1}
            onClick={() => rollAPage(false)}
          >
            {LEFT_ARROW_SVG()}
          </button>
        </div>
        <div
          style={
            isCustom
              ? {
                  position: "absolute",
                  marginLeft: containerWidth,
                  marginTop: "40px",
                }
              : undefined
          }
        >
          <button
            id={rightArrowId}
            data-automationid={rightArrowId}
            className={`primelxp-nav-icon ${
              rightArrowPseudoVisible ? "" : "primelxp-nav-icon-hidden"
            } ${rightArrowDisabled ? "primelxp-nav-icon-disabled" : ""} ${
              isCustom ? "primelxp-nav-icon-custom" : ""
            }`}
            style={
              !rightArrowPseudoVisible && isCustom
                ? { display: "none" }
                : isCustom
                ? { marginLeft: "-40px", display: rightArrowVisible }
                : { display: rightArrowVisible }
            }
            aria-label="text.rightNavigation"
            aria-disabled={rightArrowPseudoVisible ? "false" : "true"}
            tabIndex={rightArrowPseudoVisible ? 0 : -1}
            onClick={() => rollAPage(true)}
          >
            {RIGHT_ARROW_SVG()}
          </button>
        </div>
      </>
    );
  };

  let removeLeftMargin = false;
  if (widget.widgetRef === WidgetType.AOI_RECO) {
    removeLeftMargin = true;
  }

  let removeSpacing = false;

  const getFooterTemplate = useCallback(() => {
    const stripNum = widget.attributes?.stripNum;
    const stipCount = maxStripCount;
    if (
      stripNum &&
      (stripNum == BASE_AOI_STRIP_COUNT || (stripNum == 1 && stipCount == 1)) &&
      aoiStripCount === 0
    ) {
      return (
        <div
          id="primelxp-container-footer-strip2"
          className={styles.extraActionContainer}
        >
          {heading?.showAOIExploreLinks && isSkillInterestViewUpdate() ? (
            <span>
              <a
                href="javascript:void(0)"
                data-automationid="primelxp-view-skills"
                onClick={(event: any) => {
                  handleLinkClick(event, `${GetSkillsPageLink()}?mode=view`);
                }}
                className={styles.skillLinkReco}
              >
                {GetTranslation("lo.strip.view")}
              </a>
              /
              <a
                href="javascript:void(0)"
                data-automationid="primelxp-update-skills"
                onClick={(event: any) => {
                  handleLinkClick(event, `${GetSkillsPageLink()}?mode=update`);
                }}
                className={styles.skillLinkReco}
              >
                {GetTranslation("lo.strip.update")}
              </a>
            </span>
          ) : (
            ""
          )}
          {stipCount > 2 ? (
            <div className={styles.loadMoreButtonContainer}>
              <button
                className={styles.loadMoreButton}
                id="primelxp-aoi-strip-showmore-button"
                data-automationid="primelxp-aoi-strip-showmore-button"
                onClick={loadMoreAoiStrips}
              >
                <span>{GetTranslation("viewMore")}</span>
                {DOWN_ARROW_FILLED()}
              </button>
            </div>
          ) : (
            ""
          )}
        </div>
      );
    }
    if (
      stripNum &&
      stripNum > 2 &&
      (stripNum == stipCount || stripNum == MAX_AOI_STRIP_COUNT) &&
      aoiStripCount &&
      aoiStripCount > 0
    ) {
      return (
        <div className={styles.extraActionContainer}>
          {isSkillInterestViewUpdate() ? (
            <span>
              <a
                href="javascript:void(0)"
                data-automationid="primelxp-view-skills"
                className={styles.skillLinkReco}
                onClick={(event: any) => {
                  handleLinkClick(event, `${GetSkillsPageLink()}?mode=view`);
                }}
              >
                {GetTranslation("lo.strip.view")}
              </a>
              /
              <a
                href="javascript:void(0)"
                data-automationid="primelxp-update-skills"
                // data-reflink={`${GetSkillsPageLink()}?mode=update`}
                className={styles.skillLinkReco}
                onClick={(event: any) => {
                  handleLinkClick(event, `${GetSkillsPageLink()}?mode=update`);
                }}
              >
                {GetTranslation("lo.strip.update")}
              </a>
            </span>
          ) : (
            ""
          )}
        </div>
      );
    }
  }, [maxStripCount, heading, aoiStripCount]);

  const loadMoreAoiStrips = useCallback(() => {
    const stripCount = maxStripCount || 0;
    const eventDetail = {
      maxStripCount: stripCount,
    };
    PrimeDispatchEvent(
      document,
      PrimeEvent.LOAD_EXTRA_STRIPS,
      false,
      eventDetail
    );
  }, [maxStripCount]);

  const handleAddBookmark = async (loId: string) => {
    return addBookmarkHandler && (await addBookmarkHandler(loId));
  };
  const handleRemoveBookmark = async (loId: string) => {
    return removeBookmarkHandler && (await removeBookmarkHandler(loId));
  };

  const handleBlockLORecommendation = async (loId: string) => {
    return (
      blockLORecommendationHandler && (await blockLORecommendationHandler(loId))
    );
  };
  const handleUnblockLORecommendation = async (loId: string) => {
    return (
      unblockLORecommendationHandler &&
      (await unblockLORecommendationHandler(loId))
    );
  };
  const handleLoEnrollment = async (loId: string, loInstanceId: string) => {
    return enrollmentHandler && (await enrollmentHandler(loId, loInstanceId));
  };
  return (
    <>
      <section
        style={{
          margin: "0px",
          marginLeft: removeLeftMargin ? "0px" : "",
          display: hideList ? "none" : "",
        }}
        role="region"
        aria-labelledby={nameId}
      >
        {containerHeadWithIconsHtml(false)}
        <div
          id={cardContainerId}
          data-automationid={cardContainerId}
          className={styles.stripCardContainer}
          ref={rollContainer}
          onScroll={onScroll}
          // style="${removeSpacing ? 'margin : 0px; padding: 0px;' : ''};height: ${this.containerHeight}"
          style={{
            margin: removeSpacing ? "0px" : "",
            padding: removeSpacing ? "0px" : "",
            height: containerHeight,
          }}
        >
          {getRowArrsByPageArr(learningObjectList).map((rowArrs, _pageIdx) =>
            pageTemplate(rowArrs, _pageIdx, widget.type!)
          )}
          {fetchingData && getLoadingCards()}
        </div>
        {getFooterTemplate()}
      </section>
    </>
  );
};

export default ALMPrimeStrip;
