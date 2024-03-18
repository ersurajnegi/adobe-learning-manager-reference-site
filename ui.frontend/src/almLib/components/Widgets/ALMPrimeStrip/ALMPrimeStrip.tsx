import { useEffect, useState } from "react";
import { Widget, WidgetType } from "../../../utils/widgets/common";
import {
  GetPrimeAccount,
  GetPrimeObj,
  GetPrimeWindow,
  IsFlexibleWidth,
} from "../../../utils/widgets/windowWrapper";
import {
  PulseEmitter,
  SmoothScroller,
  getHeading,
} from "../../../utils/widgets/utils";
import { DEFAULT_MAX_CARDS } from "../../../utils/widgets/base/PrimeComponentBase";
import { ALMLOCard } from "../ALMLOCard";
import { useAPIPaginator } from "../../../hooks";
import {
  LEFT_ARROW_SVG,
  RIGHT_ARROW_SVG,
  SEARCH_ICON_SVG,
} from "../../../utils/inline_svg";

const CARD_SIZE = 280;
const MYINTEREST_RECO_WIDGET_REF =
  "com.adobe.captivateprime.lostrip.myinterest";
const MYBOOKMARK_WIDGET_REF = "com.adobe.captivateprime.lostrip.mybookmarks";

export const HEADING_HEIGHT = 20;
export const CARD_WIDTH = 280;
export const CARD_HEIGHT = GetPrimeObj()?._cardProperties?.height || 320;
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

export interface IPrimeStripHeading {
  name: string;
  link?: string;
  needPaddedHeading?: boolean;
  automationid: string;
  headingClass?: string;
  seeAllLink?: string;
  headerAriaLabel?: string;
}
export interface IPrimeStripElementMeta {
  numRows?: number;
  itemsPerRow: number;
  heightPerRow: number;
}

export interface IPrimeStripRenderer {
  // new (widget: Widget, renderee: IPrimeStripRenderee): IPrimeStripRenderer;
  getHeading(query: string): IPrimeStripHeading;
  //NEGI
  // getApiPaginator(query: string): JsonApiPaginator;
  getTemplateToRender(
    element: any | PseudoElement,
    idToUse?: string,
    _rowIdx?: number
  ): "";
  requireActionElementsPerRow(): boolean;
  getElements(): any[];
  getStripMetaInfo(): IPrimeStripElementMeta;
  firstUpdated?(cardsHolder: HTMLElement): void;
  hasCustomCards?(): boolean;
  getMaxStripCount?(): number;
  areAOILinksEnabled?(): boolean;
  onUpdate?(onUpdateCallback: () => void): void;
}
export interface IPrimeStripRenderee {
  getRootElement(): HTMLElement;
  updateTotalItems(): void;
}

const primeStripElementMap: Record<
  string,
  new (widget: Widget, renderee: IPrimeStripRenderee) => IPrimeStripRenderer
> = {};
//Negi
// export function RegisterPrimeStripElement(
//   widgetRef: string,
//   primeStripRenderer: new (widget: Widget, renderee: IPrimeStripRenderee) => IPrimeStripRenderer
// ): void {
//   primeStripElementMap[widgetRef] = primeStripRenderer;
// }

// export function isSkillInterestViewUpdate_lxpv(): boolean {
//   return !GetPrimeObj().commonConfig.hideSkillInterestViewUpdate;
// }

const nameId_lxpv = "cb-name";
const leftArrowId_lxpv = "cb-leftNav";
const rightArrowId_lxpv = "cb-rightNav";
const cardContainerId_lxpv = "cb-cardHolder";

