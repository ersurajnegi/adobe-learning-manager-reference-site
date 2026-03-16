jest.mock('@almLib/utils/global', () => ({
  getALMConfig: jest.fn(),
}));
jest.mock('@almLib/utils/constants', () => ({
  ADOBE_COMMERCE: 'aem-commerce',
}));

import { getFormattedPrice, isCommerceEnabled, canShowPriceFilter } from '@almLib/utils/price';
import { getALMConfig } from '@almLib/utils/global';

describe('price', () => {
  beforeEach(() => {
    (getALMConfig as jest.Mock).mockClear();
    (getALMConfig as jest.Mock).mockReturnValue({ usageType: 'aem-commerce' });
  });

  it('getFormattedPrice', () => {
    expect(getFormattedPrice(100)).toBe('$100');
    expect(getFormattedPrice(99.99)).toBe('$99.99');
    expect(getFormattedPrice(0)).toBe('$0');
  });

  it('isCommerceEnabled', () => {
    expect(isCommerceEnabled()).toBe(true);
    
    (getALMConfig as jest.Mock).mockReturnValue({ usageType: 'other' });
    expect(isCommerceEnabled()).toBe(false);
  });

  it('canShowPriceFilter', () => {
    (getALMConfig as jest.Mock).mockReturnValue({ usageType: 'aem-commerce' });
    expect(canShowPriceFilter({} as any)).toBe(true);
    
    (getALMConfig as jest.Mock).mockReturnValue({ usageType: 'other' });
    expect(canShowPriceFilter({ enableECommerce: true } as any)).toBe(true);
    expect(canShowPriceFilter({ enableECommerce: false } as any)).toBe(false);
  });
});

