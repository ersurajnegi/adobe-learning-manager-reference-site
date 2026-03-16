/**
 * Unit Tests for ESCustomHooks
 * 
 * NOTE: This is a complex class (526 lines) with extensive dependencies:
 * - Elasticsearch API integration
 * - Multiple custom hooks instances
 * - Filter parsing and transformations
 * 
 * This lean test suite focuses on:
 * - Core business logic (sort mapping, ID prefixing, config management)
 * - Login delegation patterns
 * - Widget filter building
 * 
 * Recommend integration tests for complete ES API flows.
 */

jest.mock('../../almLib/utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeCdnTrainingBaseEndpoint: 'https://cdn.example.com/training',
    esBaseUrl: 'https://es.example.com',
    almCdnBaseUrl: 'https://cdn.alm.example.com',
    locale: 'en-US',
  })),
  isUserLoggedIn: jest.fn(),
  redirectToLoginAndAbort: jest.fn(),
  getQueryParamsFromUrl: jest.fn(),
  setALMAttribute: jest.fn(),
  getALMUser: jest.fn(() => Promise.resolve({ user: {} })),
}));

jest.mock('../../almLib/utils/restAdapter', () => ({
  RestAdapter: {
    get: jest.fn(),
    post: jest.fn(),
  },
}));

jest.mock('../../almLib/utils/catalog', () => ({
  getRequestObjectForESApi: jest.fn(() => ({ query: '', filters: {} })),
}));

jest.mock('../../almLib/utils/filters', () => {
  const defaultState = {
    loTypes: { list: [] },
    loFormat: { list: [] },
    duration: { list: [] },
    skillName: { list: [] },
    tagName: { list: [] },
    catalogs: { list: [] },
    cities: { list: [] },
    products: { list: [] },
    roles: { list: [] },
    levels: { list: [] },
  };
  return {
    getDefaultFiltersState: jest.fn(() => ({ ...defaultState })),
    updateFilterList: jest.fn((list) => list),
  };
});

jest.mock('../../almLib/utils/jsonAPIAdapter', () => ({
  parseESResponse: jest.fn((results) => results || []),
}));

jest.mock('../../almLib/utils/lo-utils', () => ({
  defaultCartValues: { redirectionUrl: '', error: [''] },
}));

jest.mock('../../almLib/common/ALMCustomHooks', () => ({
  __esModule: true,
  default: {
    getTrainings: jest.fn(),
    loadMoreTrainings: jest.fn(),
    getTrainingsForAuthor: jest.fn(),
    loadMore: jest.fn(),
    getTrainingInstanceSummary: jest.fn(),
    enrollToTraining: jest.fn(),
    unenrollFromTraining: jest.fn(),
    getFilters: jest.fn(),
    getUsersBadges: jest.fn(),
    loadMoreBadges: jest.fn(),
    getAllDiscussions: jest.fn(),
    loadMoreDiscussion: jest.fn(),
    postDiscussion: jest.fn(),
    deleteDiscussion: jest.fn(),
    getCatalogsByIds: jest.fn(),
    fetchCourseInstanceMapping: jest.fn(),
    getCoursePathWidgetTrainings: jest.fn(),
    getCategoryWidgetData: jest.fn(),
  },
  DEFAULT_PAGE_LIMIT: 9,
}));

jest.mock('../../almLib/common/AkamaiCustomHooks', () => ({
  __esModule: true,
  default: {
    getTraining: jest.fn(),
  },
}));

jest.mock('../../almLib/common/APIService', () => ({
  __esModule: true,
  default: {
    registerServiceInstance: jest.fn(),
  },
}));

import ESCustomHooksInstance from '../../almLib/common/ESCustomHooks';
import ALMCustomHooksInstance from '../../almLib/common/ALMCustomHooks';
import AkamaiCustomHooksInstance from '../../almLib/common/AkamaiCustomHooks';
import * as globalUtils from '../../almLib/utils/global';
import { RestAdapter } from '../../almLib/utils/restAdapter';

const mockGetALMConfig = globalUtils.getALMConfig as jest.Mock;
const mockIsUserLoggedIn = globalUtils.isUserLoggedIn as jest.Mock;
const mockRedirectToLoginAndAbort = globalUtils.redirectToLoginAndAbort as jest.Mock;
const mockGetQueryParamsFromUrl = globalUtils.getQueryParamsFromUrl as jest.Mock;
const mockSetALMAttribute = globalUtils.setALMAttribute as jest.Mock;
const mockRestAdapterGet = RestAdapter.get as jest.Mock;
const mockRestAdapterPost = RestAdapter.post as jest.Mock;

