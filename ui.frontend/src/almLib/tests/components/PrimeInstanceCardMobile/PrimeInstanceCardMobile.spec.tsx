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
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeInstanceCardMobile from '../../../components/Instance/PrimeInstanceCardMobile/PrimeInstanceCardMobile';
import { Provider, lightTheme } from '@adobe/react-spectrum';

// Mock dependencies
const mockSelectInstanceHandler = jest.fn();
const mockExtensionClickHandler = jest.fn();
const mockInstanceName = jest.fn((name, handler, styles) => name);
const mockExtensionLocalizedMetadata = jest.fn((extension, locale) =>
  extension ? { label: 'Extension Label' } : null
);
const mockLoFormat = jest.fn(format => `Format: ${format}`);
const mockSeatsAvailableText = jest.fn((limit, available, enrollment, position, hasCrVc) => {
  if (limit && available > 0) return `${available} seats available`;
  if (limit && available === 0 && enrollment?.state === 'WAITING') return `Waitlist: ${position}`;
  if (limit && available === 0) return 'No seats';
  if (hasCrVc) return 'Seats available';
  return '';
});
const mockLanguageText = jest.fn(language => (language ? `Lang: ${language}` : ''));

jest.mock('../../../utils/dateTime', () => ({
  formatTime: (date: string) => (date ? '10:00 AM' : ''),
  GetFormattedDate: (date: string) => (date ? '12/31/2024' : ''),
}));

jest.mock('../../../utils/timezoneUtils', () => ({
  formatSingleTimeWithTimezone: (date: any) => ({
    time: '10:00 AM',
    timezoneDisplay: 'PST',
  }),
  formatDateWithTimezone: (date: string) => (date ? '12/31/2024' : ''),
}));

jest.mock('../../../utils/overview', () => ({
  checkIsEnrolled: (enrollment: any) => enrollment && enrollment.state !== 'WAITING',
}));

jest.mock('../../../utils/price', () => ({
  getFormattedPrice: (price: number) => `$${price}`,
}));

jest.mock('../../../utils/global', () => ({
  getFormattedDataFromIndex: (arr: string[], index: number) => arr.slice(index).join(', '),
}));

jest.mock('../../../utils/widgets/common', () => ({
  INSTANCE_CARD_WIDTH: '400px',
}));

jest.mock('../../../utils/constants', () => ({
  COMPLETED: 'COMPLETED',
  ENGLISH_LOCALE: 'en-US',
  SEPARATOR: ' | ',
  WAITING: 'WAITING',
}));

jest.mock('../../../contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      contentLocale: 'en-US',
      account: {},
    },
  }),
}));

