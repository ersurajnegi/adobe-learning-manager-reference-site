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

import {
  ONE_SEC,
  ONE_MIN,
  ONE_HOUR,
  ONE_DAY,
  msToDays,
  msToHours,
  isAfter,
  add,
  diffBetweenDates,
} from '../../../utils/widgets/dates';

describe('dates.ts utility functions', () => {
  // ========== Constants ==========

  describe('Time Constants', () => {
    it('should have correct ONE_SEC value', () => {
      expect(ONE_SEC).toBe(1000);
    });

    it('should have correct ONE_MIN value (60 seconds)', () => {
      expect(ONE_MIN).toBe(60 * 1000);
      expect(ONE_MIN).toBe(60000);
    });

    it('should have correct ONE_HOUR value (60 minutes)', () => {
      expect(ONE_HOUR).toBe(60 * 60 * 1000);
      expect(ONE_HOUR).toBe(3600000);
    });

    it('should have correct ONE_DAY value (24 hours)', () => {
      expect(ONE_DAY).toBe(24 * 60 * 60 * 1000);
      expect(ONE_DAY).toBe(86400000);
    });

    it('should have correct relationship between constants', () => {
      expect(ONE_MIN).toBe(60 * ONE_SEC);
      expect(ONE_HOUR).toBe(60 * ONE_MIN);
      expect(ONE_DAY).toBe(24 * ONE_HOUR);
    });
  });

  // ========== msToDays ==========

  describe('msToDays', () => {
    it('should convert milliseconds to days', () => {
      expect(msToDays(ONE_DAY)).toBe(1);
      expect(msToDays(2 * ONE_DAY)).toBe(2);
      expect(msToDays(7 * ONE_DAY)).toBe(7);
    });

    it('should floor the result', () => {
      // 1.5 days should return 1
      expect(msToDays(ONE_DAY + ONE_HOUR * 12)).toBe(1);
      // 1.9 days should return 1
      expect(msToDays(ONE_DAY + ONE_HOUR * 22)).toBe(1);
    });

    it('should handle zero milliseconds', () => {
      expect(msToDays(0)).toBe(0);
    });

    it('should handle partial days', () => {
      // 12 hours = 0.5 days, should floor to 0
      expect(msToDays(ONE_HOUR * 12)).toBe(0);
      // 23 hours = 0.958 days, should floor to 0
      expect(msToDays(ONE_HOUR * 23)).toBe(0);
    });

    it('should handle large numbers', () => {
      expect(msToDays(30 * ONE_DAY)).toBe(30);
      expect(msToDays(365 * ONE_DAY)).toBe(365);
    });

    it('should handle negative milliseconds', () => {
      expect(msToDays(-ONE_DAY)).toBe(-1);
      expect(msToDays(-2 * ONE_DAY)).toBe(-2);
    });
  });

  // ========== msToHours ==========

  describe('msToHours', () => {
    it('should convert milliseconds to hours', () => {
      expect(msToHours(ONE_HOUR)).toBe(1);
      expect(msToHours(2 * ONE_HOUR)).toBe(2);
      expect(msToHours(24 * ONE_HOUR)).toBe(24);
    });

    it('should floor the result', () => {
      // 1.5 hours should return 1
      expect(msToHours(ONE_HOUR + ONE_MIN * 30)).toBe(1);
      // 1.9 hours should return 1
      expect(msToHours(ONE_HOUR + ONE_MIN * 54)).toBe(1);
    });

    it('should handle zero milliseconds', () => {
      expect(msToHours(0)).toBe(0);
    });

    it('should handle partial hours', () => {
      // 30 minutes = 0.5 hours, should floor to 0
      expect(msToHours(ONE_MIN * 30)).toBe(0);
      // 59 minutes = 0.983 hours, should floor to 0
      expect(msToHours(ONE_MIN * 59)).toBe(0);
    });

    it('should handle large numbers', () => {
      expect(msToHours(48 * ONE_HOUR)).toBe(48);
      expect(msToHours(100 * ONE_HOUR)).toBe(100);
    });

    it('should handle negative milliseconds', () => {
      expect(msToHours(-ONE_HOUR)).toBe(-1);
      expect(msToHours(-5 * ONE_HOUR)).toBe(-5);
    });

    it('should convert days to hours correctly', () => {
      expect(msToHours(ONE_DAY)).toBe(24);
      expect(msToHours(2 * ONE_DAY)).toBe(48);
    });
  });

  // ========== isAfter ==========

  describe('isAfter', () => {
    const baseDate = new Date('2024-01-15T12:00:00Z');
    const laterDate = new Date('2024-01-16T12:00:00Z');
    const earlierDate = new Date('2024-01-14T12:00:00Z');

    it('should return true when date1 is after date2 (Date objects)', () => {
      expect(isAfter(laterDate, baseDate)).toBe(true);
    });

    it('should return false when date1 is before date2 (Date objects)', () => {
      expect(isAfter(earlierDate, baseDate)).toBe(false);
    });

    it('should return false when dates are equal (Date objects)', () => {
      expect(isAfter(baseDate, baseDate)).toBe(false);
    });

    it('should work with string dates', () => {
      expect(isAfter('2024-01-16T12:00:00Z', '2024-01-15T12:00:00Z')).toBe(true);
      expect(isAfter('2024-01-14T12:00:00Z', '2024-01-15T12:00:00Z')).toBe(false);
    });

    it('should work with timestamp numbers', () => {
      const baseTimestamp = baseDate.getTime();
      const laterTimestamp = laterDate.getTime();
      const earlierTimestamp = earlierDate.getTime();

      expect(isAfter(laterTimestamp, baseTimestamp)).toBe(true);
      expect(isAfter(earlierTimestamp, baseTimestamp)).toBe(false);
    });

    it('should work with mixed types', () => {
      expect(isAfter(laterDate, '2024-01-15T12:00:00Z')).toBe(true);
      expect(isAfter('2024-01-16T12:00:00Z', baseDate)).toBe(true);
      expect(isAfter(laterDate.getTime(), baseDate)).toBe(true);
    });

    it('should handle millisecond precision', () => {
      const date1 = new Date('2024-01-15T12:00:00.001Z'); // 1ms later
      const date2 = new Date('2024-01-15T12:00:00.000Z');

      expect(isAfter(date1, date2)).toBe(true);
      expect(isAfter(date2, date1)).toBe(false);
    });

    it('should handle same date different times', () => {
      const morning = new Date('2024-01-15T08:00:00Z');
      const afternoon = new Date('2024-01-15T14:00:00Z');

      expect(isAfter(afternoon, morning)).toBe(true);
      expect(isAfter(morning, afternoon)).toBe(false);
    });
  });

  // ========== add ==========

  describe('add', () => {
    const baseDate = new Date('2024-01-15T12:00:00Z');
    const baseDateStr = '2024-01-15T12:00:00Z';

    it('should add milliseconds to date (no unit)', () => {
      const result = add(baseDate, ONE_HOUR);
      const expected = new Date('2024-01-15T13:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should add days to date (unit: "d")', () => {
      const result = add(baseDate, 1, 'd');
      const expected = new Date('2024-01-16T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should add multiple days to date (unit: "d")', () => {
      const result = add(baseDate, 7, 'd');
      const expected = new Date('2024-01-22T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should work with string dates', () => {
      const result = add(baseDateStr, 2, 'd');
      const expected = new Date('2024-01-17T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should work with timestamp numbers', () => {
      const result = add(baseDate.getTime(), 3, 'd');
      const expected = new Date('2024-01-18T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should handle negative values to subtract time', () => {
      const result = add(baseDate, -1, 'd');
      const expected = new Date('2024-01-14T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should handle zero addition', () => {
      const result = add(baseDate, 0, 'd');
      expect(result.getTime()).toBe(baseDate.getTime());
    });

    it('should add hours directly as milliseconds', () => {
      const result = add(baseDate, 5 * ONE_HOUR);
      const expected = new Date('2024-01-15T17:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should add minutes directly as milliseconds', () => {
      const result = add(baseDate, 30 * ONE_MIN);
      const expected = new Date('2024-01-15T12:30:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should return a new Date object', () => {
      const result = add(baseDate, 1, 'd');
      expect(result).toBeInstanceOf(Date);
      expect(result).not.toBe(baseDate); // Should be a new object
    });

    it('should handle month boundaries when adding days', () => {
      const endOfMonth = new Date('2024-01-31T12:00:00Z');
      const result = add(endOfMonth, 1, 'd');
      const expected = new Date('2024-02-01T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });

    it('should handle year boundaries when adding days', () => {
      const endOfYear = new Date('2024-12-31T12:00:00Z');
      const result = add(endOfYear, 1, 'd');
      const expected = new Date('2025-01-01T12:00:00Z');
      expect(result.getTime()).toBe(expected.getTime());
    });
  });

  // ========== diffBetweenDates ==========

  describe('diffBetweenDates', () => {
    const date1 = new Date('2024-01-15T12:00:00Z');
    const date2 = new Date('2024-01-16T12:00:00Z'); // 1 day later
    const date3 = new Date('2024-01-15T18:00:00Z'); // 6 hours later

    describe('Default unit (milliseconds)', () => {
      it('should return difference in milliseconds by default', () => {
        const result = diffBetweenDates(date1, date2);
        expect(result).toBe(ONE_DAY);
      });

      it('should work with string dates', () => {
        const result = diffBetweenDates('2024-01-15T12:00:00Z', '2024-01-16T12:00:00Z');
        expect(result).toBe(ONE_DAY);
      });

      it('should work with timestamp numbers', () => {
        const result = diffBetweenDates(date1.getTime(), date2.getTime());
        expect(result).toBe(ONE_DAY);
      });

      it('should handle negative differences (date2 before date1)', () => {
        const result = diffBetweenDates(date2, date1);
        expect(result).toBe(-ONE_DAY);
      });

      it('should return zero for same dates', () => {
        const result = diffBetweenDates(date1, date1);
        expect(result).toBe(0);
      });
    });

    describe('Hours unit ("h")', () => {
      it('should return difference in hours', () => {
        const result = diffBetweenDates(date1, date2, 'h');
        expect(result).toBe(24);
      });

      it('should handle partial hours (floors result)', () => {
        const result = diffBetweenDates(date1, date3, 'h'); // 6 hours difference
        expect(result).toBe(6);
      });

      it('should floor fractional hours', () => {
        const date1h30m = new Date('2024-01-15T12:00:00Z');
        const date2h31m = new Date('2024-01-15T13:30:00Z');
        const result = diffBetweenDates(date1h30m, date2h31m, 'h');
        expect(result).toBe(1); // 1.5 hours floors to 1
      });

      it('should handle negative differences in hours', () => {
        const result = diffBetweenDates(date3, date1, 'h');
        expect(result).toBe(-6);
      });

      it('should handle multi-day differences in hours', () => {
        const result = diffBetweenDates(date1, new Date('2024-01-18T12:00:00Z'), 'h');
        expect(result).toBe(72); // 3 days = 72 hours
      });
    });

    describe('Days unit ("d")', () => {
      it('should return difference in days', () => {
        const result = diffBetweenDates(date1, date2, 'd');
        expect(result).toBe(1);
      });

      it('should handle multi-day differences', () => {
        const date7DaysLater = new Date('2024-01-22T12:00:00Z');
        const result = diffBetweenDates(date1, date7DaysLater, 'd');
        expect(result).toBe(7);
      });

      it('should floor fractional days', () => {
        const date1AndHalf = new Date('2024-01-16T18:00:00Z'); // 1.25 days later
        const result = diffBetweenDates(date1, date1AndHalf, 'd');
        expect(result).toBe(1); // 1.25 days floors to 1
      });

      it('should handle partial days (less than 24 hours)', () => {
        const result = diffBetweenDates(date1, date3, 'd'); // 6 hours difference
        expect(result).toBe(0); // Less than 1 day floors to 0
      });

      it('should handle negative differences in days', () => {
        const result = diffBetweenDates(date2, date1, 'd');
        expect(result).toBe(-1);
      });
    });

    describe('Edge Cases', () => {
      it('should work with mixed date types', () => {
        const result = diffBetweenDates(date1, '2024-01-16T12:00:00Z', 'h');
        expect(result).toBe(24);
      });

      it('should handle daylight saving time boundaries', () => {
        // DST transitions don't affect UTC-based calculations
        const beforeDST = new Date('2024-03-09T12:00:00Z');
        const afterDST = new Date('2024-03-11T12:00:00Z');
        const result = diffBetweenDates(beforeDST, afterDST, 'd');
        expect(result).toBe(2);
      });

      it('should handle leap year February', () => {
        const feb28 = new Date('2024-02-28T12:00:00Z');
        const mar01 = new Date('2024-03-01T12:00:00Z');
        const result = diffBetweenDates(feb28, mar01, 'd');
        expect(result).toBe(2); // 2024 is a leap year, so Feb has 29 days
      });

      it('should handle month boundaries', () => {
        const jan31 = new Date('2024-01-31T12:00:00Z');
        const feb01 = new Date('2024-02-01T12:00:00Z');
        const result = diffBetweenDates(jan31, feb01, 'd');
        expect(result).toBe(1);
      });

      it('should handle year boundaries', () => {
        const dec31 = new Date('2024-12-31T12:00:00Z');
        const jan01 = new Date('2025-01-01T12:00:00Z');
        const result = diffBetweenDates(dec31, jan01, 'd');
        expect(result).toBe(1);
      });

      it('should handle very small differences', () => {
        const date1ms = new Date('2024-01-15T12:00:00.000Z');
        const date2ms = new Date('2024-01-15T12:00:00.001Z');
        const result = diffBetweenDates(date1ms, date2ms);
        expect(result).toBe(1); // 1 millisecond
      });

      it('should handle large time spans', () => {
        const start = new Date('2020-01-01T00:00:00Z');
        const end = new Date('2024-01-01T00:00:00Z');
        const result = diffBetweenDates(start, end, 'd');
        expect(result).toBe(1461); // 4 years including leap year (365*4 + 1)
      });
    });
  });

  // ========== Integration Tests ==========

  describe('Integration Tests', () => {
    it('should chain operations: add days then check if after', () => {
      const baseDate = new Date('2024-01-15T12:00:00Z');
      const futureDate = add(baseDate, 7, 'd');

      expect(isAfter(futureDate, baseDate)).toBe(true);
      expect(isAfter(baseDate, futureDate)).toBe(false);
    });

    it('should calculate round-trip: add then diff', () => {
      const baseDate = new Date('2024-01-15T12:00:00Z');
      const daysToAdd = 5;
      const futureDate = add(baseDate, daysToAdd, 'd');
      const diff = diffBetweenDates(baseDate, futureDate, 'd');

      expect(diff).toBe(daysToAdd);
    });

    it('should convert units consistently', () => {
      const hours = 48;
      const days = 2;

      expect(msToHours(days * ONE_DAY)).toBe(hours);
      expect(msToDays(hours * ONE_HOUR)).toBe(days);
    });

    it('should handle complex date arithmetic', () => {
      const startDate = new Date('2024-01-01T00:00:00Z');

      // Add 10 days
      const after10Days = add(startDate, 10, 'd');

      // Add 240 hours (10 days)
      const after240Hours = add(startDate, 240 * ONE_HOUR);

      // Both should be the same
      expect(after10Days.getTime()).toBe(after240Hours.getTime());

      // Difference should be 10 days
      const diff = diffBetweenDates(startDate, after10Days, 'd');
      expect(diff).toBe(10);
    });

    it('should handle date comparisons across different units', () => {
      const date1 = new Date('2024-01-15T12:00:00Z');
      const date2 = add(date1, 25, 'd'); // Add 25 days

      const diffInMs = diffBetweenDates(date1, date2);
      const diffInHours = diffBetweenDates(date1, date2, 'h');
      const diffInDays = diffBetweenDates(date1, date2, 'd');

      expect(diffInMs).toBe(25 * ONE_DAY);
      expect(diffInHours).toBe(25 * 24);
      expect(diffInDays).toBe(25);
    });
  });
});

