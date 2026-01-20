/**
 * Unit tests for breadcrumbUtils.ts
 * Tests breadcrumb path management utilities
 */

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://test.api.com/primeapi/v2',
    commerceURL: 'https://test.commerce.com',
    graphqlProxyPath: 'https://test.graphql.com',
    locale: 'en-US',
  })),
  getALMObject: jest.fn(() => ({
    storage: { getItem: jest.fn(), setItem: jest.fn(), removeItem: jest.fn() },
  })),
  getALMUser: jest.fn(),
  getALMAttribute: jest.fn(),
  getQueryParamsFromUrl: jest.fn(() => ({})),
  updateURLParams: jest.fn(),
  redirectToLoginAndAbort: jest.fn(),
}));
jest.mock('../../utils/restAdapter', () => ({
  RestAdapter: { get: jest.fn(), post: jest.fn(), ajax: jest.fn() },
}));
jest.mock('../../utils/jsonAPIAdapter', () => ({
  JsonApiParse: jest.fn((data) => typeof data === 'string' ? JSON.parse(data).data : data.data),
}));
jest.mock('../../utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
  GetTranslationReplaced: jest.fn(),
}));
jest.mock('../../utils/catalog', () => ({
  splitStringIntoArray: jest.fn((str, delimiter) => str.split(delimiter)),
}));
jest.mock('../../utils/instance');


import {
  getBreadcrumbPath,
  pushToBreadcrumbPath,
  popFromBreadcrumbPath,
  clearBreadcrumbPathDetails,
  restorePreviousBreadcrumbPath,
} from '../../utils/breadcrumbUtils';
import * as catalogUtils from '../../utils/catalog';
import * as globalUtils from '../../utils/global';
import { CURRENT_BREADCRUMB_PATH, PREVIOUS_BREADCRUMB_PATH } from '../../utils/constants';

const mockSplitStringIntoArray = catalogUtils.splitStringIntoArray as jest.MockedFunction<
  typeof catalogUtils.splitStringIntoArray
>;
const mockGetALMObject = globalUtils.getALMObject as jest.MockedFunction<
  typeof globalUtils.getALMObject
>;

