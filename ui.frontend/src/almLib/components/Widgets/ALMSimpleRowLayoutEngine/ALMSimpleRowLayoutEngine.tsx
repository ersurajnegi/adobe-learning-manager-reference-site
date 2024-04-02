import { useCallback } from "react";
import { Widget } from "../../../utils/widgets/common";
import React from "react";
import { ALMPrimeStrip } from "../ALMPrimeStrip";
import { ALMPrimeRecommendations } from "../ALMPrimeRecommendations";

import { CalendarWidget } from "../../CalendarWidget";
import styles from "./ALMSimpleRowLayoutEngine.module.css";
import { PrimeAccount, PrimeUser } from "../../../models";
import { ALMSocialLearning } from "../ALMSocialLearningWidget";

const ALMSimpleRowLayoutEngine: React.FC<{
  config: any;
  doRefresh: boolean;
  aoiStripCount: any;
  account: PrimeAccount;
  user: PrimeUser;
}> = ({ config, doRefresh, aoiStripCount, account, user }) => {
  const getComponentTemplate = useCallback(
    (widget: Widget) => {
      switch (widget.widgetRef) {
        case "com.adobe.captivateprime.masthead":
          return (
            <div className={styles.singleWidgetContainer}>
              {/* LOAD masthead COMPONENT HERE */}
            </div>
          );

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
              account={account}
              user={user}
            />
          );

        case "com.adobe.captivateprime.calendar":
          return (
            <div className={styles.singleWidgetContainer}>
              <CalendarWidget
                widget={widget}
                doRefresh={doRefresh}
              ></CalendarWidget>
            </div>
          );
        case "com.adobe.captivateprime.leaderboard":
          return (
            <div className={styles.singleWidgetContainer}>
              {/* LOAD LEADERBOARD COMPONENT HERE */}
            </div>
          );
        case "com.adobe.captivateprime.social":
          return (
            <div className={styles.singleWidgetContainer}>
              <ALMSocialLearning widget={widget}/>
            </div>
          );
        case "com.adobe.captivateprime.compliance":
          return (
            <div className={styles.singleWidgetContainer}>
              {/* LOAD COMPLIANCE COMPONENT HERE */}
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
          return (
            <div className={styles.singleWidgetContainer}>
              {/* LOAD FOOTER COMPONENT HERE */}
            </div>
          );
        case "com.adobe.captivateprime.lostrip.browsecatalog":
          return (
            <div className={styles.singleWidgetContainer}>
              {/* LOAD CATALOG COMPONENT HERE */}
            </div>
          );
        default:
          console.error("Widget not supported", widget.widgetRef);
          return null;
      }
    },
    [doRefresh, aoiStripCount]
  );
  return config.widgets.map((widgetRow: any, index: number) => {
    return (
      <section
        className={styles.widgetsRow}
        key={widgetRow.id}
        style={{ width: widgetRow.parentContainerWidth }}
      >
        {widgetRow.widgets.map((widget: any, innerIndex: any) => {
          return (
            <div
              style={{
                width:
                  widgetRow.widgets.length > 1
                    ? widget.layoutAttributes?.width
                    : widgetRow.parentContainerWidth,
              }}
              key={widget?.layoutAttributes.id}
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
