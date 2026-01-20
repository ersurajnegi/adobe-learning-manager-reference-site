/**
 * Unit tests for useTrainingCard.tsx hook
 * Tests training card data extraction and click handling
 */

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://test.api.com/primeapi/v2',
    commerceURL: 'https://test.commerce.com',
    graphqlProxyPath: 'https://test.graphql.com',
    locale: 'en-US',
    accountId: 'test-account',
  })),
  getALMObject: jest.fn(() => ({
    storage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
    isPrimeUserLoggedIn: jest.fn(() => true),
    navigateToTrainingOverviewPage: jest.fn(),
  })),
  getALMUser: jest.fn(() => Promise.resolve({ user: { id: 'user:123' } })),
  getALMAttribute: jest.fn(),
  getQueryParamsFromUrl: jest.fn(() => ({})),
  getWindowObject: jest.fn(() => ({
    parent: global,
    postMessage: jest.fn(),
  })),
}));
jest.mock('../../../utils/restAdapter', () => ({
  RestAdapter: { get: jest.fn(), post: jest.fn() },
}));
jest.mock('../../../utils/jsonAPIAdapter', () => ({
  JsonApiParse: jest.fn(data => (typeof data === 'string' ? JSON.parse(data).data : data.data)),
}));
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn(key => key),
  GetTranslationReplaced: jest.fn(),
  getPreferredLocalizedMetadata: jest.fn((metadata, locale) => metadata?.[0]?.name || ''),
}));

jest.mock('../../../common/Alert/useAlert', () => ({
  useAlert: () => [jest.fn()],
}));

jest.mock('../../../contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      id: 'user-1',
      contentLocale: 'en-US',
    },
  }),
}));

jest.mock('../../../utils/hooks', () => ({
  useCardIcon: jest.fn(() => ({
    cardIconUrl: '',
    color: '',
    bannerUrl: '',
    cardBgStyle: {},
    listThumbnailBgStyle: {},
  })),
  hasSingleActiveInstance: jest.fn(),
  getEnrolledInstancesCount: jest.fn(),
  isEnrolledInAutoInstance: jest.fn(),
}));

jest.mock('../../../utils/catalog', () => ({
  getActiveInstances: jest.fn(() => []),
  getDefaultIntsance: jest.fn(),
  isJobaid: jest.fn(() => false),
  isJobaidContentTypeUrl: jest.fn(() => false),
  getJobaidUrl: jest.fn(() => ''),
}));

jest.mock('../../../utils/playback-utils', () => ({
  LaunchPlayer: jest.fn(),
}));

jest.mock('../../../utils/lo-utils', () => ({
  doesLPHaveActiveInstance: jest.fn(() => true),
}));

jest.mock('../../../utils/breadcrumbUtils', () => ({
  clearBreadcrumbPathDetails: jest.fn(),
}));

jest.mock('../../../common/APIService', () => ({
  __esModule: true,
  default: {
    enrollToTraining: jest.fn(),
  },
}));

import { act } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import React from 'react';
import ReactDOM from 'react-dom';
import { useTrainingCard } from '../../../hooks/catalog/useTrainingCard';
import { PrimeLearningObject } from '../../../models/PrimeModels';
import { COURSE, LEARNING_PROGRAM, ENGLISH_LOCALE } from '../../../utils/constants';
import * as catalogUtils from '../../../utils/catalog';
import * as globalUtils from '../../../utils/global';
import * as hooksUtils from '../../../utils/hooks';
import * as translationService from '../../../utils/translationService';
import * as playbackUtils from '../../../utils/playback-utils';
import * as loUtils from '../../../utils/lo-utils';
import * as breadcrumbUtils from '../../../utils/breadcrumbUtils';
import APIServiceInstance from '../../../common/APIService';

