// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// Mock the global ALM object that the application expects
const mockALMConfig = {
  accountId: 'test-account-id',
  baseUrl: 'https://test.example.com',
  locale: 'en-US',
  accessToken: 'test-access-token',
  csrfToken: 'test-csrf-token',
  commerceURL: 'https://test.example.com/commerce',
  graphqlProxyPath: 'https://test.example.com/graphql',
};

const mockALMObject = {
  getALMConfig: jest.fn(() => mockALMConfig),
  getAccessToken: jest.fn(() => 'test-access-token'),
  getCsrfToken: jest.fn(() => 'test-csrf-token'),
  getNativeExtensionToken: jest.fn(() => 'test-native-token'),
  isPrimeUserLoggedIn: jest.fn(() => true),
  handleLogOut: jest.fn(),
  storage: {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
  },
  ALMConfig: mockALMConfig,
};

// Set up the global ALM object on the window
(global as any).window = (global as any).window || {};
(global as any).window.ALM = mockALMObject;
// Prevent global initialization during tests
(global as any).window.initNotNeeded = true;

// Also mock Adobe Launch if needed
(global as any).window._satellite = {
  track: jest.fn(),
  getVar: jest.fn(),
};

// Mock fontLoading module to prevent DOM manipulation during tests
jest.mock('./almLib/utils/fontLoading', () => ({}));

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
