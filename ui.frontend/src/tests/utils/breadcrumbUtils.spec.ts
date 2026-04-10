const mockStorage = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
};

jest.mock('@almLib/utils/global', () => ({
  getALMObject: jest.fn(),
}));
jest.mock('@almLib/utils/catalog', () => ({
  splitStringIntoArray: jest.fn(),
}));
jest.mock('@almLib/utils/constants', () => ({
  CURRENT_BREADCRUMB_PATH: 'current',
  PREVIOUS_BREADCRUMB_PATH: 'previous',
}));

import {
  getBreadcrumbPath,
  pushToBreadcrumbPath,
  popFromBreadcrumbPath,
  clearBreadcrumbPathDetails,
  restorePreviousBreadcrumbPath,
} from '@almLib/utils/breadcrumbUtils';
import { getALMObject } from '@almLib/utils/global';
import { splitStringIntoArray } from '@almLib/utils/catalog';

describe('breadcrumbUtils', () => {
  beforeEach(() => {
    mockStorage.getItem.mockClear();
    mockStorage.setItem.mockClear();
    mockStorage.removeItem.mockClear();
    mockStorage.getItem.mockReturnValue(null);
    (getALMObject as jest.Mock).mockReturnValue({ storage: mockStorage });
    (splitStringIntoArray as jest.Mock).mockImplementation(
      (s: string, sep: string) => s?.split(sep) || []
    );
  });

  it('getBreadcrumbPath', () => {
    const result = getBreadcrumbPath();
    expect(mockStorage.getItem).toHaveBeenCalled();
    expect(result).toEqual({ parentPath: [], currentTrainingId: '' });
  });

  it('pushToBreadcrumbPath', () => {
    mockStorage.getItem.mockReturnValue({ parentPath: [], currentTrainingId: '' });
    pushToBreadcrumbPath('path1', 'id1');
    expect(mockStorage.setItem).toHaveBeenCalled();
  });

  it('popFromBreadcrumbPath', () => {
    mockStorage.getItem.mockReturnValue({
      parentPath: ['id1::url1', 'id2::url2'],
      currentTrainingId: 'id3',
    });
    popFromBreadcrumbPath('id2');
    expect(mockStorage.setItem).toHaveBeenCalled();
  });

  it('clearBreadcrumbPathDetails', () => {
    mockStorage.getItem.mockReturnValue({ parentPath: ['path1'], currentTrainingId: 'oldId' });
    clearBreadcrumbPathDetails('newId');
    expect(mockStorage.setItem).toHaveBeenCalled();
  });

  it('restorePreviousBreadcrumbPath', () => {
    mockStorage.getItem.mockReturnValueOnce({ parentPath: [], currentTrainingId: 'id1' });
    restorePreviousBreadcrumbPath();
    expect(mockStorage.setItem).toHaveBeenCalled();
  });
});
