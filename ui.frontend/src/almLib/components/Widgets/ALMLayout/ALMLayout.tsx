/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import {
  Button,
  lightTheme,
  ProgressBar,
  Provider,
} from "@adobe/react-spectrum";
import Edit from "@spectrum-icons/workflow/Edit";
import { useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import store from "../../../../store/APIStore";
import { useProfile } from "../../../hooks";
import { SOCIAL_CANCEL_SVG } from "../../../utils/inline_svg";
import { cancelUploadFile } from "../../../utils/uploadUtils";
import ALMBackButton from "../../Common/ALMBackButton/ALMBackButton";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import styles from "./ALMLayout.module.css";
import {
  GetCustomElement,
  GetPrimeWindow,
} from "../../../utils/widgets/windowWrapper";
import {
  Widget,
  IPrimeLayoutEngine,
  Dimensions,
} from "../../../utils/widgets/common";
import {
  ShallowClone,
  fixWidgetAttributes,
  AreSetsEqual,
} from "../../../utils/widgets/utils";
import {
  // PrimeComponentBase,
  TEMP_CARD_WIDTH_INCLUDING_PADDING,
  DEFAULT_MAX_CARDS,
} from "../../../utils/widgets/base/PrimeComponentBase";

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

const ALMLayout: React.FC<{
  widgets_lxpv: any;
}> = ({ widgets_lxpv }) => {
  console.log(widgets_lxpv);
  let availableCards_lxpv = 0;
  // private availableCardsForFullRowStrip: number = 0;
  let flexibleWidth_lxpv = 0;
  let paddedWidth_lxpv = 0;
  let leftPadding_lxpv = 0;
  let lastKnownAvailableWidth_lxpv = 0;
  let lastKnownMaxCardsPossible_lxpv = 0;
  let widgetsToRender_lxpv = new Set<string>();
  // let idToElementMap_lxpv: Record<string, any> = {};

  const [idToElementMap_lxpv, setIdToElementMap_lxpv] = useState<
    Record<string, any>
  >({});

  const { formatMessage } = useIntl();
  const [test, setTest] = useState(0);

  // constructor(private widgets_lxpv: Widget[][]) {
  //   for (let ii = 0; ii < widgets_lxpv.length; ++ii) {
  //     for (let jj = 0; jj < widgets_lxpv[ii].length; ++jj) {
  //       this.addWidgetsConfigToMap_lxpv(widgets_lxpv[ii][jj]);
  //     }
  //   }
  // }

  useEffect(() => {
    // const widgets =JSON.parse(widgets_lxpv.attributes.layoutConfig)
    for (let ii = 0; ii < widgets_lxpv.length; ++ii) {
      for (let jj = 0; jj < widgets_lxpv[ii].length; ++jj) {
        // addWidgetsConfigToMap_lxpv(widgets_lxpv[ii][jj]);
      }
    }
  }, []);
  function addWidgetsConfigToMap_lxpv(widget: Widget) {
    fixWidgetAttributes(widget.attributes);
    if (widget.attributes?.numCards) {
      widget.attributes!._providedNumCards = widget.attributes!.numCards;
    }
    const customEl = GetCustomElement(widget.widgetRef);
    const el: any = document.createElement(customEl.customElementName());
    el.widget = widget;
    el.id = widget.layoutAttributes!.id!;
    idToElementMap_lxpv[el.id] = el;
  }

  function addWidgetAtPosition(
    widgetsToAdd: Array<Widget>,
    refWidget: string,
    position = "before"
  ) {
    const indexOfReferenceWidget = widgets_lxpv.findIndex(
      (widget: Widget[]) => refWidget === widget[0].widgetRef
    );

    let indexToAdd = refWidget
      ? indexOfReferenceWidget
      : widgets_lxpv.length - 1;
    if (position === "after") {
      indexToAdd += 1;
    }

    widgetsToAdd.forEach((widget: Widget, index) => {
      addWidgetsConfigToMap_lxpv(widget);
      widgets_lxpv.splice(indexToAdd + index, 0, [widget]);
    });
  }

  function addRowWidgetsToRenderList_lxpv(
    widgetRowAndSize: WidgetRowAndSize,
    layoutDiv: HTMLElement
  ) {
    //console.log(widgetRowAndSize);
    const length = widgetRowAndSize.widgetList_lxpv.length;
    if (length === 1) {
      const widget = widgetRowAndSize.widgetList_lxpv[0];
      const widgetSizeDetails = widgetRowAndSize.widgetSizeDetailsArr_lxpv[0];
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
      //console.log("while rendering", widget);
      const divEl = document.createElement("div");
      divEl.className = "primelxp-layout-row";
      divEl.style.paddingLeft = `${leftPadding}px`;
      divEl.style.paddingRight = `${leftPadding}px`;
      divEl.style.paddingTop = `${
        widgetSizeDetails.needTopPaddingWhenFullRow_lxpv ? topRowPadding : 0
      }px`;
      divEl.style.width = `${widget.layoutAttributes!.width}px"`;
      if (widget.widgetRef == RECOMMENDATIONS_WIDGET_REF) {
        divEl.style.marginTop = "-50px";
      } else {
        divEl.style.overflow = "scroll hidden";
      }
      divEl.style.paddingBottom = "50px";
      divEl.style.marginBottom = "-30px";

      const elId = widget.layoutAttributes!.id!;
      // const el: PrimeComponentBase = this.idToElementMap_lxpv[elId];
      const el: any = idToElementMap_lxpv[elId];
      divEl.appendChild(el);
      layoutDiv.appendChild(divEl);
      if (el.propertyUpdated) el.propertyUpdated();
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
        const elId = widget.layoutAttributes!.id!;
        const el: any = idToElementMap_lxpv[elId];
        // const el: PrimeComponentBase = this.idToElementMap_lxpv[elId];
        divEl.appendChild(el);
        if (el.propertyUpdated) el.propertyUpdated();
      }
      layoutDiv.appendChild(divEl);
    }
  }

  function getReflownWidgetRowAndSizes_lxpv(
    widgetRowAndSize: WidgetRowAndSize
  ): WidgetRowAndSize[] {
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
  }

  function getWidgetSizeDetails_lxpv(widget: Widget) {
    const retval: WidgetSizeDetails = {} as any;
    const customEl = GetCustomElement(widget.widgetRef);
    retval.widget_lxpv = widget;
    retval.minSize_lxpv = customEl.minCards();
    retval.needTopPaddingWhenFullRow_lxpv =
      customEl.needTopPaddingWhenFullRow();
    const providedNumCards = widget.attributes!._providedNumCards;
    const numCards = providedNumCards || customEl.minCards();
    if (customEl.canInit(widget)) {
      retval.cardSize_lxpv = numCards;
      const customElMaxCards = customEl.maxCards();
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
      widget.layoutAttributes!.flexibleWidth = customEl.isFullRow();
      retval.maxSize_lxpv = maxCards;
    } else {
      retval.minSize_lxpv = 0;
      retval.cardSize_lxpv = 0;
      retval.maxSize_lxpv = 0;
    }
    //console.log("getWidgetSizeDetails", widget);
    return retval;
  }

  function calculateCardSizeForARow_lxpv(
    widgetsInARow: Widget[]
  ): WidgetRowAndSize[] {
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
  }

  function focusFirstFocusableElement(widgetRef: string) {
    for (const key in idToElementMap_lxpv) {
      const primeCompBase = idToElementMap_lxpv[key];
      if (primeCompBase.widget.widgetRef == widgetRef) {
        primeCompBase.focusFirstFocusableElement();
      }
    }
  }
  function doLayout(
    parentEl: HTMLElement,
    force: boolean,
    addLeftPadding: boolean
  ): Dimensions {
    //for now taking the entire width, but this should change
    //TODO:r should use clientWidth
    console.log("doing a Relayout dummy");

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
    console.log("doing a Relayout", availableWidth, innerWidth);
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
    parentEl.innerHTML = "";
    const widgetsToRender = new Set<string>();
    const widgetsForSkipLists: { [key: string]: string } = {};
    for (let ii = 0; ii < widgets_lxpv.length; ++ii) {
      const widgetRowAndSizes: WidgetRowAndSize[] =
        calculateCardSizeForARow_lxpv(widgets_lxpv[ii]);
      widgetRowAndSizes.forEach((el) => {
        const widgetList = el.widgetList_lxpv;
        const cardSizes = el.cardSizes_lxpv;
        for (let i = 0; i < cardSizes.length; i++) {
          const currWidget = widgetList[i];
          if (cardSizes[i] > 0) {
            const customEl = GetCustomElement(currWidget.widgetRef);
            widgetsForSkipLists[currWidget.widgetRef] =
              customEl.getTranslatedSkipLinkMsg();
            widgetsToRender.add(currWidget.widgetRef);
          }
        }
        addRowWidgetsToRenderList_lxpv(el, parentEl);
      });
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
    return {
      width:
        lastKnownMaxCardsPossible_lxpv * TEMP_CARD_WIDTH_INCLUDING_PADDING +
        2 * MIN_LEFT_RIGHT_BOX_PADDING,
    };
  }

  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        <div className={styles.pageContainer}>Hello from Layout {test}</div>
        <button onClick={() => setTest(Math.random())}>Click</button>
      </Provider>
    </ALMErrorBoundary>
  );
};

export default ALMLayout;
