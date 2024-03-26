import { useCallback, useEffect, useRef, useState } from "react";
import {
  PrimeEvent,
  ScrollDirectionEnum,
  Widget,
  WidgetType,
} from "../../../utils/widgets/common";
import {
  GetPrimeWindow,
  IsFlexibleWidth,
} from "../../../utils/widgets/windowWrapper";
import {
  BASE_AOI_STRIP_COUNT,
  IPrimeStripHeading,
  MAX_AOI_STRIP_COUNT,
  PulseEmitter,
  PulseEventEnum,
  SmoothScroller,
  getHeading,
  isPrimeLearningObject,
  isSkillInterestViewUpdate_lxpv,
  sliceArrayIntoChunks,
} from "../../../utils/widgets/utils";
import { DEFAULT_MAX_CARDS } from "../../../utils/widgets/base/PrimeComponentBase";
import { ALMLOCard } from "../ALMLOCard";
import { useAPIPaginator } from "../../../hooks";
import {
  LEFT_ARROW_SVG,
  RIGHT_ARROW_SVG,
  SEARCH_ICON_SVG,
} from "../../../utils/inline_svg";
import { PrimeLearningObject } from "../../../models";
import { PrimeDispatchEvent } from "../../../utils/widgets/base/EventHandlingBase";
import { getALMConfig, getWidgetConfig } from "../../../utils/global";

const CARD_SIZE = 280;
const MYINTEREST_RECO_WIDGET_REF =
  "com.adobe.captivateprime.lostrip.myinterest";
const MYBOOKMARK_WIDGET_REF = "com.adobe.captivateprime.lostrip.mybookmarks";

export const HEADING_HEIGHT = 20;
export const CARD_WIDTH = 280;
export const CARD_HEIGHT = getALMConfig()?._cardProperties?.height || 320;
export const LEFT_RIGHT_PADDDING = 10;
export const CARD_WIDTH_INCLUDING_PADDING: number =
  CARD_WIDTH + LEFT_RIGHT_PADDDING + LEFT_RIGHT_PADDDING;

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

const nameId_lxpv = "cb-name";
const leftArrowId_lxpv = "cb-leftNav";
const rightArrowId_lxpv = "cb-rightNav";
const cardContainerId_lxpv = "cb-cardHolder";