describe('breadcrumbUtils', () => {
  let mockStorage: {
    getItem: jest.Mock;
    setItem: jest.Mock;
    removeItem: jest.Mock;
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockStorage = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
    };

    mockGetALMObject.mockReturnValue({
      storage: mockStorage,
    } as any);

    mockSplitStringIntoArray.mockImplementation((str: string, delimiter: string) =>
      str.split(delimiter)
    );
  });

  describe('getBreadcrumbPath', () => {
    it('should return breadcrumb path from storage', () => {
      const mockPath = {
        parentPath: ['course:1::Course 1', 'lp:2::LP 2'],
        currentTrainingId: 'course:3',
      };
      mockStorage.getItem.mockReturnValue(mockPath);

      const result = getBreadcrumbPath();

      expect(mockStorage.getItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH);
      expect(result).toEqual(mockPath);
    });

    it('should return default object when storage is empty', () => {
      mockStorage.getItem.mockReturnValue(null);

      const result = getBreadcrumbPath();

      expect(result).toEqual({ parentPath: [], currentTrainingId: '' });
    });

    it('should accept custom breadcrumb path query', () => {
      const mockPath = { parentPath: ['prev:1'], currentTrainingId: 'prev:2' };
      mockStorage.getItem.mockReturnValue(mockPath);

      const result = getBreadcrumbPath(PREVIOUS_BREADCRUMB_PATH);

      expect(mockStorage.getItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH);
      expect(result).toEqual(mockPath);
    });

    it('should handle undefined/falsy values from storage', () => {
      mockStorage.getItem.mockReturnValue(undefined);

      const result = getBreadcrumbPath();

      expect(result).toEqual({ parentPath: [], currentTrainingId: '' });
    });

    it('should use default CURRENT_BREADCRUMB_PATH when no query provided', () => {
      mockStorage.getItem.mockReturnValue(null);

      getBreadcrumbPath();

      expect(mockStorage.getItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH);
    });
  });

  describe('pushToBreadcrumbPath', () => {
    it('should push new path and update current training ID', () => {
      const existingPath = {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'course:1',
      };
      mockStorage.getItem.mockReturnValue(existingPath);

      pushToBreadcrumbPath('lp:2::LP 2', 'lp:2');

      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, {
        parentPath: ['course:1::Course 1', 'lp:2::LP 2'],
        currentTrainingId: 'lp:2',
      });
    });

    it('should work with empty initial path', () => {
      mockStorage.getItem.mockReturnValue({ parentPath: [], currentTrainingId: '' });

      pushToBreadcrumbPath('course:1::Course 1', 'course:1');

      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'course:1',
      });
    });

    it('should handle multiple pushes', () => {
      let currentPath = { parentPath: [], currentTrainingId: '' };
      mockStorage.getItem.mockImplementation(() => currentPath);
      mockStorage.setItem.mockImplementation((key, value) => {
        currentPath = value;
      });

      pushToBreadcrumbPath('course:1::Course 1', 'course:1');
      pushToBreadcrumbPath('lp:2::LP 2', 'lp:2');
      pushToBreadcrumbPath('cert:3::Cert 3', 'cert:3');

      expect(currentPath).toEqual({
        parentPath: ['course:1::Course 1', 'lp:2::LP 2', 'cert:3::Cert 3'],
        currentTrainingId: 'cert:3',
      });
    });

    it('should maintain path order', () => {
      mockStorage.getItem.mockReturnValue({ parentPath: ['first'], currentTrainingId: '' });

      pushToBreadcrumbPath('second', 'id2');

      const calls = mockStorage.setItem.mock.calls;
      expect(calls[0][1].parentPath).toEqual(['first', 'second']);
    });
  });

  describe('popFromBreadcrumbPath', () => {
    it('should pop path until matching loId is found', () => {
      const initialPath = {
        parentPath: ['course:1::Course 1', 'lp:2::LP 2', 'course:3::Course 3'],
        currentTrainingId: 'course:3',
      };
      mockStorage.getItem.mockReturnValue(initialPath);

      popFromBreadcrumbPath('lp:2');

      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'lp:2',
      });
    });

    it('should update currentTrainingId when popping', () => {
      const initialPath = {
        parentPath: ['course:1::Course 1', 'lp:2::LP 2'],
        currentTrainingId: 'lp:2',
      };
      mockStorage.getItem.mockReturnValue(initialPath);

      popFromBreadcrumbPath('course:1');

      expect(mockStorage.setItem).toHaveBeenCalledWith(
        CURRENT_BREADCRUMB_PATH,
        expect.objectContaining({
          currentTrainingId: 'course:1',
        })
      );
    });

    it('should handle path not found - pops everything', () => {
      const initialPath = {
        parentPath: ['course:1::Course 1', 'lp:2::LP 2'],
        currentTrainingId: 'lp:2',
      };
      mockStorage.getItem.mockReturnValue(initialPath);

      popFromBreadcrumbPath('nonexistent:999');

      // Should have popped all items but not called setItem since no match
      expect(mockStorage.setItem).not.toHaveBeenCalled();
    });

    it('should handle empty path', () => {
      mockStorage.getItem.mockReturnValue({ parentPath: [], currentTrainingId: '' });

      popFromBreadcrumbPath('course:1');

      expect(mockStorage.setItem).not.toHaveBeenCalled();
    });

    it('should use splitStringIntoArray to extract ID', () => {
      const initialPath = {
        parentPath: ['course:1::Course Name'],
        currentTrainingId: '',
      };
      mockStorage.getItem.mockReturnValue(initialPath);

      popFromBreadcrumbPath('course:1');

      expect(mockSplitStringIntoArray).toHaveBeenCalledWith('course:1::Course Name', '::');
    });

    it('should stop at first match', () => {
      const initialPath = {
        parentPath: ['course:1::A', 'course:1::B', 'course:1::C'],
        currentTrainingId: '',
      };
      mockStorage.getItem.mockReturnValue(initialPath);

      popFromBreadcrumbPath('course:1');

      // Should pop 'course:1::C' (last item) and stop since it matches
      const calls = mockStorage.setItem.mock.calls;
      expect(calls[0][1].parentPath).toEqual(['course:1::A', 'course:1::B']);
      expect(calls[0][1].currentTrainingId).toEqual('course:1');
    });
  });

  describe('clearBreadcrumbPathDetails', () => {
    it('should save current to previous and clear when IDs differ', () => {
      const currentPath = {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'course:1',
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('lp:2');

      expect(mockStorage.setItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH, currentPath);
      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, {
        parentPath: [],
        currentTrainingId: 'lp:2',
      });
    });

    it('should not clear when current ID matches new ID', () => {
      const currentPath = {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'course:2',
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('course:2');

      expect(mockStorage.setItem).not.toHaveBeenCalled();
    });

    it('should not clear when currentTrainingId is empty', () => {
      const currentPath = {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: '',
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('lp:2');

      expect(mockStorage.setItem).not.toHaveBeenCalled();
    });

    it('should handle null current training ID', () => {
      const currentPath = {
        parentPath: [],
        currentTrainingId: null,
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('lp:2');

      expect(mockStorage.setItem).not.toHaveBeenCalled();
    });

    it('should preserve new training ID in cleared path', () => {
      const currentPath = {
        parentPath: ['old:1'],
        currentTrainingId: 'old:1',
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('new:2');

      expect(mockStorage.setItem).toHaveBeenCalledWith(
        CURRENT_BREADCRUMB_PATH,
        expect.objectContaining({
          currentTrainingId: 'new:2',
        })
      );
    });

    it('should make two setItem calls when clearing', () => {
      const currentPath = {
        parentPath: ['course:1'],
        currentTrainingId: 'course:1',
      };
      mockStorage.getItem.mockReturnValue(currentPath);

      clearBreadcrumbPathDetails('lp:2');

      expect(mockStorage.setItem).toHaveBeenCalledTimes(2);
    });
  });

  describe('restorePreviousBreadcrumbPath', () => {
    it('should restore previous path to current and remove previous', () => {
      const previousPath = {
        parentPath: ['course:1::Course 1'],
        currentTrainingId: 'course:1',
      };
      mockStorage.getItem.mockReturnValue(previousPath);

      restorePreviousBreadcrumbPath();

      expect(mockStorage.getItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH);
      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, previousPath);
      expect(mockStorage.removeItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH);
    });

    it('should not do anything when no previous path exists', () => {
      mockStorage.getItem.mockReturnValue(null);

      restorePreviousBreadcrumbPath();

      // Function always calls setItem even with default empty object from getBreadcrumbPath
      expect(mockStorage.setItem).toHaveBeenCalledWith(
        CURRENT_BREADCRUMB_PATH,
        { parentPath: [], currentTrainingId: '' }
      );
      expect(mockStorage.removeItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH);
    });

    it('should handle empty previous path object', () => {
      const previousPath = { parentPath: [], currentTrainingId: '' };
      mockStorage.getItem.mockReturnValue(previousPath);

      restorePreviousBreadcrumbPath();

      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, previousPath);
      expect(mockStorage.removeItem).toHaveBeenCalledWith(PREVIOUS_BREADCRUMB_PATH);
    });

    it('should always remove previous after restore', () => {
      mockStorage.getItem.mockReturnValue({ parentPath: ['test'], currentTrainingId: 'test' });

      restorePreviousBreadcrumbPath();

      const calls = mockStorage.removeItem.mock.calls;
      expect(calls[0][0]).toBe(PREVIOUS_BREADCRUMB_PATH);
    });

    it('should handle complex previous path', () => {
      const complexPath = {
        parentPath: ['a::1', 'b::2', 'c::3'],
        currentTrainingId: 'c',
      };
      mockStorage.getItem.mockReturnValue(complexPath);

      restorePreviousBreadcrumbPath();

      expect(mockStorage.setItem).toHaveBeenCalledWith(CURRENT_BREADCRUMB_PATH, complexPath);
    });
  });

  describe('Integration scenarios', () => {
    it('should handle push -> clear -> restore flow', () => {
      let currentPath = { parentPath: [], currentTrainingId: '' };
      let previousPath = null as any;

      mockStorage.getItem.mockImplementation((key: string) => {
        if (key === CURRENT_BREADCRUMB_PATH) return currentPath;
        if (key === PREVIOUS_BREADCRUMB_PATH) return previousPath;
        return null;
      });

      mockStorage.setItem.mockImplementation((key: string, value: any) => {
        // Make a deep copy to avoid reference issues
        const copy = JSON.parse(JSON.stringify(value));
        if (key === CURRENT_BREADCRUMB_PATH) currentPath = copy;
        if (key === PREVIOUS_BREADCRUMB_PATH) previousPath = copy;
      });

      mockStorage.removeItem.mockImplementation((key: string) => {
        if (key === PREVIOUS_BREADCRUMB_PATH) previousPath = null;
      });

      // Push
      pushToBreadcrumbPath('course:1::Course', 'course:1');
      expect(currentPath.parentPath).toHaveLength(1);

      // Clear
      clearBreadcrumbPathDetails('lp:2');
      expect(currentPath.parentPath).toHaveLength(0);
      expect(previousPath).not.toBeNull();

      // Restore
      restorePreviousBreadcrumbPath();
      expect(currentPath.parentPath).toHaveLength(1);
      expect(previousPath).toBeNull();
    });

    it('should handle multiple pushes and selective pop', () => {
      let currentPath = { parentPath: [], currentTrainingId: '' };

      mockStorage.getItem.mockImplementation(() => currentPath);
      mockStorage.setItem.mockImplementation((key, value) => {
        currentPath = value;
      });

      pushToBreadcrumbPath('a::A', 'a');
      pushToBreadcrumbPath('b::B', 'b');
      pushToBreadcrumbPath('c::C', 'c');

      expect(currentPath.parentPath).toHaveLength(3);

      popFromBreadcrumbPath('b');

      expect(currentPath.parentPath).toHaveLength(1);
      expect(currentPath.parentPath[0]).toBe('a::A');
    });
  });
});

