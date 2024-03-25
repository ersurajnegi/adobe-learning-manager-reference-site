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
import {
  SetStateAction,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useIntl } from "react-intl";
import store from "../../../../store/APIStore";
import { useProfile } from "../../../hooks";
import { SOCIAL_CANCEL_SVG } from "../../../utils/inline_svg";
import { cancelUploadFile } from "../../../utils/uploadUtils";
import ALMBackButton from "../../Common/ALMBackButton/ALMBackButton";
import { ALMErrorBoundary } from "../../Common/ALMErrorBoundary";
import styles from "./ALMPrimeWidgets.module.css";
import {
  GetCustomElement,
  GetPrimeAccount,
  GetPrimeWindow,
  SetUserAccount,
} from "../../../utils/widgets/windowWrapper";
import {
  Widget,
  IPrimeLayoutEngine,
  Dimensions,
  PrimeEvent,
  Attributes,
} from "../../../utils/widgets/common";
import {
  ShallowClone,
  fixWidgetAttributes,
  AreSetsEqual,
  randomIdGenerator,
  GetJsonParsedIfNeeded,
  updateWidgetsForLayout,
  generateWidgetsForLayout,
} from "../../../utils/widgets/utils";
import {
  // PrimeComponentBase,
  TEMP_CARD_WIDTH_INCLUDING_PADDING,
  DEFAULT_MAX_CARDS,
} from "../../../utils/widgets/base/PrimeComponentBase";
import { ApplyWidgetOverrides } from "../../../utils/widgets/base/PrimeInjectables";
import { ALMSimpleRowLayoutEngine } from "../ALMSimpleRowLayoutEngine";
import { debounce } from "../../../utils/catalog";
import { getALMUser } from "../../../utils/global";

// interface WidgetSizeDetails {
//   widget_lxpv: Widget;
//   cardSize_lxpv: number;
//   minSize_lxpv: number;
//   maxSize_lxpv: number;
//   isFlexible_lxpv: boolean;
//   needTopPaddingWhenFullRow_lxpv: boolean;
//   isPreferred_lxpv: boolean;
// }
// interface WidgetRowAndSize {
//   widgetList_lxpv: Widget[];
//   widgetSizeDetailsArr_lxpv: WidgetSizeDetails[];
//   cardSizes_lxpv: number[];
//   minCardSizes_lxpv?: number[];
//   maxCardSizes_lxpv?: number[];
//   flexibleWidgetIds_lxpv?: number[];
//   preferredWidgetIds_lxpv?: number[];
// }
// const MIN_LEFT_RIGHT_BOX_PADDING = 5;
// const topRowPadding = 30;
// const RECOMMENDATIONS_WIDGET_REF = "com.adobe.captivateprime.recommendations";
// let parentWindow: Window = window;

export const PRIME_WIDGETS_LAYOUT_NAME = "prime-widgets";
const MYINTEREST_RECO_WIDGET_REF =
  "com.adobe.captivateprime.lostrip.myinterest";
const AOI_VIEW_TYPE_INDIVIDUAL = "individual";
export const MAX_AOI_STRIP_COUNT = 5;
export const BASE_AOI_STRIP_COUNT = 2;

const elementIdPrefix = "layout-" + randomIdGenerator() + "-";

let finalLayoutConfig = {
  layoutMode: "",
  widgets: [],
};

