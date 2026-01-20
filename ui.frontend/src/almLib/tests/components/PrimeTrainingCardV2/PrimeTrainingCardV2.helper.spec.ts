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
  hasSingleActiveInstance,
  getActionTextForDisabledLinks,
  isLinkedinLO,
  canShowPrice,
  canStart,
  checkIfEnrollmentDeadlineNotPassed,
  getActiveInstance,
  isExtensionAllowed,
  hideEnrollIcon,
  checkIfRecoOrCPENEWDiscoveryStrip,
  getEnrolledInstancesCount,
  getAuthorName,
  ratingFormatter,
} from '../../../components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper';
import {
  PrimeAccount,
  PrimeLearningObject,
  PrimeLearningObjectInstance,
} from '../../../models/PrimeModels';
import {
  ACTIVE,
  CERTIFICATION,
  COURSE,
  CPENEW,
  GET_ABSTRACT_COM,
  LEARNING_PROGRAM,
  LINKED_IN_LEARNING,
  SELF_ENROLL,
} from '../../../utils/constants';
import { Widget, WidgetTypeNew } from '../../../utils/widgets/common';

// Mock dependencies
const mockGetTranslation = jest.fn((key: string) => key);
const mockGetTranslationReplaced = jest.fn((key: string, num: string) => `${key} ${num}K`);

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string, num: string) => `${key} ${num}K`,
}));

jest.mock('../../../utils/global', () => ({
  getWidgetConfig: jest.fn(() => ({ isMobile: false, isLoadedInsideApp: false })),
  getALMObject: jest.fn(),
  getWindowObject: jest.fn(() => ({})),
}));

jest.mock('../../../utils/hooks', () => ({
  isEnrolledInAutoInstance: jest.fn(() => false),
}));

jest.mock('../../../utils/widgets/common', () => ({
  ...jest.requireActual('../../../utils/widgets/common'),
}));

jest.mock('../../../utils/widgets/base/EventHandlingBase', () => ({
  GetCertPageLink: jest.fn(() => '/cert'),
  GetCourseInstancePageLink: jest.fn(() => '/courseInstance'),
  GetCoursePageLink: jest.fn(() => '/course'),
  GetLPInstancePageLink: jest.fn(() => '/lpInstance'),
  GetLPPageLink: jest.fn(() => '/lp'),
  GetPlayerOpenLink: jest.fn(() => '/player'),
  SendLinkEvent: jest.fn(),
  SendMessageToParent: jest.fn(),
}));

jest.mock('../../../utils/playback-utils', () => ({
  LaunchPlayer: jest.fn(),
}));

jest.mock('@react-spectrum/toast', () => ({
  ToastQueue: {
    neutral: jest.fn(),
  },
}));

jest.mock('../../../utils/catalog', () => ({
  getDefaultIntsance: jest.fn(() => []),
  getActiveInstances: jest.fn(() => []),
  splitStringIntoArray: jest.fn(() => []),
}));

jest.mock('../../../utils/widgets/utils', () => ({
  CalculateIfTablet: jest.fn(() => false),
  downloadFile: jest.fn(),
}));

jest.mock('../../../utils/lo-utils', () => ({
  doesLPHaveActiveInstance: jest.fn(() => true),
  fetchJobAidResource: jest.fn(),
  getTrainingLink: jest.fn(() => ''),
}));

jest.mock('../../../utils/widgets/windowWrapper', () => ({
  GetPrimeObj: jest.fn(),
}));

