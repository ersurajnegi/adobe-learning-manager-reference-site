/**
 * Unit Tests for AkamaiCustomHooks
 * Focused test suite for Akamai CDN hooks functionality
 */

import AkamaiCustomHooksInstance from '../../almLib/common/AkamaiCustomHooks';

// Mock dependencies
const mockGetALMConfig = jest.fn();
const mockIsUserLoggedIn = jest.fn();
const mockJsonApiParse = jest.fn();
const mockRestAdapterGet = jest.fn();
const mockALMCustomHooksGetTraining = jest.fn();

jest.mock('../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  isUserLoggedIn: () => mockIsUserLoggedIn(),
}));

jest.mock('../../almLib/utils/jsonAPIAdapter', () => ({
  JsonApiParse: (response) => mockJsonApiParse(response),
}));

jest.mock('../../almLib/utils/restAdapter', () => ({
  RestAdapter: {
    get: (params) => mockRestAdapterGet(params),
  },
}));

jest.mock('../../almLib/common/ALMCustomHooks', () => ({
  __esModule: true,
  default: {
    getTraining: (id, params) => mockALMCustomHooksGetTraining(id, params),
  },
}));

describe('AkamaiCustomHooks', () => {
  const mockConfig = {
    primeCdnTrainingBaseEndpoint: 'https://cdn.example.com/training',
    esBaseUrl: 'https://es.example.com',
    almCdnBaseUrl: 'https://cdn.alm.example.com',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue(mockConfig);
    mockIsUserLoggedIn.mockReturnValue(false);
    mockJsonApiParse.mockReturnValue({ learningObject: { id: 'course:123' } });
    mockRestAdapterGet.mockResolvedValue({ data: {} });
    mockALMCustomHooksGetTraining.mockResolvedValue({ id: 'course:123' });
    
    // Reset singleton instance config to default mockConfig
    AkamaiCustomHooksInstance.setConfigUrls();
  });

  describe('Singleton Instance', () => {
    it('should export a singleton instance', () => {
      expect(AkamaiCustomHooksInstance).toBeDefined();
      expect(typeof AkamaiCustomHooksInstance).toBe('object');
    });

    it('should have getTraining method', () => {
      expect(typeof AkamaiCustomHooksInstance.getTraining).toBe('function');
    });

    it('should have setConfigUrls method', () => {
      expect(typeof AkamaiCustomHooksInstance.setConfigUrls).toBe('function');
    });
  });

  describe('Configuration Properties', () => {
    it('should initialize with config values', () => {
      expect(AkamaiCustomHooksInstance.primeCdnTrainingBaseEndpoint).toBeDefined();
      expect(AkamaiCustomHooksInstance.esBaseUrl).toBeDefined();
      expect(AkamaiCustomHooksInstance.almCdnBaseUrl).toBeDefined();
    });

    it('should have almConfig property', () => {
      expect(AkamaiCustomHooksInstance.almConfig).toBeDefined();
    });
  });

  describe('setConfigUrls', () => {
    it('should update config URLs', () => {
      const newConfig = {
        primeCdnTrainingBaseEndpoint: 'https://new-cdn.example.com/training',
        esBaseUrl: 'https://new-es.example.com',
        almCdnBaseUrl: 'https://new-cdn.alm.example.com',
      };
      
      mockGetALMConfig.mockReturnValue(newConfig);
      
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should refresh almConfig property', () => {
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(AkamaiCustomHooksInstance.almConfig).toBeDefined();
    });

    it('should refresh primeCdnTrainingBaseEndpoint', () => {
      const newConfig = {
        ...mockConfig,
        primeCdnTrainingBaseEndpoint: 'https://updated.com/training',
      };
      
      mockGetALMConfig.mockReturnValue(newConfig);
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(AkamaiCustomHooksInstance.primeCdnTrainingBaseEndpoint).toBe('https://updated.com/training');
    });

    it('should refresh esBaseUrl', () => {
      const newConfig = {
        ...mockConfig,
        esBaseUrl: 'https://updated-es.com',
      };
      
      mockGetALMConfig.mockReturnValue(newConfig);
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(AkamaiCustomHooksInstance.esBaseUrl).toBe('https://updated-es.com');
    });

    it('should refresh almCdnBaseUrl', () => {
      const newConfig = {
        ...mockConfig,
        almCdnBaseUrl: 'https://updated-cdn.com',
      };
      
      mockGetALMConfig.mockReturnValue(newConfig);
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(AkamaiCustomHooksInstance.almCdnBaseUrl).toBe('https://updated-cdn.com');
    });
  });

  describe('getTraining - Logged In User', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(true);
    });

    it('should delegate to ALMCustomHooksInstance when user is logged in', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockALMCustomHooksGetTraining).toHaveBeenCalledWith('course:123', {});
    });

    it('should pass params to ALMCustomHooksInstance', async () => {
      const params = { include: 'enrollment' };
      
      await AkamaiCustomHooksInstance.getTraining('course:123', params);
      
      expect(mockALMCustomHooksGetTraining).toHaveBeenCalledWith('course:123', params);
    });

    it('should return result from ALMCustomHooksInstance', async () => {
      const mockTraining = { id: 'course:123', name: 'Test Course' };
      mockALMCustomHooksGetTraining.mockResolvedValue(mockTraining);
      
      const result = await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(result).toEqual(mockTraining);
    });

    it('should not call RestAdapter when logged in', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockRestAdapterGet).not.toHaveBeenCalled();
    });

    it('should check user login status', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockIsUserLoggedIn).toHaveBeenCalled();
    });
  });

  describe('getTraining - Non-Logged In User', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(false);
    });

    it('should fetch from CDN when user is not logged in', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockRestAdapterGet).toHaveBeenCalled();
    });

    it('should convert training ID to path', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toContain('course/123');
    });

    it('should use almCdnBaseUrl for CDN request', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toContain(mockConfig.almCdnBaseUrl);
    });

    it('should request JSON file from CDN', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toContain('.json');
    });

    it('should parse CDN response with JsonApiParse', async () => {
      const mockResponse = { data: { type: 'learningObject' } };
      mockRestAdapterGet.mockResolvedValue(mockResponse);
      
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockJsonApiParse).toHaveBeenCalledWith(mockResponse);
    });

    it('should return learningObject from parsed response', async () => {
      const mockLearningObject = { id: 'course:123', name: 'CDN Course' };
      mockJsonApiParse.mockReturnValue({ learningObject: mockLearningObject });
      
      const result = await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(result).toEqual(mockLearningObject);
    });

    it('should not call ALMCustomHooksInstance when not logged in', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(mockALMCustomHooksGetTraining).not.toHaveBeenCalled();
    });
  });

  describe('getTraining - ID Conversion', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(false);
    });

    it('should replace colon with slash in training ID', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toBe(`${mockConfig.almCdnBaseUrl}/course/123.json`);
    });

    it('should handle certification IDs', async () => {
      await AkamaiCustomHooksInstance.getTraining('certification:456');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toBe(`${mockConfig.almCdnBaseUrl}/certification/456.json`);
    });

    it('should handle learning program IDs', async () => {
      await AkamaiCustomHooksInstance.getTraining('learningProgram:789');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toBe(`${mockConfig.almCdnBaseUrl}/learningProgram/789.json`);
    });

    it('should handle job aid IDs', async () => {
      await AkamaiCustomHooksInstance.getTraining('jobAid:999');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toBe(`${mockConfig.almCdnBaseUrl}/jobAid/999.json`);
    });
  });

  describe('getTraining - Parameters', () => {
    beforeEach(() => {
      mockIsUserLoggedIn.mockReturnValue(false);
    });

    it('should use empty object as default params', async () => {
      await AkamaiCustomHooksInstance.getTraining('course:123');
      
      // CDN call doesn't use params, but verifies default behavior
      expect(mockRestAdapterGet).toHaveBeenCalled();
    });

    it('should ignore params for CDN requests', async () => {
      const params = { include: 'enrollment', fields: 'name' };
      
      await AkamaiCustomHooksInstance.getTraining('course:123', params);
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).not.toContain('include');
      expect(call.url).not.toContain('fields');
    });
  });

  describe('Error Handling', () => {
    it('should propagate errors from ALMCustomHooksInstance', async () => {
      mockIsUserLoggedIn.mockReturnValue(true);
      const error = new Error('Network error');
      mockALMCustomHooksGetTraining.mockRejectedValue(error);
      
      await expect(
        AkamaiCustomHooksInstance.getTraining('course:123')
      ).rejects.toThrow('Network error');
    });

    it('should propagate errors from RestAdapter', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      const error = new Error('CDN error');
      mockRestAdapterGet.mockRejectedValue(error);
      
      await expect(
        AkamaiCustomHooksInstance.getTraining('course:123')
      ).rejects.toThrow('CDN error');
    });

    it('should handle JsonApiParse errors', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      mockJsonApiParse.mockImplementation(() => {
        throw new Error('Parse error');
      });
      
      await expect(
        AkamaiCustomHooksInstance.getTraining('course:123')
      ).rejects.toThrow('Parse error');
    });
  });

  describe('Edge Cases', () => {
    it('should handle training ID with multiple colons', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      
      await AkamaiCustomHooksInstance.getTraining('course:123:456');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      // Only first colon is replaced
      expect(call.url).toContain('course/123:456');
    });

    it('should handle empty params object', async () => {
      mockIsUserLoggedIn.mockReturnValue(true);
      
      await AkamaiCustomHooksInstance.getTraining('course:123', {});
      
      expect(mockALMCustomHooksGetTraining).toHaveBeenCalledWith('course:123', {});
    });

    it('should handle training ID without colon', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      
      await AkamaiCustomHooksInstance.getTraining('course123');
      
      const call = mockRestAdapterGet.mock.calls[0][0];
      expect(call.url).toBe(`${mockConfig.almCdnBaseUrl}/course123.json`);
    });

    it('should handle null/undefined config values gracefully', async () => {
      mockGetALMConfig.mockReturnValue({
        primeCdnTrainingBaseEndpoint: undefined,
        esBaseUrl: null,
        almCdnBaseUrl: '',
      });
      
      AkamaiCustomHooksInstance.setConfigUrls();
      
      expect(AkamaiCustomHooksInstance.almCdnBaseUrl).toBe('');
    });
  });

  describe('Async Behavior', () => {
    it('should return a Promise', () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      
      const result = AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(result).toBeInstanceOf(Promise);
    });

    it('should handle async ALMCustomHooksInstance calls', async () => {
      mockIsUserLoggedIn.mockReturnValue(true);
      
      const promise = AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(promise).toBeInstanceOf(Promise);
      await promise;
      
      expect(mockALMCustomHooksGetTraining).toHaveBeenCalled();
    });

    it('should handle async RestAdapter calls', async () => {
      mockIsUserLoggedIn.mockReturnValue(false);
      
      const promise = AkamaiCustomHooksInstance.getTraining('course:123');
      
      expect(promise).toBeInstanceOf(Promise);
      await promise;
      
      expect(mockRestAdapterGet).toHaveBeenCalled();
    });
  });
});