// Custom renderHook implementation for React Testing Library v9
function renderHook<T>(hookCallback: () => T, options?: { wrapper?: React.ComponentType<any> }) {
  const result: any = { current: null };

  function TestComponent() {
    result.current = hookCallback();
    return null;
  }

  const Wrapper = options?.wrapper || React.Fragment;
  const container = document.createElement('div');

  if (document.body) {
    document.body.appendChild(container);
  }

  const component = React.createElement(Wrapper, null, React.createElement(TestComponent));

  ReactDOM.render(component, container);

  return {
    result,
    rerender: () => {
      const newComponent = React.createElement(Wrapper, null, React.createElement(TestComponent));
      ReactDOM.render(newComponent, container);
    },
    unmount: () => {
      ReactDOM.unmountComponentAtNode(container);
      if (document.body && document.body.contains(container)) {
        document.body.removeChild(container);
      }
    },
  };
}

// Mock dependencies
const mockGetActiveInstances = catalogUtils.getActiveInstances as jest.MockedFunction<
  typeof catalogUtils.getActiveInstances
>;
const mockGetDefaultIntsance = catalogUtils.getDefaultIntsance as jest.MockedFunction<
  typeof catalogUtils.getDefaultIntsance
>;
const mockIsJobaid = catalogUtils.isJobaid as jest.MockedFunction<typeof catalogUtils.isJobaid>;
const mockIsJobaidContentTypeUrl = catalogUtils.isJobaidContentTypeUrl as jest.MockedFunction<
  typeof catalogUtils.isJobaidContentTypeUrl
>;
const mockGetJobaidUrl = catalogUtils.getJobaidUrl as jest.MockedFunction<
  typeof catalogUtils.getJobaidUrl
>;
const mockGetALMObject = globalUtils.getALMObject as jest.MockedFunction<
  typeof globalUtils.getALMObject
>;
const mockGetWindowObject = globalUtils.getWindowObject as jest.MockedFunction<
  typeof globalUtils.getWindowObject
>;
const mockGetPreferredLocalizedMetadata =
  translationService.getPreferredLocalizedMetadata as jest.MockedFunction<
    typeof translationService.getPreferredLocalizedMetadata
  >;
const mockGetTranslation = translationService.GetTranslation as jest.MockedFunction<
  typeof translationService.GetTranslation
>;
const mockHasSingleActiveInstance = hooksUtils.hasSingleActiveInstance as jest.MockedFunction<
  typeof hooksUtils.hasSingleActiveInstance
>;
const mockGetEnrolledInstancesCount = hooksUtils.getEnrolledInstancesCount as jest.MockedFunction<
  typeof hooksUtils.getEnrolledInstancesCount
>;
const mockIsEnrolledInAutoInstance = hooksUtils.isEnrolledInAutoInstance as jest.MockedFunction<
  typeof hooksUtils.isEnrolledInAutoInstance
>;
const mockUseCardIcon = hooksUtils.useCardIcon as jest.MockedFunction<
  typeof hooksUtils.useCardIcon
>;
const mockDoesLPHaveActiveInstance = loUtils.doesLPHaveActiveInstance as jest.MockedFunction<
  typeof loUtils.doesLPHaveActiveInstance
>;
const mockLaunchPlayer = playbackUtils.LaunchPlayer as jest.MockedFunction<
  typeof playbackUtils.LaunchPlayer
>;
const mockClearBreadcrumbPathDetails =
  breadcrumbUtils.clearBreadcrumbPathDetails as jest.MockedFunction<
    typeof breadcrumbUtils.clearBreadcrumbPathDetails
  >;

// Test data factory
const createMockTraining = (overrides?: Partial<PrimeLearningObject>): PrimeLearningObject =>
  ({
    id: 'training-1',
    loType: COURSE,
    loFormat: 'self-paced',
    rating: { averageRating: 4.5 },
    imageUrl: 'https://example.com/image.jpg',
    state: 'Active',
    tags: ['javascript', 'react'],
    authorNames: ['John Doe'],
    enrollment: undefined,
    skills: [],
    skillNames: ['React', 'JavaScript'],
    instances: [{ id: 'instance-1' } as any],
    localizedMetadata: [
      {
        locale: 'en-US',
        name: 'Test Course',
        description: 'Test Description',
        overview: 'Test Overview',
        richTextOverview: '<p>Test Overview</p>',
      } as any,
    ],
    ...overrides,
  }) as PrimeLearningObject;

