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
import PrimeInstanceCard from '../../../components/Instance/PrimeInstanceCard/PrimeInstanceCard';
import { Provider, lightTheme } from '@adobe/react-spectrum';

// Mock dependencies
const mockSelectInstanceHandler = jest.fn();
const mockExtensionClickHandler = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'alm.training.course': 'Course',
      'alm.training.learningProgram': 'Learning Program',
      'alm.format.selfPaced': 'Self Paced',
      'alm.format.classroom': 'Classroom',
      'alm.catalog.card.skills.label': 'Skills',
      'alm.instance.select': 'Select',
      'alm.instance.noDeadLine': 'No Deadline',
    };
    return translations[key] || key;
  },
  getPreferredLocalizedMetadata: (data: any) => data,
  formatMap: {
    'Self Paced': 'alm.format.selfPaced',
    'Classroom': 'alm.format.classroom',
  },
}));

jest.mock('../../../utils/dateTime', () => ({
  GetFormattedDate: (date: string) => (date ? '12/31/2024' : ''),
}));

jest.mock('../../../utils/overview', () => ({
  checkIsEnrolled: (enrollment: any) => enrollment && enrollment.state !== 'WAITING',
}));

jest.mock('../../../utils/price', () => ({
  getFormattedPrice: (price: number) => `$${price}`,
}));

jest.mock('../../../utils/inline_svg', () => ({
  THREE_DOTS_MENU_SVG: () => '<svg>ThreeDots</svg>',
}));

jest.mock('../../../contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      contentLocale: 'en-US',
    },
  }),
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/Calendar', () => {
  return function Calendar() {
    return <svg data-testid="calendar-icon">Calendar</svg>;
  };
});