const ALMPrimeStrip: React.FC<{
  widget: Widget;
  doRefresh: boolean;
}> = ({ widget, doRefresh }) => {
  console.log("ALMPrimeStrip widget", doRefresh);
  const [elementsToRender, setElementsToRender] = useState<
    Array<any | PseudoElement>
  >([]);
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
    renderer: undefined as IPrimeStripRenderer | undefined,
    searchString: "",
    firstVisibleItemPosition_lxpv: 0,
    totalKnownItems_lxpv: -1,
    loadingItemsNeeded_lxpv: 0, //at max = itemsPerPage
    noResultsItemsNeeded_lxpv: GetPrimeObj().commonConfig.isMobile ? 2 : 5,
    rollContainer_lxpv: undefined as HTMLElement | undefined,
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
    renderer,
    searchString,
    firstVisibleItemPosition_lxpv,
    totalKnownItems_lxpv,
    loadingItemsNeeded_lxpv,
    noResultsItemsNeeded_lxpv,
    rollContainer_lxpv,
    leftNav_lxpv,
    rightNav_lxpv,
    apiPagintor_lxpv,
    pulseEmitter_lxpv,
    smoothScroller_lxpv,
    isSmoothScrolling_lxpv,
    maxScrollWidthAvailable_lxpv,
  } = state;
  useEffect(() => {
    fetchMore();
  }, []);
  useEffect(() => {
    let headingForStrip: any;
    if (!heading) {
      headingForStrip = getHeading(widget, searchString);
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
    onResizeInternal();
  }, [widget]);
  useEffect(() => {
    onResizeInternal();
  }, [doRefresh]);
  const getStripMetaInfo = (widget: Widget): IPrimeStripElementMeta => {
    let numRows = widget.attributes?.numRows;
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
      itemsPerRow: widget.attributes?.numCards || DEFAULT_MAX_CARDS,
      heightPerRow: GetPrimeObj()?._cardProperties?.height || CARD_HEIGHT,
    };
    return retval;
  };

  const onResizeInternal = () => {
    //for now taking the entire width, but this should change
    const stripMetaInfo = getStripMetaInfo(widget);
    const numRows = stripMetaInfo.numRows || 1;

    let numCardsToConsider = widget?.attributes?.numCards || DEFAULT_MAX_CARDS;

    if (IsFlexibleWidth()) {
      const isMobile = GetPrimeObj().commonConfig.isMobile;
      if (isMobile && widget?.layoutAttributes?.isFullRow) {
        numCardsToConsider = 2;
      }
    }

    const availableWidth = widget?.layoutAttributes?.width;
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
  };

  const getItemOffsetLeft_lxpv = (
    firstVisibleItemPosition: number,
    smoothScrolling: boolean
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
  };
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

  const requireActionElementsPerRow = (): boolean => {
    const account = GetPrimeAccount();
    const prlLive = account.prlCriteria?.enabled;
    if (
      (widget.widgetRef == WidgetType.RECOMMENDATIONS_STRIP && prlLive) ||
      widget.widgetRef == WidgetType.ADMIN_RECO
    ) {
      return false;
    }
    return GetPrimeObj()._cardProperties.showActionElement;
  };
  // const updateElementsToRender_lxpv = () => {
  //   // const elements = renderer_lxpv.current.getElements();
  //   //negi
  //   const elements = learningObjectList_lxpv;
  //   if (!hasMoreResults()) {
  //     let extraElements = [];
  //     if (requireActionElementsPerRow() && !widget.attributes?.disableLinks) {
  //       const totalElements = elements.length;
  //       let numElementsInLastPage = totalElements % itemsPerPage;
  //       const numGaps = itemsPerPage - numElementsInLastPage;
  //       const itemsPerRow = itemsPerPage / numRows;
  //       if (numGaps === 0) {
  //         numElementsInLastPage = 0;
  //       }
  //       extraElements = Array(itemsPerPage).fill({ isDummy: true });
  //       for (let ii = 0; ii < numRows; ++ii) {
  //         if (numElementsInLastPage < itemsPerRow * (ii + 1)) {
  //           if (numElementsInLastPage + itemsPerRow > itemsPerRow * (ii + 1)) {
  //             extraElements[numElementsInLastPage] = {
  //               isActionElement: true,
  //               actionElementRowNum: ii,
  //             };
  //           } else {
  //             extraElements[ii * itemsPerRow] = {
  //               isActionElement: true,
  //               actionElementRowNum: ii,
  //             };
  //           }
  //         }
  //       }
  //       if (numGaps !== 0) {
  //         extraElements.splice(0, numElementsInLastPage);
  //       }
  //     }
  //     const stripNum = widget.attributes?.stripNum;
  //     //NEGI
  //       const stripCount = maxStripCount_lxpv || 0;
  //       if (
  //         elements.length === 0 &&
  //         (widget.attributes?.disableLinks ||
  //           (widget.widgetRef === MYINTEREST_RECO_WIDGET_REF &&
  //             stripNum &&
  //             stripNum > 1 &&
  //             stripNum !== 5 &&
  //             stripNum !== stripCount &&
  //             (stripNum !== 2 || (stripNum === 2 && stripCount === 0))))
  //       ) {
  //         extraElements = new Array(
  //           widget.attributes?.numCards || noResultsItemsNeeded_lxpv
  //         ).fill({ hasNoResults: true });
  //       }
  //       if (widget.widgetRef === MYBOOKMARK_WIDGET_REF){
  //         elements_lxpv.current = elements;
  //       }
  //       else elements_lxpv.current = elements.concat(extraElements);
  //       elementsToRender_lxpv.current = elements_lxpv.current;
  //     } else {
  //       elements_lxpv.current = elements;
  //       elementsToRender_lxpv.current = elements.concat(
  //         loadingElements_lxpv.current
  //       );
  //     }
  //     if (rollContainer_lxpv.current) {
  //       maxScrollWidthAvailable_lxpv.current =
  //         rollContainer_lxpv.current.scrollWidth;
  //     }
  //   }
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
    function CLOSE_ICON_SVG(): import("react").ReactNode {
      throw new Error("Function not implemented.");
    }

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
              {CLOSE_ICON_SVG()}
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
            // onClick={() => rollAPage_lxpv(false)}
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
            // onClick={() => rollAPage_lxpv(true)}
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
  // if (this.renderer_lxpv.hasCustomCards && this.renderer_lxpv.hasCustomCards()) {
  //   const customCard = GetPrimeObj()._cardProperties;
  //   if (!this.heading_lxpv.name) {
  //     removeSpacing = true;
  //   }
  //   if (customCard.navIconColor) {
  //     setCustomNavIconColor = true;
  //   }
  // }

  // const ChangesTest = (widget: any): any => {
  //   // if ((window as any).primeCache[widget.widgetRef]) {
  //   //   return (window as any).primeCache[widget.widgetRef];
  //   // }
  //   const test = (
  //     <ALMLOCard key={widget.layoutAttributes?.id} widget={widget} />
  //   );
  //   // (window as any).primeCache[widget.widgetRef] = test;
  //   return test;
  // };
  return (
    <>
      hi TOTAL ITEMS : {learningObjectList_lxpv.length}
      <section
        className="primelxp-container"
        // style="width: ${this.containerWidth_lxpv};${removeLeftMargin ? 'margin-left: 0' : ''}"
        style={{
          width: containerWidth,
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
          // style="${removeSpacing ? 'margin : 0px; padding: 0px;' : ''};height: ${this.containerHeight_lxpv}"
          style={{
            margin: removeSpacing ? "0px" : "",
            padding: removeSpacing ? "0px" : "",
            height: containerHeight,
          }}
        >
          {/* ${rowArrsByPageArr.map((rowArrs, _pageIdx) => this.getPageTemplate_lxpv(rowArrs, _pageIdx))}
        ${setCustomNavIconColor ? this.getNavIcons_lxpv(true) : ''} */}
        </div>
        {/* ${this.containerFooterHtml_lxpv()} */}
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
