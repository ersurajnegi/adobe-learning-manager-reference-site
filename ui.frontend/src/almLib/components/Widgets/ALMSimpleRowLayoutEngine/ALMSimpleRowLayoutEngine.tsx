import { ReactElement, useEffect } from "react";
import { Dimensions, Widget } from "../../../utils/widgets/common";
import {
  AreSetsEqual,
  ShallowClone,
  fixWidgetAttributes,
  getMaxCards,
  getMinCards,
} from "../../../utils/widgets/utils";
import {
  DEFAULT_MAX_CARDS,
  TEMP_CARD_WIDTH_INCLUDING_PADDING,
} from "../../../utils/widgets/base/PrimeComponentBase";
import { GetPrimeWindow } from "../../../utils/widgets/windowWrapper";
import ReactDOM, { render } from "react-dom";
import { ALMLOCard } from "../ALMLOCard";
import React from "react";
import { ALMPrimeStrip } from "../ALMPrimeStrip";

interface WidgetSizeDetails {
  widget_lxpv: Widget;
  cardSize_lxpv: number;
  minSize_lxpv: number;
  maxSize_lxpv: number;
  isFlexible_lxpv: boolean;
  needTopPaddingWhenFullRow_lxpv: boolean;
  isPreferred_lxpv: boolean;
}
interface WidgetRowAndSize {
  widgetList_lxpv: Widget[];
  widgetSizeDetailsArr_lxpv: WidgetSizeDetails[];
  cardSizes_lxpv: number[];
  minCardSizes_lxpv?: number[];
  maxCardSizes_lxpv?: number[];
  flexibleWidgetIds_lxpv?: number[];
  preferredWidgetIds_lxpv?: number[];
}
const MIN_LEFT_RIGHT_BOX_PADDING = 5;
const topRowPadding = 30;
const RECOMMENDATIONS_WIDGET_REF = "com.adobe.captivateprime.recommendations";
let parentWindow: Window = window;
let testNegi = 100;
let availableCards_lxpv = 0;
let flexibleWidth_lxpv = 0;
let paddedWidth_lxpv = 0;
let leftPadding_lxpv = 0;
let lastKnownAvailableWidth_lxpv = 0;
let lastKnownMaxCardsPossible_lxpv = 0;
let widgetsToRender_lxpv = new Set<string>();
let idToElementMap_lxpv: Record<string, any> = {};
let layoutConfig: any;
let widgets: any;
(parentWindow as any).primeCache = {};
const ALMSimpleRowLayoutEngine: React.FC<{
  config: any;
  doRelayout: boolean;
}> = ({ config, doRelayout }) => {
  // console.log("Negi", config);
  if (!layoutConfig) {
    layoutConfig = config;
    widgets = layoutConfig && layoutConfig.widgets ? layoutConfig.widgets : [];
  }

  const [doRefresh, setDoRefresh] = React.useState(false);
  const [widgetRowAndSizes, setWidgetRowAndSizes] = React.useState<
    WidgetRowAndSize[][]
  >([]);
  useEffect(() => {
    for (let ii = 0; ii < widgets.length; ++ii) {
      for (let jj = 0; jj < widgets[ii].length; ++jj) {
        addWidgetsConfigToMap_lxpv(widgets[ii][jj]);
      }
    }
    doLayout(document.querySelector(".prime-widgets__container")!, true, true);
  }, []);
  useEffect(() => {
    //do relayout based on resize
    doLayout(document.querySelector(".prime-widgets__container")!, true, true);
    // debugger;
  }, [doRelayout]);

  const addWidgetsConfigToMap_lxpv = (widget: Widget) => {
    fixWidgetAttributes(widget.attributes);
    widget.attributes!._providedNumCards = widget.attributes!.numCards;
    // const customEl = GetCustomElement(widget.widgetRef);
    //this is where the components are created
    // const el: HTMLElement = document.createElement(customEl.customElementName());
    // (<any>el).widget = widget;
    // el.id = widget.layoutAttributes!.id!;
    // idToElementMap_lxpv[widget.layoutAttributes!.id!] = el;

    // const el: HTMLElement = document.createElement(ALMLOCard as HTMLElement);
    // const el: any = React.createElement(ALMLOCard, {}, null);
    // el.id = widget.layoutAttributes!.id!;
    // idToElementMap_lxpv[widget.layoutAttributes!.id!] = el;
    //NEGI:TODO - Components are added to DOM here
  };

  const addWidgetAtPosition = (
    widgetsToAdd: Array<Widget>,
    refWidget: string,
    position = "before"
  ) => {
    const indexOfReferenceWidget = widgets.findIndex(
      (widget: Widget[]) => refWidget === widget[0].widgetRef
    );

    let indexToAdd = refWidget ? indexOfReferenceWidget : widgets.length - 1;
    if (position === "after") {
      indexToAdd += 1;
    }

    widgetsToAdd.forEach((widget: Widget, index) => {
      addWidgetsConfigToMap_lxpv(widget);
      widgets.splice(indexToAdd + index, 0, [widget]);
    });
  };

  const negiTest = (widget: any, element: HTMLElement): any => {
    if ((window as any).primeCache[widget.widgetRef]) {
      return (window as any).primeCache[widget.widgetRef];
    }

    // const element1 = ReactDOM.render(
    //   <ALMLOCard key={widget.layoutAttributes?.id} widget={widget} />,
    //   element
    // );

    // (window as any).primeCache[widget.widgetRef] = element1;
    // return element1;
  };

  const addRowWidgetsToRenderList_lxpv = (
    widgetRowAndSize: WidgetRowAndSize,
    layoutDiv: HTMLElement
  ) => {
    //console.log(widgetRowAndSize);
    debugger;
    const length = widgetRowAndSize.widgetList_lxpv.length;
    if (length === 1) {
      const widget = widgetRowAndSize.widgetList_lxpv[0];
      widget.attributes!.numCards = widgetRowAndSize.cardSizes_lxpv[0];
      //let customEl = GetCustomElement(widget.widgetRef);
      let leftPadding = leftPadding_lxpv;
      widget.layoutAttributes!.width = paddedWidth_lxpv;
      widget.layoutAttributes!.isFullRow = true;
      if (
        widget.layoutAttributes!.flexibleWidth &&
        widget.widgetRef != RECOMMENDATIONS_WIDGET_REF
      ) {
        leftPadding = 0;
        widget.layoutAttributes!.width = flexibleWidth_lxpv;
      }
      widget.layoutAttributes!.leftPadding = leftPadding;
      const widgetSizeDetails = widgetRowAndSize.widgetSizeDetailsArr_lxpv[0];
      //console.log("while rendering", widget);
      // const divEl = document.createElement("div");
      // divEl.className = "primelxp-layout-row";
      // divEl.style.paddingLeft = `${leftPadding}px`;
      // divEl.style.paddingRight = `${leftPadding}px`;
      // divEl.style.paddingTop = `${
      //   widgetSizeDetails.needTopPaddingWhenFullRow_lxpv ? topRowPadding : 0
      // }px`;
      // divEl.style.width = `${widget.layoutAttributes!.width}px"`;
      // if (widget.widgetRef == RECOMMENDATIONS_WIDGET_REF) {
      //   divEl.style.marginTop = "-50px";
      // } else {
      //   divEl.style.overflow = "scroll hidden";
      // }
      // divEl.style.paddingBottom = "50px";
      // divEl.style.marginBottom = "-30px";

      // const elId = widget.layoutAttributes!.id!;
      // const element = negiTest(widget);
      // layoutDiv.appendChild(divEl);
      //NEGI: TODO loading the component again
      //const el: any = idToElementMap_lxpv[elId];
      // divEl.appendChild(el);
      // render(el, divEl);
      // layoutDiv.appendChild(divEl);
      // if (el.propertyUpdated) el.propertyUpdated();
      //layoutWidgets.push(html`<div class="primelxp-layout-row" style="padding-left: ${leftPadding}px; width:${widget.layoutAttributes!.width}px">${customEl.getHTML(widget)}</div>`);
    } else {
      //by this time we should have the card sizes determined
      //populate
      const divEl = document.createElement("div");
      divEl.className = "flexi-strip primelxp-layout-row";
      divEl.style.paddingLeft = `${leftPadding_lxpv}px`;
      divEl.style.paddingRight = `${leftPadding_lxpv}px`;
      divEl.style.paddingTop = `${topRowPadding}px`;
      divEl.style.width = `${paddedWidth_lxpv}px`;
      divEl.style.display = "flex";
      divEl.style.margin = "0 auto";
      //divEl.style.justifyContent = "center";
      divEl.style.alignItems = "flex-end";

      // let flexiWidgets: Array<any> = [];
      for (let ii = 0; ii < widgetRowAndSize.widgetList_lxpv.length; ++ii) {
        const numCards = widgetRowAndSize.cardSizes_lxpv[ii];
        if (numCards == 0) {
          continue;
        }
        const widget = widgetRowAndSize.widgetList_lxpv[ii];
        //let customEl = GetCustomElement(widget.widgetRef);
        widget.attributes!.numCards = widgetRowAndSize.cardSizes_lxpv[ii];
        widget.layoutAttributes!.width =
          TEMP_CARD_WIDTH_INCLUDING_PADDING * widget.attributes!.numCards;
        widget.layoutAttributes!.isFullRow = false;
        const elId = widget.layoutAttributes?.id!;
        ////NEGI: TODO loading the component again may be we can render the
        const el: any = idToElementMap_lxpv[elId];

        const element = negiTest(widget, layoutDiv);

        // layoutDiv.appendChild(divEl);
        // divEl.appendChild(el);
        // render(el, divEl);
        // if (el.propertyUpdated) el.propertyUpdated();
      }

      // layoutDiv.appendChild(divEl);
      setDoRefresh((value) => !value);
    }
  };

  const getReflownWidgetRowAndSizes_lxpv = (
    widgetRowAndSize: WidgetRowAndSize
  ): WidgetRowAndSize[] => {
    const retval: WidgetRowAndSize[] = [];

    const widgetList = widgetRowAndSize.widgetList_lxpv;
    const widgetSizeDetails: WidgetSizeDetails[] = [];
    for (let ii = 0; ii < widgetList.length; ++ii) {
      widgetSizeDetails.push(getWidgetSizeDetails_lxpv(widgetList[ii]));
    }
    //console.log("getReflownWidgetRowAndSizes initial", widgetSizeDetails);
    //remove entries which are of zero size
    for (let ii = widgetSizeDetails.length - 1; ii >= 0; ii--) {
      if (widgetSizeDetails[ii].cardSize_lxpv == 0) {
        widgetSizeDetails.splice(ii, 1);
      }
    }
    if (widgetSizeDetails.length == 0) {
      return retval;
    }
    //Try to break from left to right
    //For now doing a simpler approach of expanding
    //as much as possible
    const remainingWidgetSizeDetails = ShallowClone(widgetSizeDetails);

    do {
      let currentAvailableSpace = availableCards_lxpv;

      let ii = 0;
      for (
        ;
        ii < remainingWidgetSizeDetails.length && currentAvailableSpace != 0;
        ii++
      ) {
        const oneWidgetSizeDetails = remainingWidgetSizeDetails[ii];
        if (oneWidgetSizeDetails.isFlexible_lxpv) {
          //its a flexible widget
          if (currentAvailableSpace >= oneWidgetSizeDetails.minSize_lxpv) {
            //which will fit
            currentAvailableSpace = 0;
            break;
          } else {
            break;
          }
        } else {
          //non flexible widget
          if (currentAvailableSpace >= oneWidgetSizeDetails.minSize_lxpv) {
            if (currentAvailableSpace <= oneWidgetSizeDetails.maxSize_lxpv) {
              //which will fit
              currentAvailableSpace = 0;
              break;
            } else {
              currentAvailableSpace -= oneWidgetSizeDetails.maxSize_lxpv;
            }
          } else {
            break;
          }
        }
      }

      let currentRunWidgetSizes: WidgetSizeDetails[];
      if (currentAvailableSpace == 0) {
        currentRunWidgetSizes = remainingWidgetSizeDetails.splice(0, ii + 1);
      } else {
        //couldn't fit last item in the row
        if (ii == 0) {
          //couldn't even fit a single item; cant do much
          currentRunWidgetSizes = remainingWidgetSizeDetails.splice(0, ii + 1);
        } else if (ii == 1) {
          //couldn't fit second item with the first item. lets break first item alone
          //and give second item another chance in the next round to fit with others
          currentRunWidgetSizes = remainingWidgetSizeDetails.splice(0, ii);
        } else {
          currentRunWidgetSizes = remainingWidgetSizeDetails.splice(0, ii - 1);
        }
      }

      retval.push(
        ...calculateCardSizeForARow_lxpv(
          currentRunWidgetSizes.map((el) => el.widget_lxpv)
        )
      );
      //console.log("getReflownWidgetRowAndSizes after A Round", widgetSizeDetails, retval);
    } while (remainingWidgetSizeDetails.length > 0);

    //console.log("getReflownWidgetRowAndSizes final", widgetSizeDetails, retval);
    return retval;
  };

  const getWidgetSizeDetails_lxpv = (widget: Widget): WidgetSizeDetails => {
    const retval: any = {};
    // const customEl = GetCustomElement(widget.widgetRef);
    retval.widget_lxpv = widget;
    // retval.minSize_lxpv = customEl.minCards();
    retval.minSize_lxpv = getMinCards(widget.widgetRef);
    retval.needTopPaddingWhenFullRow_lxpv = true;
    const providedNumCards = widget.attributes!._providedNumCards;
    // const numCards = providedNumCards || customEl.minCards();
    const numCards = providedNumCards || getMinCards(widget.widgetRef);
    //NEGI: TODO
    // if (customEl.canInit(widget)) {
    if (1 == 1) {
      retval.cardSize_lxpv = numCards;
      // const customElMaxCards = customEl.maxCards();
      const customElMaxCards = getMaxCards(widget.widgetRef);
      let maxCards = providedNumCards
        ? Math.min(providedNumCards, customElMaxCards)
        : customElMaxCards;
      if (maxCards == -1) {
        maxCards = availableCards_lxpv;
        retval.isFlexible_lxpv = true;
        retval.isPreferred_lxpv = true;
      } else {
        if (maxCards > 0 && retval.cardSize_lxpv > maxCards) {
          retval.cardSize_lxpv = maxCards;
        }
      }
      // widget.layoutAttributes!.flexibleWidth = customEl.isFullRow();
      widget.layoutAttributes!.flexibleWidth = false;
      retval.maxSize_lxpv = maxCards;
    } else {
      retval.minSize_lxpv = 0;
      retval.cardSize_lxpv = 0;
      retval.maxSize_lxpv = 0;
    }
    //console.log("getWidgetSizeDetails", widget);
    return retval;
  };

  const calculateCardSizeForARow_lxpv = (
    widgetsInARow: Widget[]
  ): WidgetRowAndSize[] => {
    if (widgetsInARow.length == 1) {
      const widget = widgetsInARow[0];
      const widgetSizeDetails = getWidgetSizeDetails_lxpv(widget);
      if (widgetSizeDetails.cardSize_lxpv > 0) {
        const flexibleWidgetIds: number[] = [],
          preferredWidgetIds: number[] = [];
        if (widgetSizeDetails.isFlexible_lxpv) flexibleWidgetIds.push(0);
        if (widgetSizeDetails.isPreferred_lxpv) preferredWidgetIds.push(0);
        widgetSizeDetails.cardSize_lxpv = widgetSizeDetails.maxSize_lxpv;
        return [
          {
            widgetList_lxpv: widgetsInARow,
            widgetSizeDetailsArr_lxpv: [widgetSizeDetails],
            cardSizes_lxpv: [widgetSizeDetails.cardSize_lxpv],
            maxCardSizes_lxpv: [widgetSizeDetails.maxSize_lxpv],
            flexibleWidgetIds_lxpv: flexibleWidgetIds,
            preferredWidgetIds_lxpv: preferredWidgetIds,
          },
        ];
      } else {
        return [];
      }
    }
    const minCardSizes: number[] = [],
      cardSizes: number[] = [],
      maxCardSizes: number[] = [],
      flexibleWidgetIds: number[] = [],
      preferredWidgetIds: number[] = [];
    const widgetSizeDetailsArr: WidgetSizeDetails[] = [];
    let totalOccupiedCards = 0;
    for (let ii = 0; ii < widgetsInARow.length; ++ii) {
      const widget = widgetsInARow[ii];
      const widgetSizeDetails = getWidgetSizeDetails_lxpv(widget);
      minCardSizes[ii] = widgetSizeDetails.minSize_lxpv;
      cardSizes[ii] = widgetSizeDetails.cardSize_lxpv;
      maxCardSizes[ii] = widgetSizeDetails.maxSize_lxpv;
      widgetSizeDetailsArr[ii] = widgetSizeDetails;
      if (widgetSizeDetails.isFlexible_lxpv) {
        flexibleWidgetIds.push(ii);
      }
      if (widgetSizeDetails.isPreferred_lxpv) {
        preferredWidgetIds.push(ii);
      }
      totalOccupiedCards += widgetSizeDetails.cardSize_lxpv;
    }
    //shrink whichever is flexibleWidgetId by 1 each till we reach end
    //repeat till we have scope
    let nonFlexPushed = false;
    const initialCalculatedCardSizes = ShallowClone(cardSizes);
    let newFlexWidgetIds = ShallowClone(flexibleWidgetIds);
    while (totalOccupiedCards > availableCards_lxpv) {
      if (newFlexWidgetIds.length == 0) {
        //shrink non flexible widget by 1 each till we reach end
        if (!nonFlexPushed) {
          newFlexWidgetIds.push(...preferredWidgetIds);
          nonFlexPushed = true;
        } else {
          //we have to ideally break this row into sub rows
          return getReflownWidgetRowAndSizes_lxpv({
            widgetList_lxpv: widgetsInARow,
            widgetSizeDetailsArr_lxpv: widgetSizeDetailsArr,
            minCardSizes_lxpv: minCardSizes,
            cardSizes_lxpv: initialCalculatedCardSizes,
            maxCardSizes_lxpv: maxCardSizes,
            flexibleWidgetIds_lxpv: flexibleWidgetIds,
            preferredWidgetIds_lxpv: preferredWidgetIds,
          });
        }
      }
      const loopFlexWidgetIds: number[] = [];
      for (
        let ii = 0;
        totalOccupiedCards > availableCards_lxpv &&
        ii < newFlexWidgetIds.length;
        ++ii
      ) {
        const widgetIdx = newFlexWidgetIds[ii];
        if (cardSizes[widgetIdx] - minCardSizes[widgetIdx] > 0) {
          cardSizes[widgetIdx] -= 1; //reduce by 1 and check
          totalOccupiedCards -= 1;
          loopFlexWidgetIds.push(widgetIdx);
        }
      }
      newFlexWidgetIds = loopFlexWidgetIds;
    }

    //allocate max from left to right, preferring to widgets which doesn't have maxCards as -1
    for (
      let ii = 0;
      totalOccupiedCards < availableCards_lxpv &&
      ii < preferredWidgetIds.length;
      ++ii
    ) {
      const widgetIdx = preferredWidgetIds[ii];
      let diffCards = maxCardSizes[widgetIdx] - cardSizes[widgetIdx];
      //its crossing max size
      if (totalOccupiedCards + diffCards > availableCards_lxpv) {
        diffCards = availableCards_lxpv - totalOccupiedCards;
      }
      cardSizes[widgetIdx] += diffCards;
      totalOccupiedCards += diffCards;
    }

    //allocate max from left to right
    for (
      let ii = 0;
      totalOccupiedCards < availableCards_lxpv && ii < widgetsInARow.length;
      ++ii
    ) {
      let diffCards = maxCardSizes[ii] - cardSizes[ii];
      //its crossing max size
      if (totalOccupiedCards + diffCards > availableCards_lxpv) {
        diffCards = availableCards_lxpv - totalOccupiedCards;
      }
      cardSizes[ii] += diffCards;
      totalOccupiedCards += diffCards;
    }
    return [
      {
        widgetList_lxpv: widgetsInARow,
        widgetSizeDetailsArr_lxpv: widgetSizeDetailsArr,
        cardSizes_lxpv: cardSizes,
      },
    ];
  };

  const doLayout = (
    parentEl: HTMLElement,
    force: boolean,
    addLeftPadding: boolean
  ): Dimensions => {
    //for now taking the entire width, but this should change
    //TODO:r should use clientWidth
    // console.log("doing a Relayout dummy");

    let innerWidth = GetPrimeWindow().innerWidth;
    let availableWidth = innerWidth - 2 * MIN_LEFT_RIGHT_BOX_PADDING;
    if (
      availableWidth <
      TEMP_CARD_WIDTH_INCLUDING_PADDING + 2 * MIN_LEFT_RIGHT_BOX_PADDING
    ) {
      const cardsToShowWhenSizeIsTooSmall = DEFAULT_MAX_CARDS;
      availableWidth =
        cardsToShowWhenSizeIsTooSmall * TEMP_CARD_WIDTH_INCLUDING_PADDING;
      innerWidth = availableWidth + 2 * MIN_LEFT_RIGHT_BOX_PADDING;
    }
    if (lastKnownAvailableWidth_lxpv == availableWidth && !force) {
      return {
        width:
          lastKnownMaxCardsPossible_lxpv * TEMP_CARD_WIDTH_INCLUDING_PADDING +
          2 * MIN_LEFT_RIGHT_BOX_PADDING,
      }; //nothing to do
    }
    // console.log("doing a Relayout", availableWidth, innerWidth);
    let maxCardsPossiblePerRow = Math.floor(
      availableWidth / TEMP_CARD_WIDTH_INCLUDING_PADDING
    );

    if (maxCardsPossiblePerRow > DEFAULT_MAX_CARDS) {
      maxCardsPossiblePerRow = DEFAULT_MAX_CARDS;
    }

    flexibleWidth_lxpv = innerWidth;
    leftPadding_lxpv =
      (flexibleWidth_lxpv -
        maxCardsPossiblePerRow * TEMP_CARD_WIDTH_INCLUDING_PADDING) /
      2;
    if (maxCardsPossiblePerRow == 1 || !addLeftPadding) {
      leftPadding_lxpv = 0; //it will look decent in mobile mode
    }
    paddedWidth_lxpv = flexibleWidth_lxpv - leftPadding_lxpv * 2;
    // console.log("doing a Relayout this.flexibleWidth", this.flexibleWidth_lxpv, maxCardsPossiblePerRow, this.paddedWidth_lxpv);
    availableCards_lxpv = maxCardsPossiblePerRow;
    // let layoutWidgets:TemplateResult[] = [];
    // parentEl.innerHTML = ""; //negi
    const widgetsToRender = new Set<string>();
    const widgetsForSkipLists: { [key: string]: string } = {};
    let widgetRowAndSizesToRender: WidgetRowAndSize[][] = [];
    for (let ii = 0; ii < widgets.length; ++ii) {
      const widgetRowAndSizes: WidgetRowAndSize[] =
        calculateCardSizeForARow_lxpv(widgets[ii]);
      // console.error("widgetRowAndSizes", widgetRowAndSizes);
      widgetRowAndSizes.forEach((el) => {
        const widgetList = el.widgetList_lxpv;
        const cardSizes = el.cardSizes_lxpv;
        for (let i = 0; i < cardSizes.length; i++) {
          const currWidget = widgetList[i];
          if (cardSizes[i] > 0) {
            // const customEl = GetCustomElement(currWidget.widgetRef);
            // widgetsForSkipLists[currWidget.widgetRef] = customEl.getTranslatedSkipLinkMsg();
            widgetsToRender.add(currWidget.widgetRef);
          }
        }
        //NEGI: TODO NEED to see if we can pass current component parent or not
        addRowWidgetsToRenderList_lxpv(el, parentEl);
      });
      widgetRowAndSizesToRender.push(widgetRowAndSizes);
    }
    if (!AreSetsEqual(widgetsToRender, widgetsToRender_lxpv)) {
      widgetsToRender_lxpv = widgetsToRender;
      parentWindow = window.parent;
      parentWindow.postMessage(
        { type: "widgetsToRender", widgets: widgetsForSkipLists },
        "*"
      );
    }
    lastKnownAvailableWidth_lxpv = availableWidth;
    lastKnownMaxCardsPossible_lxpv = maxCardsPossiblePerRow;

    setWidgetRowAndSizes(widgetRowAndSizesToRender);
    setDoRefresh((value) => !value);
    return {
      width:
        lastKnownMaxCardsPossible_lxpv * TEMP_CARD_WIDTH_INCLUDING_PADDING +
        2 * MIN_LEFT_RIGHT_BOX_PADDING,
    };
  };

  const onResize = (force?: boolean): Dimensions | undefined => {
    let addLeftPadding = true;
    //NEGI
    // if (
    //   widget?.widgetRef == "com.adobe.captivateprime.lostrip.myinterestLayout"
    // ) {
    //   addLeftPadding = false;
    // }
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    //NEGI: TODO
    // const diemnsions = this.layoutEngine_lxpv.doLayout(this, force || false, addLeftPadding);
    // if (force) {
    //   window.scrollTo(scrollX, scrollY);
    // }
    // return diemnsions;
    return;
  };
  // console.log("Update layoutConfig : ", layoutConfig);
  // console.log("test : ", testNegi);

  // const ChangesTest = (widget: any): any => {
  //   debugger;
  //   if ((parentWindow as any).primeCache[widget.widgetRef]) {
  //     return (parentWindow as any).primeCache[widget.widgetRef];
  //   }
  //   const test = (
  //     <ALMPrimeStrip widget={widget} key={widget.layoutAttributes?.id} />
  //   );
  //   (parentWindow as any).primeCache[widget.widgetRef] = test;
  //   return test;
  // };
  // console.log("paddedWidth_lxpv : ", paddedWidth_lxpv);
  console.log("widgetRowAndSizes : ", widgetRowAndSizes);
  const getComponentToRender = (
    widgetRowAndSize: WidgetRowAndSize,
    widget: Widget
  ) => {
    const length = widgetRowAndSize.widgetList_lxpv.length;
    if (length === 1) {
      const widgetTemp = widgetRowAndSize.widgetList_lxpv[0];
      const widgetSizeDetails = widgetRowAndSize.widgetSizeDetailsArr_lxpv[0];
      const styleTemp: any = {
        paddingLeft: `${widgetTemp.layoutAttributes?.leftPadding}px`,
        paddingRight: `${widgetTemp.layoutAttributes?.leftPadding}px`,
        paddingTop: `${
          widgetSizeDetails.needTopPaddingWhenFullRow_lxpv ? topRowPadding : 0
        }px`,
        // width: `${widgetTemp.layoutAttributes?.width}px`,
      };

      if (widget.widgetRef == RECOMMENDATIONS_WIDGET_REF) {
        styleTemp.marginTop = "-50px";
      } else {
        styleTemp.overflow = "scroll hidden";
      }
      styleTemp.paddingBottom = "50px";
      styleTemp.marginBottom = "-30px";

      return (
        <div className="primelxp-layout-row" style={styleTemp}>
          <ALMPrimeStrip
            widget={widget}
            key={widget.layoutAttributes?.id}
            doRefresh={doRefresh}
          />
        </div>
      );
    } else return "";
  };
  return (
    <>
      {widgetRowAndSizes.map((widgetRowAndSizeRowArray: WidgetRowAndSize[]) => {
        return widgetRowAndSizeRowArray.map(
          (widgetRowAndSizeRow: WidgetRowAndSize, index: number) => {
            return (
              <>
                {widgetRowAndSizeRow.widgetList_lxpv.map((widget: Widget) => {
                  return getComponentToRender(widgetRowAndSizeRow, widget);
                })}
              </>
            );
          }
        );
      })}

      {/* {widgetRowAndSizes.map((widgetRowAndSizeRowArray: WidgetRowAndSize[]) => {
        return widgetRowAndSizeRowArray.map(
          (widgetRowAndSizeRow: WidgetRowAndSize, index: number) => {
            return (
              <div>
                {widgetRowAndSizeRow.widgetList_lxpv.map((widget: Widget) => {
                  return getComponentToRender(widgetRowAndSizeRow, widget);
                })}
              </div>
            );
          }
        );
      })} */}
    </>
  );
};

export default ALMSimpleRowLayoutEngine;