const ALMPrimeWidgets: React.FC<{
  widgetConfig: Widget;
}> = ({ widgetConfig }) => {
  const { formatMessage } = useIntl();
  const [widget, setWidgetConfig] = useState<Widget | null>(() => widgetConfig);
  const [doRefresh, setDoRefresh] = useState(false);
  // console.log(JSON.parse(widget?.attributes?.layoutConfig || ""));
  const layoutConfigObj: any = GetJsonParsedIfNeeded(
    widget?.attributes?.layoutConfig || ""
  );

  const [extraStripList_lxpv, setExtraStripList_lxpv] = useState<Array<number>>(
    []
  );

  // private initDone_lxpv = false;
  const [initDone_lxpv, setInitDone_lxpv] = useState(false);

  // private shouldScrollPosition_lxpv = false;
  const [shouldScrollPosition_lxpv, setShouldScrollPosition_lxpv] =
    useState(false);

  useEffect(() => {
    // InitRootCssProps(this);

    document.addEventListener("keydown", keydownShortcuts_lxpv);

    document.addEventListener(PrimeEvent.ADD_WIDGETS, addStrips_lxpv);

    onInit_lxpv();
    // setInitDone_lxpv(true);

    GetPrimeWindow().addEventListener(
      "resize",
      debounce(() => {
        console.log("resize called");
        setTimeout(() => {
          updateLayoutConfig();
          setDoRefresh((value) => !value);
          // updateRootElement();
          // if (rootEl && rootEl.onResize) {
          //   CalcualteIfMobile();
          //   SendDimensionsToParent(rootEl.onResize());
          // }
        }, 100);
      }, 100)
    );
  }, []);

  useEffect(() => {
    document.addEventListener(
      PrimeEvent.LOAD_EXTRA_STRIPS,
      loadMoreStrips_lxpv
    );
    document.addEventListener(
      PrimeEvent.HIDE_EXTRA_STRIPS,
      hideExtraStrips_lxpv
    );
    return () => {
      document.removeEventListener(
        PrimeEvent.LOAD_EXTRA_STRIPS,
        loadMoreStrips_lxpv
      );
      document.removeEventListener(
        PrimeEvent.HIDE_EXTRA_STRIPS,
        hideExtraStrips_lxpv
      );
    };
  }, [extraStripList_lxpv.length]);

  const updateDimensionsAndScroll_lxpv = () => {
    // SendDimensionsToParent(configureWidgets_lxpv());
    //this.shouldScrollPosition_lxpv = true;
    setShouldScrollPosition_lxpv(true);
  };

  const loadMoreStrips_lxpv = (event: Event) => {
    const eventDetail = (event as CustomEvent).detail;
    if (!eventDetail || (eventDetail && !eventDetail.maxStripCount)) {
      return;
    }
    const aoiIframe = document.querySelector("#aoiIframe") as HTMLIFrameElement;
    console.log("aoiIframe " + aoiIframe);
    if (aoiIframe && aoiIframe.contentWindow) {
      const elmnt =
        aoiIframe.contentWindow.document.getElementsByTagName("body")[0];
      elmnt.style.overflowY = "hidden";
    }

    let maxStripCount = eventDetail.maxStripCount;
    if (maxStripCount > MAX_AOI_STRIP_COUNT) {
      maxStripCount = MAX_AOI_STRIP_COUNT;
    }
    let extraStripList: Widget[] = [];
    for (let i = BASE_AOI_STRIP_COUNT + 1; i <= maxStripCount; i++) {
      const widget: Widget = {
        widgetRef: MYINTEREST_RECO_WIDGET_REF,
        attributes: { view: AOI_VIEW_TYPE_INDIVIDUAL, stripNum: i },
        layoutAttributes: {
          id: `${elementIdPrefix}${AOI_VIEW_TYPE_INDIVIDUAL}-${i}`,
        },
      };
      extraStripList.push(widget);
    }

    const extraStripListIndex: SetStateAction<number[]> = [];
    if (extraStripList.length > 0) {
      finalLayoutConfig.widgets.some((item: any, index: number) => {
        const returnVal = item.widgets.some((element: Widget) => {
          if (
            element.widgetRef === MYINTEREST_RECO_WIDGET_REF &&
            element.attributes?.view === AOI_VIEW_TYPE_INDIVIDUAL &&
            element.attributes?.stripNum === 2
          ) {
            extraStripList = extraStripList.map((strip: Widget) => {
              strip.layoutAttributes = {
                ...element.layoutAttributes,
                id: strip.layoutAttributes?.id,
              };
              return strip;
            });
            return true;
          }
        });
        if (returnVal) {
          const currenntWidget: any = finalLayoutConfig.widgets[index];
          extraStripList.forEach((strip, innerIndex: number) => {
            const widget = {
              ...currenntWidget,
              widgets: [strip] as never[],
              id: randomIdGenerator(),
            };
            finalLayoutConfig.widgets.splice(
              index + 1 + innerIndex,
              0,
              widget as never
            );
            extraStripListIndex.push(index + 1 + innerIndex);
          });
          return true;
        }
      });
    }
    setDoRefresh((value) => !value);
    setExtraStripList_lxpv(extraStripListIndex);
    updateDimensionsAndScroll_lxpv();
  };

  const hideExtraStrips_lxpv = useCallback(() => {
    finalLayoutConfig.widgets.splice(
      extraStripList_lxpv[0],
      extraStripList_lxpv.length
    );
    setExtraStripList_lxpv([]);
    setDoRefresh((value) => !value);
    // this.updateDimensionsAndScroll_lxpv();
    updateDimensionsAndScroll_lxpv();
  }, [extraStripList_lxpv]);

  const addStrips_lxpv = (event: any) => {
    // this.layoutEngine_lxpv.addWidgetAtPosition(
    //   event.detail.strips,
    //   event.detail.refWidget,
    //   event.detail.position
    // );
    // (finalLayoutConfig.widgets[1] as any).widgets.unshift(
    //   event.detail.strips[0]
    // );
    // setDoRefresh((value) => !value);
    // this.onResizeInternal_lxpv(true);
    // onResizeInternal_lxpv(true);
  };

  const onResizeInternal_lxpv = (isForce?: boolean): Dimensions | undefined => {
    if (initDone_lxpv) {
      // const retval = this.onResize(isForce);
      const retval = onResize(isForce);
      // this.requestUpdate();
      return retval;
    }
    return undefined;
  };

  const onInit_lxpv = () => {
    // this.elementIdPrefix = 'layout-' + randomIdGenerator() + '-';

    // this.configureWidgets_lxpv();
    configureWidgets_lxpv();
    // AddStyleToHead(PrimeWidgets.staticStyles().cssText, 'primeWidgets');
  };

  const onResize = (force?: boolean): Dimensions | undefined => {
    let addLeftPadding = true;
    if (
      widget?.widgetRef == "com.adobe.captivateprime.lostrip.myinterestLayout"
    ) {
      addLeftPadding = false;
    }
    const scrollX = window.scrollX;
    const scrollY = window.scrollY;
    //NEGI: TODO
    // const diemnsions = this.layoutEngine_lxpv.doLayout(this, force || false, addLeftPadding);

    if (force) {
      window.scrollTo(scrollX, scrollY);
    }
    // return diemnsions;
    return;
  };

  const focusFirstFocusableElement = (widgetRef: string) => {
    // return this.layoutEngine_lxpv.focusFirstFocusableElement(widgetRef);
  };

  const keydownShortcuts_lxpv = (event: any) => {
    const isAltPressed = event.altKey;
    const key = event.which || event.keyCode;
    if (isAltPressed && key > 48 && key < 53) {
      event.preventDefault();
      // SendMessageToParent(
      //   JSON.parse(JSON.stringify({type: PrimeEvent.KEYBOARD_SHORTCUTS, key: key})),
      //   GetPrimeEmitEventLinks()
      // );
    }
  };

  const getIndexForInsert_lxpv = (
    layoutWidgetConfig: [],
    aoiLoadMore: boolean
  ) => {
    if (aoiLoadMore) {
      const aoiWidgetIndex = layoutWidgetConfig.findIndex(
        (
          x: [
            {
              widgetRef: string;
              attributes: { view: string; stripNum: string };
            }
          ]
        ) =>
          x[0].widgetRef == MYINTEREST_RECO_WIDGET_REF &&
          x[0].attributes.view == "individual" &&
          x[0].attributes.stripNum == "2"
      );
      return aoiWidgetIndex + 1;
    }
    return null;
  };

  const addBookmarkswidget_lxpv = (
    widgets: Array<Array<{ widgetRef: string }>>
  ) => {
    const bookmarkWidgetIndex = widgets.findIndex((wl) =>
      wl.find(
        (w) => w.widgetRef === "com.adobe.captivateprime.lostrip.mybookmarks"
      )
    );
    if (bookmarkWidgetIndex >= 0) {
      return;
    }
    // find mylearning widget
    const myLearningWidetIndex = widgets.findIndex((wl) =>
      wl.find(
        (w) => w.widgetRef === "com.adobe.captivateprime.lostrip.mylearning"
      )
    );
    if (myLearningWidetIndex < 0) {
      return;
    }
    // find Social, calendar or gamification
    const rowWidgetsIndex = widgets.findIndex((wl) =>
      wl.find(
        (w) =>
          w.widgetRef === "com.adobe.captivateprime.calendar" ||
          w.widgetRef === "com.adobe.captivateprime.leaderboard" ||
          w.widgetRef === "com.adobe.captivateprime.social" ||
          w.widgetRef === "com.adobe.captivateprime.compliance"
      )
    );
    if (rowWidgetsIndex >= 0) {
      widgets.splice(rowWidgetsIndex + 1, 0, [
        { widgetRef: "com.adobe.captivateprime.lostrip.mybookmarks" },
      ]);
    } else {
      widgets.splice(myLearningWidetIndex + 1, 0, [
        { widgetRef: "com.adobe.captivateprime.lostrip.mybookmarks" },
      ]);
    }
    return widgets;
  };

  const configureWidgets_lxpv = async () => {
    const dummyWidget = JSON.parse(JSON.stringify(widget));
    let pageSetting = dummyWidget?.attributes!.layoutConfig;
    if (!pageSetting) {
      pageSetting = GetPrimeAccount().pageSetting;
    }
    const layoutConfigObj: any = GetJsonParsedIfNeeded(pageSetting);

    let layoutWidgetConfig = layoutConfigObj["widgets"];
    //NEGI: TODO
    const test = addBookmarkswidget_lxpv(layoutWidgetConfig);
    if (test && test.length > 0) {
      layoutWidgetConfig = test;
    }

    const widgetOverrides = dummyWidget?.attributes!.widgetOverrides || {};
    let currentWidgetCount = 0;
    // if (extraStripList_lxpv.length > 0) {
    //   const index = getIndexForInsert_lxpv(layoutWidgetConfig, true);
    //   if (index) {
    //     layoutWidgetConfig.splice(index, 0, ...extraStripList_lxpv);
    //   }
    // }

    for (let ii = 0; ii < layoutWidgetConfig.length; ++ii) {
      const rowWidgets = layoutWidgetConfig[ii];
      for (let jj = 0; jj < rowWidgets.length; ++jj) {
        rowWidgets[jj] = updateWidgetConfiguration_lxpv(
          elementIdPrefix,
          currentWidgetCount++,
          rowWidgets[jj],
          widgetOverrides
        );
      }
    }
    generateWidgetsForLayout(layoutConfigObj, finalLayoutConfig);
    // debugger;
    dummyWidget.attributes!.layoutConfig = JSON.stringify(layoutConfigObj);
    setWidgetConfig(dummyWidget);
    //NEGI for widgets, will remove thiis
    const response = await getALMUser();
    SetUserAccount(response?.user!, response?.user?.account!);
    setInitDone_lxpv(true);
    // this.layoutEngine_lxpv = new SimpleRowLayoutEngine(layoutWidgetConfig);
    return onResizeInternal_lxpv();
  };

  const updateLayoutConfig = () => {
    updateWidgetsForLayout(finalLayoutConfig);
  };
  const updateWidgetConfiguration_lxpv = (
    elementIdPrefix: string,
    currentWidgetIndex: number,
    widget: Widget,
    widgetOverrides: Record<string, Attributes>
  ) => {
    ApplyWidgetOverrides(widget, widgetOverrides[widget.widgetRef]);
    widget.layoutAttributes = widget.layoutAttributes || {};
    const id = elementIdPrefix + currentWidgetIndex;
    widget.layoutAttributes!.id = id;
    return widget;
  };
  const [test, setTest] = useState(0);
  // console.log("finalLayoutConfig", finalLayoutConfig, extraStripList_lxpv);
  return (
    <ALMErrorBoundary>
      <Provider theme={lightTheme} colorScheme={"light"}>
        {initDone_lxpv && (
          <ALMSimpleRowLayoutEngine
            config={finalLayoutConfig}
            doRefresh={doRefresh}
            aoiStripCount={extraStripList_lxpv.length}
          />
        )}
      </Provider>
    </ALMErrorBoundary>
  );
};

export default ALMPrimeWidgets;

// const ParentContainer = function (props: any) {
//   const { parentContainerWidth } = props.widget;
//   useEffect(() => {
//     console.log("ParentContainer");
//   }, []);
//   return (
//     <div className="primelxp-container" style={{ width: parentContainerWidth }}>
//       {props.widget.widgets.map((widget: any, index: number) => {
//         return <Child widget={widget} key={index} />;
//       })}
//     </div>
//   );
// };

// const Child = function (props: any) {
//   const { layoutAttributes } = props.widget;
//   const { widget } = props;
//   useEffect(() => {
//     console.log("Child");
//   }, []);
//   console.log("rendering child  ");
//   return (
//     <div style={{ width: layoutAttributes.width }} className="child">
//       <section className="primelxp-widget">
//         {widget.widgetRef} : {layoutAttributes?.width}
//       </section>
//     </div>
//   );
// };
