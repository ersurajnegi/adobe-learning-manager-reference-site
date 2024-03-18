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
import { IntlProvider } from "react-intl";
import { mountingPoints } from "./config/config";
import { AppContextProvider } from "./contextProviders";
import {
  ActiveFieldsContainter,
  ALMSkillComponent,
  ALMUserProfile,
  CommerceContextProvider,
  Portal,
  PrimeCatalogContainer,
  PrimeCommunityBoardList,
  PrimeCommunityBoardPage,
  PrimeInstancePage,
  PrimeNotificationContainer,
  PrimeTrainingPage,
  ALMMasthead,
  ALMCategoryBrowser,
  ALMNavigationBar,
  ALMFooter,
  ALMLOCard,
} from "./almLib";

import "./almLib/utils/global";
import "./App.css";
import ALMPrimeWidgets from "./almLib/components/Widgets/ALMPrimeWidgets/ALMPrimeWidgets";
import { WinInit } from "./almLib/utils/widgets/windowWrapper";
import { CalendarWidget } from "./almLib/components/CalendarWidget";

const widgetConfig: any = {
  widgetRef: "com.adobe.captivateprime.layout",
  attributes: {
    // widgetOverrides: {
    //   ["com.adobe.captivateprime.masthead"]: {
    //     size: "small",
    //   },
    // },
    layoutConfig: JSON.stringify({
      layoutMode: "row",
      widgets: [
        // [
        //   {
        //     widgetRef: "com.adobe.captivateprime.masthead",
        //     attributes: { size: "large" },
        //   },
        // ],
        [
          { widgetRef: "com.adobe.captivateprime.lostrip.mylearning" },
          { widgetRef: "com.adobe.captivateprime.lostrip.mybookmarks" },
          {
            widgetRef: "com.adobe.captivateprime.calendar",
            attributes: { numCards: "2" },
          },
          {
            widgetRef: "com.adobe.captivateprime.compliance",
            attributes: { numCards: "2" },
          },
          { widgetRef: "com.adobe.captivateprime.leaderboard" },
          { widgetRef: "com.adobe.captivateprime.social" },
        ],
        // [
        //   {
        //     widgetRef: "com.adobe.captivateprime.lostrip.catalog",
        //     attributes: { catalogIds: [32440], sort: "-date" },
        //   },
        // ],
        // [
        //   {
        //     widgetRef: "com.adobe.captivateprime.calendar",
        //     attributes: { numCards: "2" },
        //   },
        //   {
        //     widgetRef: "com.adobe.captivateprime.compliance",
        //     attributes: { numCards: "1" },
        //   },
        //   { widgetRef: "com.adobe.captivateprime.leaderboard" },
        //   { widgetRef: "com.adobe.captivateprime.social" },
        // ],
        // [
        //   {
        //     widgetRef: "com.adobe.captivateprime.lostrip.trending",
        //     attributes: { numStrips: 2 },
        //   },
        // ],
        // [{ widgetRef: "com.adobe.captivateprime.lostrip.browsecatalog" }],
        // [{ widgetRef: "com.adobe.captivateprime.lostrip.myinterest" }],
        // [{ widgetRef: "com.adobe.captivateprime.footer" }],
      ],
    }),
  },
};
const configToUse = JSON.stringify({
  auth: {
    accessToken: "cc6e0139b1a066a33ca70df335143e40",
    //csrfToken: "8ef309d760434ddea85755175f5a9402",
  },
  commonConfig: {
    captivateHostName: "https://captivateprimestage1.adobe.com",
    //captivateHostName: "https://elearningstage1.cpdomaintest.in",
    emitPageClickEvents: false,
  },
  theme: {
    primaryColor: "#2676ff",
    secondaryColor: "#0091ff",
    background: "#efefef",
    darkMode: false,
    customization: `{
          "cardLayout": {
              "cardLayoutName": "Custom1",
              "cardPrimaryColor": "#376BA4",
              "cardSecondaryColor": "#F98EB0",
              "startedStateTextColor": "#ffffff",
              "continueStateTextColor": "#ffffff",
              "revisitStateTextColor": "#ffffff",
              "startedStateColor": "#a0a0a0",
              "continueStateColor": "#f9a122",
              "revisitedStateColor": "#7fbc64",
              "textPrimaryColor": "#ffffff",
              "textSecondaryColor": "#d93f3f",
              "navIconColor": "#a0a0a0"
        }}`,
    //customization: `{"globalCssText":"@import url('https://fonts.googleapis.com/css2?family=Grandstander:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&family=Montserrat:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');","fontNames": "Grandstander","cardLayout": {"cardLayoutName": "Custom1","cardPrimaryColor": "#376BA4","cardSecondaryColor": "#F98EB0","startedStateTextColor": "#ffffff","continueStateTextColor": "#ffffff","revisitStateTextColor": "#ffffff","startedStateColor": "#a0a0a0","continueStateColor": "#f9a122","revisitedStateColor": "#7fbc64","textPrimaryColor": "#ffffff","textSecondaryColor": "#d93f3f","navIconColor": "#a0a0a0"}}`,
  },
  widgetConfig: widgetConfig,
});

WinInit(JSON.parse(configToUse));
const App = (props: any) => {
  // const { mountingPoints } = config;
  //store.subscribe(() => console.log(store.getState()));
  return (
    <IntlProvider locale={props.locale} messages={props.messages}>
      <div id="alertDialog"></div>
      <CommerceContextProvider>
        <AppContextProvider>
          <Portal selector={mountingPoints.notificationContainer}>
            <PrimeNotificationContainer />
          </Portal>

          <Portal selector={mountingPoints.catalogContainer}>
            <PrimeCatalogContainer />
          </Portal>
          <Portal selector={mountingPoints.trainingOverviewPage}>
            <PrimeTrainingPage />
          </Portal>
          <Portal selector={mountingPoints.instanceContainer}>
            <PrimeInstancePage />
          </Portal>
          <Portal selector={mountingPoints.profilePageContainer}>
            <ALMUserProfile />
          </Portal>
          <Portal selector={mountingPoints.userSkillsContainer}>
            <ALMSkillComponent />
          </Portal>
          <Portal selector={mountingPoints.activeFieldsContainer}>
            <ActiveFieldsContainter />
          </Portal>
          <Portal selector={mountingPoints.boardContainer}>
            <PrimeCommunityBoardPage />
          </Portal>
          <Portal selector={mountingPoints.boardsContainer}>
            <PrimeCommunityBoardList />
          </Portal>
          <Portal selector={mountingPoints.navigationBarContainer}>
            <ALMNavigationBar />
          </Portal>
          <Portal selector={mountingPoints.mastHeadContainer}>
            <ALMMasthead />
          </Portal>
          <Portal selector={mountingPoints.categoryBrowserContainer}>
            <ALMCategoryBrowser />
          </Portal>
          <Portal selector={mountingPoints.footerContainer}>
            <ALMFooter />
          </Portal>
          <Portal selector={mountingPoints.calendarWidgetContainer}>
            <CalendarWidget numCards={2} />
          </Portal>
          <Portal selector={mountingPoints.layoutContainer}>
            <ALMPrimeWidgets widgetConfig={widgetConfig} />
          </Portal>
        </AppContextProvider>
      </CommerceContextProvider>
    </IntlProvider>
  );
};

export default App;