const ALMPrimeStrip: React.FC<{
  widget: Widget;
  doRefresh: boolean;
  aoiStripCount?: number;
}> = ({ widget, doRefresh, aoiStripCount }) => {
  // console.log("ALMPrimeStrip widget", doRefresh);
  const [elementsToRender, setElementsToRender] = useState<
    Array<any | PseudoElement>
  >([]);
  const rollContainer_lxpv = useRef<HTMLDivElement>(null);
  const {
    options_lxpv,
    currentOffset_lxpv,
    currentCursor_lxpv,
    pageLimit_lxpv,
    cursorBased_lxpv,
    fetchedAll_lxpv,
    callFailed_lxpv,
    callee_lxpv,
    maxItemToFetch_lxpv,
    totalFetched_lxpv,
    fetchingData_lxpv,
    learningObjectList_lxpv,
    maxStripCount_lxpv,
    skillName_lxpv,
    hasMoreResults,
    fetchMore,
  } = useAPIPaginator(widget);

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
    firstVisibleItemPosition_lxpv: 0,
    totalKnownItems_lxpv: -1,
    loadingItemsNeeded_lxpv: 0, //at max = itemsPerPage
    noResultsItemsNeeded_lxpv: getWidgetConfig()?.isMobile ? 2 : 5,
    // rollContainer_lxpv: undefined as HTMLElement | undefined,
    leftNav_lxpv: undefined as HTMLElement | undefined,
    rightNav_lxpv: undefined as HTMLElement | undefined,
    apiPagintor_lxpv: undefined as any | undefined,
    pulseEmitter_lxpv: undefined as PulseEmitter | undefined,
    smoothScroller_lxpv: undefined as SmoothScroller | undefined,
    isSmoothScrolling_lxpv: false,
    maxScrollWidthAvailable_lxpv: Number.POSITIVE_INFINITY, //caching this instead of querying dom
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
    firstVisibleItemPosition_lxpv,
    totalKnownItems_lxpv,
    loadingItemsNeeded_lxpv,
    noResultsItemsNeeded_lxpv,
    leftNav_lxpv,
    rightNav_lxpv,
    apiPagintor_lxpv,
    pulseEmitter_lxpv,
    smoothScroller_lxpv,
    isSmoothScrolling_lxpv,
    maxScrollWidthAvailable_lxpv,
  } = state;

  useEffect(() => {
    console.log("HELLO SURAJ from ALMPrimeStrip widget");
  }, []);
  useEffect(() => {
    fetchMore();
  }, []);

  useEffect(() => {
    async function fetchHeadingInfo() {
      let headingForStrip: any;
      if (!heading || skillName_lxpv) {
        headingForStrip = await getHeading(widget, searchString, {
          skillName: skillName_lxpv,
        });
        if (headingForStrip && widget.attributes!.disableLinks) {
          headingForStrip.current.link = undefined;
          headingForStrip.current.seeAllLink = undefined;
        }
        //NEGI
        // this.setAttribute('automationid', headingForStrip?.current.automationid);
      }
      const lastUpdated_lxpv = new Date();
      setState((prevState) => ({
        ...prevState,
        heading: headingForStrip,
        lastUpdated: lastUpdated_lxpv,
      }));
    }
    fetchHeadingInfo();
    // onResizeInternal();
  }, [widget, skillName_lxpv]);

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

    const availableWidth = widget?.layoutAttributes?.widthInNumber;
    let enableArrows = true;
    if (
      availableWidth &&
      availableWidth < numCardsToConsider * CARD_WIDTH_INCLUDING_PADDING
    ) {
      // setState(prevState => ({ ...prevState, enableArrows: false }));
      enableArrows = false;
    }
    // else {
    //   setState(prevState => ({ ...prevState, enableArrows: true }));
    // }
    const itemsPerPage = numCardsToConsider * numRows;

    const containerWidth =
      Math.min(
        GetPrimeWindow().innerWidth,
        numCardsToConsider * CARD_WIDTH_INCLUDING_PADDING
      ) + "px";
    const cardContainerWidth =
      numCardsToConsider * CARD_WIDTH_INCLUDING_PADDING + "px";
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
  }, [doRefresh]);
  useEffect(() => {
    onResizeInternal();
  }, [doRefresh]);

  const pageTemplate = useCallback(
    (rowsArrByPage: any[][], _pageIdx: number) => {
      //NEGI
      // if (
      //   learningObjectList_lxpv.length &&
      //   widget.attributes?.stripNum &&
      //   widget.attributes?.stripNum > 1
      // ) {
      //   return null;
      // }

      return (
        <div
          className="primelxp-strip-card-container-page"
          style={{ width: cardContainerWidth, height: containerHeight }}
          data-page-index={_pageIdx}
        >
          {rowsArrByPage.map((rowArr, _rowIdx) => {
            return (
              <div
                className="primelxp-strip-card-container-page-row"
                style={{ paddingTop: `${_rowIdx > 0 ? 20 : 0}px` }}
              >
                <ul>
                  {rowArr.map((element, idx) => {
                    return (
                      <li
                        className="primelxp-strip-card-container-page-row-card"
                        key={
                          isPrimeLearningObject(element.learningObject_lxpv)
                            ? (
                                element.learningObject_lxpv as PrimeLearningObject
                              ).id
                            : idx
                        }
                        data-index={_pageIdx + "_" + _rowIdx + "_" + idx}
                      >
                        <div className="primelxp-loCard">
                          <div>{element.id}</div>
                          {/* <div>{element.learningObject?.dateCreated}</div>
                          <div>
                            LO CARD {_pageIdx + "_" + _rowIdx + "_" + idx}
                          </div> */}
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
    [learningObjectList_lxpv.length, cardContainerWidth, containerHeight]
  );
  const getRowArrsByPageArr = useCallback(() => {
    const rowArrsByPageArr: any[][][] = [];
    const itemsPerRow = itemsPerPage / numRows;
    const pageSlicedElementsArr: any[][] = sliceArrayIntoChunks(
      learningObjectList_lxpv,
      itemsPerPage
    );
    for (let ii = 0; ii < pageSlicedElementsArr.length; ii++) {
      const rowSlicedElementsArrPerPage: any[] = sliceArrayIntoChunks(
        pageSlicedElementsArr[ii],
        itemsPerRow
      );
      rowArrsByPageArr.push(rowSlicedElementsArrPerPage);
    }
    // console.log(
    //   "ALMPrimeStrip widget",
    //   rowArrsByPageArr,
    //   itemsPerPage,
    //   numRows
    // );
    return rowArrsByPageArr;
  }, [itemsPerPage, numRows, learningObjectList_lxpv.length]);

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

  const fetchIfNeeded_lxpv = useCallback(
    (firstVisibleItemPosition: number) => {
      if (
        !fetchingData_lxpv &&
        learningObjectList_lxpv.length &&
        learningObjectList_lxpv.length - firstVisibleItemPosition <
          itemsPerPage * 2
      ) {
        fetchMore();
      }
    },
    [itemsPerPage, learningObjectList_lxpv.length, fetchingData_lxpv]
  );

  useEffect(() => {
    fetchIfNeeded_lxpv(firstVisibleItemPosition_lxpv);
  }, [learningObjectList_lxpv.length]);
  const resetSearch_lxpv = () => {
    //Negi
    // (this.shadowRoot?.getElementById('search-input') as HTMLInputElement).value = '';
    // this.onInit();
  };

  const getFirstVisibleItemAfterSwipe_lxpv = (
    offsetLeftToUse: number
  ): number => {
    //get the page which contains it
    const itemsPerRow = itemsPerPage / numRows;
    const oneItemWidth = CARD_WIDTH_INCLUDING_PADDING;
    const numItems = Math.round(offsetLeftToUse / oneItemWidth);
    const numPages = Math.floor(numItems / itemsPerRow);
    const retval = numPages * itemsPerPage + (numItems % itemsPerRow);
    //console.log("getFirstVisibleItemAfterSwipe offsetLeftToUse: ", offsetLeftToUse, "numItems: ", numItems, " firstVisibleReturned:", retval);
    return retval;
  };

  const onPulseEvent = (pulseEvent: PulseEventEnum): void => {
    switch (pulseEvent) {
      case PulseEventEnum.ON_START:
      case PulseEventEnum.ON_LONG_TIMER:
      case PulseEventEnum.ON_TIMER: {
        // this.scollLeftPosition_lxpv = this.rollContainer_lxpv.scrollLeft;
        // const firstVisibleItemPosition = this.getFirstVisibleItemAfterSwipe_lxpv(
        //   this.scollLeftPosition_lxpv
        // );
        // this.fetchIfNeeded_lxpv(firstVisibleItemPosition);
        // this.updateNavIcons_lxpv();
        break;
      }
      case PulseEventEnum.ON_END: {
        // const currentScrollLeft = this.rollContainer_lxpv.scrollLeft;
        // // const startingScrollLeft = this.pulseEmitter!.transientInfo();
        // // const rightScroll:boolean = currentScrollLeft - startingScrollLeft > 0;
        // const firstVisibleItemPosition = this.getFirstVisibleItemAfterSwipe_lxpv(currentScrollLeft);
        // this.pulseEmitter_lxpv = undefined;
        // // this.doScroll_lxpv(firstVisibleItemPosition, true, SNAP_SCROLL_TIME);
        // //console.log("scroll done",currentScrollLeft, this.firstVisibleItemPosition);
        // //snap to some position
        break;
      }
    }
  };

  const rollAPage_lxpv = useCallback(
    (right: boolean) => {
      let firstVisibleItemPosition = firstVisibleItemPosition_lxpv;
      if (right) {
        firstVisibleItemPosition += itemsPerPage;
        //Negi
        fetchIfNeeded_lxpv(firstVisibleItemPosition);
      } else {
        firstVisibleItemPosition -= itemsPerPage;
      }
      if (firstVisibleItemPosition < 0) firstVisibleItemPosition = 0;
      if (firstVisibleItemPosition >= learningObjectList_lxpv.length - 1) {
        firstVisibleItemPosition = learningObjectList_lxpv.length - 1;
      }
      doScroll_lxpv(firstVisibleItemPosition, false, ROLL_SCROLL_TIME);
    },
    [
      firstVisibleItemPosition_lxpv,
      itemsPerPage,
      learningObjectList_lxpv.length,
      fetchIfNeeded_lxpv,
    ]
  );
  const doScroll_lxpv = useCallback(
    (
      firstVisibleItemPosition: number,
      smoothScrolling: boolean,
      scrollTime: number
    ) => {
      const positionToUse = getItemOffsetLeft_lxpv(
        firstVisibleItemPosition,
        smoothScrolling,
        itemsPerPage,
        numRows
      );
      //console.log("doScroll: ", positionToUse, firstVisibleItemPosition);
      // this.firstVisibleItemPosition_lxpv = firstVisibleItemPosition;
      //NEGI
      // updateNavIcons_lxpv(positionToUse);
      scrollContainer_lxpv(positionToUse, scrollTime);
      setState((prevState) => ({
        ...prevState,
        firstVisibleItemPosition_lxpv: firstVisibleItemPosition,
      }));
    },
    [itemsPerPage, numRows]
  );

  const getItemOffsetLeft_lxpv = useCallback(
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
        CARD_WIDTH_INCLUDING_PADDING
      );

      // return (this.rollContainer.querySelector(`div[data-page-index="${pageIdx}"]`) as HTMLElement).offsetLeft;
    },
    [itemsPerPage, numRows]
  );

  const scrollContainer_lxpv = (positionToUse: number, scrollTime: number) => {
    if (positionToUse != rollContainer_lxpv.current?.scrollLeft) {
      rollContainer_lxpv.current?.scrollTo({
        // top: 100,
        left: positionToUse,
        behavior: "smooth",
      });
    }
  };

  const onScroll_lxpv = useCallback(
    (event: any) => {
      // console.log(event.target.scrollLeft);
      if (fetchingData_lxpv) return;

      //NEGI: need tocheck when to call api for next set
      if (
        (learningObjectList_lxpv.length - (itemsPerPage + 2)) *
          CARD_WIDTH_INCLUDING_PADDING <
        event.target.scrollLeft
      ) {
        fetchMore();
      }
    },
    [itemsPerPage, learningObjectList_lxpv.length, fetchingData_lxpv]
  );
  const setNavVisibility_lxpv = (
    leftNavVisibilityStr: string,
    rightNavVisbilityStr: string,
    rightNavDisabled: boolean,
    loadingItemsNeeded: number
  ): void => {
    // this.rightArrowVisible_lxpv = rightNavVisbilityStr;
    let rightArrowVisible = rightNavVisbilityStr;
    // this.rightArrowPseudoVisible_lxpv = true;
    let rightArrowPseudoVisible = true;

    if (enableArrows) {
      if (rightNavVisbilityStr == "none") {
        rightArrowVisible = "inline-block";
        rightArrowPseudoVisible = false;
      }
    } else {
      rightArrowVisible = "none";
    }
    // this.rightArrowDisabled_lxpv = rightNavDisabled;
    let rightArrowDisabled = rightNavDisabled;

    // this.leftArrowVisible_lxpv = leftNavVisibilityStr;
    // this.leftArrowPseudoVisible_lxpv = true;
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
    // if (this.loadingElements_lxpv.length != loadingItemsNeeded && loadingItemsNeeded) {
    if (loadingElements.length != loadingItemsNeeded && loadingItemsNeeded) {
      // this.loadingElements_lxpv = new Array(loadingItemsNeeded).fill({isLoading: true});
      // this.updateElementsToRender_lxpv();
      let loadingElements = new Array(loadingItemsNeeded).fill({
        isLoading: true,
      });
      //Negi
      // updateElementsToRender_lxpv();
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

  const containerHeadWithIconsHtml_lxpv = (setCustomNavIconColor: boolean) => {
    let headerStyle: any = {};
    if (heading?.name) {
      headerStyle.padding = `0 ${LEFT_RIGHT_PADDDING}px;`;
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
        {heading?.automationid === "primelxp-search" ? (
          <div className="primelxp-search-field">
            {SEARCH_ICON_SVG()}
            <input
              className="primelxp-search-input"
              id="search-input"
              data-automationid="search-input"
              // placeholder={GetTranslation('catalog.search', true)}
              // onInput={onInit}
            />
            <button
              className="primelxp-search-clear"
              onClick={resetSearch_lxpv}
            >
              {/* Negi */}
              {/* {CLOSE_ICON_SVG()} */}
            </button>
          </div>
        ) : null}
        {/* NEGI: Check below commented code */}
        {!setCustomNavIconColor || heading?.name ? (
          <div className="primelxp-container-header" style={headerStyle}>
            <div className="primelxp-container-header-left">
              <h2>
                <a
                  href="#"
                  className={`primelxp-container-name ${heading?.headingClass}`}
                  role="heading"
                  // id={PrimeStrip.nameId_lxpv}
                  data-automationid={headerAriaLabel}
                  title={headerAriaLabel}
                  style={{
                    // color: GetThemeNeutralColor0(),
                    cursor: heading?.link ? "pointer" : undefined,
                  }}
                  dangerouslySetInnerHTML={{ __html: heading?.name! }}
                />
              </h2>
              {/* //NEGI */}
              {/* {heading?.needPaddedHeading && showViewUpdate
        ? renderer_lxpv.getTemplateToRender({ paddedHeading: true })
        : null} */}
            </div>
            <div className="primelxp-container-header-right">
              {heading?.seeAllLink ? (
                <span
                  className="primelxp-see-all"
                  tabIndex={0}
                  role="button"
                  // id={`${PrimeStrip.nameId_lxpv}-see-all`}
                  // aria-label={GetTranslation('text.seeAll')}
                >
                  {/* NEGI */}
                  {/* {GetTranslation('text.seeAll')} */}
                </span>
              ) : null}
              {!setCustomNavIconColor ? getNavIcons_lxpv(false) : null}
            </div>
          </div>
        ) : null}
      </div>
    );
  };

  const getNavIcons_lxpv = (isCustom: boolean) => {
    if (!isCustom) {
      return (
        <div className="primelxp-container-nav-icons">
          {getNavButtons_lxpv(false)}
        </div>
      );
    }
    return getNavButtons_lxpv(true);
  };

  const getNavButtons_lxpv = (isCustom: boolean) => {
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
            id={leftArrowId_lxpv}
            data-automationid={leftArrowId_lxpv}
            className={`primelxp-nav-icon ${
              leftArrowPseudoVisible ? "" : "primelxp-nav-icon-hidden"
            } ${isCustom ? "primelxp-nav-icon-custom" : ""}`}
            style={
              !leftArrowPseudoVisible && isCustom
                ? { display: "none" }
                : { display: state.leftArrowVisible }
            }
            // aria-label={GetTranslation('text.leftNavigation')}
            aria-disabled={leftArrowPseudoVisible ? "false" : "true"}
            tabIndex={leftArrowPseudoVisible ? 0 : -1}
            onClick={() => rollAPage_lxpv(false)}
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
            id={rightArrowId_lxpv}
            data-automationid={rightArrowId_lxpv}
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
            onClick={() => rollAPage_lxpv(true)}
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

  //NEGI
  // let setCustomNavIconColor = false;
  //   let removeSpacing = false;
  //   if (this.renderer_lxpv.hasCustomCards && this.renderer_lxpv.hasCustomCards()) {
  //     const customCard = GetPrimeObj()._cardProperties;
  //     if (!this.heading_lxpv.name) {
  //       removeSpacing = true;
  //     }
  //     if (customCard.navIconColor) {
  //       setCustomNavIconColor = true;
  //     }
  //   }
  // if (
  //   learningObjectList_lxpv.length &&
  //   // hasNoResults &&
  //   widget.attributes?.stripNum &&
  //   widget.attributes?.stripNum > 1
  // ) {
  //   return null;
  // }

  const getFooterTemplate = useCallback(() => {
    const stripNum = widget.attributes?.stripNum;
    const maxStripCount = maxStripCount_lxpv;
    if (
      stripNum &&
      (stripNum == BASE_AOI_STRIP_COUNT ||
        (stripNum == 1 && maxStripCount == 1)) &&
      aoiStripCount === 0
    ) {
      return (
        <div id="primelxp-container-footer-strip2">
          {heading?.showAOIExploreLinks && isSkillInterestViewUpdate_lxpv() ? (
            <span>
              <a
                href="#"
                data-automationid="primelxp-view-skills"
                data-reflink="${GetSkillsPageLink()}?mode=view"
                className="primelxp-skillLink"
                // style="color:${GetThemePrimaryColor()};margin-left:20px;"
              >
                {/* ${GetTranslation("lo.strip.view")} */}
                lo.strip.view
              </a>
              /
              <a
                href="#"
                data-automationid="primelxp-update-skills"
                data-reflink="${GetSkillsPageLink()}?mode=update"
                className="primelxp-skillLink"
                // style="color:${GetThemePrimaryColor()};"
              >
                {/* ${GetTranslation("lo.strip.update")} */}
                lo.strip.update
              </a>
            </span>
          ) : (
            ""
          )}
          {maxStripCount > 2 ? (
            <div className="primelxp-showmore-button-div">
              <button
                id="primelxp-aoi-strip-showmore-button"
                data-automationid="primelxp-aoi-strip-showmore-button"
                className="primelxp-showmore-button"
                // @click="${this.loadMoreAoistrips}"
                onClick={loadMoreAoiStrips}
              >
                <span>
                  {/* ${GetTranslation("lo.strip.showMore")} */}
                  "lo.strip.showMore"
                </span>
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
      (stripNum == maxStripCount || stripNum == MAX_AOI_STRIP_COUNT) &&
      aoiStripCount &&
      aoiStripCount > 0
    ) {
      return (
        <div className="primelxp-container-footer-strip5">
          {isSkillInterestViewUpdate_lxpv() ? (
            <span>
              <a
                href="#"
                data-automationid="primelxp-view-skills"
                data-reflink="${GetSkillsPageLink()}?mode=view"
                className="primelxp-skillLink"
                // style="color:${GetThemePrimaryColor()};margin-left:20px;"
              >
                {/* ${GetTranslation('lo.strip.view')} */}
                'lo.strip.view'
              </a>
              /
              <a
                href="#"
                data-automationid="primelxp-update-skills"
                data-reflink="${GetSkillsPageLink()}?mode=update"
                className="primelxp-skillLink"
                // style="color:${GetThemePrimaryColor()};"
              >
                {/* ${GetTranslation('lo.strip.update')} */}
                'lo.strip.update'
              </a>
            </span>
          ) : (
            ""
          )}
          <div className="primelxp-showmore-button-div">
            <button
              id="primelxp-aoi-strip-showmore-button"
              data-automationid="primelxp-aoi-strip-showmore-button"
              className="primelxp-showmore-button"
              onClick={loadLessAoistrips}
            >
              <span>
                lo.strip.showLess
                {/* ${GetTranslation('lo.strip.showLess')} */}
              </span>
            </button>
          </div>
        </div>
      );
    }
  }, [maxStripCount_lxpv, heading, aoiStripCount]);

  const loadMoreAoiStrips = useCallback(() => {
    const stripCount = maxStripCount_lxpv || 0;
    const eventDetail = {
      maxStripCount: stripCount,
    };
    PrimeDispatchEvent(
      document,
      PrimeEvent.LOAD_EXTRA_STRIPS,
      false,
      eventDetail
    );
  }, [maxStripCount_lxpv]);

  const loadLessAoistrips = (): void => {
    PrimeDispatchEvent(document, PrimeEvent.HIDE_EXTRA_STRIPS, false);
  };
  return (
    <>
      {learningObjectList_lxpv.length}
      <section
        // style="width: ${this.containerWidth_lxpv};${removeLeftMargin ? 'margin-left: 0' : ''}"
        style={{
          //might have to change this width to widget's width
          width: widget?.layoutAttributes?.parentContainerWidth,
          margin: "0px",
          marginLeft: removeLeftMargin ? "0px" : "",
        }}
        role="region"
        aria-labelledby="${PrimeStrip.nameId_lxpv}"
      >
        {containerHeadWithIconsHtml_lxpv(false)}
        <div
          id={cardContainerId_lxpv}
          data-automationid={cardContainerId_lxpv}
          className="primelxp-strip-card-container"
          ref={rollContainer_lxpv}
          onScroll={onScroll_lxpv}
          // style="${removeSpacing ? 'margin : 0px; padding: 0px;' : ''};height: ${this.containerHeight_lxpv}"
          style={{
            margin: removeSpacing ? "0px" : "",
            padding: removeSpacing ? "0px" : "",
            height: containerHeight,
          }}
        >
          {getRowArrsByPageArr().map((rowArrs, _pageIdx) =>
            pageTemplate(rowArrs, _pageIdx)
          )}
          {/* ${rowArrsByPageArr.map((rowArrs, _pageIdx) => this.getPageTemplate_lxpv(rowArrs, _pageIdx))}
        ${setCustomNavIconColor ? this.getNavIcons_lxpv(true) : ''} */}
        </div>
        {getFooterTemplate()}
      </section>
    </>
    // <div
    //   className="primelxp-layout-row"
    //   style={{
    //     padding: "30px 28px 50px",
    //     overflow: "scroll hidden",
    //     marginBottom: "-30px",
    //   }}
    // >
    //   {/* {widget?.widgetList_lxpv} */}
    // </div>
  );
};

export default ALMPrimeStrip;
