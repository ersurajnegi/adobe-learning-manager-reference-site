// Set up the global ALM object FIRST, before any imports
const mockALMConfig = {
  accountId: 'test-account-id',
  baseUrl: 'https://test.example.com',
  locale: 'en-US',
  accessToken: 'test-access-token',
  csrfToken: 'test-csrf-token',
  commerceURL: 'https://test.example.com/commerce',
  graphqlProxyPath: 'https://test.example.com/graphql',
  almBaseURL: 'https://test.example.com',
  primeApiURL: 'https://test.example.com/primeapi/v2',
  themeData: {
    name: 'Prime Default',
  },
};

const mockALMObject = {
  getALMConfig: () => mockALMConfig,
  getAccessToken: () => 'test-access-token',
  getCsrfToken: () => 'test-csrf-token',
  getNativeExtensionToken: () => 'test-native-token',
  isPrimeUserLoggedIn: () => true,
  handleLogOut: () => {},
  storage: {
    getItem: () => null,
    setItem: () => {},
    removeItem: () => {},
  },
  ALMConfig: mockALMConfig,
};

// Set window.ALM IMMEDIATELY
(global as any).window = (global as any).window || {};
(global as any).window.ALM = mockALMObject;
(global as any).window.initNotNeeded = true;
(global as any).window._satellite = {
  track: () => {},
  getVar: () => {},
};

// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock fontLoading module to prevent DOM manipulation during tests
jest.mock('./almLib/utils/fontLoading', () => ({}));

// Mock linkify-html module
jest.mock('linkify-html', () => ({
  __esModule: true,
  default: (text: string) => {
    if (!text) return '';
    // Simple linkification - wrap http(s) URLs in anchor tags
    return text.replace(
      /(https?:\/\/[^\s]+)/g,
      '<a href="$1" target="_blank" rel="noopener noreferrer">$1</a>'
    );
  },
}));

