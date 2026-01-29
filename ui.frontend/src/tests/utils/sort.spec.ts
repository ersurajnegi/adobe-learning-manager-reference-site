jest.mock('@almLib/utils/catalog', () => ({
  getSearchOrCatalog: jest.fn(() => 'catalog'),
  isMyLearningPage: jest.fn(() => false),
}));
jest.mock('@almLib/utils/global', () => ({
  getALMConfig: jest.fn(() => ({ effectivenessDataConfig: '' })),
  getQueryParamsFromUrl: jest.fn(() => ({})),
}));
jest.mock('@almLib/utils/translationService', () => ({
  GetTranslation: jest.fn(k => k),
}));

import { allSortOptions, getAvailableSortOptions } from '@almLib/utils/sort';
import { GetTranslation } from '@almLib/utils/translationService';
import { getSearchOrCatalog, isMyLearningPage } from '@almLib/utils/catalog';

describe('sort', () => {
  beforeEach(() => {
    (getSearchOrCatalog as jest.Mock).mockReturnValue('catalog');
    (isMyLearningPage as jest.Mock).mockReturnValue(false);
    (GetTranslation as jest.Mock).mockClear();
    (GetTranslation as jest.Mock).mockImplementation((k: string) => k);
  });

  it('allSortOptions', () => {
    const options = allSortOptions(GetTranslation);
    expect(Array.isArray(options)).toBe(true);
    expect(options.length).toBeGreaterThan(0);
  });

  it('getAvailableSortOptions', () => {
    const account = {
      prlCriteria: { enabled: false },
      recommendationAccountType: '',
      learnerLayout: '',
    } as any;
    const result = getAvailableSortOptions(account, GetTranslation);
    expect(result).toBeDefined();
    expect(result.availableSortOptions).toBeDefined();
    expect(Array.isArray(result.availableSortOptions)).toBe(true);
    expect(result.defaultOption).toBeDefined();
  });
});