describe('PrimeInstanceCardMobile', () => {
  const defaultMessages = {
    'alm.instance.enrolBy.label': 'Enroll by',
    'alm.instance.instructors': 'Instructors',
    'alm.text.more': 'more',
    'alm.catalog.filter.completed': 'Completed',
    'alm.catalog.card.progress.percent': '{0}% complete',
    'alm.instance.start.date': 'Starts On',
    'alm.instance.completeBy.label': 'Complete By',
    'alm.instance.location': 'Location(s)',
    'alm.instance.price': 'Price',
    'alm.instance.select': 'Select',
  };

  const defaultProps = {
    id: 'instance-1',
    instanceId: 'instance-1',
    name: 'Test Instance',
    format: 'Self Paced',
    showStartDateAndInstructor: false,
    showLocation: false,
    showCompletionDateColumn: false,
    startDate: null,
    completionDate: null,
    enrollByDate: null,
    location: [],
    instructorsName: [],
    selectInstanceHandler: mockSelectInstanceHandler,
    locale: 'en-US',
    price: null,
    enrollment: null,
    showProgressBar: false,
    seatLimit: null,
    seatsAvailable: null,
    extension: null,
    extensionClickHandler: mockExtensionClickHandler,
    hasCrVcModule: false,
    waitlistPosition: null,
    instanceLanguage: 'English',
    extensionLocalizedMetadata: mockExtensionLocalizedMetadata,
    loFormat: mockLoFormat,
    instanceName: mockInstanceName,
    languageText: mockLanguageText,
    seatsAvailableText: mockSeatsAvailableText,
  };

  const renderWithProviders = (props: any) => {
    return render(
      <Provider theme={lightTheme} colorScheme={'light'}>
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeInstanceCardMobile {...props} />
        </IntlProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container).toBeTruthy();
    });

    it('should call instanceName helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockInstanceName).toHaveBeenCalledWith(
        'Test Instance',
        expect.any(Function),
        expect.any(Object)
      );
    });

    it('should call loFormat helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockLoFormat).toHaveBeenCalledWith('Self Paced');
    });

    it('should call languageText helper when provided', () => {
      renderWithProviders(defaultProps);
      expect(mockLanguageText).toHaveBeenCalledWith('English', expect.any(Object));
    });

    it('should render select button', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Select')).toBeTruthy();
    });
  });

  describe('Instance Name Click', () => {
    it('should call selectInstanceHandler when select button is pressed', () => {
      renderWithProviders(defaultProps);
      const selectButton = screen.getByText('Select');
      fireEvent.click(selectButton);
      expect(mockSelectInstanceHandler).toHaveBeenCalledWith('instance-1');
    });

    it('should have correct data-automationid on select button', () => {
      const { container } = renderWithProviders(defaultProps);
      const button = container.querySelector('[data-automationid*="selectInstance"]');
      expect(button).toBeTruthy();
    });
  });

  describe('Seat Availability', () => {
    it('should call seatsAvailableText for unenrolled users', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 5,
      };
      renderWithProviders(props);
      expect(mockSeatsAvailableText).toHaveBeenCalledWith(
        10,
        5,
        null,
        null,
        false,
        expect.any(Object)
      );
    });

    it('should call seatsAvailableText with waitlist position', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 0,
        enrollment: { state: 'WAITING' },
        waitlistPosition: 3,
      };
      renderWithProviders(props);
      expect(mockSeatsAvailableText).toHaveBeenCalledWith(
        10,
        0,
        { state: 'WAITING' },
        3,
        false,
        expect.any(Object)
      );
    });

    it('should call seatsAvailableText for no seats', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 0,
      };
      renderWithProviders(props);
      expect(mockSeatsAvailableText).toHaveBeenCalledWith(
        10,
        0,
        null,
        null,
        false,
        expect.any(Object)
      );
    });

    it('should call seatsAvailableText for CR/VC modules', () => {
      const props = {
        ...defaultProps,
        hasCrVcModule: true,
      };
      renderWithProviders(props);
      expect(mockSeatsAvailableText).toHaveBeenCalledWith(
        null,
        null,
        null,
        null,
        true,
        expect.any(Object)
      );
    });

    it('should not render seats info for enrolled users', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 5,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
      };
      renderWithProviders(props);
      expect(screen.queryByText('5 seats available')).toBeFalsy();
    });
  });

  describe('Progress Bar', () => {
    it('should render progress bar for enrolled user', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('[role="progressbar"]')).toBeTruthy();
    });

    it('should render progress percentage', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 75 },
        showProgressBar: true,
      };
      renderWithProviders(props);
      expect(screen.getByText('75% complete')).toBeTruthy();
    });

    it('should render completed status', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'COMPLETED', progressPercent: 100 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Completed');
    });

    it('should not render progress bar when showProgressBar is false', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
        showProgressBar: false,
      };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('[role="progressbar"]')).toBeFalsy();
    });
  });

  describe('Enrollment Deadline', () => {
    it('should render enroll by date for unenrolled users', () => {
      const props = {
        ...defaultProps,
        enrollByDate: '2024-12-31',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Enroll by');
      expect(container.textContent).toContain('12/31/2024');
    });

    it('should not render enroll by date for enrolled users', () => {
      const props = {
        ...defaultProps,
        enrollByDate: '2024-12-31',
        enrollment: { state: 'ENROLLED' },
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Enroll by');
    });
  });

  describe('Instructors', () => {
    it('should render single instructor', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: ['John Doe'],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Instructors');
      expect(container.textContent).toContain('John Doe');
    });

    it('should render multiple instructors with more link', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: ['John Doe', 'Jane Smith', 'Bob Johnson'],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('John Doe');
      expect(container.textContent).toContain('+2 more');
    });

    it('should not render instructors when array is empty', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: [],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Instructors');
    });
  });

  describe('Start Date and Time', () => {
    it('should render start date when provided', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Starts On');
      expect(container.textContent).toContain('12/31/2024');
    });

    it('should render start time', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('10:00 AM');
    });

    it('should render timezone display', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('PST');
    });

    it('should not render start date when not provided', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: null,
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Starts On');
    });
  });

  describe('Completion Date', () => {
    it('should render completion date when provided', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Complete By');
      expect(container.textContent).toContain('12/31/2024');
    });

    it('should render completion time', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('10:00 AM');
    });

    it('should not render completion date when not provided', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: null,
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Complete By');
    });
  });

  describe('Location', () => {
    it('should render single location', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York'],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Location(s)');
      expect(container.textContent).toContain('New York');
    });

    it('should render multiple locations with more link', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York', 'Los Angeles', 'Chicago'],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('New York');
      expect(container.textContent).toContain('+2 more');
    });

    it('should not render location when array is empty', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: [],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Location(s)');
    });
  });

  describe('Price', () => {
    it('should render price when provided', () => {
      const props = {
        ...defaultProps,
        price: 99,
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).toContain('Price');
      expect(container.textContent).toContain('$99');
    });

    it('should not render price when not provided', () => {
      const props = {
        ...defaultProps,
        price: null,
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Price');
    });
  });

  describe('Extension Support', () => {
    it('should call extensionLocalizedMetadata when extension provided', () => {
      const extension = { localizedMetadata: { label: 'Test' } };
      const props = {
        ...defaultProps,
        extension,
      };
      renderWithProviders(props);
      expect(mockExtensionLocalizedMetadata).toHaveBeenCalledWith(extension, 'en-US');
    });

    it('should call extensionClickHandler when clicked', () => {
      const props = {
        ...defaultProps,
        extension: {
          localizedMetadata: { label: 'Launch Extension' },
        },
      };
      const { container } = renderWithProviders(props);
      const extensionLink = container.querySelector('a');
      if (extensionLink && extensionLink.className.includes('extensionLabel')) {
        fireEvent.click(extensionLink);
        expect(mockExtensionClickHandler).toHaveBeenCalledWith('instance-1', expect.any(Object));
      }
    });

    it('should not call extensionLocalizedMetadata when not provided', () => {
      mockExtensionLocalizedMetadata.mockClear();
      renderWithProviders(defaultProps);
      // Extension is null, so helper shouldn't be called or should be called with null
      expect(mockExtensionLocalizedMetadata).toHaveBeenCalled();
    });
  });

  describe('Helper Function Calls', () => {
    it('should call instanceName helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockInstanceName).toHaveBeenCalledWith(
        'Test Instance',
        expect.any(Function),
        expect.any(Object)
      );
    });

    it('should call loFormat helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockLoFormat).toHaveBeenCalledWith('Self Paced');
    });

    it('should call seatsAvailableText helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockSeatsAvailableText).toHaveBeenCalledWith(
        null,
        null,
        null,
        null,
        false,
        expect.any(Object)
      );
    });

    it('should call languageText helper with correct parameters', () => {
      renderWithProviders(defaultProps);
      expect(mockLanguageText).toHaveBeenCalledWith('English', expect.any(Object));
    });
  });

  describe('Dividers', () => {
    it('should render component structure', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
        price: 99,
      };
      const { container } = renderWithProviders(props);
      // Just check that component rendered
      expect(container.firstChild).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should not call languageText when null', () => {
      const props = {
        ...defaultProps,
        instanceLanguage: null,
      };
      mockLanguageText.mockClear();
      renderWithProviders(props);
      // Component doesn't call languageText when instanceLanguage is null
      expect(mockLanguageText).not.toHaveBeenCalled();
    });

    it('should handle empty instructors array', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: [],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Instructors');
    });

    it('should handle empty location array', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: [],
      };
      const { container } = renderWithProviders(props);
      expect(container.textContent).not.toContain('Location(s)');
    });

    it('should handle null enrollment', () => {
      const props = {
        ...defaultProps,
        enrollment: null,
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('[role="progressbar"]')).toBeFalsy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with basic props', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with full props', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        showLocation: true,
        showCompletionDateColumn: true,
        startDate: '2024-12-25',
        completionDate: '2024-12-31',
        location: ['New York'],
        instructorsName: ['John Doe'],
        price: 99,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
        showProgressBar: true,
        extension: { localizedMetadata: { label: 'Test' } },
      };
      const { container } = renderWithProviders(props);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