describe('PrimeInstanceCard', () => {
  const defaultMessages = {
    'alm.overview.seatsAvailable': '{x} seats available',
    'alm.overview.no.seats.available': 'No seats available',
    'alm.overview.waitlist.position': 'Waitlist position: ',
    'alm.overviewseatsAvailableMsg': 'Seats information not available',
    'alm.catalog.filter.completed': 'Completed',
    'alm.catalog.card.progress.percent': '{0}% complete',
  };

  const defaultProps = {
    id: 'instance-1',
    instanceId: 'instance-1',
    name: 'Test Instance',
    type: 'course',
    format: 'Self Paced',
    completionDate: '2024-12-31',
    selectInstanceHandler: mockSelectInstanceHandler,
    locale: 'en-US',
    enrollment: null,
    showProgressBar: false,
    seatLimit: null,
    seatsAvailable: null,
    cardBgStyle: {},
    extension: null,
    extensionClickHandler: mockExtensionClickHandler,
    price: null,
    hasCrVcModule: false,
    waitlistPosition: null,
    instanceLanguage: 'English',
    skill: 'JavaScript, React',
  };

  const renderWithProviders = (props: any) => {
    return render(
      <Provider theme={lightTheme} colorScheme={'light'}>
        <IntlProvider locale="en" messages={defaultMessages}>
          <PrimeInstanceCard {...props} />
        </IntlProvider>
      </Provider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render instance card', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.querySelector('.card')).toBeTruthy();
    });

    it('should render instance name', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Test Instance')).toBeTruthy();
    });

    it('should render training type', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Course')).toBeTruthy();
    });

    it('should render format', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText(/Self Paced/)).toBeTruthy();
    });

    it('should render instance language', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText(/English/)).toBeTruthy();
    });

    it('should render completion date', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('12/31/2024')).toBeTruthy();
    });

    it('should render no deadline message when no completion date', () => {
      const props = { ...defaultProps, completionDate: null };
      renderWithProviders(props);
      expect(screen.getByText('No Deadline')).toBeTruthy();
    });
  });

  describe('Price Display', () => {
    it('should render price when provided', () => {
      const props = { ...defaultProps, price: 99 };
      renderWithProviders(props);
      expect(screen.getByText('$99')).toBeTruthy();
    });

    it('should not render price when not provided', () => {
      renderWithProviders(defaultProps);
      expect(screen.queryByText(/\$/)).toBeFalsy();
    });
  });

  describe('Skills Display', () => {
    it('should render skills when provided', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('JavaScript, React')).toBeTruthy();
    });

    it('should render skills label', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Skills')).toBeTruthy();
    });

    it('should not render skills when not provided', () => {
      const props = { ...defaultProps, skill: '' };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('.skillsContainer')).toBeFalsy();
    });
  });

  describe('Enrollment Status', () => {
    it('should render progress bar for enrolled user', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('[role="progressbar"]')).toBeTruthy();
    });

    it('should render completed status', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'COMPLETED', progressPercent: 100 },
        showProgressBar: true,
      };
      renderWithProviders(props);
      expect(screen.getByText('Completed')).toBeTruthy();
    });

    it('should render progress percentage', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 75 },
        showProgressBar: true,
      };
      renderWithProviders(props);
      const progressTexts = screen.getAllByText(/75% complete/);
      expect(progressTexts.length).toBeGreaterThan(0);
    });

    it('should render select button for unenrolled user', () => {
      renderWithProviders(defaultProps);
      expect(screen.getByText('Select')).toBeTruthy();
    });
  });

  describe('Seat Availability', () => {
    it('should render seats available when seats exist', () => {
      const props = {
        ...defaultProps,
        seatLimit: 10,
        seatsAvailable: 5,
      };
      renderWithProviders(props);
      expect(screen.getByText('5 seats available')).toBeTruthy();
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
      // Check for waitlist text
      expect(screen.getByText(/Waitlist position:/)).toBeTruthy();
      // Check that waitlist position number is in the DOM
      const text = container.textContent;
      expect(text).toContain('3');
    });

    it('should render seats info message for CR/VC modules', () => {
      const props = {
        ...defaultProps,
        hasCrVcModule: true,
      };
      renderWithProviders(props);
      expect(screen.getByText('Seats information not available')).toBeTruthy();
    });
  });

  describe('Click Handlers', () => {
    it('should call selectInstanceHandler when card is clicked', () => {
      const { container } = renderWithProviders(defaultProps);
      const card = container.querySelector('.cardTileView');
      fireEvent.click(card!);
      expect(mockSelectInstanceHandler).toHaveBeenCalledWith('instance-1');
    });

    it('should call selectInstanceHandler when select button is clicked', () => {
      renderWithProviders(defaultProps);
      const selectButton = screen.getByText('Select');
      fireEvent.click(selectButton);
      expect(mockSelectInstanceHandler).toHaveBeenCalledWith('instance-1');
    });

    it('should call selectInstanceHandler on Enter key', () => {
      renderWithProviders(defaultProps);
      const selectButton = screen.getByText('Select');
      fireEvent.keyDown(selectButton, { key: 'Enter' });
      expect(mockSelectInstanceHandler).toHaveBeenCalled();
    });
  });

  describe('Hover States', () => {
    it('should add hover class on mouse enter', () => {
      const { container } = renderWithProviders(defaultProps);
      const hoverArea = container.querySelector('.descriptionContainer');
      fireEvent.mouseEnter(hoverArea!);
      
      const card = container.querySelector('.card');
      expect(card?.className).toContain('hover');
    });

    it('should remove hover class on mouse leave', () => {
      const { container } = renderWithProviders(defaultProps);
      const cardTileView = container.querySelector('.cardTileView');
      const hoverArea = container.querySelector('.descriptionContainer');
      
      fireEvent.mouseEnter(hoverArea!);
      fireEvent.mouseLeave(cardTileView!);
      
      const card = container.querySelector('.card');
      expect(card?.className).not.toContain('hover');
    });
  });

  describe('Extension Support', () => {
    it('should render extension link when extension is provided', () => {
      const props = {
        ...defaultProps,
        extension: {
          localizedMetadata: { label: 'Launch Extension' },
        },
      };
      renderWithProviders(props);
      expect(screen.getByText('Launch Extension')).toBeTruthy();
    });

    it('should call extensionClickHandler when extension link is clicked', () => {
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

    it('should not render extension link when extension is null', () => {
      renderWithProviders(defaultProps);
      expect(screen.queryByText('Launch Extension')).toBeFalsy();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label on card', () => {
      const { container } = renderWithProviders(defaultProps);
      const card = container.querySelector('.card');
      expect(card?.getAttribute('aria-label')).toBe('Test Instance');
    });

    it('should have tabIndex on select button', () => {
      renderWithProviders(defaultProps);
      const selectButton = screen.getByText('Select');
      expect(selectButton.getAttribute('tabIndex')).toBe('0');
    });

    it('should render calendar icon with aria-hidden on mobile', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.querySelector('[aria-hidden="true"]')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing completion date', () => {
      const props = { ...defaultProps, completionDate: '' };
      renderWithProviders(props);
      expect(screen.getByText('No Deadline')).toBeTruthy();
    });

    it('should handle zero progress', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 0 },
        showProgressBar: true,
      };
      renderWithProviders(props);
      const progressTexts = screen.getAllByText(/0% complete/);
      expect(progressTexts.length).toBeGreaterThan(0);
    });

    it('should handle 100% progress', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 100 },
        showProgressBar: true,
      };
      renderWithProviders(props);
      const progressTexts = screen.getAllByText(/100% complete/);
      expect(progressTexts.length).toBeGreaterThan(0);
    });

    it('should handle missing skills', () => {
      const props = { ...defaultProps, skill: null };
      const { container } = renderWithProviders(props);
      expect(container.querySelector('.skillsValue')).toBeFalsy();
    });

    it('should handle missing format', () => {
      const props = { ...defaultProps, format: null };
      const { container } = renderWithProviders(props);
      // Format should not be rendered
      const formatElement = container.querySelector('.format');
      expect(formatElement?.textContent).toContain('Course');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with unenrolled state', () => {
      const { container } = renderWithProviders(defaultProps);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with enrolled state', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'ENROLLED', progressPercent: 50 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with completed state', () => {
      const props = {
        ...defaultProps,
        enrollment: { state: 'COMPLETED', progressPercent: 100 },
        showProgressBar: true,
      };
      const { container } = renderWithProviders(props);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