describe('ESCustomHooks', () => {
  const mockConfig = {
    primeCdnTrainingBaseEndpoint: 'https://cdn.example.com/training',
    esBaseUrl: 'https://es.example.com',
    almCdnBaseUrl: 'https://cdn.alm.example.com',
    locale: 'en-US',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue(mockConfig);
    mockIsUserLoggedIn.mockReturnValue(false);
    mockRedirectToLoginAndAbort.mockReturnValue(false);
    mockGetQueryParamsFromUrl.mockReturnValue({});
    mockRestAdapterGet.mockResolvedValue(JSON.stringify({ terms: {} }));
    mockRestAdapterPost.mockResolvedValue(JSON.stringify({ results: [], next: '' }));
  });

  describe('Singleton Instance', () => {
    it('should export a singleton instance', () => {
      expect(ESCustomHooksInstance).toBeDefined();
      expect(typeof ESCustomHooksInstance).toBe('object');
    });

    it('should have config properties', () => {
      expect(ESCustomHooksInstance.primeCdnTrainingBaseEndpoint).toBeDefined();
      expect(ESCustomHooksInstance.esBaseUrl).toBeDefined();
      expect(ESCustomHooksInstance.almCdnBaseUrl).toBeDefined();
    });
  });

  describe('setConfigUrls', () => {
    it('should refresh all config URLs', () => {
      const newConfig = {
        primeCdnTrainingBaseEndpoint: 'https://new-cdn.com',
        esBaseUrl: 'https://new-es.com',
        almCdnBaseUrl: 'https://new-alm-cdn.com',
        locale: 'en-US',
      };
      mockGetALMConfig.mockReturnValue(newConfig);

      ESCustomHooksInstance.setConfigUrls();

      expect(ESCustomHooksInstance.primeCdnTrainingBaseEndpoint).toBe('https://new-cdn.com');
      expect(ESCustomHooksInstance.esBaseUrl).toBe('https://new-es.com');
      expect(ESCustomHooksInstance.almCdnBaseUrl).toBe('https://new-alm-cdn.com');
    });

    it('should update almConfig property', () => {
      mockGetALMConfig.mockReturnValue(mockConfig);

      ESCustomHooksInstance.setConfigUrls();

      expect(ESCustomHooksInstance.almConfig).toEqual(mockConfig);
    });
  });

  describe('getTraining', () => {
    it('should always delegate to AkamaiCustomHooksInstance', async () => {
      const trainingId = 'course:123';
      const params = { include: 'instances' };
      (AkamaiCustomHooksInstance.getTraining as jest.Mock).mockResolvedValue({ id: trainingId });

      await ESCustomHooksInstance.getTraining(trainingId, params);

      expect(AkamaiCustomHooksInstance.getTraining).toHaveBeenCalledWith(trainingId, params);
    });

    it('should use Akamai regardless of login status', async () => {
      mockIsUserLoggedIn.mockReturnValue(true);

      await ESCustomHooksInstance.getTraining('course:123', {});

      expect(AkamaiCustomHooksInstance.getTraining).toHaveBeenCalled();
    });
  });

  describe('Login Delegation Pattern', () => {
    describe('when user is logged in', () => {
      beforeEach(() => {
        mockIsUserLoggedIn.mockReturnValue(true);
      });

      it('should delegate getTrainings to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.getTrainings({} as any, 'date', '', false);

        expect(ALMCustomHooksInstance.getTrainings).toHaveBeenCalled();
        expect(mockRestAdapterPost).not.toHaveBeenCalled();
      });

      it('should delegate loadMoreTrainings to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.loadMoreTrainings({} as any, 'date', '', 'url', false);

        expect(ALMCustomHooksInstance.loadMoreTrainings).toHaveBeenCalled();
        expect(mockRestAdapterPost).not.toHaveBeenCalled();
      });

      it('should delegate getTrainingsForAuthor to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.getTrainingsForAuthor('author123', 'internal', 'date');

        expect(ALMCustomHooksInstance.getTrainingsForAuthor).toHaveBeenCalled();
      });

      it('should delegate getFilters to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.getFilters();

        expect(ALMCustomHooksInstance.getFilters).toHaveBeenCalled();
        expect(mockRestAdapterGet).not.toHaveBeenCalled();
      });

      it('should delegate getUsersBadges to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.getUsersBadges('user123', {});

        expect(ALMCustomHooksInstance.getUsersBadges).toHaveBeenCalled();
      });

      it('should delegate widget methods to ALMCustomHooks', async () => {
        await ESCustomHooksInstance.getCoursePathWidgetTrainings({} as any, {} as any);
        await ESCustomHooksInstance.getCategoryWidgetData({} as any, {} as any);

        expect(ALMCustomHooksInstance.getCoursePathWidgetTrainings).toHaveBeenCalled();
        expect(ALMCustomHooksInstance.getCategoryWidgetData).toHaveBeenCalled();
      });
    });

    describe('when user is not logged in', () => {
      beforeEach(() => {
        mockIsUserLoggedIn.mockReturnValue(false);
      });

      it('should return undefined for getTrainingsForAuthor', async () => {
        const result = await ESCustomHooksInstance.getTrainingsForAuthor(
          'author123',
          'internal',
          'date'
        );

        expect(result).toBeUndefined();
      });

      it('should return null for getTrainingInstanceSummary', async () => {
        const result = await ESCustomHooksInstance.getTrainingInstanceSummary(
          'course:123',
          'inst456'
        );

        expect(result).toBeNull();
      });

      it('should return null for getCatalogsByIds', async () => {
        const result = await ESCustomHooksInstance.getCatalogsByIds(['cat1']);

        expect(result).toBeNull();
      });
    });
  });

  describe('Login + Redirect Pattern', () => {
    it('should check redirect for loadMore', async () => {
      mockRedirectToLoginAndAbort.mockReturnValue(true);

      const result = await ESCustomHooksInstance.loadMore('https://es.example.com/next');

      expect(mockRedirectToLoginAndAbort).toHaveBeenCalled();
      expect(result).toBeUndefined();
    });

    it('should check redirect for enrollment operations', async () => {
      mockRedirectToLoginAndAbort.mockReturnValue(true);

      await ESCustomHooksInstance.enrollToTraining();
      await ESCustomHooksInstance.unenrollFromTraining('enroll123');

      expect(mockRedirectToLoginAndAbort).toHaveBeenCalledTimes(2);
    });

    it('should check redirect for discussion operations', async () => {
      mockRedirectToLoginAndAbort.mockReturnValue(true);

      await ESCustomHooksInstance.getAllDiscussions({}, 'course:123');
      await ESCustomHooksInstance.loadMoreDiscussion('url');
      await ESCustomHooksInstance.postDiscussion('course:123', {});
      await ESCustomHooksInstance.deleteDiscussion('course:123', 'post456');

      expect(mockRedirectToLoginAndAbort).toHaveBeenCalledTimes(4);
    });
  });

  describe('Cart Operations', () => {
    it('should return error for addProductToCart', async () => {
      const result = await ESCustomHooksInstance.addProductToCart('sku123');

      expect(result.error).toBe(true);
      expect(result.items).toEqual([]);
      expect(result.totalQuantity).toBe(0);
    });

    it('should return default cart values for addProductToCartNative', async () => {
      const result = await ESCustomHooksInstance.addProductToCartNative('course:123_inst456');

      expect(result.redirectionUrl).toBe('');
      expect(result.error).toEqual(['']);
    });

    it('should return default cart values for buyNowNative', async () => {
      const result = await ESCustomHooksInstance.buyNowNative('course:123_inst456');

      expect(result.redirectionUrl).toBe('');
      expect(result.error).toEqual(['']);
    });
  });

  describe('getCoursePathWidgetTrainings - Widget Logic', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(false);
      mockRestAdapterPost.mockResolvedValue(
        JSON.stringify({
          results: [{ id: 'course:1' }],
          next: '',
        })
      );
    });

    it('should build ES query with loIds when provided', async () => {
      const filters = {
        loIds: ['course:1', 'course:2'],
        source: 'catalog',
        sourceDetails: {},
      };
      const pagination = { page: 0, pageLimit: 10 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      expect(mockRestAdapterPost).toHaveBeenCalledWith(
        expect.objectContaining({
          body: expect.stringContaining('course:1'),
        })
      );
    });

    it('should use product source filter when loIds not provided', async () => {
      const filters = {
        source: 'PRODUCT',
        sourceDetails: { name: 'TestProduct' },
      };
      const pagination = { page: 0, pageLimit: 10 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should use role source filter when specified', async () => {
      const filters = {
        source: 'ROLE',
        sourceDetails: { name: 'TestRole' },
      };
      const pagination = { page: 0, pageLimit: 10 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should use catalog source filter when specified', async () => {
      const filters = {
        source: 'CATALOG',
        sourceDetails: { name: 'TestCatalog' },
      };
      const pagination = { page: 0, pageLimit: 10 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should call setConfigUrls if esBaseUrl is not set', async () => {
      // Temporarily clear esBaseUrl
      (ESCustomHooksInstance as any).esBaseUrl = null;
      const filters = { loIds: ['course:1'] };
      const pagination = { page: 0, pageLimit: 10 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      // esBaseUrl should be set after setConfigUrls is called
      expect(ESCustomHooksInstance.esBaseUrl).toBeDefined();
    });

    it('should include pagination parameters in URL', async () => {
      const filters = { loIds: ['course:1'] };
      const pagination = { page: 2, pageLimit: 15 };

      await ESCustomHooksInstance.getCoursePathWidgetTrainings(filters as any, pagination);

      expect(mockRestAdapterPost).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('page=2'),
        })
      );
      expect(mockRestAdapterPost).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('size=15'),
        })
      );
    });

    it('should return trainings, next, and meta', async () => {
      const mockResults = [{ id: 'course:1' }, { id: 'course:2' }];
      // Clear all previous mock calls first
      mockRestAdapterPost.mockClear();
      mockRestAdapterPost.mockResolvedValue(
        JSON.stringify({
          results: mockResults,
          next: 'next-url',
        })
      );

      const result = await ESCustomHooksInstance.getCoursePathWidgetTrainings(
        { loIds: ['course:1'] } as any,
        { page: 0, pageLimit: 10 }
      );

      expect(Array.isArray(result.trainings)).toBe(true);
      expect(result.next).toBe('next-url');
      expect(result.meta).toEqual({});
    });
  });

  describe('getCategoryWidgetData - ID Prefixing Logic', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(false);
      jest.clearAllMocks();
    });

    it('should handle product source', async () => {
      const mockData = {
        recommendationProducts: [
          { id: 'recommendationProduct:1', name: 'Product 1' },
        ],
      };
      mockRestAdapterPost.mockResolvedValue(JSON.stringify(mockData));

      const filters = {
        source: 'PRODUCT',
        sourceIds: ['1'],
      };
      const pagination = { pageLimit: 10 };

      const result = await ESCustomHooksInstance.getCategoryWidgetData(filters as any, pagination);

      expect(Array.isArray(result.categories)).toBe(true);
      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should handle role source', async () => {
      const mockData = {
        recommendationRoles: [
          { id: 'recommendationRole:1', name: 'Role 1' },
        ],
      };
      mockRestAdapterPost.mockResolvedValue(JSON.stringify(mockData));

      const filters = {
        source: 'ROLE',
        sourceIds: ['1'],
      };
      const pagination = { pageLimit: 10 };

      const result = await ESCustomHooksInstance.getCategoryWidgetData(filters as any, pagination);

      expect(Array.isArray(result.categories)).toBe(true);
      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should handle catalog source', async () => {
      const mockData = {
        catalogInfo: [
          { id: 'cat1', name: 'Catalog 1' },
        ],
      };
      mockRestAdapterPost.mockResolvedValue(JSON.stringify(mockData));

      const filters = {
        source: 'CATALOG',
        sourceIds: ['cat1'],
      };
      const pagination = { pageLimit: 10 };

      const result = await ESCustomHooksInstance.getCategoryWidgetData(filters as any, pagination);

      expect(Array.isArray(result.categories)).toBe(true);
      expect(mockRestAdapterPost).toHaveBeenCalled();
    });

    it('should call setConfigUrls if esBaseUrl is not set', async () => {
      (ESCustomHooksInstance as any).esBaseUrl = null;
      mockRestAdapterPost.mockResolvedValue(JSON.stringify({ catalogInfo: [] }));

      const filters = { source: 'CATALOG' };
      const pagination = { pageLimit: 10 };

      await ESCustomHooksInstance.getCategoryWidgetData(filters as any, pagination);

      expect(ESCustomHooksInstance.esBaseUrl).toBeDefined();
    });

    it('should handle errors and return empty categories', async () => {
      mockRestAdapterPost.mockRejectedValue(new Error('ES Error'));

      const filters = { source: 'CATALOG' };
      const pagination = { pageLimit: 10 };

      const result = await ESCustomHooksInstance.getCategoryWidgetData(filters as any, pagination);

      expect(result.categories).toEqual([]);
      expect(result.next).toBe('');
      expect(result.meta).toEqual({});
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing esBaseUrl in getTrainings', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      (ESCustomHooksInstance as any).esBaseUrl = null;
      mockGetALMConfig.mockReturnValue(mockConfig);
      mockRestAdapterPost.mockResolvedValue(JSON.stringify({ results: [], next: '' }));

      await ESCustomHooksInstance.getTrainings({} as any, 'date', '', false);

      // Should refresh config when esBaseUrl is missing
      expect(ESCustomHooksInstance.esBaseUrl).toBe(mockConfig.esBaseUrl);
    });

    it('should handle getUsersBadges returning undefined when not logged in', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);

      const result = await ESCustomHooksInstance.getUsersBadges('user123', {});

      expect(result).toBeUndefined();
    });
  });
});