// Mock inline_svg module to return mock SVG strings for all functions
jest.mock('./almLib/utils/inline_svg', () => {
  const mockSVG = (name: string) => () => `<svg data-icon="${name}"></svg>`;
  const mockSVGWithParam = (name: string) => (param?: any) => `<svg data-icon="${name}"></svg>`;
  
  return {
    SOCIAL_MORE_OPTIONS_SVG: mockSVG('more-options'),
    SOCIAL_ACTIVITY_INDEX_HIGH_SVG: mockSVG('activity-high'),
    SOCIAL_ACTIVITY_INDEX_MEDIUM_SVG: mockSVG('activity-medium'),
    SOCIAL_ACTIVITY_INDEX_LOW_SVG: mockSVG('activity-low'),
    GEN_NOTIFICATION_SVG: mockSVG('notification'),
    NOTIFICATION_ICON_SVG: mockSVG('notification-icon'),
    ACTIVITY_SVG: mockSVG('activity'),
    CAPTIVATE_SVG: mockSVG('captivate'),
    DOC_SVG: mockSVG('doc'),
    HTML_SVG: mockSVG('html'),
    PDF_SVG: mockSVG('pdf'),
    PPT_SVG: mockSVG('ppt'),
    QUIZ_SVG: mockSVG('quiz'),
    LTI_ICON: mockSVG('lti'),
    PRESENTER_SVG: mockSVG('presenter'),
    SCORM_SVG: mockSVG('scorm'),
    AUDIO_SVG: mockSVG('audio'),
    URL_SVG: mockSVG('url'),
    VIDEO_SVG: mockSVG('video'),
    XLS_SVG: mockSVG('xls'),
    REJECT_SVG: mockSVG('reject'),
    CALENDAR_SVG: mockSVG('calendar'),
    CLOCK_SVG: mockSVG('clock'),
    LINK_SVG: mockSVG('link'),
    SEATS_SVG: mockSVG('seats'),
    VENUE_SVG: mockSVG('venue'),
    SKILLS_SVG: mockSVG('skills'),
    MULTILINGUAL_SVG: mockSVG('multilingual'),
    DEFAULT_USER_SVG: mockSVG('default-user'),
    VIRTUAL_CLASSROOM_SVG: mockSVG('virtual-classroom'),
    CLASSROOM_SVG: mockSVG('classroom'),
    USER_SVG: mockSVG('user'),
    LEARNER_BADGE_SVG: mockSVG('learner-badge'),
    SEND_SVG: mockSVG('send'),
    THREE_DOTS_MENU_SVG: mockSVG('three-dots'),
    CLOSE_SVG: mockSVG('close'),
    SORT_ORDER_SVG: mockSVG('sort'),
    SEARCH_ICON_SVG: mockSVG('search-icon'),
    DOWNLOAD_ICON: mockSVG('download'),
    FULLSCREEN_SVG: mockSVG('fullscreen'),
    FULLSCREEN_EXIT_SVG: mockSVG('fullscreen-exit'),
    ARROW_DOWN_SVG: mockSVG('arrow-down'),
    SOCIAL_LIKE_SVG: mockSVG('like'),
    SOCIAL_DISLIKE_SVG: mockSVG('dislike'),
    SOCIAL_LIKE_FILLED_SVG: mockSVG('like-filled'),
    SOCIAL_DISLIKE_FILLED_SVG: mockSVG('dislike-filled'),
    SOCIAL_POLL_SVG: mockSVG('poll'),
    SOCIAL_QUESTION_SVG: mockSVG('question'),
    SOCIAL_TEXT_SVG: mockSVG('text'),
    SOCIAL_UPLOAD_SVG: mockSVG('upload'),
    SOCIAL_CANCEL_SVG: mockSVG('cancel'),
    SEARCH_SVG: mockSVG('search'),
    FULL_STAR_SVG: mockSVGWithParam('star-full'),
    AVG_RATING_STAR: mockSVGWithParam('star-avg'),
    HALF_STAR_SVG: mockSVGWithParam('star-half'),
    EMPTY_STAR_SVG: mockSVGWithParam('star-empty'),
    SHARE_ICON: mockSVGWithParam('share'),
    ADDED_TICK_SVG: mockSVGWithParam('tick'),
    INSTANCE_ICON: mockSVG('instance'),
    SOCIAL_NO_PREVIEW: mockSVG('no-preview'),
    ReAttempt_SVG: mockSVG('reattempt'),
    Extension_SVG: mockSVG('extension'),
    Warning_ICON: mockSVG('warning'),
    CARD_LOADING_SVG: mockSVG('card-loading'),
    CUSTOM_CARD_LOADING_SVG: mockSVG('custom-card-loading'),
    RESET_ICON_SVG: mockSVG('reset'),
    MODULE_COMPLETION_STATUS_ICON: mockSVG('module-completion'),
    EMPTY_STATE_CARD: mockSVG('empty-state'),
    COMPLIANCE_MORE_ENROLLMENTS: mockSVG('compliance-enrollments'),
    CALENDAR_ICON_SVG: mockSVG('calendar-icon'),
    LEFT_ARROW_SVG: mockSVGWithParam('left-arrow'),
    FILTER_ICON: mockSVG('filter'),
    ALM_TOOLTIP: mockSVG('tooltip'),
    DOWN_ARROW_FILLED: mockSVG('down-arrow-filled'),
    ADD_BUTTON_SVG: mockSVG('add-button'),
    CERTIFICATION_TYPE_ICON: mockSVG('cert-type'),
    HEART_IN_CIRCLE: mockSVG('heart'),
    CERTIFICATION_VALIDITY_ICON: mockSVG('cert-validity'),
    CALENDAR_ICON: mockSVG('calendar'),
    INSTANCES_ICON: mockSVG('instances'),
    BADGES_RECIEVED_ICON: mockSVG('badges'),
    LO_SKILLS_ICON: mockSVG('lo-skills'),
    LO_AUTHORS_ICON: mockSVG('lo-authors'),
    LO_JOBAID_ICON: mockSVG('lo-jobaid'),
    JOBAID_ICON_REMOVE: mockSVGWithParam('jobaid-remove'),
    JOBAID_ICON_ADD: mockSVG('jobaid-add'),
    LO_RESOURCES_ICON: mockSVG('lo-resources'),
    DEFAULT_USER_AVATAR_SVG: mockSVGWithParam('user-avatar'),
    NATIVE_EXTENSIBILITY_ICON: mockSVG('native-ext'),
    LO_RESOURCE_DOWNLOAD_ICON: mockSVG('resource-download'),
    LO_LANGUAGES_AVAILABLE_ICON: mockSVG('languages'),
    BOOKMARK_ICON: mockSVGWithParam('bookmark'),
    BOOKMARKED_ICON: mockSVGWithParam('bookmarked'),
    BRONZE_LEVEL_SVG: mockSVG('bronze'),
    SILVER_LEVEL_SVG: mockSVG('silver'),
    GOLD_LEVEL_SVG: mockSVG('gold'),
    PLATINUM_LEVEL_SVG: mockSVG('platinum'),
    CONFETTI_SVG: mockSVG('confetti'),
    LO_RECOMMENDATIONS_ICON: mockSVG('recommendations'),
    SKILL_SVG: mockSVG('skill'),
  };
});

// Mock APIServiceInstance to prevent circular dependency issues at module load time
const mockAPIService = {
  registerServiceInstance: jest.fn(),
  get: jest.fn(),
  post: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
  loadMore: jest.fn(),
};

jest.mock('./almLib/common/APIService', () => ({
  __esModule: true,
  default: mockAPIService,
}));
