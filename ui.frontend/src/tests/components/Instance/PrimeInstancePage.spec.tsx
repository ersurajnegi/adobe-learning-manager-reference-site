/**
 * Unit Tests for PrimeInstancePage
 * Lean, focused test suite for critical functionality
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import PrimeInstancePage from '../../../almLib/components/Instance/PrimeInstancePage/PrimeInstancePage';

// Mock all dependencies
const mockUseInstancePage = jest.fn();
const mockUseTrainingPage = jest.fn();
const mockUseTrainingCard = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseDeviceTypeContext = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetPathParams = jest.fn();
const mockCustomEncode = jest.fn();
const mockGetTranslation = jest.fn();
const mockGetPreferredLocalizedMetadata = jest.fn();
const mockFormatMessage = jest.fn();
const mockGetBreadcrumbPath = jest.fn();

jest.mock('../../../almLib/hooks/instance/useInstancePage', () => ({
  useInstancePage: () => mockUseInstancePage(),
}));

jest.mock('../../../almLib/hooks', () => ({
  useTrainingPage: () => mockUseTrainingPage(),
}));

jest.mock('../../../almLib/hooks/catalog/useTrainingCard', () => ({
  useTrainingCard: () => mockUseTrainingCard(),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('../../../almLib/contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => mockUseDeviceTypeContext(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getALMObject: () => mockGetALMObject(),
  getALMAccount: jest.fn(),
  getPathParams: (...args: any[]) => mockGetPathParams(...args),
  customEncode: (val: any) => mockCustomEncode(val),
  setTrainingsLayout: jest.fn(),
  getALMUser: jest.fn(),
  getTokenForNativeExtensions: jest.fn(),
  isEnrolled: jest.fn(),
  isExtensionAllowed: jest.fn(),
  containsElement: jest.fn(),
  containsSubstr: jest.fn(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
  GetTranslationsReplaced: (key: string) => key,
  getPreferredLocalizedMetadata: (...args: any[]) => mockGetPreferredLocalizedMetadata(...args),
}));

jest.mock('../../../almLib/utils/instance', () => ({
  filterInstanceList: (list: any[]) => list,
  getLanguageDropdownObject: () => ({ all: 'All' }),
  getLoInstanceLocales: () => new Set([undefined]),
  getResourceBasedOnLocale: () => ({}),
}));

jest.mock('../../../almLib/utils/breadcrumbUtils', () => ({
  getBreadcrumbPath: () => mockGetBreadcrumbPath(),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  SORT_ORDER_SVG: () => require('react').createElement('svg'),
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  getEnrollment: jest.fn(),
  getLoId: jest.fn(),
  getLoName: jest.fn(),
}));

jest.mock('../../../almLib/utils/native-extensibility', () => ({
  getExtension: jest.fn(),
  getExtensionAppUrl: jest.fn(),
  openExtensionInNewTab: jest.fn(),
  EXTENSION_LAUNCH_TYPE: { IN_APP: 'IN_APP', NEW_TAB: 'NEW_TAB' },
  InvocationType: { LEARNER_INSTANCE_ROW: 'LEARNER_INSTANCE_ROW' },
}));

jest.mock('../../../almLib/utils/lo-utils', () => ({
  doesLPHaveActiveInstance: jest.fn(() => true),
}));

jest.mock('../../../almLib/utils/catalog', () => ({
  getInitialView: jest.fn((val: string) => val),
}));

jest.mock('../../../almLib/components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  canShowPrice: jest.fn(() => false),
}));

jest.mock('react-intl', () => ({
  useIntl: () => ({ formatMessage: mockFormatMessage }),
}));

jest.mock('../../../almLib/components/Common/ALMLoader', () => ({
  ALMLoader: () => require('react').createElement('div', { 'data-testid': 'loader' }),
}));

jest.mock('../../../almLib/components/Common/ALMBackButton', () => ({
  ALMBackButton: () => require('react').createElement('button', { 'data-testid': 'back-button' }),
}));

jest.mock('../../../almLib/components/Instance/PrimeInstanceItem', () => ({
  PrimeInstanceItem: () => require('react').createElement('div', { 'data-testid': 'instance-item' }),
}));

jest.mock('../../../almLib/components/Instance/PrimeInstanceCard', () => ({
  PrimeInstanceCard: () => require('react').createElement('div', { 'data-testid': 'instance-card' }),
}));

jest.mock('../../../almLib/components/Instance/PrimeInstanceCardMobile', () => ({
  PrimeInstanceCardMobile: () => require('react').createElement('div', { 'data-testid': 'instance-card-mobile' }),
}));

describe('PrimeInstancePage', () => {
  const mockTraining = {
    id: 'course:123',
    loType: 'course',
    loFormat: 'Self Paced',
    name: 'Test Course',
    skills: [],
    enrollment: null,
    instanceSwitchEnabled: false,
    multienrollmentEnabled: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue({
      instancePath: '/instances/:trainingId',
      locale: 'en',
      hideBackButton: false,
    });
    mockGetPathParams.mockReturnValue({ trainingId: 'course:123' });
    mockCustomEncode.mockImplementation((val: string) => val);
    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetPreferredLocalizedMetadata.mockReturnValue({ name: 'Test Instance' });
    mockFormatMessage.mockImplementation((obj: any) => obj.defaultMessage || obj.id);
    mockGetBreadcrumbPath.mockReturnValue({ parentPath: [] });
    mockGetALMObject.mockReturnValue({
      getALMConfig: () => ({ locale: 'en' }),
      navigateToCatalogPage: jest.fn(),
      navigateToTrainingOverviewPage: jest.fn(),
      handleInstanceNavigationAfterEnroll: null,
    });
    mockUseUserContext.mockReturnValue({
      user: {
        contentLocale: 'en',
        account: {
          viewType: 'LIST_VIEW',
          learnerHelpLinks: [],
          contentLocales: [],
        },
      },
    });
    mockUseInstancePage.mockReturnValue({
      isLoading: false,
      training: mockTraining,
      name: 'Test Course',
      overview: 'Test Overview',
      richTextOverview: '',
      cardBgStyle: {},
      listThumbnailBgStyle: {},
      activeInstances: [],
      selectInstanceHandler: jest.fn(),
      getSummary: jest.fn(),
      extensionLocalizedMetadata: null,
      loFormat: 'Self Paced',
      instanceName: 'Instance Name',
      languageText: 'Language',
      seatsAvailableText: 'Seats Available',
    });
    mockUseTrainingPage.mockReturnValue({ waitlistPosition: null });
    mockUseTrainingCard.mockReturnValue({ skillNames: 'JavaScript', type: 'Course' });
    mockUseDeviceTypeContext.mockReturnValue({
      isDesktop: true,
      isMobile: false,
      isTablet: false,
    });
  });

  describe('Loading State', () => {
    it('should show loader when loading', () => {
      mockUseInstancePage.mockReturnValue({
        ...mockUseInstancePage(),
        isLoading: true,
      });

      render(<PrimeInstancePage />);
      expect(screen.getByTestId('loader')).toHaveAttribute('data-testid', 'loader');
    });
  });

  describe('Basic Rendering', () => {
    it('should render training name', () => {
      render(<PrimeInstancePage />);
      expect(screen.getByText('Test Course')).toHaveTextContent('Test Course');
    });

    it('should render training type label', () => {
      render(<PrimeInstancePage />);
      const calls = mockGetTranslation.mock.calls.map(call => call[0]);
      expect(calls).toContain('alm.catalog.card.course');
    });

    it('should show back button by default', () => {
      render(<PrimeInstancePage />);
      expect(screen.getByTestId('back-button')).toHaveAttribute('data-testid', 'back-button');
    });

    it('should hide back button when configured', () => {
      mockGetALMConfig.mockReturnValue({
        ...mockGetALMConfig(),
        hideBackButton: true,
      });

      render(<PrimeInstancePage />);
      expect(screen.queryByTestId('back-button')).toBeNull();
    });

    it('should render overview', () => {
      mockUseInstancePage.mockReturnValue({
        ...mockUseInstancePage(),
        overview: 'Test Overview',
        richTextOverview: '',
      });
      const { container } = render(<PrimeInstancePage />);
      const overview = container.querySelector('[data-automationid="overview"]') ||
        Array.from(container.querySelectorAll('div')).find(el => el.innerHTML.includes('Test Overview'));
      expect(overview).not.toBeNull();
    });
  });

  describe('Props Handling', () => {
    it('should accept trainingId prop', () => {
      render(<PrimeInstancePage trainingId="course:456" />);
      expect(screen.getByText('Test Course')).toHaveTextContent('Test Course');
    });

    it('should extract trainingId from URL when no prop', () => {
      render(<PrimeInstancePage />);
      expect(mockGetPathParams).toHaveBeenCalled();
    });
  });

  describe('Skills Display', () => {
    it('should show skills when training has skills', () => {
      mockUseInstancePage.mockReturnValue({
        ...mockUseInstancePage(),
        training: {
          ...mockTraining,
          skills: [
            { skillLevel: { skill: { name: 'JavaScript' } } },
          ],
        },
      });

      render(<PrimeInstancePage />);
      const calls = mockGetTranslation.mock.calls.map(call => call[0]);
      expect(calls).toContain('alm.catalog.filter.skills.label');
    });

    it('should not show skills section when no skills', () => {
      render(<PrimeInstancePage />);
      const { container } = render(<PrimeInstancePage />);
      const skillsElement = container.querySelector('[class*="skills"]');
      // Skills section is not rendered when training.skills is empty
      expect(skillsElement).toBeNull();
    });
  });

  describe('Header Labels', () => {
    it('should show instance switch header when enrolled', () => {
      mockUseInstancePage.mockReturnValue({
        ...mockUseInstancePage(),
        training: {
          ...mockTraining,
          enrollment: { id: 'enroll1' },
          instanceSwitchEnabled: true,
        },
      });

      const { container } = render(<PrimeInstancePage />);
      expect(container.textContent).toContain('alm.instance.switch.header.enrolled.label');
    });

    it('should show multienroll header when enabled', () => {
      mockUseInstancePage.mockReturnValue({
        ...mockUseInstancePage(),
        training: {
          ...mockTraining,
          enrollment: { id: 'enroll1' },
          multienrollmentEnabled: true,
        },
      });

      const { container } = render(<PrimeInstancePage />);
      expect(container.textContent).toContain('alm.instance.header.course.multienroll.label');
    });

    it('should show default header otherwise', () => {
      const { container } = render(<PrimeInstancePage />);
      expect(container.textContent).toContain('alm.instance.header.course.label');
    });
  });

  describe('Context Providers', () => {
    it('should not render divider for desktop device type', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: true,
        isMobile: false,
        isTablet: false,
      });

      const { container } = render(<PrimeInstancePage />);
      expect(container.querySelector('hr')).toBeNull();
    });

    it('should render divider for mobile device type', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isMobile: true,
        isTablet: false,
      });

      const { container } = render(<PrimeInstancePage />);
      expect(container.querySelector('hr')).not.toBeNull();
    });

    it('should render divider for tablet device type', () => {
      mockUseDeviceTypeContext.mockReturnValue({
        isDesktop: false,
        isMobile: false,
        isTablet: true,
      });

      const { container } = render(<PrimeInstancePage />);
      expect(container.querySelector('hr')).not.toBeNull();
    });
  });

  describe('ALM Config Integration', () => {
    it('should use config locale', () => {
      render(<PrimeInstancePage />);
      expect(mockGetALMObject).toHaveBeenCalled();
    });

    it('should use path params to extract training ID', () => {
      render(<PrimeInstancePage />);
      expect(mockGetPathParams).toHaveBeenCalledWith('/instances/:trainingId', ['trainingId']);
    });

    it('should encode training ID', () => {
      mockGetPathParams.mockReturnValue({ trainingId: 'test:id' });
      render(<PrimeInstancePage />);
      expect(mockCustomEncode).toHaveBeenCalledWith('test:id');
    });
  });
});
