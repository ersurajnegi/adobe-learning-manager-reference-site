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

import React, { useMemo } from 'react';
import { IntlProvider } from 'react-intl';

import { mountingPoints } from './config/config';

import { AppContextProvider } from './contextProviders';
import { CommerceContextProvider } from './almLib';

import {
  ActiveFieldsContainter,
  ALMSkillComponent,
  ALMUserProfile,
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
  PrlPreferenceSection,
} from './almLib';
import ALMPrimeWidgets from './almLib/components/Widgets/ALMPrimeWidgets/ALMPrimeWidgets';
import { CalendarWidget } from './almLib/components/CalendarWidget';
import { PrimeAuthorPage } from './almLib/components/Author';
import { ALMSocialLearning } from './almLib/components/Widgets/ALMSocialLearningWidget';
import { ALMCompliance } from './almLib/components/Widgets/ALMComplianceWidget';
import { ALMLeaderboard } from './almLib/components/Widgets/ALMLeaderboard';
import { ALMPrimeRecommendations } from './almLib/components/Widgets/ALMPrimeRecommendations';
import { ALMPrimeStrip } from './almLib/components/Widgets/ALMPrimeStrip';
import { getPageAttributes } from './almLib/utils/global';
import { useUserContext } from './almLib/contextProviders/userContextProvider';
import { WidgetTypeNew } from './almLib/utils/widgets/common';
import './almLib/utils/global';
import './App.css';

/**
 * Wrapper component for Calendar Widget that reads AEM data attributes
 */
const CalendarWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('calendarWidgetContainer', 'calendarWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.CALENDAR,
    widgetRef: 'com.adobe.captivateprime.calendar',
  };

  return (
    <CalendarWidget widget={widget} doRefresh={false} disableLinks={false} isInspectMode={false} />
  );
};

/**
 * Wrapper component for Compliance Widget that reads AEM data attributes
 */
const ComplianceWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'complianceWidgetContainer',
    'complianceWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.COMPLIANCE,
    widgetRef: 'com.adobe.captivateprime.compliance',
  };

  return (
    <ALMCompliance
      widget={widget}
      doRefresh={false}
      user={user}
      disableLinks={false}
      isInspectMode={false}
    />
  );
};

/**
 * Wrapper component for Social Learning Widget that reads AEM data attributes
 */
const SocialLearningWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'socialLearningContainer',
    'socialLearningWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.SOCIAL,
    widgetRef: 'com.adobe.captivateprime.social',
  };

  return <ALMSocialLearning widget={widget} disableLinks={false} isInspectMode={false} />;
};

/**
 * Wrapper component for Leaderboard Widget that reads AEM data attributes
 */
const LeaderboardWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('leaderboardContainer', 'leaderboardWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.GAMIFICATION,
    widgetRef: 'com.adobe.captivateprime.leaderboard',
  };

  return <ALMLeaderboard widget={widget} doRefresh={false} user={user} />;
};

/**
 * Wrapper component for Recommendations Widget that reads AEM data attributes
 */
const RecommendationsWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'recommendationsContainer',
    'recommendationsWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.RECOMMENDATIONS,
    widgetRef: 'com.adobe.captivateprime.recommendations',
  };

  return <ALMPrimeRecommendations widget={widget} doRefresh={false} />;
};

/**
 * Wrapper component for Masthead Widget that reads AEM data attributes
 */
const MastheadWidgetWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('mastheadContainer', 'mastheadWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.MASTHEAD,
    widgetRef: 'com.adobe.captivateprime.masthead',
  };

  return <ALMMasthead widget={widget} />;
};

/**
 * Wrapper component for Footer Widget that reads AEM data attributes
 */
const FooterWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('footerContainer', 'footerWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.FOOTER,
    widgetRef: 'com.adobe.captivateprime.footer',
  };

  return (
    <div className="footer-widget-container">
      {/* Footer component would go here */}
      <div>Footer Widget: {widget.attributes.heading || 'Footer'}</div>
    </div>
  );
};

/**
 * Wrapper component for Catalog Browser Widget that reads AEM data attributes
 */
const CatalogBrowserWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'catalogBrowserContainer',
    'catalogBrowserWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.CATALOG_BROWSER,
    widgetRef: 'com.adobe.captivateprime.catalogbrowser',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for My Learning Strip Widget that reads AEM data attributes
 */
const MyLearningStripWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('myLearningContainer', 'myLearningWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.MYLEARNING,
    widgetRef: 'com.adobe.captivateprime.lostrip.mylearning',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for Recommendations Strip Widget that reads AEM data attributes
 */
const RecommendationsStripWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'recommendationsStripContainer',
    'recommendationsStripWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.RECOMMENDATIONS_STRIP,
    widgetRef: 'com.adobe.captivateprime.lostrip.reco',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for Admin Recommendations Widget that reads AEM data attributes
 */
const AdminRecoWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('adminRecoContainer', 'adminRecoWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.ADMIN_RECO,
    widgetRef: 'com.adobe.captivateprime.lostrip.adminreco',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for Bookmarks Widget that reads AEM data attributes
 */
const BookmarksWrapper = () => {
  console.log('BookmarksWrapper: Component is rendering');
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('bookmarksContainer', 'bookmarksWidgetAttributes');

  console.log('BookmarksWrapper: User context:', user);
  console.log('BookmarksWrapper: Widget attributes:', widgetAttributes);

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.BOOKMARKS,
    widgetRef: 'com.adobe.captivateprime.lostrip.mybookmarks',
  };

  console.log('BookmarksWrapper: Created widget object:', widget);

  return (
    <div style={{ padding: '20px', border: '2px solid red', background: 'yellow' }}>
      <h3>Bookmarks Widget Debug</h3>
      <p>User: {user ? 'Logged in' : 'Not logged in'}</p>
      <p>Attributes: {JSON.stringify(widgetAttributes)}</p>
      <ALMPrimeStrip
        widget={widget}
        doRefresh={false}
        aoiStripCount={0}
        account={user?.account || {}}
        user={user}
      />
    </div>
  );
};

/**
 * Wrapper component for Trending Recommendations Widget that reads AEM data attributes
 */
const TrendingRecoWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'trendingRecoContainer',
    'trendingRecoWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.TRENDING_RECO,
    widgetRef: 'com.adobe.captivateprime.lostrip.trending',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for AOI Recommendations Widget that reads AEM data attributes
 */
const AoiRecoWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('aoiRecoContainer', 'aoiRecoWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.AOI_RECO,
    widgetRef: 'com.adobe.captivateprime.lostrip.myinterest',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for Discovery Recommendations Widget that reads AEM data attributes
 */
const DiscoveryRecoWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes(
    'discoveryRecoContainer',
    'discoveryRecoWidgetAttributes'
  );

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.DISCOVERY_RECO,
    widgetRef: 'com.adobe.captivateprime.lostrip.discovery',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Wrapper component for Catalog Widget that reads AEM data attributes
 */
const CatalogWrapper = () => {
  const { user } = useUserContext() || {};
  const widgetAttributes = getPageAttributes('catalogContainer', 'catalogWidgetAttributes');

  // Create a widget object with the attributes
  const widget = {
    attributes: widgetAttributes || {},
    type: WidgetTypeNew.CATALOG,
    widgetRef: 'com.adobe.captivateprime.lostrip.catalog',
  };

  return (
    <ALMPrimeStrip
      widget={widget}
      doRefresh={false}
      aoiStripCount={0}
      account={user?.account || {}}
      user={user}
    />
  );
};

/**
 * Props interface for the main App component
 */
interface AppProps {
  locale: string;
  messages: Record<string, string>;
}

/**
 * Configuration for portal components mapping
 */
interface PortalConfig {
  selector: string;
  component: React.ReactNode;
  id: string;
}

/**
 * Creates the portal configuration array
 */
const createPortalConfigs = (): PortalConfig[] => [
  {
    id: 'notification-container',
    selector: mountingPoints.notificationContainer,
    component: <PrimeNotificationContainer />,
  },
  {
    id: 'catalog-container',
    selector: mountingPoints.catalogContainer,
    component: <PrimeCatalogContainer />,
  },
  {
    id: 'training-overview-page',
    selector: mountingPoints.trainingOverviewPage,
    component: <PrimeTrainingPage />,
  },
  {
    id: 'instance-container',
    selector: mountingPoints.instanceContainer,
    component: <PrimeInstancePage />,
  },
  {
    id: 'profile-page-container',
    selector: mountingPoints.profilePageContainer,
    component: <ALMUserProfile />,
  },
  {
    id: 'user-skills-container',
    selector: mountingPoints.userSkillsContainer,
    component: <ALMSkillComponent />,
  },
  {
    id: 'active-fields-container',
    selector: mountingPoints.activeFieldsContainer,
    component: <ActiveFieldsContainter />,
  },
  {
    id: 'board-container',
    selector: mountingPoints.boardContainer,
    component: <PrimeCommunityBoardPage />,
  },
  {
    id: 'boards-container',
    selector: mountingPoints.boardsContainer,
    component: <PrimeCommunityBoardList />,
  },
  {
    id: 'navigation-bar-container',
    selector: mountingPoints.navigationBarContainer,
    component: <ALMNavigationBar />,
  },
  {
    id: 'masthead-container',
    selector: mountingPoints.mastHeadContainer,
    component: <ALMMasthead />,
  },
  {
    id: 'category-browser-container',
    selector: mountingPoints.categoryBrowserContainer,
    component: <ALMCategoryBrowser />,
  },
  {
    id: 'footer-container',
    selector: mountingPoints.footerContainer,
    component: <ALMFooter />,
  },
  {
    id: 'author-container',
    selector: mountingPoints.authorContainer,
    component: <PrimeAuthorPage />,
  },
  {
    id: 'user-recommendations-container',
    selector: mountingPoints.userRecommendationsContainer,
    component: <PrlPreferenceSection />,
  },
  {
    id: 'home-page-widgets',
    selector: mountingPoints.homePageWidgets,
    component: <ALMPrimeWidgets />,
  },
  {
    id: 'calendar-widget-container',
    selector: mountingPoints.calendarWidgetContainer,
    component: <CalendarWidgetWrapper />,
  },
  {
    id: 'compliance-widget-container',
    selector: mountingPoints.complianceWidgetContainer,
    component: <ComplianceWidgetWrapper />,
  },
  {
    id: 'social-learning-container',
    selector: mountingPoints.socialLearningContainer,
    component: <SocialLearningWidgetWrapper />,
  },
  {
    id: 'leaderboard-container',
    selector: mountingPoints.leaderboardContainer,
    component: <LeaderboardWidgetWrapper />,
  },
  {
    id: 'recommendations-container',
    selector: mountingPoints.recommendationsContainer,
    component: <RecommendationsWidgetWrapper />,
  },
  {
    id: 'masthead-container',
    selector: mountingPoints.mastheadContainer,
    component: <MastheadWidgetWrapper />,
  },
  {
    id: 'mylearning-container',
    selector: mountingPoints.myLearningContainer,
    component: <MyLearningStripWrapper />,
  },
  {
    id: 'recommendations-strip-container',
    selector: mountingPoints.recommendationsStripContainer,
    component: <RecommendationsStripWrapper />,
  },
  {
    id: 'admin-reco-container',
    selector: mountingPoints.adminRecoContainer,
    component: <AdminRecoWrapper />,
  },
  {
    id: 'bookmarks-container',
    selector: mountingPoints.bookmarksContainer,
    component: <BookmarksWrapper />,
  },
  {
    id: 'trending-reco-container',
    selector: mountingPoints.trendingRecoContainer,
    component: <TrendingRecoWrapper />,
  },
  {
    id: 'aoi-reco-container',
    selector: mountingPoints.aoiRecoContainer,
    component: <AoiRecoWrapper />,
  },
  {
    id: 'discovery-reco-container',
    selector: mountingPoints.discoveryRecoContainer,
    component: <DiscoveryRecoWrapper />,
  },
  {
    id: 'footer-container',
    selector: mountingPoints.footerContainer,
    component: <FooterWrapper />,
  },
  {
    id: 'catalog-browser-container',
    selector: mountingPoints.catalogBrowserContainer,
    component: <CatalogBrowserWrapper />,
  },
];

/**
 * Main application component that sets up the portal structure
 * and renders all major application sections using React portals.
 *
 * @param props - The component props containing locale and messages
 * @returns The main application component
 */
const App: React.FC<AppProps> = ({ locale, messages }) => {
  console.log('App: Component is rendering with locale:', locale);
  
  const portalConfigs = useMemo(() => {
    console.log('App: Creating portal configs');
    return createPortalConfigs();
  }, []);

  const renderedPortals = useMemo(() => {
    console.log('App: Creating rendered portals, count:', portalConfigs.length);
    return portalConfigs.map(({ selector, component, id }) => {
      console.log(`App: Creating portal for ${id} with selector: ${selector}`);
      return (
        <Portal key={`portal-${id}`} selector={selector}>
          {component}
        </Portal>
      );
    });
  }, [portalConfigs]);

  console.log('App: Rendering main component');

  return (
    <IntlProvider locale={locale} messages={messages}>
      <div id="alertDialog"></div>
      <CommerceContextProvider>
        <AppContextProvider>{renderedPortals}</AppContextProvider>
      </CommerceContextProvider>
    </IntlProvider>
  );
};

export default App;