describe('PrimeTrainingCardV2.helper', () => {
  describe('hasSingleActiveInstance', () => {
    it('should return true when training has exactly one active instance', () => {
      const training = {
        instances: [
          { state: ACTIVE, enrollmentDeadline: new Date(Date.now() + 86400000).toISOString() },
        ],
      } as PrimeLearningObject;

      expect(hasSingleActiveInstance(training)).toBe(true);
    });

    it('should return false when training has multiple active instances', () => {
      const training = {
        instances: [
          { state: ACTIVE, enrollmentDeadline: new Date(Date.now() + 86400000).toISOString() },
          { state: ACTIVE, enrollmentDeadline: new Date(Date.now() + 86400000).toISOString() },
        ],
      } as PrimeLearningObject;

      expect(hasSingleActiveInstance(training)).toBe(false);
    });

    it('should return false when training has no active instances', () => {
      const training = {
        instances: [
          { state: 'RETIRED', enrollmentDeadline: new Date(Date.now() + 86400000).toISOString() },
        ],
      } as PrimeLearningObject;

      expect(hasSingleActiveInstance(training)).toBe(false);
    });

    it('should return false when training has no instances', () => {
      const training = {
        instances: [],
      } as PrimeLearningObject;

      expect(hasSingleActiveInstance(training)).toBe(false);
    });

    it('should ignore instances with passed enrollment deadline', () => {
      const training = {
        instances: [
          { state: ACTIVE, enrollmentDeadline: new Date(Date.now() - 86400000).toISOString() }, // Past
          { state: ACTIVE, enrollmentDeadline: new Date(Date.now() + 86400000).toISOString() }, // Future
        ],
      } as PrimeLearningObject;

      expect(hasSingleActiveInstance(training)).toBe(true);
    });
  });

  describe('getActionTextForDisabledLinks', () => {
    it('should return empty string when disableLinks is true', () => {
      const widget = {
        attributes: { disableLinks: true },
      } as Widget;

      expect(getActionTextForDisabledLinks(widget)).toBe('');
    });

    it('should return "locard.explore" translation key when disableLinks is false', () => {
      const widget = {
        attributes: { disableLinks: false },
      } as Widget;

      expect(getActionTextForDisabledLinks(widget)).toBe('locard.explore');
    });

    it('should return "locard.explore" when widget has no attributes', () => {
      const widget = {} as Widget;

      expect(getActionTextForDisabledLinks(widget)).toBe('locard.explore');
    });
  });

  describe('isLinkedinLO', () => {
    it('should return true when author name contains LinkedIn Learning', () => {
      const training = {
        authorNames: ['LinkedIn Learning', 'Other Author'],
      } as PrimeLearningObject;

      expect(isLinkedinLO(training)).toBe(true);
    });

    it('should return true when author name contains linkedin learning in lowercase', () => {
      const training = {
        authorNames: ['Some Author', 'linkedin learning'],
      } as PrimeLearningObject;

      expect(isLinkedinLO(training)).toBe(true);
    });

    it('should return false when author names do not contain LinkedIn Learning', () => {
      const training = {
        authorNames: ['John Doe', 'Jane Smith'],
      } as PrimeLearningObject;

      expect(isLinkedinLO(training)).toBe(false);
    });

    it('should return false when authorNames is empty', () => {
      const training = {
        authorNames: [],
      } as PrimeLearningObject;

      expect(isLinkedinLO(training)).toBe(false);
    });

    it('should return falsy value when authorNames is undefined', () => {
      const training = {} as PrimeLearningObject;

      expect(isLinkedinLO(training)).toBeFalsy();
    });
  });

  describe('canShowPrice', () => {
    const account = {
      enableECommerce: true,
    } as PrimeAccount;

    it('should return true when all conditions are met', () => {
      const training = {
        enrollment: null,
        price: 99.99,
      } as PrimeLearningObject;

      expect(canShowPrice(training, account)).toBe(true);
    });

    it('should return false when training is already enrolled', () => {
      const training = {
        enrollment: { id: '123' },
        price: 99.99,
      } as any;

      expect(canShowPrice(training, account)).toBe(false);
    });

    it('should return false when eCommerce is not enabled', () => {
      const training = {
        enrollment: null,
        price: 99.99,
      } as PrimeLearningObject;

      const noEcommerceAccount = {
        enableECommerce: false,
      } as PrimeAccount;

      expect(canShowPrice(training, noEcommerceAccount)).toBe(false);
    });

    it('should return false when price is 0', () => {
      const training = {
        enrollment: null,
        price: 0,
      } as PrimeLearningObject;

      expect(canShowPrice(training, account)).toBe(false);
    });

    it('should return false when price is not set', () => {
      const training = {
        enrollment: null,
      } as PrimeLearningObject;

      expect(canShowPrice(training, account)).toBe(false);
    });
  });

  describe('checkIfEnrollmentDeadlineNotPassed', () => {
    it('should return false when deadline is in the past', () => {
      const instance = {
        enrollmentDeadline: new Date(Date.now() - 86400000).toISOString(), // Yesterday
      } as PrimeLearningObjectInstance;

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(false);
    });

    it('should return true when deadline is in the future', () => {
      const instance = {
        enrollmentDeadline: new Date(Date.now() + 86400000).toISOString(), // Tomorrow
      } as PrimeLearningObjectInstance;

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return true when no deadline is set', () => {
      const instance = {
        enrollmentDeadline: null,
      } as any;

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });

    it('should return true when enrollment deadline is undefined', () => {
      const instance = {} as PrimeLearningObjectInstance;

      expect(checkIfEnrollmentDeadlineNotPassed(instance)).toBe(true);
    });
  });

  describe('getActiveInstance', () => {
    it('should return the active instance with valid deadline', () => {
      const activeInstance = {
        id: 'active-1',
        state: ACTIVE,
        enrollmentDeadline: new Date(Date.now() + 86400000).toISOString(),
      } as PrimeLearningObjectInstance;

      const training = {
        instances: [activeInstance],
      } as PrimeLearningObject;

      expect(getActiveInstance(training)).toEqual(activeInstance);
    });

    it('should return undefined when no active instances exist', () => {
      const training = {
        instances: [
          {
            id: 'retired-1',
            state: 'RETIRED',
            enrollmentDeadline: new Date(Date.now() + 86400000).toISOString(),
          },
        ],
      } as PrimeLearningObject;

      expect(getActiveInstance(training)).toBeUndefined();
    });

    it('should return undefined when active instance has passed deadline', () => {
      const training = {
        instances: [
          {
            id: 'active-1',
            state: ACTIVE,
            enrollmentDeadline: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
      } as PrimeLearningObject;

      expect(getActiveInstance(training)).toBeUndefined();
    });

    it('should return the last active instance when multiple exist', () => {
      const instance1 = {
        id: 'active-1',
        state: ACTIVE,
        enrollmentDeadline: new Date(Date.now() + 86400000).toISOString(),
      } as PrimeLearningObjectInstance;

      const instance2 = {
        id: 'active-2',
        state: ACTIVE,
        enrollmentDeadline: new Date(Date.now() + 172800000).toISOString(),
      } as PrimeLearningObjectInstance;

      const training = {
        instances: [instance1, instance2],
      } as PrimeLearningObject;

      expect(getActiveInstance(training)).toEqual(instance2);
    });
  });

  describe('isExtensionAllowed', () => {
    it('should return false for non-self-enroll course', () => {
      const lo = {
        loType: COURSE,
        enrollmentType: 'ADMIN_ENROLL',
      } as PrimeLearningObject;

      expect(isExtensionAllowed(lo)).toBe(false);
    });

    it('should return true for self-enroll course', () => {
      const lo = {
        loType: COURSE,
        enrollmentType: SELF_ENROLL,
      } as PrimeLearningObject;

      expect(isExtensionAllowed(lo)).toBe(true);
    });

    it('should return false for certification with validity', () => {
      const lo = {
        loType: CERTIFICATION,
      } as PrimeLearningObject;

      const loInstance = {
        validity: '365',
      } as PrimeLearningObjectInstance;

      expect(isExtensionAllowed(lo, loInstance)).toBe(false);
    });

    it('should return true for certification without validity', () => {
      const lo = {
        loType: CERTIFICATION,
      } as PrimeLearningObject;

      const loInstance = {} as PrimeLearningObjectInstance;

      expect(isExtensionAllowed(lo, loInstance)).toBe(true);
    });

    it('should return false for non-self-enroll learning program', () => {
      const lo = {
        loType: LEARNING_PROGRAM,
        enrollmentType: 'ADMIN_ENROLL',
      } as PrimeLearningObject;

      expect(isExtensionAllowed(lo)).toBe(false);
    });

    it('should return true for self-enroll learning program', () => {
      const lo = {
        loType: LEARNING_PROGRAM,
        enrollmentType: SELF_ENROLL,
      } as PrimeLearningObject;

      expect(isExtensionAllowed(lo)).toBe(true);
    });
  });

  describe('hideEnrollIcon', () => {
    const account = {
      enableECommerce: true,
    } as PrimeAccount;

    it('should return true when training is enrolled', () => {
      const training = {
        enrollment: { id: '123' },
        price: 0,
      } as any;

      expect(hideEnrollIcon(training, false, account)).toBe(true);
    });

    it('should return true when price can be shown', () => {
      const training = {
        enrollment: null,
        price: 99.99,
      } as PrimeLearningObject;

      expect(hideEnrollIcon(training, false, account)).toBe(true);
    });

    it('should return true when enroll extension is present', () => {
      const training = {
        enrollment: null,
        price: 0,
      } as PrimeLearningObject;

      expect(hideEnrollIcon(training, true, account)).toBe(true);
    });

    it('should return false when none of the conditions are met', () => {
      const training = {
        enrollment: null,
        price: 0,
      } as PrimeLearningObject;

      const noEcommerceAccount = {
        enableECommerce: false,
      } as PrimeAccount;

      expect(hideEnrollIcon(training, false, noEcommerceAccount)).toBe(false);
    });
  });

  describe('checkIfRecoOrCPENEWDiscoveryStrip', () => {
    it('should return true for RECOMMENDATIONS_STRIP widget', () => {
      const widget = {
        type: WidgetTypeNew.RECOMMENDATIONS_STRIP,
      } as Widget;

      const account = {
        recommendationAccountType: 'OTHER',
      } as PrimeAccount;

      expect(checkIfRecoOrCPENEWDiscoveryStrip(widget, account)).toBe(true);
    });

    it('should return true for DISCOVERY_RECO widget with CPENEW account', () => {
      const widget = {
        type: WidgetTypeNew.DISCOVERY_RECO,
      } as Widget;

      const account = {
        recommendationAccountType: CPENEW,
      } as PrimeAccount;

      expect(checkIfRecoOrCPENEWDiscoveryStrip(widget, account)).toBe(true);
    });

    it('should return false for DISCOVERY_RECO widget without CPENEW account', () => {
      const widget = {
        type: WidgetTypeNew.DISCOVERY_RECO,
      } as Widget;

      const account = {
        recommendationAccountType: 'OTHER',
      } as PrimeAccount;

      expect(checkIfRecoOrCPENEWDiscoveryStrip(widget, account)).toBe(false);
    });

    it('should return false for other widget types', () => {
      const widget = {
        type: 'OTHER_TYPE' as any,
      } as Widget;

      const account = {
        recommendationAccountType: CPENEW,
      } as PrimeAccount;

      expect(checkIfRecoOrCPENEWDiscoveryStrip(widget, account)).toBe(false);
    });
  });

  describe('getEnrolledInstancesCount', () => {
    it('should return 0 when no instances are enrolled', () => {
      const training = {
        instances: [{ enrollment: null }, { enrollment: null }],
      } as any;

      expect(getEnrolledInstancesCount(training)).toBe(0);
    });

    it('should return 1 when one instance is enrolled', () => {
      const training = {
        instances: [{ enrollment: { id: '123' } }, { enrollment: null }],
      } as any;

      expect(getEnrolledInstancesCount(training)).toBe(1);
    });

    it('should return correct count for multiple enrolled instances', () => {
      const training = {
        instances: [
          { enrollment: { id: '123' } },
          { enrollment: { id: '456' } },
          { enrollment: null },
        ],
      } as any;

      expect(getEnrolledInstancesCount(training)).toBe(2);
    });

    it('should return 0 when instances array is empty', () => {
      const training = {
        instances: [],
      } as PrimeLearningObject;

      expect(getEnrolledInstancesCount(training)).toBe(0);
    });
  });

  describe('getAuthorName', () => {
    it('should return LinkedIn Learning for linkedin author', () => {
      const training = {
        authorNames: ['linkedin learning', 'Other Author'],
      } as PrimeLearningObject;

      expect(getAuthorName(training)).toBe(LINKED_IN_LEARNING);
    });

    it('should return GET_ABSTRACT_COM for getAbstract.com author', () => {
      const training = {
        authorNames: ['getabstract.com', 'Other Author'],
      } as PrimeLearningObject;

      expect(getAuthorName(training)).toBe(GET_ABSTRACT_COM);
    });

    it('should return first author when no special authors found', () => {
      const training = {
        authorNames: ['John Doe', 'Jane Smith'],
      } as PrimeLearningObject;

      expect(getAuthorName(training)).toBe('John Doe');
    });

    it('should return empty string when no authors', () => {
      const training = {
        authorNames: [],
      } as PrimeLearningObject;

      expect(getAuthorName(training)).toBe('');
    });

    it('should return empty string when authorNames is undefined', () => {
      const training = {} as PrimeLearningObject;

      expect(getAuthorName(training)).toBe('');
    });

    it('should handle case-insensitive linkedin learning', () => {
      const training = {
        authorNames: ['LiNkEdIn LeArNiNg'],
      } as PrimeLearningObject;

      expect(getAuthorName(training)).toBe(LINKED_IN_LEARNING);
    });
  });

  describe('ratingFormatter', () => {
    it('should return number as string when less than 1000', () => {
      expect(ratingFormatter(999)).toBe('999');
      expect(ratingFormatter(500)).toBe('500');
      expect(ratingFormatter(1)).toBe('1');
    });

    it('should format numbers over 1000 with K suffix', () => {
      const result1000 = ratingFormatter(1000);
      const result5000 = ratingFormatter(5000);
      const result12345 = ratingFormatter(12345);

      expect(result1000).toContain('text.thousands');
      expect(result5000).toContain('text.thousands');
      expect(result12345).toContain('text.thousands');
    });

    it('should return 0 for zero', () => {
      expect(ratingFormatter(0)).toBe('0');
    });

    it('should handle edge case at 999', () => {
      expect(ratingFormatter(999)).toBe('999');
    });

    it('should handle edge case at 1000', () => {
      const result = ratingFormatter(1000);
      expect(result).toBeDefined();
      expect(result).toContain('text.thousands');
      expect(result).toContain('1');
    });
  });
});
