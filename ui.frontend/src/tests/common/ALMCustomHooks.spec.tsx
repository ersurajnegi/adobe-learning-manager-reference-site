/**
 * Unit Tests for ALMCustomHooks
 *
 * NOTE: This is a large, complex class (895 lines) with extensive dependencies.
 * This test suite focuses on a lean, pragmatic approach covering critical paths.
 * Integration/E2E tests are recommended for comprehensive coverage of complex flows.
 */

import ALMCustomHooksInstance from '../../almLib/common/ALMCustomHooks';
import { COURSE, LEARNING_PROGRAM, CERTIFICATION } from '../../almLib/utils/constants';

// Mock dependencies
const mockGetALMConfig = jest.fn();
const mockGetALMUser = jest.fn();
const mockGetALMAttribute = jest.fn();
const mockSetALMAttribute = jest.fn();
const mockGetQueryParamsFromUrl = jest.fn();
const mockJsonApiParse = jest.fn();
const mockRestAdapterGet = jest.fn();
const mockRestAdapterPost = jest.fn();
const mockRestAdapterDelete = jest.fn();
const mockRestAdapterAjax = jest.fn();
const mockGetSkuId = jest.fn();
const mockSendEvent = jest.fn();

// Mock store
const mockStoreGetState = jest.fn();
jest.mock('../../store/APIStore', () => ({
  __esModule: true,
  default: {
    getState: () => mockStoreGetState(),
  },
}));

jest.mock('../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getALMUser: () => mockGetALMUser(),
  getALMAttribute: attr => mockGetALMAttribute(attr),
  setALMAttribute: (key, value) => mockSetALMAttribute(key, value),
  getQueryParamsFromUrl: () => mockGetQueryParamsFromUrl(),
  getSkuId: id => mockGetSkuId(id),
  sendEvent: (...args) => mockSendEvent(...args),
  isAccAltCompletionEnabled: jest.fn(() => false),
}));

jest.mock('../../almLib/utils/jsonAPIAdapter', () => ({
  JsonApiParse: response => mockJsonApiParse(response),
}));

jest.mock('../../almLib/utils/restAdapter', () => ({
  RestAdapter: {
    get: params => mockRestAdapterGet(params),
    post: params => mockRestAdapterPost(params),
    delete: params => mockRestAdapterDelete(params),
    ajax: params => mockRestAdapterAjax(params),
  },
}));

jest.mock('../../almLib/utils/catalog', () => ({
  fetchFilterData: jest.fn(() => Promise.resolve('{}')),
  fetchRecommendationData: jest.fn(() => Promise.resolve('{}')),
  getAnnouncedGroupsList: jest.fn(() => []),
  getCatalogList: jest.fn(() => []),
  getFilterNames: jest.fn(() => []),
  getLocalesForSearch: jest.fn(() => 'en-US'),
  getOrUpdateCatalogFilters: jest.fn(() => Promise.resolve([])),
  getParamsForCatalogApi: jest.fn(() => Promise.resolve({})),
  getSettledValue: jest.fn(result => (result.status === 'fulfilled' ? result.value : null)),
  getSnippetTypes: jest.fn(() => 'course'),
  isAttributeEnabled: jest.fn(() => true),
  isMyLearningPage: jest.fn(() => false),
}));

jest.mock('../../almLib/utils/filters', () => ({
  getDefaultFiltersState: jest.fn(() => ({
    loTypes: { list: [] },
    loFormat: { list: [] },
    duration: { list: [] },
    learnerState: { list: [] },
    skillName: { list: [] },
    tagName: { list: [] },
    catalogs: { list: [] },
    priceRange: { maxPrice: 0 },
    cities: { list: [] },
    products: { list: [] },
    roles: { list: [] },
    levels: { list: [] },
    announcedGroups: { list: [] },
  })),
  updateFilterList: jest.fn(list => list),
}));

jest.mock('../../almLib/utils/price', () => ({
  canShowPriceFilter: jest.fn(() => false),
}));

jest.mock('../../almLib/utils/translationService', () => ({
  GetTranslation: jest.fn(key => key),
}));

