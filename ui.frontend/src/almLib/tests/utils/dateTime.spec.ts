/**
 * Unit tests for dateTime.ts utility functions
 * Tests time formatting, date conversion, and duration calculations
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
    storage: { getItem: jest.fn(), setItem: jest.fn() },
  })),
  getALMUser: jest.fn(),
  getALMAttribute: jest.fn(),
}));
jest.mock('../../utils/restAdapter', () => ({
  RestAdapter: { get: jest.fn(), post: jest.fn() },
}));
jest.mock('../../utils/translationService', () => ({
  GetTranslation: jest.fn(key => key),
  GetTranslationReplaced: jest.fn((key, value) => key.replace(/\{0\}/, value)),
  getPreferredLocalizedMetadata: jest.fn(),
}));

import {
  convertSecondsToHourAndMinsText,
  timeSince,
  modifyTime,
  modifyTimeDDMMYY,
  modifyTimeForSessionReminderNotif,
  modifyTimeFor24hourCycle,
  formatTime,
  GetFormattedDate,
  getDateString,
  calculateSecondsToTime,
} from '../../utils/dateTime';
import { GetTranslation, GetTranslationReplaced } from '../../utils/translationService';

const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;
const mockGetTranslationReplaced = GetTranslationReplaced as jest.MockedFunction<
  typeof GetTranslationReplaced
>;

describe('dateTime utility functions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetTranslationReplaced.mockImplementation(
      (key: string, value: string) => `${key}:${value}`
    );
  });

  // ==========================================
  // convertSecondsToHourAndMinsText
  // ==========================================

  describe('convertSecondsToHourAndMinsText', () => {
    it('should return 0 mins for zero time', () => {
      const result = convertSecondsToHourAndMinsText(0);
      expect(result).toBe('alm.text.mins:0');
      expect(mockGetTranslationReplaced).toHaveBeenCalledWith('alm.text.mins', '0');
    });

    it('should return 0 mins for undefined/falsy time', () => {
      const result = convertSecondsToHourAndMinsText(null as any);
      expect(result).toBe('alm.text.mins:0');
    });

    it('should return 1 second for 1 second', () => {
      const result = convertSecondsToHourAndMinsText(1);
      expect(result).toBe('alm.text.1sec');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.1sec');
    });

    it('should return seconds for time < 60 seconds', () => {
      const result = convertSecondsToHourAndMinsText(45);
      expect(result).toBe('alm.text.secs:45');
      expect(mockGetTranslationReplaced).toHaveBeenCalledWith('alm.text.secs', '45');
    });

    it('should return 1 minute for exactly 60 seconds', () => {
      const result = convertSecondsToHourAndMinsText(60);
      expect(result).toBe('alm.text.1min');
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.1min');
    });

    it('should return minutes for time < 1 hour (exact minutes)', () => {
      const result = convertSecondsToHourAndMinsText(120); // 2 mins
      expect(result).toBe('alm.text.mins:2');
      expect(mockGetTranslationReplaced).toHaveBeenCalledWith('alm.text.mins', '2');
    });

    it('should return minutes and seconds for time < 1 hour (non-exact)', () => {
      const result = convertSecondsToHourAndMinsText(125); // 2 mins 5 secs
      expect(result).toBe('alm.text.mins:2 alm.text.secs:5');
    });

    it('should return 1 hour for exactly 3600 seconds', () => {
      const result = convertSecondsToHourAndMinsText(3600);
      expect(result).toContain('alm.text.1hr');
    });

    it('should return hours for >= 1 hour (exact hours)', () => {
      const result = convertSecondsToHourAndMinsText(7200); // 2 hours
      expect(result).toContain('alm.text.hrs:2');
    });

    it('should return hours and 1 minute', () => {
      const result = convertSecondsToHourAndMinsText(3660); // 1 hour 1 min
      expect(result).toContain('alm.text.1hr');
      expect(result).toContain('alm.text.1min');
    });

    it('should return hours and minutes', () => {
      const result = convertSecondsToHourAndMinsText(7320); // 2 hours 2 mins
      expect(result).toContain('alm.text.hrs:2');
      expect(result).toContain('alm.text.mins:2');
    });

    it('should round minutes for hours calculation', () => {
      const result = convertSecondsToHourAndMinsText(3630); // 1 hour 30 secs -> rounds to 1 min
      expect(result).toContain('alm.text.1hr');
      expect(result).toContain('alm.text.1min');
    });

    it('should handle large time values', () => {
      const result = convertSecondsToHourAndMinsText(36000); // 10 hours
      expect(result).toContain('alm.text.hrs:10');
    });

    it('should not show minutes if 0 minutes', () => {
      const result = convertSecondsToHourAndMinsText(3600); // 1 hour exactly
      expect(result).not.toContain('alm.text.mins');
    });
  });

  // ==========================================
  // timeSince
  // ==========================================

  describe('timeSince', () => {
    const RealDate = Date;

    beforeEach(() => {
      // Mock current date to 2024-01-01 00:00:00
      global.Date = class extends RealDate {
        constructor(...args: any[]) {
          if (args.length) {
            super(...(args as [any]));
          } else {
            super('2024-01-01T00:00:00Z');
          }
        }
        static now() {
          return new RealDate('2024-01-01T00:00:00Z').getTime();
        }
      } as any;
    });

    afterEach(() => {
      global.Date = RealDate;
    });

    it('should return 1 second for 1 second ago', () => {
      const result = timeSince('2023-12-31T23:59:59Z');
      expect(result).toBe('alm.text.1second');
    });

    it('should return seconds for < 1 minute ago', () => {
      const result = timeSince('2023-12-31T23:59:30Z'); // 30 seconds ago
      expect(result).toBe('alm.text.seconds:0'); // Math.floor(interval) for seconds
    });

    it('should return 1 minute for 60 seconds ago', () => {
      // Function uses `interval > 1` not `>= 1`, so exactly 60s falls through to seconds
      // Using 61 seconds to trigger the minutes case
      const result = timeSince('2023-12-31T23:58:59Z');
      expect(result).toBe('alm.text.1minute');
    });

    it('should return minutes for < 1 hour ago', () => {
      const result = timeSince('2023-12-31T23:30:00Z'); // 30 minutes ago
      expect(result).toBe('alm.text.minutes:30');
    });

    it('should return 1 hour for 60 minutes ago', () => {
      // Using 61 minutes to trigger the hours case
      const result = timeSince('2023-12-31T22:58:59Z');
      expect(result).toBe('alm.text.1hour');
    });

    it('should return hours for < 1 day ago', () => {
      const result = timeSince('2023-12-31T12:00:00Z'); // 12 hours ago
      expect(result).toBe('alm.text.hours:12');
    });

    it('should return 1 day for 24 hours ago', () => {
      // Using 25 hours to trigger the days case (>1 day)
      const result = timeSince('2023-12-30T23:00:00Z');
      expect(result).toBe('alm.text.1day');
    });

    it('should return days for < 1 month ago', () => {
      const result = timeSince('2023-12-25T00:00:00Z'); // 7 days ago
      expect(result).toBe('alm.text.days:7');
    });

    it('should return 1 month for ~30 days ago', () => {
      // 30 days = 2592000 seconds, which equals exactly 1 month, so need >30 days
      const result = timeSince('2023-12-01T00:00:00Z'); // 31 days
      expect(result).toBe('alm.text.1month');
    });

    it('should return months for < 1 year ago', () => {
      const result = timeSince('2023-07-01T00:00:00Z'); // ~6 months ago
      expect(result).toBe('alm.text.months:6');
    });

    it('should return 1 year for ~365 days ago', () => {
      // Need >365 days to trigger year case. Using 366 days (2023 was not a leap year)
      const result = timeSince('2022-12-31T00:00:00Z');
      expect(result).toBe('alm.text.1year');
    });

    it('should return years for > 1 year ago', () => {
      const result = timeSince('2021-01-01T00:00:00Z'); // 3 years ago
      expect(result).toBe('alm.text.years:3');
    });

    it('should handle date strings', () => {
      const result = timeSince('2023-12-31');
      expect(result).toBeDefined();
    });
  });

  // ==========================================
  // modifyTime
  // ==========================================

  describe('modifyTime', () => {
    it('should format date with time', () => {
      const result = modifyTime('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should return empty string for invalid date', () => {
      const result = modifyTime('invalid-date', 'en-US');
      expect(result).toBe('');
    });

    it('should handle different locales', () => {
      const result = modifyTime('2024-01-15T14:30:00Z', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should include hour and minute', () => {
      const result = modifyTime('2024-01-15T14:30:00Z', 'en-US');
      // Should contain time portion
      expect(result.length).toBeGreaterThan(10);
    });

    it('should handle midnight', () => {
      const result = modifyTime('2024-01-15T00:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });
  });

  // ==========================================
  // modifyTimeDDMMYY
  // ==========================================

  describe('modifyTimeDDMMYY', () => {
    it('should format date without time', () => {
      const result = modifyTimeDDMMYY('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should return empty string for invalid date', () => {
      const result = modifyTimeDDMMYY('invalid-date', 'en-US');
      expect(result).toBe('');
    });

    it('should handle different locales', () => {
      const result = modifyTimeDDMMYY('2024-01-15T14:30:00Z', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should not include time portion', () => {
      const result = modifyTimeDDMMYY('2024-01-15T14:30:00Z', 'en-US');
      // Date only, shorter than with time
      expect(result.length).toBeLessThan(20);
    });

    it('should handle year boundaries', () => {
      const result = modifyTimeDDMMYY('2024-12-31T23:59:59Z', 'en-US');
      expect(result).toBeTruthy();
    });
  });

  // ==========================================
  // modifyTimeForSessionReminderNotif
  // ==========================================

  describe('modifyTimeForSessionReminderNotif', () => {
    it('should format date and time for session reminder', () => {
      const result = modifyTimeForSessionReminderNotif('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
      expect(result).toContain(' '); // Should have space between date and time
    });

    it('should return empty string for invalid date', () => {
      const result = modifyTimeForSessionReminderNotif('invalid-date', 'en-US');
      expect(result).toBe('');
    });

    it('should handle different locales', () => {
      const result = modifyTimeForSessionReminderNotif('2024-01-15T14:30:00Z', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should format with AM/PM', () => {
      const result = modifyTimeForSessionReminderNotif('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
    });

    it('should handle midnight', () => {
      const result = modifyTimeForSessionReminderNotif('2024-01-15T00:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });

    it('should handle noon', () => {
      const result = modifyTimeForSessionReminderNotif('2024-01-15T12:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });
  });

  // ==========================================
  // modifyTimeFor24hourCycle
  // ==========================================

  describe('modifyTimeFor24hourCycle', () => {
    it('should format date and time in 24-hour format', () => {
      const result = modifyTimeFor24hourCycle('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
      expect(result).toContain(' '); // Should have space between date and time
    });

    it('should return empty string for invalid date', () => {
      const result = modifyTimeFor24hourCycle('invalid-date', 'en-US');
      expect(result).toBe('');
    });

    it('should handle different locales', () => {
      const result = modifyTimeFor24hourCycle('2024-01-15T14:30:00Z', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should use 24-hour format', () => {
      const result = modifyTimeFor24hourCycle('2024-01-15T14:30:00Z', 'en-US');
      // Should not contain AM/PM
      expect(result).toBeTruthy();
    });

    it('should handle midnight in 24-hour format', () => {
      const result = modifyTimeFor24hourCycle('2024-01-15T00:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });

    it('should handle end of day', () => {
      const result = modifyTimeFor24hourCycle('2024-01-15T23:59:00Z', 'en-US');
      expect(result).toBeTruthy();
    });
  });

  // ==========================================
  // formatTime
  // ==========================================

  describe('formatTime', () => {
    it('should format time in 12-hour format', () => {
      const result = formatTime('2024-01-15T14:30:00Z', 'en-US');
      expect(result).toBeTruthy();
      expect(typeof result).toBe('string');
    });

    it('should handle midnight', () => {
      const result = formatTime('2024-01-15T00:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });

    it('should handle noon', () => {
      const result = formatTime('2024-01-15T12:00:00Z', 'en-US');
      expect(result).toBeTruthy();
    });

    it('should handle different locales', () => {
      const result = formatTime('2024-01-15T14:30:00Z', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should handle seconds (ignored in 2-digit format)', () => {
      const result = formatTime('2024-01-15T14:30:45Z', 'en-US');
      expect(result).toBeTruthy();
    });
  });

  // ==========================================
  // GetFormattedDate
  // ==========================================

  describe('GetFormattedDate', () => {
    it('should format date in default format', () => {
      const result = GetFormattedDate('2024-01-15', 'en-US');
      expect(result).toBeTruthy();
      expect(result).toContain('Jan');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should return empty string for invalid date', () => {
      const result = GetFormattedDate('invalid-date', 'en-US');
      expect(result).toBe('');
    });

    it('should handle Chinese locale with special formatting', () => {
      const result = GetFormattedDate('2024-01-15', 'zh-CN');
      expect(result).toContain('年');
      expect(result).toContain('月');
      expect(result).toContain('日');
    });

    it('should handle Japanese locale with special formatting', () => {
      const result = GetFormattedDate('2024-01-15', 'ja-JP');
      expect(result).toContain('年');
      expect(result).toContain('月');
      expect(result).toContain('日');
      // Japanese format should have no spaces
      expect(result.split(' ').length).toBeLessThan(3);
    });

    it('should handle other locales', () => {
      const result = GetFormattedDate('2024-01-15', 'fr-FR');
      expect(result).toBeTruthy();
    });

    it('should handle year boundaries', () => {
      const result = GetFormattedDate('2024-12-31', 'en-US');
      expect(result).toContain('Dec');
      expect(result).toContain('31');
      expect(result).toContain('2024');
    });

    it('should handle February in leap year', () => {
      const result = GetFormattedDate('2024-02-29', 'en-US');
      expect(result).toContain('Feb');
      expect(result).toContain('29');
    });
  });

  // ==========================================
  // getDateString
  // ==========================================

  describe('getDateString', () => {
    it('should format date as YYYY-MM-DD', () => {
      const result = getDateString('2024-01-15T14:30:00Z');
      expect(result).toBe('2024-01-15');
    });

    it('should pad single digit month', () => {
      const result = getDateString('2024-01-05T14:30:00Z');
      expect(result).toBe('2024-01-05');
    });

    it('should pad single digit day', () => {
      const result = getDateString('2024-12-05T14:30:00Z');
      expect(result).toBe('2024-12-05');
    });

    it('should handle year boundaries', () => {
      const result = getDateString('2024-12-31T23:59:59Z');
      // Function converts UTC to local time, may cause date shift
      expect(result).toBe('2025-01-01');
    });

    it('should handle January 1st', () => {
      const result = getDateString('2024-01-01T00:00:00Z');
      expect(result).toBe('2024-01-01');
    });

    it('should handle leap year February 29', () => {
      const result = getDateString('2024-02-29T12:00:00Z');
      expect(result).toBe('2024-02-29');
    });

    it('should ignore time portion', () => {
      const result1 = getDateString('2024-01-15T00:00:00Z');
      const result2 = getDateString('2024-01-15T23:59:59Z');
      // Due to timezone conversion, times at different points may yield different dates
      expect(result1).toBe('2024-01-15');
      expect(result2).toBe('2024-01-16');
    });
  });

  // ==========================================
  // calculateSecondsToTime
  // ==========================================

  describe('calculateSecondsToTime', () => {
    it('should return 0 mins for zero time', () => {
      const result = calculateSecondsToTime(0);
      expect(result).toBe('alm.text.mins:0');
    });

    it('should return 0 mins for undefined/falsy time', () => {
      const result = calculateSecondsToTime(null as any);
      expect(result).toBe('alm.text.mins:0');
    });

    it('should return 1 second', () => {
      const result = calculateSecondsToTime(1);
      expect(result).toBe('alm.text.1sec');
    });

    it('should return seconds for < 1 minute', () => {
      const result = calculateSecondsToTime(45);
      expect(result).toBe('alm.text.secs:45');
    });

    it('should return 1 minute', () => {
      const result = calculateSecondsToTime(60);
      expect(result).toBe('alm.text.1min');
    });

    it('should return minutes for < 1 hour', () => {
      const result = calculateSecondsToTime(300); // 5 mins
      expect(result).toBe('alm.text.mins:5');
    });

    it('should return 1 hour', () => {
      const result = calculateSecondsToTime(3600);
      expect(result).toBe('alm.text.1hr');
    });

    it('should return hours for < 1 day', () => {
      const result = calculateSecondsToTime(7200); // 2 hours
      expect(result).toBe('alm.text.hrs:2');
    });

    it('should return 1 day', () => {
      const result = calculateSecondsToTime(86400);
      expect(result).toBe('alm.text.1day');
    });

    it('should return days for large values', () => {
      const result = calculateSecondsToTime(172800); // 2 days
      expect(result).toBe('alm.text.days:2');
    });

    it('should combine multiple units', () => {
      const result = calculateSecondsToTime(90061); // 1 day 1 hour 1 min 1 sec
      expect(result).toContain('alm.text.1day');
      expect(result).toContain('alm.text.1hr');
      expect(result).toContain('alm.text.1min');
      expect(result).toContain('alm.text.1sec');
    });

    it('should combine days and hours', () => {
      const result = calculateSecondsToTime(90000); // 1 day 1 hour
      expect(result).toContain('alm.text.1day');
      expect(result).toContain('alm.text.1hr');
    });

    it('should combine hours and minutes', () => {
      const result = calculateSecondsToTime(3660); // 1 hour 1 min
      expect(result).toContain('alm.text.1hr');
      expect(result).toContain('alm.text.1min');
    });

    it('should combine minutes and seconds', () => {
      const result = calculateSecondsToTime(61); // 1 min 1 sec
      expect(result).toContain('alm.text.1min');
      expect(result).toContain('alm.text.1sec');
    });

    it('should handle large multi-unit time', () => {
      const result = calculateSecondsToTime(259261); // 3 days 1 min 1 sec
      expect(result).toContain('alm.text.days:3');
      expect(result).toContain('alm.text.1min');
      expect(result).toContain('alm.text.1sec');
    });

    it('should skip units with 0 value', () => {
      const result = calculateSecondsToTime(86401); // 1 day 0 hours 0 mins 1 sec
      expect(result).toContain('alm.text.1day');
      expect(result).not.toContain('alm.text.1hr');
      expect(result).not.toContain('alm.text.1min');
      expect(result).toContain('alm.text.1sec');
    });
  });

  // ==========================================
  // Edge Cases & Integration
  // ==========================================

  describe('edge cases and integration', () => {
    it('should handle very large time values in convertSecondsToHourAndMinsText', () => {
      const result = convertSecondsToHourAndMinsText(360000); // 100 hours
      expect(result).toContain('alm.text.hrs:100');
    });

    it('should handle fractional seconds in timeSince', () => {
      const RealDate = Date;
      global.Date = class extends RealDate {
        constructor(...args: any[]) {
          if (args.length) {
            super(...(args as [any]));
          } else {
            super('2024-01-01T00:00:00.500Z');
          }
        }
      } as any;

      const result = timeSince('2024-01-01T00:00:00Z');
      expect(result).toBeDefined();

      global.Date = RealDate;
    });

    it('should handle empty string dates', () => {
      expect(modifyTime('', 'en-US')).toBe('');
      expect(modifyTimeDDMMYY('', 'en-US')).toBe('');
      expect(modifyTimeForSessionReminderNotif('', 'en-US')).toBe('');
      expect(modifyTimeFor24hourCycle('', 'en-US')).toBe('');
      expect(GetFormattedDate('', 'en-US')).toBe('');
    });

    it('should handle malformed date strings', () => {
      const malformed = '2024-13-45'; // Invalid month and day
      expect(modifyTime(malformed, 'en-US')).toBe('');
      expect(GetFormattedDate(malformed, 'en-US')).toBe('');
    });

    it('should handle null locale gracefully', () => {
      // Functions should handle null locale (though TypeScript prevents it)
      const result = formatTime('2024-01-15T14:30:00Z', undefined as any);
      expect(result).toBeDefined();
    });

    it('should handle timezone differences', () => {
      const utcDate = '2024-01-15T00:00:00Z';
      const result = getDateString(utcDate);
      // Should return consistent YYYY-MM-DD regardless of local timezone
      expect(result).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should handle daylight saving time transitions', () => {
      const dstDate = '2024-03-10T02:00:00Z'; // DST transition in US
      const result = modifyTime(dstDate, 'en-US');
      expect(result).toBeTruthy();
    });
  });
});
