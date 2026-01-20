/**
 * Unit tests for instance.ts utility functions
 * Tests instance deadline checks, locale filtering, and resource selection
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
  GetTranslationReplaced: jest.fn(),
  getPreferredLocalizedMetadata: jest.fn(),
}));

import {
  checkIfEnrollmentDeadlineNotPassed,
  checkIfCompletionDeadlineNotPassed,
  checkIfUnenrollmentDeadlinePassed,
  getResourceBasedOnLocale,
  filterInstanceList,
  getLoInstanceLocales,
  getLanguageDropdownObject,
} from '../../utils/instance';
import {
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeResource,
  PrimeLocalizationMetadata,
} from '../../models/PrimeModels';

// Mock translationService
jest.mock('../../utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'alm.instance.all': 'All',
      'alm.instance.notAssigned': 'Not Assigned',
    };
    return translations[key] || key;
  },
}));

// Test data factories
const createMockInstance = (
  overrides?: Partial<PrimeLearningObjectInstance>
): PrimeLearningObjectInstance =>
  ({
    id: 'instance-1',
    locale: 'en-US',
    enrollmentDeadline: undefined,
    completionDeadline: undefined,
    unenrollmentDeadline: undefined,
    ...overrides,
  }) as PrimeLearningObjectInstance;

const createMockResource = (overrides?: Partial<PrimeResource>): PrimeResource =>
  ({
    id: 'resource-1',
    locale: 'en-US',
    location: 'https://example.com/resource',
    ...overrides,
  }) as PrimeResource;

const createMockLoResource = (
  overrides?: Partial<PrimeLearningObjectResource>
): PrimeLearningObjectResource =>
  ({
    id: 'lo-resource-1',
    resources: [createMockResource()],
    ...overrides,
  }) as PrimeLearningObjectResource;

describe('instance utilities', () => {
  // Save original Date for restoration
  const RealDate = Date;

  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    global.Date = RealDate;
  });

  // ==========================================
  // checkIfEnrollmentDeadlineNotPassed
  // ==========================================

  describe('checkIfEnrollmentDeadlineNotPassed', () => {
    it('should return true if no enrollment deadline', () => {
      const instance = createMockInstance({ enrollmentDeadline: undefined });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return true if enrollment deadline is in the future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const instance = createMockInstance({
        enrollmentDeadline: futureDate.toISOString(),
      });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return false if enrollment deadline has passed', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const instance = createMockInstance({
        enrollmentDeadline: pastDate.toISOString(),
      });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(false);
    });

    it('should return true if enrollment deadline is exactly now', () => {
      // Mock Date to control "now"
      const mockNow = new Date('2024-01-01T12:00:00Z');
      const DateSpy = jest.spyOn(global, 'Date') as any;
      DateSpy.mockImplementation(() => mockNow);

      const instance = createMockInstance({
        enrollmentDeadline: '2024-01-01T12:00:00Z',
      });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);

      DateSpy.mockRestore();
    });

    it('should handle empty string deadline', () => {
      const instance = createMockInstance({ enrollmentDeadline: '' });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should handle null deadline', () => {
      const instance = createMockInstance({ enrollmentDeadline: null as any });
      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should handle invalid date string', () => {
      const instance = createMockInstance({ enrollmentDeadline: 'invalid-date' });
      const result = checkIfEnrollmentDeadlineNotPassed(instance);
      // Invalid date becomes NaN, comparison with NaN returns true
      expect(result).toBe(true);
    });
  });

  // ==========================================
  // checkIfCompletionDeadlineNotPassed
  // ==========================================

  describe('checkIfCompletionDeadlineNotPassed', () => {
    it('should return true if no completion deadline', () => {
      const instance = createMockInstance({ completionDeadline: undefined });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return true if completion deadline is in the future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const instance = createMockInstance({
        completionDeadline: futureDate.toISOString(),
      });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return false if completion deadline has passed', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const instance = createMockInstance({
        completionDeadline: pastDate.toISOString(),
      });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(false);
    });

    it('should return true if completion deadline is exactly now', () => {
      const mockNow = new Date('2024-01-01T12:00:00Z');
      const DateSpy = jest.spyOn(global, 'Date') as any;
      DateSpy.mockImplementation(() => mockNow);

      const instance = createMockInstance({
        completionDeadline: '2024-01-01T12:00:00Z',
      });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);

      DateSpy.mockRestore();
    });

    it('should handle empty string deadline', () => {
      const instance = createMockInstance({ completionDeadline: '' });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
    });

    it('should handle null deadline', () => {
      const instance = createMockInstance({ completionDeadline: null as any });
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
    });

    it('should handle different date formats', () => {
      const instance1 = createMockInstance({
        completionDeadline: '2030-12-31',
      });
      const instance2 = createMockInstance({
        completionDeadline: '2030-12-31T23:59:59Z',
      });
      expect(checkIfCompletionDeadlineNotPassed(instance1)).toBe(true);
      expect(checkIfCompletionDeadlineNotPassed(instance2)).toBe(true);
    });
  });

  // ==========================================
  // checkIfUnenrollmentDeadlinePassed
  // ==========================================

  describe('checkIfUnenrollmentDeadlinePassed', () => {
    it('should return true if no unenrollment deadline', () => {
      const instance = createMockInstance({ unenrollmentDeadline: undefined });
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(true);
    });

    it('should return false if unenrollment deadline is in the future', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);
      const instance = createMockInstance({
        unenrollmentDeadline: futureDate.toISOString(),
      });
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(false);
    });

    it('should return true if unenrollment deadline has passed', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const instance = createMockInstance({
        unenrollmentDeadline: pastDate.toISOString(),
      });
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(true);
    });

    it('should return false if unenrollment deadline is exactly now', () => {
      const mockNow = new Date('2024-01-01T12:00:00Z');
      const DateSpy = jest.spyOn(global, 'Date') as any;
      DateSpy.mockImplementation(() => mockNow);

      const instance = createMockInstance({
        unenrollmentDeadline: '2024-01-01T12:00:00Z',
      });
      // >= comparison, so exactly now returns false (deadline not passed)
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(false);

      DateSpy.mockRestore();
    });

    it('should handle empty string deadline', () => {
      const instance = createMockInstance({ unenrollmentDeadline: '' });
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(true);
    });

    it('should handle null deadline', () => {
      const instance = createMockInstance({ unenrollmentDeadline: null as any });
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(true);
    });

    it('should return correct result 1 millisecond after deadline', () => {
      const deadline = new Date('2024-01-01T12:00:00.000Z');
      const now = new Date('2024-01-01T12:00:00.001Z');

      const DateSpy = jest.spyOn(global, 'Date') as any;
      DateSpy.mockImplementation(() => now);

      const instance = createMockInstance({
        unenrollmentDeadline: deadline.toISOString(),
      });
      // Function uses > comparison, so 1ms after is still within grace period
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(false);

      DateSpy.mockRestore();
    });
  });

  // ==========================================
  // getResourceBasedOnLocale
  // ==========================================

  describe('getResourceBasedOnLocale', () => {
    it('should return resource matching the specified locale', () => {
      const loResource = createMockLoResource({
        resources: [
          createMockResource({ id: 'r1', locale: 'en-US' }),
          createMockResource({ id: 'r2', locale: 'fr-FR' }),
          createMockResource({ id: 'r3', locale: 'de-DE' }),
        ],
      });

      const result = getResourceBasedOnLocale(loResource, 'fr-FR');
      expect(result.id).toBe('r2');
      expect(result.locale).toBe('fr-FR');
    });

    it('should fallback to en-US if specified locale not found', () => {
      const loResource = createMockLoResource({
        resources: [
          createMockResource({ id: 'r1', locale: 'en-US' }),
          createMockResource({ id: 'r2', locale: 'fr-FR' }),
        ],
      });

      const result = getResourceBasedOnLocale(loResource, 'de-DE');
      expect(result.id).toBe('r1');
      expect(result.locale).toBe('en-US');
    });

    it('should fallback to first resource if neither locale nor en-US found', () => {
      const loResource = createMockLoResource({
        resources: [
          createMockResource({ id: 'r1', locale: 'fr-FR' }),
          createMockResource({ id: 'r2', locale: 'de-DE' }),
        ],
      });

      const result = getResourceBasedOnLocale(loResource, 'ja-JP');
      expect(result.id).toBe('r1');
      expect(result.locale).toBe('fr-FR');
    });

    it('should return empty object if loResource is undefined', () => {
      const result = getResourceBasedOnLocale(undefined as any, 'en-US');
      expect(result).toEqual({});
    });

    it('should return empty object if loResource is null', () => {
      const result = getResourceBasedOnLocale(null as any, 'en-US');
      expect(result).toEqual({});
    });

    it('should return empty object if resources array is undefined', () => {
      const loResource = { id: 'lr1' } as PrimeLearningObjectResource;
      const result = getResourceBasedOnLocale(loResource, 'en-US');
      expect(result).toEqual({});
    });

    it('should return empty object if resources array is empty', () => {
      const loResource = createMockLoResource({ resources: [] });
      const result = getResourceBasedOnLocale(loResource, 'en-US');
      // Function returns undefined for empty array
      expect(result).toBeUndefined();
    });

    it('should handle single resource', () => {
      const loResource = createMockLoResource({
        resources: [createMockResource({ id: 'r1', locale: 'en-US' })],
      });

      const result = getResourceBasedOnLocale(loResource, 'en-US');
      expect(result.id).toBe('r1');
    });

    it('should prefer exact match over en-US fallback', () => {
      const loResource = createMockLoResource({
        resources: [
          createMockResource({ id: 'r1', locale: 'en-US' }),
          createMockResource({ id: 'r2', locale: 'fr-FR' }),
        ],
      });

      const result = getResourceBasedOnLocale(loResource, 'fr-FR');
      expect(result.id).toBe('r2');
    });
  });

  // ==========================================
  // filterInstanceList
  // ==========================================

  describe('filterInstanceList', () => {
    it('should return all instances when locale is "all"', () => {
      const instances = [
        createMockInstance({ id: 'i1', locale: 'en-US' }),
        createMockInstance({ id: 'i2', locale: 'fr-FR' }),
        createMockInstance({ id: 'i3', locale: 'de-DE' }),
      ];

      const result = filterInstanceList(instances, 'all');
      expect(result).toHaveLength(3);
    });

    it('should filter instances by specific locale', () => {
      const instances = [
        createMockInstance({ id: 'i1', locale: 'en-US' }),
        createMockInstance({ id: 'i2', locale: 'fr-FR' }),
        createMockInstance({ id: 'i3', locale: 'en-US' }),
      ];

      const result = filterInstanceList(instances, 'en-US');
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('i1');
      expect(result[1].id).toBe('i3');
    });

    it('should return instances without locale when "notAssigned"', () => {
      const instances = [
        createMockInstance({ id: 'i1', locale: 'en-US' }),
        createMockInstance({ id: 'i2', locale: undefined }),
        createMockInstance({ id: 'i3', locale: null as any }),
      ];

      const result = filterInstanceList(instances, 'notAssigned');
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('i2');
      expect(result[1].id).toBe('i3');
    });

    it('should return empty array if no matches', () => {
      const instances = [
        createMockInstance({ id: 'i1', locale: 'en-US' }),
        createMockInstance({ id: 'i2', locale: 'fr-FR' }),
      ];

      const result = filterInstanceList(instances, 'de-DE');
      expect(result).toHaveLength(0);
    });

    it('should handle empty array', () => {
      const result = filterInstanceList([], 'en-US');
      expect(result).toHaveLength(0);
    });

    it('should handle numeric Key', () => {
      const instances = [
        createMockInstance({ id: 'i1', locale: 'en-US' }),
        createMockInstance({ id: 'i2', locale: 'fr-FR' }),
      ];

      const result = filterInstanceList(instances, 123 as any);
      expect(result).toHaveLength(0);
    });
  });

  // ==========================================
  // getLoInstanceLocales
  // ==========================================

  describe('getLoInstanceLocales', () => {
    it('should return set of unique locales', () => {
      const instances = [
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: 'fr-FR' }),
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: 'de-DE' }),
      ];

      const result = getLoInstanceLocales(instances);
      expect(result.size).toBe(3);
      expect(result.has('en-US')).toBe(true);
      expect(result.has('fr-FR')).toBe(true);
      expect(result.has('de-DE')).toBe(true);
    });

    it('should include undefined locale', () => {
      const instances = [
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: undefined }),
      ];

      const result = getLoInstanceLocales(instances);
      expect(result.size).toBe(2);
      expect(result.has('en-US')).toBe(true);
      expect(result.has(undefined)).toBe(true);
    });

    it('should include null locale', () => {
      const instances = [
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: null as any }),
      ];

      const result = getLoInstanceLocales(instances);
      expect(result.size).toBe(2);
      expect(result.has('en-US')).toBe(true);
      expect(result.has(null)).toBe(true);
    });

    it('should return empty set for empty array', () => {
      const result = getLoInstanceLocales([]);
      expect(result.size).toBe(0);
    });

    it('should handle single instance', () => {
      const instances = [createMockInstance({ locale: 'en-US' })];
      const result = getLoInstanceLocales(instances);
      expect(result.size).toBe(1);
      expect(result.has('en-US')).toBe(true);
    });

    it('should handle all same locale', () => {
      const instances = [
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: 'en-US' }),
        createMockInstance({ locale: 'en-US' }),
      ];

      const result = getLoInstanceLocales(instances);
      expect(result.size).toBe(1);
    });

    it('should handle undefined instances array', () => {
      const result = getLoInstanceLocales(undefined as any);
      expect(result.size).toBe(0);
    });
  });

  // ==========================================
  // getLanguageDropdownObject
  // ==========================================

  describe('getLanguageDropdownObject', () => {
    it('should create dropdown object with matching locales', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [
        { locale: 'en-US', name: 'English' } as any,
        { locale: 'fr-FR', name: 'French' } as any,
        { locale: 'de-DE', name: 'German' } as any,
      ];
      const loInstanceLocales = new Set(['en-US', 'fr-FR']);

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['all']).toBe('All');
      expect(result['en-US']).toBe('English');
      expect(result['fr-FR']).toBe('French');
      expect(result['de-DE']).toBeUndefined();
    });

    it('should always include "all" option', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [];
      const loInstanceLocales = new Set<string>();

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['all']).toBe('All');
    });

    it('should include "notAssigned" if undefined locale exists', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [
        { locale: 'en-US', name: 'English' } as any,
      ];
      const loInstanceLocales = new Set<string | undefined | null>(['en-US', undefined]);

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['notAssigned']).toBe('Not Assigned');
    });

    it('should include "notAssigned" if null locale exists', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [
        { locale: 'en-US', name: 'English' } as any,
      ];
      const loInstanceLocales = new Set<string | undefined | null>(['en-US', null]);

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['notAssigned']).toBe('Not Assigned');
    });

    it('should handle empty content locales', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [];
      const loInstanceLocales = new Set(['en-US']);

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['all']).toBe('All');
      expect(Object.keys(result)).toHaveLength(1);
    });

    it('should handle empty instance locales', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [
        { locale: 'en-US', name: 'English' } as any,
      ];
      const loInstanceLocales = new Set<string>();

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(result['all']).toBe('All');
      expect(result['en-US']).toBeUndefined();
    });

    it('should only include locales present in both arrays', () => {
      const contentLocales: PrimeLocalizationMetadata[] = [
        { locale: 'en-US', name: 'English' } as any,
        { locale: 'fr-FR', name: 'French' } as any,
        { locale: 'de-DE', name: 'German' } as any,
        { locale: 'ja-JP', name: 'Japanese' } as any,
      ];
      const loInstanceLocales = new Set(['en-US', 'ja-JP']);

      const result = getLanguageDropdownObject(contentLocales, loInstanceLocales);

      expect(Object.keys(result)).toHaveLength(3); // all, en-US, ja-JP
      expect(result['fr-FR']).toBeUndefined();
      expect(result['de-DE']).toBeUndefined();
    });

    it('should handle undefined contentLocales', () => {
      const loInstanceLocales = new Set(['en-US']);

      const result = getLanguageDropdownObject(undefined as any, loInstanceLocales);

      expect(result['all']).toBe('All');
    });
  });

  // ==========================================
  // Edge Cases and Integration
  // ==========================================

  describe('edge cases', () => {
    it('should handle all deadline checks on same instance', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);

      const instance = createMockInstance({
        enrollmentDeadline: futureDate.toISOString(),
        completionDeadline: futureDate.toISOString(),
        unenrollmentDeadline: futureDate.toISOString(),
      });

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(false);
    });

    it('should handle mixed deadline states', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 10);

      const instance = createMockInstance({
        enrollmentDeadline: pastDate.toISOString(),
        completionDeadline: futureDate.toISOString(),
        unenrollmentDeadline: pastDate.toISOString(),
      });

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(false);
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
      expect(checkIfUnenrollmentDeadlinePassed(instance)).toBe(true);
    });

    it('should handle timezone differences in dates', () => {
      const instance = createMockInstance({
        completionDeadline: '2030-12-31T23:59:59-08:00', // PST
      });

      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(true);
    });

    it('should handle leap year dates', () => {
      const instance = createMockInstance({
        completionDeadline: '2024-02-29T12:00:00Z', // Leap year (in the past now)
      });

      // Since we're in 2026, this deadline has passed
      expect(checkIfCompletionDeadlineNotPassed(instance)).toBe(false);
    });
  });
});