jest.mock('../../almLib/common/APIService', () => ({
  __esModule: true,
  default: {
    registerServiceInstance: jest.fn(),
  },
}));

describe('ALMCustomHooks', () => {
  const mockConfig = {
    primeApiURL: 'https://api.example.com/',
  };

  const mockUser = {
    id: 'user123',
    user: {
      id: 'user123',
      account: {
        id: 'acc123',
        prlCriteria: {
          products: { enabled: false },
          roles: { enabled: false },
        },
        searchEnrolledChildLo: false,
      },
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue(mockConfig);
    mockGetALMUser.mockResolvedValue(mockUser);
    mockGetALMAttribute.mockReturnValue({});
    mockGetQueryParamsFromUrl.mockReturnValue({});
    mockStoreGetState.mockReturnValue({
      catalog: { selectedCatalogs: [] },
    });
    mockJsonApiParse.mockReturnValue({
      learningObjectList: [],
      links: {},
      meta: {},
    });
    mockRestAdapterGet.mockResolvedValue({});
    mockRestAdapterPost.mockResolvedValue({});
    mockRestAdapterDelete.mockResolvedValue({});
    mockRestAdapterAjax.mockResolvedValue({});
  });

  describe('Singleton Instance', () => {
    it('should export a singleton instance', () => {
      expect(ALMCustomHooksInstance).toBeDefined();
      expect(typeof ALMCustomHooksInstance).toBe('object');
    });

    it('should have primeApiURL property', () => {
      expect(ALMCustomHooksInstance.primeApiURL).toBeDefined();
    });
  });

  describe('getTraining', () => {
    it('should fetch training by ID', async () => {
      const trainingId = 'course:123';
      const params = { include: 'instances' };

      mockJsonApiParse.mockReturnValue({
        learningObject: { id: trainingId, name: 'Test Course' },
      });

      const result = await ALMCustomHooksInstance.getTraining(trainingId, params);

      expect(mockRestAdapterGet).toHaveBeenCalledWith(
        expect.objectContaining({
          url: `${mockConfig.primeApiURL}learningObjects/${trainingId}`,
          params: expect.objectContaining(params),
        })
      );
      expect(result).toEqual({ id: trainingId, name: 'Test Course' });
    });

    it('should add enforced fields to params', async () => {
      await ALMCustomHooksInstance.getTraining('course:123', {});

      expect(mockRestAdapterGet).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            'enforcedFields[learningObject]': expect.any(String),
          }),
        })
      );
    });

    it('should handle certification-specific fields', async () => {
      await ALMCustomHooksInstance.getTraining('certification:456', {});

      expect(mockRestAdapterGet).toHaveBeenCalledWith(
        expect.objectContaining({
          params: expect.objectContaining({
            'enforcedFields[learningObjectInstanceEnrollment]':
              expect.stringContaining('previousState'),
          }),
        })
      );
    });

    it('should handle API errors gracefully', async () => {
      mockRestAdapterGet.mockRejectedValue({ status: 400 });

      // Mock window.postMessage
      window.postMessage = jest.fn();

      try {
        await ALMCustomHooksInstance.getTraining('course:123', {});
      } catch (e) {
        // Expected to handle error
      }

      expect(window.postMessage).toHaveBeenCalledWith('almLoNotFound');
    });

    it('should propagate errors for personalized paths instead of swallowing them', async () => {
      mockRestAdapterGet.mockRejectedValue({ status: 403 });

      await expect(ALMCustomHooksInstance.getTraining('personalizedPath:123', {})).rejects.toEqual({
        status: 403,
      });
    });

    it('should send LoNotFound event and still propagate a 400 for personalized paths', async () => {
      mockRestAdapterGet.mockRejectedValue({ status: 400 });
      window.postMessage = jest.fn();

      await expect(ALMCustomHooksInstance.getTraining('personalizedPath:123', {})).rejects.toEqual({
        status: 400,
      });

      expect(window.postMessage).toHaveBeenCalledWith('almLoNotFound');
    });
  });

  describe('getTrainingInstanceSummary', () => {
    it('should fetch instance summary', async () => {
      const trainingId = 'course:123';
      const instanceId = 'inst456';

      await ALMCustomHooksInstance.getTrainingInstanceSummary(trainingId, instanceId);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}learningObjects/${trainingId}/instances/${instanceId}/summary`,
      });
    });

    it('should parse response', async () => {
      const mockSummary = { enrollmentCount: 10 };
      mockJsonApiParse.mockReturnValue(mockSummary);

      const result = await ALMCustomHooksInstance.getTrainingInstanceSummary(
        'course:123',
        'inst456'
      );

      expect(result).toEqual(mockSummary);
    });
  });

  describe('enrollToTraining', () => {
    it('should call enrollment endpoint', async () => {
      const params = { loId: 'course:123' };
      const headers = { 'X-Custom': 'header' };

      await ALMCustomHooksInstance.enrollToTraining(params, headers);

      expect(mockRestAdapterPost).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}enrollments`,
        method: 'POST',
        params,
        headers,
      });
    });

    it('should handle empty params and headers', async () => {
      await ALMCustomHooksInstance.enrollToTraining();

      expect(mockRestAdapterPost).toHaveBeenCalled();
    });
  });

  describe('unenrollFromTraining', () => {
    it('should call delete endpoint with enrollment ID', async () => {
      const enrollmentId = 'enroll123';

      await ALMCustomHooksInstance.unenrollFromTraining(enrollmentId);

      expect(mockRestAdapterDelete).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}enrollments/${enrollmentId}`,
        method: 'DELETE',
      });
    });

    it('should handle empty enrollment ID', async () => {
      await ALMCustomHooksInstance.unenrollFromTraining();

      expect(mockRestAdapterDelete).toHaveBeenCalledWith(
        expect.objectContaining({
          url: expect.stringContaining('enrollments/'),
        })
      );
    });
  });

  describe('enrollToPersonalizedPath', () => {
    it('should call POST /personalizedPaths/{id}/enrollment', async () => {
      const pathId = 'path123';

      await ALMCustomHooksInstance.enrollToPersonalizedPath(pathId);

      expect(mockRestAdapterPost).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}personalizedPaths/${pathId}/enrollment`,
        method: 'POST',
      });
    });

    it('should parse and return the response', async () => {
      const pathId = 'path123';
      const raw = { data: { id: 'enrollment1', type: 'learningObjectEnrollment' } };
      mockRestAdapterPost.mockResolvedValueOnce(raw);

      const result = await ALMCustomHooksInstance.enrollToPersonalizedPath(pathId);

      expect(mockJsonApiParse).toHaveBeenCalledWith(raw);
      expect(result).toBeDefined();
    });
  });

  describe('loadMore', () => {
    it('should fetch from provided URL', async () => {
      const url = 'https://api.example.com/next';

      await ALMCustomHooksInstance.loadMore(url);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({ url });
    });

    it('should parse response', async () => {
      const mockData = { learningObjectList: [{ id: 'course:1' }] };
      mockJsonApiParse.mockReturnValue(mockData);

      const result = await ALMCustomHooksInstance.loadMore('https://api.example.com/next');

      expect(result).toEqual(mockData);
    });
  });

  describe('getUsersBadges', () => {
    it('should fetch user badges', async () => {
      const userId = 'user123';
      const params = { 'page[limit]': 10 };

      mockJsonApiParse.mockReturnValue({
        userBadgeList: [{ id: 'badge1' }],
        links: { next: 'nextUrl' },
      });

      const result = await ALMCustomHooksInstance.getUsersBadges(userId, params);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}users/${userId}/userBadges`,
        params,
      });
      expect(result.badgeList).toHaveLength(1);
      expect(result.links.next).toBe('nextUrl');
    });

    it('should handle API errors gracefully', async () => {
      mockRestAdapterGet.mockRejectedValue(new Error('API Error'));

      const result = await ALMCustomHooksInstance.getUsersBadges('user123', {});

      expect(result.badgeList).toEqual([]);
      expect(result.links.next).toBe('');
    });
  });

  describe('loadMoreBadges', () => {
    it('should fetch from URL and parse', async () => {
      const url = 'https://api.example.com/badges/next';

      await ALMCustomHooksInstance.loadMoreBadges(url);

      expect(mockRestAdapterGet).toHaveBeenCalledWith({ url });
      expect(mockJsonApiParse).toHaveBeenCalled();
    });
  });

  describe('E-commerce Methods', () => {
    describe('addProductToCart', () => {
      it('should return error state', async () => {
        const result = await ALMCustomHooksInstance.addProductToCart('sku123');

        expect(result.error).toBe(true);
      });
    });

    describe('addProductToCartNative', () => {
      it('should add product to cart', async () => {
        const trainingId = 'course:123_inst456';
        mockGetSkuId.mockReturnValue('course:123:inst456');
        mockRestAdapterPost.mockResolvedValue('https://checkout.example.com');

        const result = await ALMCustomHooksInstance.addProductToCartNative(trainingId);

        expect(mockGetSkuId).toHaveBeenCalledWith(trainingId);
        expect(mockRestAdapterPost).toHaveBeenCalledWith(
          expect.objectContaining({
            url: `${mockConfig.primeApiURL}ecommerce/cart/items`,
            params: { skuId: 'course:123:inst456' },
          })
        );
        expect(result.redirectionUrl).toBe('https://checkout.example.com');
      });

      it('should handle errors', async () => {
        mockRestAdapterPost.mockRejectedValue(new Error('Cart error'));

        const result = await ALMCustomHooksInstance.addProductToCartNative('course:123_inst456');

        expect(result.redirectionUrl).toBe('');
        expect(result.error).toEqual(['']);
      });
    });

    describe('buyNowNative', () => {
      it('should create order', async () => {
        const trainingId = 'course:123_inst456';
        mockGetSkuId.mockReturnValue('course:123:inst456');
        mockRestAdapterPost.mockResolvedValue('https://checkout.example.com');

        const result = await ALMCustomHooksInstance.buyNowNative(trainingId);

        expect(mockRestAdapterPost).toHaveBeenCalledWith(
          expect.objectContaining({
            url: `${mockConfig.primeApiURL}ecommerce/orders`,
          })
        );
        expect(result.redirectionUrl).toBe('https://checkout.example.com');
      });

      it('should handle errors', async () => {
        mockRestAdapterPost.mockRejectedValue(new Error('Order error'));

        const result = await ALMCustomHooksInstance.buyNowNative('course:123_inst456');

        expect(result.redirectionUrl).toBe('');
        expect(result.error).toEqual(['']);
      });
    });
  });

  describe('Discussion Methods', () => {
    describe('getAllDiscussions', () => {
      it('should fetch discussions for training', async () => {
        const trainingId = 'course:123';
        const params = { 'page[limit]': 20 };

        await ALMCustomHooksInstance.getAllDiscussions(params, trainingId);

        expect(mockRestAdapterGet).toHaveBeenCalledWith({
          url: `${mockConfig.primeApiURL}learningObjects/${trainingId}/discussionPosts`,
          headers: { 'content-type': 'application/json' },
          params,
        });
      });

      it('should handle errors gracefully', async () => {
        const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
        mockRestAdapterGet.mockRejectedValue(new Error('Discussion error'));

        await ALMCustomHooksInstance.getAllDiscussions({}, 'course:123');

        expect(consoleSpy).toHaveBeenCalled();
        consoleSpy.mockRestore();
      });
    });

    describe('loadMoreDiscussion', () => {
      it('should fetch from URL', async () => {
        const url = 'https://api.example.com/discussions/next';

        await ALMCustomHooksInstance.loadMoreDiscussion(url);

        expect(mockRestAdapterGet).toHaveBeenCalledWith({
          url,
          headers: { 'content-type': 'application/json' },
        });
      });
    });

    describe('postDiscussion', () => {
      it('should post new discussion', async () => {
        const trainingId = 'course:123';
        const body = { content: 'Test discussion' };

        await ALMCustomHooksInstance.postDiscussion(trainingId, body);

        expect(mockRestAdapterPost).toHaveBeenCalledWith({
          url: `${mockConfig.primeApiURL}learningObjects/${trainingId}/discussionPosts?include=learner`,
          method: 'POST',
          body: JSON.stringify(body),
          headers: { 'content-type': 'application/json' },
        });
      });
    });

    describe('deleteDiscussion', () => {
      it('should delete discussion post', async () => {
        const loId = 'course:123';
        const discussionPostId = 'post456';

        await ALMCustomHooksInstance.deleteDiscussion(loId, discussionPostId);

        expect(mockRestAdapterDelete).toHaveBeenCalledWith({
          url: `${mockConfig.primeApiURL}learningObjects/${loId}/discussionPosts/${discussionPostId}`,
          method: 'DELETE',
          headers: { 'content-type': 'application/json' },
        });
      });
    });
  });

  describe('fetchCourseInstanceMapping', () => {
    it('should fetch instance mapping', async () => {
      const training = { id: 'course:123', name: 'Test' };
      const instanceId = 'inst456';

      await ALMCustomHooksInstance.fetchCourseInstanceMapping(training, instanceId);

      expect(mockRestAdapterAjax).toHaveBeenCalledWith({
        url: `${mockConfig.primeApiURL}learningObjects/${training.id}/instances/${instanceId}`,
        method: 'GET',
        headers: { 'content-type': 'application/json' },
        params: expect.any(Object),
      });
    });

    it('should return parsed response', async () => {
      const mockMapping = { instanceId: 'inst456' };
      mockJsonApiParse.mockReturnValue(mockMapping);
      mockRestAdapterAjax.mockResolvedValue({});

      const result = await ALMCustomHooksInstance.fetchCourseInstanceMapping(
        { id: 'course:123', name: 'Test' },
        'inst456'
      );

      expect(result).toEqual(mockMapping);
    });

    it('should handle errors', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      mockRestAdapterAjax.mockRejectedValue(new Error('Mapping error'));

      const result = await ALMCustomHooksInstance.fetchCourseInstanceMapping(
        { id: 'course:123', name: 'Test' },
        'inst456'
      );

      expect(result).toBeUndefined();
      consoleSpy.mockRestore();
    });
  });

  describe('getCatalogsByIds', () => {
    it('should fetch catalogs by IDs', async () => {
      const catalogIds = ['cat1', 'cat2', 'cat3'];
      mockJsonApiParse.mockReturnValue({
        catalogList: [
          { id: 'cat1', name: 'Catalog 1' },
          { id: 'cat2', name: 'Catalog 2' },
          { id: 'cat3', name: 'Catalog 3' },
        ],
      });

      const result = await ALMCustomHooksInstance.getCatalogsByIds(catalogIds);

      expect(mockRestAdapterGet).toHaveBeenCalled();
      expect(result).toHaveLength(3);
    });

    it('should chunk large ID lists', async () => {
      const catalogIds = Array.from({ length: 25 }, (_, i) => `cat${i}`);
      mockJsonApiParse.mockReturnValue({ catalogList: [] });

      await ALMCustomHooksInstance.getCatalogsByIds(catalogIds);

      // Should make 3 requests (10, 10, 5)
      expect(mockRestAdapterGet).toHaveBeenCalledTimes(3);
    });

    it('should return null for empty ID list', async () => {
      const result = await ALMCustomHooksInstance.getCatalogsByIds([]);

      expect(result).toBeNull();
    });

    it('should handle errors', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      mockRestAdapterGet.mockRejectedValue(new Error('Catalog error'));

      const result = await ALMCustomHooksInstance.getCatalogsByIds(['cat1']);

      expect(result).toBeNull();
      consoleSpy.mockRestore();
    });

    it('should deduplicate results', async () => {
      const catalogIds = ['cat1', 'cat2'];
      mockJsonApiParse.mockReturnValueOnce({
        catalogList: [
          { id: 'cat1', name: 'Catalog 1' },
          { id: 'cat1', name: 'Catalog 1 Duplicate' },
        ],
      });

      const result = await ALMCustomHooksInstance.getCatalogsByIds(catalogIds);

      expect(result).toHaveLength(1);
    });
  });

  describe('sendLoNotFoundEvent', () => {
    it('should post message to window', () => {
      window.postMessage = jest.fn();

      ALMCustomHooksInstance.sendLoNotFoundEvent();

      expect(window.postMessage).toHaveBeenCalledWith('almLoNotFound');
    });
  });
});