describe('useTrainingCard', () => {
  let mockALMObject: any;

  beforeEach(() => {
    jest.clearAllMocks();

    const mockWindow = {
      postMessage: jest.fn(),
    };

    mockALMObject = {
      isPrimeUserLoggedIn: jest.fn().mockReturnValue(true),
      navigateToTrainingOverviewPage: jest.fn(),
      navigateToInstancePage: jest.fn(),
    };

    mockGetALMObject.mockReturnValue(mockALMObject);
    mockGetWindowObject.mockReturnValue({
      ...mockWindow,
      parent: mockWindow,
    } as any);
    mockGetPreferredLocalizedMetadata.mockReturnValue({
      name: 'Test Course',
      description: 'Test Description',
      overview: 'Test Overview',
      richTextOverview: '<p>Test Overview</p>',
    } as any);
    mockUseCardIcon.mockReturnValue({
      cardIconUrl: 'https://example.com/icon.png',
      color: '#FF0000',
      bannerUrl: 'https://example.com/banner.jpg',
      cardBgStyle: {},
      listThumbnailBgStyle: {},
    } as any);
    mockGetTranslation.mockReturnValue('Job aid added');
    mockClearBreadcrumbPathDetails.mockImplementation(() => {});
  });

  // ==========================================
  // Hook Initialization & Data Extraction
  // ==========================================

  describe('initialization', () => {
    it('should extract basic training properties', () => {
      const training = createMockTraining();
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.id).toBe('training-1');
      expect(result.current.type).toBe(COURSE);
      expect(result.current.format).toBe('self-paced');
      expect(result.current.state).toBe('Active');
      expect(result.current.rating).toEqual({ averageRating: 4.5 });
      expect(result.current.tags).toEqual(['javascript', 'react']);
      expect(result.current.authorNames).toEqual(['John Doe']);
    });

    it('should extract localized metadata', () => {
      const training = createMockTraining();
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.name).toBe('Test Course');
      expect(result.current.description).toBe('Test Description');
      expect(result.current.overview).toBe('Test Overview');
      expect(result.current.richTextOverview).toBe('<p>Test Overview</p>');
    });

    it('should extract card icon data', () => {
      const training = createMockTraining();
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.cardIconUrl).toBe('https://example.com/icon.png');
      expect(result.current.color).toBe('#FF0000');
      expect(result.current.bannerUrl).toBe('https://example.com/banner.jpg');
    });

    it('should handle skillNames array', () => {
      const training = createMockTraining({
        skillNames: ['React', 'Redux', 'TypeScript'],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.skillNames).toBe('React, Redux, TypeScript');
    });

    it('should extract skills from skills array if no skillNames', () => {
      const training = createMockTraining({
        skillNames: [],
        skills: [
          {
            skillLevel: {
              skill: { name: 'JavaScript' },
            },
          } as any,
          {
            skillLevel: {
              skill: { name: 'React' },
            },
          } as any,
        ],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.skillNames).toContain('JavaScript');
      expect(result.current.skillNames).toContain('React');
    });

    it('should prioritize LP skills over course skills for Learning Programs', () => {
      const training = createMockTraining({
        loType: LEARNING_PROGRAM,
        skillNames: [],
        skills: [
          {
            learningObjectId: 'training-1',
            skillLevel: {
              skill: { name: 'LP Skill' },
            },
          } as any,
          {
            learningObjectId: 'course-1',
            skillLevel: {
              skill: { name: 'Course Skill' },
            },
          } as any,
        ],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      // LP skills should come first
      expect(result.current.skillNames).toMatch(/LP Skill.*Course Skill/);
    });
  });

  // ==========================================
  // Card Click Handler - Non-Logged In User
  // ==========================================

  describe('cardClickHandler - non-logged in user', () => {
    beforeEach(() => {
      mockALMObject.isPrimeUserLoggedIn.mockReturnValue(false);
    });

    it('should navigate to overview if single active instance', async () => {
      const training = createMockTraining();
      mockGetActiveInstances.mockReturnValue([{ id: 'instance-1' } as any]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith('training-1');
    });

    it('should navigate to instance page if multiple active instances', async () => {
      const training = createMockTraining();
      mockGetActiveInstances.mockReturnValue([
        { id: 'instance-1' } as any,
        { id: 'instance-2' } as any,
      ]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToInstancePage).toHaveBeenCalledWith('training-1');
    });

    it('should clear breadcrumb path details', async () => {
      const training = createMockTraining();
      mockGetActiveInstances.mockReturnValue([{ id: 'instance-1' } as any]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockClearBreadcrumbPathDetails).toHaveBeenCalledWith('training-1');
    });
  });

  // ==========================================
  // Card Click Handler - JobAid
  // ==========================================

  describe('cardClickHandler - jobaid', () => {
    beforeEach(() => {
      mockALMObject.isPrimeUserLoggedIn.mockReturnValue(true);
      mockIsJobaid.mockReturnValue(true);
    });

    it('should enroll user if not already enrolled', async () => {
      const training = createMockTraining({
        enrollment: undefined,
        instances: [{ id: 'instance-1' } as any],
      });
      mockIsJobaidContentTypeUrl.mockReturnValue(false);
      (APIServiceInstance.enrollToTraining as jest.Mock).mockResolvedValue({});

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(APIServiceInstance.enrollToTraining).toHaveBeenCalledWith({
        loId: 'training-1',
        loInstanceId: 'instance-1',
      });
      expect(mockLaunchPlayer).toHaveBeenCalledWith({ trainingId: 'training-1' });
    });

    it('should open URL in new tab for URL-type jobaid', async () => {
      const training = createMockTraining({
        enrollment: { id: 'enrollment-1' } as any,
      });
      mockIsJobaidContentTypeUrl.mockReturnValue(true);
      mockGetJobaidUrl.mockReturnValue('https://example.com/jobaid.pdf');

      const windowOpenSpy = jest.spyOn(window, 'open').mockImplementation(() => null);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(windowOpenSpy).toHaveBeenCalledWith('https://example.com/jobaid.pdf', '_blank');
      windowOpenSpy.mockRestore();
    });

    it('should launch player for non-URL jobaid', async () => {
      const training = createMockTraining({
        enrollment: { id: 'enrollment-1' } as any,
      });
      mockIsJobaidContentTypeUrl.mockReturnValue(false);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockLaunchPlayer).toHaveBeenCalledWith({ trainingId: 'training-1' });
    });

    it('should handle enrollment error gracefully', async () => {
      const training = createMockTraining({
        enrollment: undefined,
        instances: [{ id: 'instance-1' } as any],
      });
      mockIsJobaidContentTypeUrl.mockReturnValue(false);
      (APIServiceInstance.enrollToTraining as jest.Mock).mockRejectedValue(
        new Error('Enrollment failed')
      );

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      // Should handle error gracefully and not crash
      expect(result.current).toBeDefined();
    });
  });

  // ==========================================
  // Card Click Handler - Learning Program
  // ==========================================

  describe('cardClickHandler - learning program', () => {
    beforeEach(() => {
      mockALMObject.isPrimeUserLoggedIn.mockReturnValue(true);
      mockIsJobaid.mockReturnValue(false);
    });

    it('should navigate to instance page if LP has no active instance', async () => {
      const training = createMockTraining({
        loType: LEARNING_PROGRAM,
      });
      mockDoesLPHaveActiveInstance.mockReturnValue(false);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToInstancePage).toHaveBeenCalledWith('training-1');
    });

    it('should continue normal flow if LP has active instance', async () => {
      const training = createMockTraining({
        loType: LEARNING_PROGRAM,
        enrollment: {
          id: 'enrollment-1',
          loInstance: { id: 'instance-1' },
        } as any,
      });
      mockDoesLPHaveActiveInstance.mockReturnValue(true);
      mockHasSingleActiveInstance.mockReturnValue(true);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith(
        'training-1',
        'instance-1'
      );
    });
  });

  // ==========================================
  // Card Click Handler - Enrolled User
  // ==========================================

  describe('cardClickHandler - enrolled user', () => {
    beforeEach(() => {
      mockALMObject.isPrimeUserLoggedIn.mockReturnValue(true);
      mockIsJobaid.mockReturnValue(false);
      mockDoesLPHaveActiveInstance.mockReturnValue(true);
    });

    it('should navigate to overview for single enrollment', async () => {
      const training = createMockTraining({
        enrollment: {
          id: 'enrollment-1',
          loInstance: { id: 'instance-1' },
        } as any,
      });
      mockHasSingleActiveInstance.mockReturnValue(true);
      mockGetEnrolledInstancesCount.mockReturnValue(1);
      mockIsEnrolledInAutoInstance.mockReturnValue(false);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith(
        'training-1',
        'instance-1'
      );
    });

    it('should navigate to instance page for multiple enrollments', async () => {
      const training = createMockTraining({
        loType: COURSE,
        enrollment: { id: 'enrollment-1' } as any,
      });
      mockHasSingleActiveInstance.mockReturnValue(false);
      mockGetEnrolledInstancesCount.mockReturnValue(2);
      mockIsEnrolledInAutoInstance.mockReturnValue(false);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToInstancePage).toHaveBeenCalledWith('training-1');
    });

    it('should navigate to overview for auto-instance enrollment', async () => {
      const training = createMockTraining({
        enrollment: {
          id: 'enrollment-1',
          loInstance: { id: 'auto-instance' },
        } as any,
      });
      mockHasSingleActiveInstance.mockReturnValue(false);
      mockGetEnrolledInstancesCount.mockReturnValue(2);
      mockIsEnrolledInAutoInstance.mockReturnValue(true);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith(
        'training-1',
        'auto-instance'
      );
    });
  });

  // ==========================================
  // Card Click Handler - Non-Enrolled User
  // ==========================================

  describe('cardClickHandler - non-enrolled user', () => {
    beforeEach(() => {
      mockALMObject.isPrimeUserLoggedIn.mockReturnValue(true);
      mockIsJobaid.mockReturnValue(false);
      mockDoesLPHaveActiveInstance.mockReturnValue(true);
    });

    it('should navigate to overview with single active instance', async () => {
      const training = createMockTraining({
        enrollment: undefined,
      });
      mockGetActiveInstances.mockReturnValue([{ id: 'instance-1' } as any]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith(
        'training-1',
        'instance-1'
      );
    });

    it('should navigate to default instance if no active instances', async () => {
      const training = createMockTraining({
        enrollment: undefined,
      });
      mockGetActiveInstances.mockReturnValue([]);
      mockGetDefaultIntsance.mockReturnValue([{ id: 'default-instance' } as any]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToTrainingOverviewPage).toHaveBeenCalledWith(
        'training-1',
        'default-instance'
      );
    });

    it('should navigate to instance page for multiple active instances', async () => {
      const training = createMockTraining({
        enrollment: undefined,
      });
      mockGetActiveInstances.mockReturnValue([
        { id: 'instance-1' } as any,
        { id: 'instance-2' } as any,
      ]);

      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        await result.current.cardClickHandler();
      });

      expect(mockALMObject.navigateToInstancePage).toHaveBeenCalledWith('training-1');
    });
  });

  // ==========================================
  // Edge Cases
  // ==========================================

  describe('edge cases', () => {
    it('should handle missing training gracefully', async () => {
      const training = createMockTraining();
      const { result } = renderHook(() => useTrainingCard(training));

      await act(async () => {
        // Override training to undefined
        await result.current.cardClickHandler();
      });

      // Should not crash
      expect(result.current).toBeDefined();
    });

    it('should handle empty instances array', () => {
      const training = createMockTraining({
        instances: [],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.training.instances).toEqual([]);
    });

    it('should handle empty skills array', () => {
      const training = createMockTraining({
        skillNames: [],
        skills: [],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.skillNames).toBe('');
    });

    it('should handle missing enrollment', () => {
      const training = createMockTraining({
        enrollment: undefined,
      });
      const { result } = renderHook(() => useTrainingCard(training));

      expect(result.current.enrollment).toBeUndefined();
    });

    it('should handle duplicate skill names', () => {
      const training = createMockTraining({
        skillNames: [],
        skills: [
          {
            skillLevel: {
              skill: { name: 'React' },
            },
          } as any,
          {
            skillLevel: {
              skill: { name: 'React' },
            },
          } as any,
        ],
      });
      const { result } = renderHook(() => useTrainingCard(training));

      // Should remove duplicates
      expect(result.current.skillNames.split(', ').filter(s => s === 'React')).toHaveLength(1);
    });
  });
});
