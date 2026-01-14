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
import PrimeInstanceItem from '../../../components/Instance/PrimeInstanceItem/PrimeInstanceItem';
import { Provider, lightTheme } from '@adobe/react-spectrum';

// Mock dependencies
const mockSelectInstanceHandler = jest.fn();
const mockExtensionClickHandler = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  getPreferredLocalizedMetadata: (data: any) => data,
  formatMap: {
    'Self Paced': 'alm.format.selfPaced',
    'Classroom': 'alm.format.classroom',
  },
}));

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
  getFormattedDataFromIndex: (arr: string[], index: number) => arr.join(', '),
}));

jest.mock('../../../contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      contentLocale: 'en-US',
      account: {},
    },
  }),
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/Calendar', () => {
  return function Calendar() {
    return <svg data-testid="calendar-icon">Calendar</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/Location', () => {
  return function Location() {
    return <svg data-testid="location-icon">Location</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/Money', () => {
  return function Money() {
    return <svg data-testid="money-icon">Money</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/User', () => {
  return function User() {
    return <svg data-testid="user-icon">User</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => {
  return function CheckmarkCircle() {
    return <svg data-testid="checkmark-icon">Checkmark</svg>;
  };
});

describe('PrimeInstanceItem', () => {
  const defaultMessages = {
    'alm.overviewseatsAvailableMsg': 'Seats Available',
    'alm.overview.no.seats.available': 'No seats available',
    'alm.overview.waitlist.position': 'Waitlist position: ',
    'alm.text.language': 'Language',
    'alm.instance.instructors': 'Instructors',
    'alm.text.more': 'more',
    'alm.catalog.filter.completed': 'Completed',
    'alm.instance.enrolBy.label': 'Enroll by',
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
  };

  const renderWithProviders = (props: any) => {
    return render(
      <Provider theme={lightTheme} colorScheme={'light'}>
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeInstanceItem {...props} />
        </IntlProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render instance item with row role', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.querySelector('[role="row"]')).toBeTruthy();
    });

    it('should render instance name', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Test Instance')).toBeTruthy();
    });

    it('should render format label', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('alm.format.selfPaced')).toBeTruthy();
    });

    it('should render instance language', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('English')).toBeTruthy();
    });

    it('should render select button', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Select')).toBeTruthy();
    });
  });

  describe('Instance Name Click', () => {
    it('should call selectInstanceHandler when name is clicked', () => {
      renderWithProviders(defaultProps);
      const nameLink = screen.getByText('Test Instance');
      fireEvent.click(nameLink);
      expect(mockSelectInstanceHandler).toHaveBeenCalledWith('instance-1');
    });

    it('should call selectInstanceHandler when select button is clicked', () => {
      renderWithProviders(defaultProps);
      const selectButton = screen.getByText('Select');
      fireEvent.click(selectButton);
      expect(mockSelectInstanceHandler).toHaveBeenCalledWith('instance-1');
    });

    it('should have correct data-automationid on instance name', () => {
      const { container } = renderWithProviders(defaultProps);
      const nameLink = container.querySelector('[data-automationid*="selectInstance"]');
      expect(nameLink).toBeTruthy();
    });
  });

  describe('Seat Availability', () => {
    it('should render seats available when seats exist', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 5,
      };
      const { container } = renderWithProviders(props);
      // Check for seats available text
      const text = container.textContent;
      expect(text).toContain('Seats Available');
      expect(text).toContain('5');
    });

    it('should render no seats available message', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 0,
      };
      renderWithProviders(props);
      expect(screen.getByText('No seats available')).toBeTruthy();
    });

    it('should render waitlist position', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 0,
        enrollment: { state: 'WAITING' },
        waitlistPosition: 3,
      };
      const { container } = renderWithProviders(props);
      expect(screen.getByText(/Waitlist position:/)).toBeTruthy();
      expect(container.textContent).toContain('3');
    });

    it('should render seats info for CR/VC modules', () => {
      const props = {
        ...defaultProps,
        hasCrVcModule: true,
      };
      renderWithProviders(props);
      const seatsMessages = screen.getAllByText('Seats Available');
      expect(seatsMessages.length).toBeGreaterThan(0);
    });

    it('should not render seats info for enrolled users', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 5,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
      };
      const { container } = renderWithProviders(props);
      // Seats info should not be shown for enrolled users
      const seatsInfo = container.querySelector('.seatsInfo');
      expect(seatsInfo?.textContent).toBe('');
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
      expect(screen.getByText('75%')).toBeTruthy();
    });

    it('should render completed status with checkmark', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'COMPLETED', progressPercent: 100 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      const text = container.textContent;
      expect(text).toContain('Completed');
      expect(screen.getByTestId('checkmark-icon')).toBeTruthy();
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
      const text = container.textContent;
      expect(text).toContain('Enroll by');
      expect(text).toContain('12/31/2024');
    });

    it('should not render enroll by date for enrolled users', () => {
      const props = {
        ...defaultProps,
        enrollByDate: '2024-12-31',
        enrollment: { state: 'ENROLLED' },
      };
      renderWithProviders(props);
      expect(screen.queryByText('Enroll by')).toBeFalsy();
    });
  });

  describe('Start Date and Instructor', () => {
    it('should render start date when provided', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
      };
      renderWithProviders(props);
      const dates = screen.getAllByText(/12\/31\/2024/);
      expect(dates.length).toBeGreaterThan(0);
    });

    it('should render start time with timezone', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        startDate: '2024-12-25',
      };
      renderWithProviders(props);
      expect(screen.getByText(/10:00 AM/)).toBeTruthy();
      expect(screen.getByText('PST')).toBeTruthy();
    });

    it('should render instructors name', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: ['John Doe'],
      };
      renderWithProviders(props);
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('should render multiple instructors with more link', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: ['John Doe', 'Jane Smith', 'Bob Johnson'],
      };
      renderWithProviders(props);
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('+2 more')).toBeTruthy();
    });

    it('should render user icon for mobile', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: ['John Doe'],
      };
      renderWithProviders(props);
      expect(screen.getByTestId('user-icon')).toBeTruthy();
    });
  });

  describe('Completion Date', () => {
    it('should render completion date when provided', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
      };
      renderWithProviders(props);
      const dates = screen.getAllByText(/12\/31\/2024/);
      expect(dates.length).toBeGreaterThan(0);
    });

    it('should render completion time', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
      };
      renderWithProviders(props);
      expect(screen.getByText(/10:00 AM/)).toBeTruthy();
    });

    it('should render calendar icon for mobile', () => {
      const props = {
        ...defaultProps,
        showCompletionDateColumn: true,
        completionDate: '2024-12-31',
      };
      renderWithProviders(props);
      const calendarIcons = screen.getAllByTestId('calendar-icon');
      expect(calendarIcons.length).toBeGreaterThan(0);
    });
  });

  describe('Location', () => {
    it('should render location when provided', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York'],
      };
      renderWithProviders(props);
      expect(screen.getByText('New York')).toBeTruthy();
    });

    it('should render multiple locations with more link', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York', 'Los Angeles', 'Chicago'],
      };
      renderWithProviders(props);
      expect(screen.getByText('New York')).toBeTruthy();
      expect(screen.getByText('+2 more')).toBeTruthy();
    });

    it('should render location icon for mobile', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York'],
      };
      renderWithProviders(props);
      expect(screen.getByTestId('location-icon')).toBeTruthy();
    });
  });

  describe('Price', () => {
    it('should render price when provided', () => {
      const props = {
        ...defaultProps,
        price: 99,
      };
      renderWithProviders(props);
      expect(screen.getByText('$99')).toBeTruthy();
    });

    it('should render money icon for mobile', () => {
      const props = {
        ...defaultProps,
        price: 99,
      };
      renderWithProviders(props);
      expect(screen.getByTestId('money-icon')).toBeTruthy();
    });

    it('should not render price when not provided', () => {
      renderWithProviders(defaultProps);
      expect(screen.queryByTestId('money-icon')).toBeFalsy();
    });
  });

  describe('Extension Support', () => {
    it('should render extension link when provided', () => {
      const props = {
        ...defaultProps,
        extension: {
          localizedMetadata: { label: 'Launch Extension' },
        },
      };
      renderWithProviders(props);
      expect(screen.getByText('Launch Extension')).toBeTruthy();
    });

    it('should call extensionClickHandler when clicked', () => {
      const props = {
        ...defaultProps,
        extension: {
          localizedMetadata: { label: 'Launch Extension' },
        },
      };
      renderWithProviders(props);
      const extensionLink = screen.getByText('Launch Extension');
      fireEvent.click(extensionLink);
      expect(mockExtensionClickHandler).toHaveBeenCalledWith('instance-1', expect.any(Object));
    });

    it('should not render extension link when not provided', () => {
      renderWithProviders(defaultProps);
      expect(screen.queryByText('Launch Extension')).toBeFalsy();
    });
  });

  describe('Accessibility', () => {
    it('should have role row on container', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.querySelector('[role="row"]')).toBeTruthy();
    });

    it('should have role cell on cells', () => {
      const { container } = renderWithProviders(defaultProps);
      const cells = container.querySelectorAll('[role="cell"]');
      expect(cells.length).toBeGreaterThan(0);
    });

    it('should have tabIndex on instance name link', () => {
      renderWithProviders(defaultProps);
      const nameLink = screen.getByText('Test Instance');
      expect(nameLink.getAttribute('tabIndex')).toBe('0');
    });

    it('should have aria-hidden on mobile icons', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: ['New York'],
      };
      const { container } = renderWithProviders(props);
      const hiddenIcons = container.querySelectorAll('[aria-hidden="true"]');
      expect(hiddenIcons.length).toBeGreaterThan(0);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty instructors array', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        instructorsName: [],
      };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('.instructorsName')).toBeFalsy();
    });

    it('should handle empty location array', () => {
      const props = {
        ...defaultProps,
        showLocation: true,
        location: [],
      };
      const { container } = renderWithProviders(props);
      // Should not render location content
      const locationWrapper = container.querySelector('.locationWrapper');
      expect(locationWrapper?.textContent).toBe('');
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

    it('should handle missing dates', () => {
      const props = {
        ...defaultProps,
        showStartDateAndInstructor: true,
        showCompletionDateColumn: true,
        startDate: null,
        completionDate: null,
      };
      const { container } = renderWithProviders(props);
      // Dates should not be rendered
      expect(container.querySelector('.startDate')).toBeFalsy();
      expect(container.querySelector('.completionDate')).toBeFalsy();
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
      };
      const { container } = renderWithProviders(props);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

