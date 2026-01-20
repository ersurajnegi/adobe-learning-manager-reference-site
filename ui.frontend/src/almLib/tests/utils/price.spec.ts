/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/

// Mock dependencies
jest.mock('../../utils/global', () => ({
  getALMConfig: jest.fn(),
}));

import { getFormattedPrice, isCommerceEnabled, canShowPriceFilter } from '../../utils/price';
import { getALMConfig } from '../../utils/global';
import { PrimeAccount } from '../../models';
import { ADOBE_COMMERCE } from '../../utils/constants';

describe('price.ts utility functions', () => {
  const mockGetALMConfig = getALMConfig as jest.MockedFunction<typeof getALMConfig>;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ========== getFormattedPrice ==========

  describe('getFormattedPrice', () => {
    it('should format whole numbers without decimals', () => {
      expect(getFormattedPrice(100)).toBe('$100');
      expect(getFormattedPrice(50)).toBe('$50');
      expect(getFormattedPrice(1000)).toBe('$1,000');
    });

    it('should format decimal numbers with 2 decimal places', () => {
      expect(getFormattedPrice(99.99)).toBe('$99.99');
      expect(getFormattedPrice(19.50)).toBe('$19.50');
      expect(getFormattedPrice(1234.56)).toBe('$1,234.56');
    });

    it('should format zero correctly', () => {
      expect(getFormattedPrice(0)).toBe('$0');
    });

    it('should format prices with single decimal place', () => {
      expect(getFormattedPrice(10.5)).toBe('$10.50');
      expect(getFormattedPrice(99.9)).toBe('$99.90');
    });

    it('should format large whole numbers with thousand separators', () => {
      expect(getFormattedPrice(1000)).toBe('$1,000');
      expect(getFormattedPrice(10000)).toBe('$10,000');
      expect(getFormattedPrice(100000)).toBe('$100,000');
      expect(getFormattedPrice(1000000)).toBe('$1,000,000');
    });

    it('should format large decimal numbers with thousand separators', () => {
      expect(getFormattedPrice(1000.99)).toBe('$1,000.99');
      expect(getFormattedPrice(10000.50)).toBe('$10,000.50');
      expect(getFormattedPrice(123456.78)).toBe('$123,456.78');
    });

    it('should handle very small decimal values', () => {
      expect(getFormattedPrice(0.01)).toBe('$0.01');
      expect(getFormattedPrice(0.99)).toBe('$0.99');
      expect(getFormattedPrice(1.01)).toBe('$1.01');
    });

    it('should format prices with multiple decimal places (rounds to 2)', () => {
      expect(getFormattedPrice(10.999)).toBe('$11.00');
      expect(getFormattedPrice(19.995)).toBe('$20.00');
      expect(getFormattedPrice(9.994)).toBe('$9.99');
    });

    it('should handle negative prices', () => {
      expect(getFormattedPrice(-10)).toBe('-$10');
      expect(getFormattedPrice(-99.99)).toBe('-$99.99');
    });

    it('should format fractional cents correctly', () => {
      // JavaScript floating point
      expect(getFormattedPrice(10.1)).toBe('$10.10');
      expect(getFormattedPrice(10.2)).toBe('$10.20');
    });

    it('should handle edge case: very large numbers', () => {
      expect(getFormattedPrice(999999999)).toBe('$999,999,999');
      expect(getFormattedPrice(999999999.99)).toBe('$999,999,999.99');
    });

    it('should distinguish between whole and decimal numbers correctly', () => {
      // 100.0 should be treated as whole number (no decimals)
      expect(getFormattedPrice(100.0)).toBe('$100');
      
      // 100.1 should show decimals
      expect(getFormattedPrice(100.1)).toBe('$100.10');
    });

    it('should handle JavaScript floating point edge cases', () => {
      // 0.1 + 0.2 = 0.30000000000000004 in JavaScript
      const result = getFormattedPrice(0.1 + 0.2);
      expect(result).toBe('$0.30');
    });
  });

  // ========== isCommerceEnabled ==========

  describe('isCommerceEnabled', () => {
    it('should return true when usageType is ADOBE_COMMERCE', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const result = isCommerceEnabled();
      expect(result).toBe(true);
      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should return false when usageType is not ADOBE_COMMERCE', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const result = isCommerceEnabled();
      expect(result).toBe(false);
    });

    it('should return false when usageType is aem-es', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-es',
      } as any);

      const result = isCommerceEnabled();
      expect(result).toBe(false);
    });

    it('should return false when usageType is undefined', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: undefined,
      } as any);

      const result = isCommerceEnabled();
      expect(result).toBe(false);
    });

    it('should return false when usageType is null', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: null,
      } as any);

      const result = isCommerceEnabled();
      expect(result).toBe(false);
    });

    it('should call getALMConfig each time', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      isCommerceEnabled();
      isCommerceEnabled();

      expect(mockGetALMConfig).toHaveBeenCalledTimes(2);
    });
  });

  // ========== canShowPriceFilter ==========

  describe('canShowPriceFilter', () => {
    it('should return true when commerce is enabled', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const account = {
        enableECommerce: false,
      } as PrimeAccount;

      const result = canShowPriceFilter(account);
      expect(result).toBe(true);
    });

    it('should return true when account has enableECommerce true', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account = {
        enableECommerce: true,
      } as PrimeAccount;

      const result = canShowPriceFilter(account);
      expect(result).toBe(true);
    });

    it('should return true when both commerce enabled and account ecommerce enabled', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const account = {
        enableECommerce: true,
      } as PrimeAccount;

      const result = canShowPriceFilter(account);
      expect(result).toBe(true);
    });

    it('should return false when neither commerce nor account ecommerce is enabled', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account = {
        enableECommerce: false,
      } as PrimeAccount;

      const result = canShowPriceFilter(account);
      expect(result).toBe(false);
    });

    it('should return false when account enableECommerce is undefined', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account = {
        enableECommerce: undefined,
      } as any;

      const result = canShowPriceFilter(account);
      // JavaScript: false || undefined = undefined (falsy)
      expect(result).toBeFalsy();
    });

    it('should use OR logic (returns true if either condition is true)', () => {
      // Test case 1: commerce enabled, account disabled
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const account1 = {
        enableECommerce: false,
      } as PrimeAccount;

      expect(canShowPriceFilter(account1)).toBe(true);

      // Test case 2: commerce disabled, account enabled
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account2 = {
        enableECommerce: true,
      } as PrimeAccount;

      expect(canShowPriceFilter(account2)).toBe(true);
    });

    it('should handle account with null enableECommerce', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account = {
        enableECommerce: null,
      } as any;

      const result = canShowPriceFilter(account);
      // JavaScript: false || null = null (falsy)
      expect(result).toBeFalsy();
    });

    it('should prioritize commerce enabled over account setting', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      // Even if account explicitly disables, commerce being enabled should return true
      const account = {
        enableECommerce: false,
      } as PrimeAccount;

      const result = canShowPriceFilter(account);
      expect(result).toBe(true);
    });
  });

  // ========== Integration Tests ==========

  describe('Integration Tests', () => {
    it('should format price and check commerce status together', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const price = 99.99;
      const formattedPrice = getFormattedPrice(price);
      const commerceEnabled = isCommerceEnabled();

      expect(formattedPrice).toBe('$99.99');
      expect(commerceEnabled).toBe(true);
    });

    it('should determine if price filter can be shown based on configuration', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const account = {
        enableECommerce: true,
      } as PrimeAccount;

      const canShow = canShowPriceFilter(account);
      expect(canShow).toBe(true);

      // If we can show price filter, we should be able to format prices
      const formattedPrice = getFormattedPrice(49.99);
      expect(formattedPrice).toBe('$49.99');
    });

    it('should handle complete pricing workflow', () => {
      // Setup: Commerce enabled environment
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const account = {
        enableECommerce: true,
      } as PrimeAccount;

      // Check if we can show prices
      const canShowPrices = canShowPriceFilter(account);
      expect(canShowPrices).toBe(true);

      // Format various prices
      const prices = [0, 9.99, 49, 99.99, 1000];
      const formatted = prices.map(getFormattedPrice);

      expect(formatted).toEqual([
        '$0',
        '$9.99',
        '$49',
        '$99.99',
        '$1,000'
      ]);
    });

    it('should handle non-commerce environment gracefully', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      const account = {
        enableECommerce: false,
      } as PrimeAccount;

      // Cannot show price filter
      expect(canShowPriceFilter(account)).toBe(false);
      expect(isCommerceEnabled()).toBe(false);

      // But can still format prices (for internal use)
      expect(getFormattedPrice(100)).toBe('$100');
    });
  });

  // ========== Edge Cases ==========

  describe('Edge Cases', () => {
    it('should handle getFormattedPrice with NaN', () => {
      const result = getFormattedPrice(NaN);
      expect(result).toBe('$NaN'); // Intl.NumberFormat returns '$NaN' for NaN input
    });

    it('should handle getFormattedPrice with Infinity', () => {
      const result = getFormattedPrice(Infinity);
      expect(result).toBe('$∞'); // Intl.NumberFormat returns '$∞'
    });

    it('should handle getFormattedPrice with -Infinity', () => {
      const result = getFormattedPrice(-Infinity);
      expect(result).toBe('-$∞'); // Intl.NumberFormat returns '-$∞'
    });

    it('should format very small positive prices', () => {
      expect(getFormattedPrice(0.001)).toBe('$0.00');
      expect(getFormattedPrice(0.005)).toBe('$0.01'); // Rounds up
    });

    it('should handle price exactly at threshold (1.0)', () => {
      expect(getFormattedPrice(1.0)).toBe('$1');
      expect(getFormattedPrice(1.00)).toBe('$1');
    });

    it('should handle fractional prices close to whole numbers', () => {
      expect(getFormattedPrice(99.999)).toBe('$100.00'); // Rounds to 100
      expect(getFormattedPrice(99.99)).toBe('$99.99'); // Exact
      expect(getFormattedPrice(99.991)).toBe('$99.99'); // Rounds down
    });

    it('should handle getALMConfig returning null or undefined', () => {
      mockGetALMConfig.mockReturnValue(null as any);

      expect(() => isCommerceEnabled()).toThrow();
    });

    it('should handle account parameter variations', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: 'aem-sites',
      } as any);

      // Empty account object
      const emptyAccount = {} as PrimeAccount;
      expect(canShowPriceFilter(emptyAccount)).toBeFalsy(); // false || undefined

      // Account with only enableECommerce
      const minimalAccount = { enableECommerce: true } as PrimeAccount;
      expect(canShowPriceFilter(minimalAccount)).toBe(true);
    });

    it('should handle rapid successive calls', () => {
      mockGetALMConfig.mockReturnValue({
        usageType: ADOBE_COMMERCE,
      } as any);

      const results = Array(100).fill(0).map(() => isCommerceEnabled());
      expect(results.every(r => r === true)).toBe(true);
      expect(mockGetALMConfig).toHaveBeenCalledTimes(100);
    });
  });

  // ========== Currency Formatting Specifics ==========

  describe('Currency Formatting Specifics', () => {
    it('should use USD currency', () => {
      const formatted = getFormattedPrice(100);
      expect(formatted).toContain('$');
      expect(formatted).toMatch(/^\$[\d,]+$/); // Dollar sign at start
    });

    it('should use en-US locale formatting', () => {
      // en-US uses comma for thousands
      expect(getFormattedPrice(1000)).toBe('$1,000');
      expect(getFormattedPrice(1000000)).toBe('$1,000,000');
      
      // en-US uses period for decimals
      expect(getFormattedPrice(10.50)).toBe('$10.50');
    });

    it('should handle rounding according to standard rules', () => {
      // Standard rounding
      expect(getFormattedPrice(0.125)).toBe('$0.13'); // Rounds up
      expect(getFormattedPrice(0.135)).toBe('$0.14'); // Rounds up
      expect(getFormattedPrice(0.124)).toBe('$0.12'); // Rounds down
    });

    it('should maintain precision for financial calculations', () => {
      // Test that common financial calculations format correctly
      const subtotal = 49.99;
      const tax = subtotal * 0.1; // 4.999
      const total = subtotal + tax;

      expect(getFormattedPrice(subtotal)).toBe('$49.99');
      expect(getFormattedPrice(tax)).toBe('$5.00'); // Rounds to 5.00
      expect(getFormattedPrice(total)).toBe('$54.99');
    });
  });
});

