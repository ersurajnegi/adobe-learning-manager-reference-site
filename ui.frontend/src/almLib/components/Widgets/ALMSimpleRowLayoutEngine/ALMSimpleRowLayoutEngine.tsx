import { ReactElement, useCallback, useEffect } from "react";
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
import { ALMPrimeRecommendations } from "../ALMPrimeRecommendations";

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
  doRefresh: boolean;
  aoiStripCount: any;
}> = ({ config, doRefresh, aoiStripCount }) => {
  const getComponentTemplate = useCallback(
    (widget: Widget) => {
      switch (widget.widgetRef) {
        case "com.adobe.captivateprime.masthead":
          return <div>Masthead</div>;

        case "com.adobe.captivateprime.lostrip.mylearning":
        case "com.adobe.captivateprime.lostrip.reco":
        case "com.adobe.captivateprime.lostrip.adminreco":
        case "com.adobe.captivateprime.lostrip.mybookmarks":
        case "com.adobe.captivateprime.lostrip.trending":
        case "com.adobe.captivateprime.lostrip.myinterest":
          return (
            <ALMPrimeStrip
              widget={widget}
              doRefresh={doRefresh}
              aoiStripCount={aoiStripCount}
            />
          );

        case "com.adobe.captivateprime.calendar":
          return (
            <div
              style={{ width: widget.layoutAttributes?.width, height: "280px" }}
            >
              Calendar
            </div>
          );
        case "com.adobe.captivateprime.leaderboard":
          return (
            <div
              style={{ width: widget.layoutAttributes?.width, height: "280px" }}
            >
              leaderboard
            </div>
          );
        case "com.adobe.captivateprime.social":
          return (
            <div
              style={{ width: widget.layoutAttributes?.width, height: "280px" }}
            >
              Social
            </div>
          );
        case "com.adobe.captivateprime.compliance":
          return (
            <div
              style={{ width: widget.layoutAttributes?.width, height: "280px" }}
            >
              compliance
            </div>
          );
        case "com.adobe.captivateprime.recommendations": {
          return (
            <ALMPrimeRecommendations widget={widget} doRefresh={doRefresh} />
          );
        }

        // case "com.adobe.captivateprime.lostrip.adminreco":
        //   return <div>lostrip.adminreco</div>;
        case "com.adobe.captivateprime.footer":
          return <div>footer</div>;
        case "com.adobe.captivateprime.lostrip.browsecatalog":
          return <div>lostrip.browsecatalog</div>;
        default:
          return <div>default</div>;
      }
    },
    [doRefresh, aoiStripCount]
  );
  return config.widgets.map((widgetRow: any, index: number) => {
    return (
      <section
        className="primelxp-container"
        key={widgetRow.id}
        style={{ width: widgetRow.parentContainerWidth }}
      >
        {widgetRow.widgets.map((widget: any, innerIndex: any) => {
          return (
            <div
              // style={{ width: widget?.layoutAttributes?.width }}
              key={widget?.layoutAttributes.id}
              // style={{ width: "100%" }}
            >
              {getComponentTemplate(widget)}
            </div>
          );
        })}
      </section>
    );
  });
};

export default ALMSimpleRowLayoutEngine;
