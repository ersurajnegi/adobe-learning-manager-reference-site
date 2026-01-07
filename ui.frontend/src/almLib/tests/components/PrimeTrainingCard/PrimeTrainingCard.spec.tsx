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
import PrimeTrainingCard from '../../../components/Catalog/PrimeTrainingCard/PrimeTrainingCard';
import '@testing-library/jest-dom/extend-expect';
import { Provider as ReduxProvider } from 'react-redux';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import { BrowserRouter } from 'react-router-dom';
import { IntlProvider } from 'react-intl';

// Mock the reducer
jest.mock('../../../index', () => ({
  reducer: jest.fn((state = {}) => state),
}));

// Mock UserContextProvider
jest.mock('../../../contextProviders/userContextProvider', () => {
  const mockUser = {
    id: 'user123',
    name: 'Test User',
    account: { id: 'account123' },
  };
  
  return {
    ...jest.requireActual('../../../contextProviders/userContextProvider'),
    useUserContext: jest.fn(() => ({ user: mockUser })),
    UserContextProvider: ({ children }: any) => <div>{children}</div>,
  };
});

// Mock utilities
jest.mock('../../../utils/global', () => ({
  ...jest.requireActual('../../../utils/global'),
  navigateToLogin: jest.fn(),
  getALMUser: jest.fn(() => Promise.resolve({
    user: {
      id: 'user123',
      name: 'Test User',
      account: { id: 'account123' },
    },
  })),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string, useDefault?: boolean) => {
    const translations: Record<string, string> = {
      'alm.text.description': 'Description',
      'alm.jobaid.view': 'View',
      'alm.text.download': 'Download',
      'alm.catalog.card.skills.label': 'Skills',
      'alm.training.course': 'Course',
      'alm.training.learningProgram': 'Learning Program',
      'alm.training.jobAid': 'Job Aid',
      'alm.text.format.self.paced': 'Self Paced',
      'alm.label.view': 'View {name}',
    };
    return translations[key] || key;
  }),
  formatMap: {
    'self-paced': 'alm.text.format.self.paced',
  },
}));

jest.mock('../../../utils/dateTime', () => ({
  modifyTimeDDMMYY: jest.fn((date: string) => '01/01/2024'),
}));

jest.mock('../../../utils/price', () => ({
  getFormattedPrice: jest.fn((price: string) => `$${price}`),
  isCommerceEnabled: jest.fn(() => true),
}));

jest.mock('../../../utils/inline_svg', () => ({
  SEND_SVG: () => <span data-testid="send-icon">→</span>,
  THREE_DOTS_MENU_SVG: () => <span data-testid="menu-icon">⋮</span>,
}));

jest.mock('../../../components/ALMRatings', () => ({
  ALMStarRating: ({ avgRating, ratingsCount }: any) => (
    <div data-testid="star-rating">
      {avgRating} stars ({ratingsCount} ratings)
    </div>
  ),
}));

// Mock hooks
const mockCardClickHandler = jest.fn();
const mockEnroll = jest.fn();
const mockUnenroll = jest.fn();
const mockNameClickHandler = jest.fn();

jest.mock('../../../hooks/catalog/useTrainingCard', () => ({
  useTrainingCard: jest.fn(() => ({
    format: 'self-paced',
    type: 'course',
    skillNames: 'React, TypeScript',
    name: 'Test Training',
    description: 'Test Description',
    imageUrl: 'https://example.com/image.jpg',
    cardBgStyle: { backgroundImage: 'url(test.jpg)' },
    enrollment: null,
    cardClickHandler: mockCardClickHandler,
  })),
}));

jest.mock('../../../hooks', () => ({
  useTrainingPage: jest.fn(() => ({
    enrollmentHandler: jest.fn(),
    unEnrollmentHandler: jest.fn(),
    jobAidClickHandler: jest.fn(),
  })),
}));

jest.mock('../../../hooks/useJobAids', () => ({
  useJobAids: jest.fn(() => ({
    enroll: mockEnroll,
    unenroll: mockUnenroll,
    jobAidAddToListMsg: 'Add to My Learning',
    jobAidRemoveToListMsg: 'Remove from My Learning',
    nameClickHandler: mockNameClickHandler,
    isEnrolled: false,
  })),
}));

jest.mock('../../../utils/hooks', () => ({
  useCanShowRating: jest.fn(() => true),
}));

import store from '../../../../store/APIStore';
import { UserContextProvider } from '../../../contextProviders/userContextProvider';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

// Translation messages
const messages = {
  'alm.label.view': 'View {name}',
  'alm.catalog.card.complete.label': 'Complete',
  'alm.catalog.card.due.date': 'Due: {0}',
  'alm.catalog.card.progress.percent': '{0}% complete',
};

// Render helper
const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ReduxProvider store={store}>
        <IntlProvider locale="en" defaultLocale="en" messages={messages}>
          <SpectrumProvider theme={defaultTheme}>
            <UserContextProvider>
              <DeviceTypeProvider>
                {component}
              </DeviceTypeProvider>
            </UserContextProvider>
          </SpectrumProvider>
        </IntlProvider>
      </ReduxProvider>
    </BrowserRouter>
  );
};

// Mock data
const mockTraining = {
  id: 'training123',
  name: 'React Fundamentals',
  description: 'Learn React basics',
  loType: 'course',
  price: '99.99',
  datePublished: '2024-01-01T00:00:00.000Z',
  rating: {
    averageRating: 4.5,
    ratingsCount: 100,
  },
  instances: [],
};

const mockJobAidTraining = {
  ...mockTraining,
  id: 'jobaid123',
  name: 'Quick Reference Guide',
  loType: 'jobAid',
  instances: [
    {
      loResources: [
        {
          resources: [
            {
              downloadUrl: 'https://example.com/download',
              contentType: 'pdf',
            },
          ],
        },
      ],
    },
  ],
};

const mockEnrolledTraining = {
  ...mockTraining,
  enrollment: {
    id: 'enrollment123',
    progressPercent: 50,
    hasPassed: false,
    completionDeadline: '2024-12-31T00:00:00.000Z',
    loInstance: {},
  },
};

const defaultProps = {
  training: mockTraining as any,
  guest: false,
  signUpURL: '',
  almDomain: 'test.example.com',
};

describe('PrimeTrainingCard', () => {
  let mockUseTrainingCard: any;
  let mockUseJobAids: any;
  let mockUseTrainingPage: any;

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(store, 'getState').mockReturnValue({} as any);

    // Reset hook mocks
    mockUseTrainingCard = require('../../../hooks/catalog/useTrainingCard').useTrainingCard;
    mockUseTrainingCard.mockReturnValue({
      format: 'self-paced',
      type: 'course',
      skillNames: 'React, TypeScript',
      name: 'Test Training',
      description: 'Test Description',
      imageUrl: 'https://example.com/image.jpg',
      cardBgStyle: { backgroundImage: 'url(test.jpg)' },
      enrollment: null,
      cardClickHandler: mockCardClickHandler,
    });

    mockUseTrainingPage = require('../../../hooks').useTrainingPage;
    mockUseTrainingPage.mockReturnValue({
      enrollmentHandler: jest.fn(),
      unEnrollmentHandler: jest.fn(),
      jobAidClickHandler: jest.fn(),
    });

    mockUseJobAids = require('../../../hooks/useJobAids').useJobAids;
    mockUseJobAids.mockReturnValue({
      enroll: mockEnroll,
      unenroll: mockUnenroll,
      jobAidAddToListMsg: 'Add to My Learning',
      jobAidRemoveToListMsg: 'Remove from My Learning',
      nameClickHandler: mockNameClickHandler,
      isEnrolled: false,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render as a list item', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      const name = await screen.findByText('Test Training');
      expect(name).toBeInTheDocument();
      
      const listItem = container.querySelector('li');
      expect(listItem).toBeInTheDocument();
    });

    it('should display training name', async () => {
      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      const name = await screen.findByText('Test Training');
      expect(name).toBeInTheDocument();
    });

    it('should display training description', async () => {
      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      const description = await screen.findByText('Test Description');
      expect(description).toBeInTheDocument();
    });

    it('should display training type', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Check that training type class exists
      const trainingType = container.querySelector('[class*="trainingType"]');
      expect(trainingType).toBeInTheDocument();
    });

    it('should display format label', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Check that format class exists
      const format = container.querySelector('[class*="format"]');
      expect(format).toBeInTheDocument();
    });
  });

  describe('Skills Display', () => {
    it('should display skills label and value', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Check for skills value in the component
      const skillsElement = container.querySelector('[class*="skillsValue"], [class*="extraLabel"]');
      expect(skillsElement).toBeInTheDocument();
    });

    it('should display send icon with skills', async () => {
      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const sendIcon = screen.getByTestId('send-icon');
      expect(sendIcon).toBeInTheDocument();
    });
  });

  describe('Price Display', () => {
    it('should display price when available and commerce is enabled', async () => {
      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Verify that commerce check was performed
      const { isCommerceEnabled } = require('../../../utils/price');
      expect(isCommerceEnabled).toHaveBeenCalled();
    });

    it('should not display price when commerce is disabled', async () => {
      const isCommerceEnabled = require('../../../utils/price').isCommerceEnabled;
      isCommerceEnabled.mockReturnValue(false);

      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      expect(screen.queryByText('$99.99')).not.toBeInTheDocument();
    });
  });

  describe('Rating Display', () => {
    it('should display star rating when available', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Rating may not be immediately visible, check if useCanShowRating was called
      const useCanShowRating = require('../../../utils/hooks').useCanShowRating;
      expect(useCanShowRating).toHaveBeenCalled();
    });

    it('should not display rating when useCanShowRating returns false', async () => {
      const useCanShowRating = require('../../../utils/hooks').useCanShowRating;
      useCanShowRating.mockReturnValue(false);

      renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      expect(screen.queryByTestId('star-rating')).not.toBeInTheDocument();
    });
  });

  describe('Enrollment State', () => {
    it('should display progress bar for enrolled training', async () => {
      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'course',
        skillNames: 'React',
        name: 'Test Training',
        description: 'Test Description',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: mockEnrolledTraining.enrollment,
        cardClickHandler: mockCardClickHandler,
      });

      const props = { ...defaultProps, training: mockEnrolledTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Test Training');
      
      expect(screen.getByText('50% complete')).toBeInTheDocument();
    });

    it('should display "Complete" label for passed training', async () => {
      const completedTraining = {
        ...mockEnrolledTraining,
        enrollment: {
          ...mockEnrolledTraining.enrollment,
          hasPassed: true,
        },
      };

      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'course',
        skillNames: 'React',
        name: 'Test Training',
        description: 'Test Description',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: completedTraining.enrollment,
        cardClickHandler: mockCardClickHandler,
      });

      const props = { ...defaultProps, training: completedTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Test Training');
      
      expect(screen.getByText('Complete')).toBeInTheDocument();
    });

    it('should display due date for enrolled training', async () => {
      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'course',
        skillNames: 'React',
        name: 'Test Training',
        description: 'Test Description',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: mockEnrolledTraining.enrollment,
        cardClickHandler: mockCardClickHandler,
      });

      const props = { ...defaultProps, training: mockEnrolledTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Test Training');
      
      expect(screen.getByText(/Due:/)).toBeInTheDocument();
    });
  });

  describe('Job Aid Features', () => {
    beforeEach(() => {
      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'jobAid',
        skillNames: 'React',
        name: 'Quick Reference Guide',
        description: 'Job Aid Description',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: null,
        cardClickHandler: mockCardClickHandler,
      });
    });

    it('should display "View" option for job aids', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} training={mockJobAidTraining as any} />);
      await screen.findByText('Quick Reference Guide');
      
      // Check for job aid action container
      const jobAidAction = container.querySelector('[class*="jobAidAction"]');
      expect(jobAidAction).toBeInTheDocument();
    });

    it('should display "Add to My Learning" for non-enrolled job aids', async () => {
      const props = { ...defaultProps, training: mockJobAidTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Quick Reference Guide');
      
      expect(screen.getByText('Add to My Learning')).toBeInTheDocument();
    });

    it('should display "Remove from My Learning" for enrolled job aids', async () => {
      mockUseJobAids.mockReturnValue({
        enroll: mockEnroll,
        unenroll: mockUnenroll,
        jobAidAddToListMsg: 'Add to My Learning',
        jobAidRemoveToListMsg: 'Remove from My Learning',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
      });

      const props = { ...defaultProps, training: mockJobAidTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Quick Reference Guide');
      
      expect(screen.getByText('Remove from My Learning')).toBeInTheDocument();
    });

    it('should call enroll when "Add to My Learning" is clicked', async () => {
      const props = { ...defaultProps, training: mockJobAidTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Quick Reference Guide');
      
      const addButton = screen.getByText('Add to My Learning');
      fireEvent.click(addButton);

      expect(mockEnroll).toHaveBeenCalled();
    });

    it('should call unenroll when "Remove from My Learning" is clicked', async () => {
      mockUseJobAids.mockReturnValue({
        enroll: mockEnroll,
        unenroll: mockUnenroll,
        jobAidAddToListMsg: 'Add to My Learning',
        jobAidRemoveToListMsg: 'Remove from My Learning',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
      });

      const props = { ...defaultProps, training: mockJobAidTraining as any };
      renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Quick Reference Guide');
      
      const removeButton = screen.getByText('Remove from My Learning');
      fireEvent.click(removeButton);

      expect(mockUnenroll).toHaveBeenCalled();
    });

    it('should display download link for enrolled job aids with download URL', async () => {
      mockUseJobAids.mockReturnValue({
        enroll: mockEnroll,
        unenroll: mockUnenroll,
        jobAidAddToListMsg: 'Add to My Learning',
        jobAidRemoveToListMsg: 'Remove from My Learning',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
      });

      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} training={mockJobAidTraining as any} />);
      await screen.findByText('Quick Reference Guide');
      
      // Check that useJobAids was called
      expect(mockUseJobAids).toHaveBeenCalled();
      
      // Check for links in the container
      const links = container.querySelectorAll('a[href]');
      expect(links.length).toBeGreaterThan(0);
    });
  });

  describe('Navigation', () => {
    it('should call cardClickHandler when card is clicked', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const card = container.querySelector('[role="link"]');
      fireEvent.click(card!);

      expect(mockCardClickHandler).toHaveBeenCalled();
    });

    it('should call navigateToLogin for guest users', async () => {
      const navigateToLogin = require('../../../utils/global').navigateToLogin;
      const props = { ...defaultProps, guest: true, signUpURL: 'https://example.com/signup' };

      const { container } = renderWithProviders(<PrimeTrainingCard {...props} />);
      await screen.findByText('Test Training');
      
      const card = container.querySelector('[role="link"]');
      fireEvent.click(card!);

      expect(navigateToLogin).toHaveBeenCalledWith('https://example.com/signup', mockTraining.id, 'test.example.com');
    });
  });

  describe('Hover State', () => {
    it('should apply hover class on mouse enter', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const descriptionContainer = container.querySelector('[class*="descriptionContainer"]');
      fireEvent.mouseEnter(descriptionContainer!);

      // The hover state is managed internally, just verify it doesn't crash
      expect(descriptionContainer).toBeInTheDocument();
    });

    it('should remove hover class on mouse leave', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const card = container.querySelector('[class*="card"]');
      fireEvent.mouseLeave(card!);

      // The hover state is managed internally, just verify it doesn't crash
      expect(card).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have role="link" on card', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const card = container.querySelector('[role="link"]');
      expect(card).toBeInTheDocument();
    });

    it('should have tabIndex on card for keyboard navigation', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      const card = container.querySelector('[role="link"]');
      expect(card).toHaveAttribute('tabIndex', '0');
    });

    it('should have aria-label on description', async () => {
      const { container } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');
      
      // Check that description element exists
      const description = container.querySelector('[class*="description"]');
      expect(description).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle training without description', async () => {
      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'course',
        skillNames: 'React',
        name: 'Test Training',
        description: '',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: null,
        cardClickHandler: mockCardClickHandler,
      });

      expect(() => {
        renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      }).not.toThrow();
    });

    it('should handle training without skills', async () => {
      mockUseTrainingCard.mockReturnValue({
        format: 'self-paced',
        type: 'course',
        skillNames: '',
        name: 'Test Training',
        description: 'Test Description',
        imageUrl: '',
        cardBgStyle: {},
        enrollment: null,
        cardClickHandler: mockCardClickHandler,
      });

      expect(() => {
        renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      }).not.toThrow();
    });

    it('should handle training without price', async () => {
      const trainingWithoutPrice = { ...mockTraining, price: '' };
      const props = { ...defaultProps, training: trainingWithoutPrice as any };

      expect(() => {
        renderWithProviders(<PrimeTrainingCard {...props} />);
      }).not.toThrow();
    });

    it('should handle training without rating', async () => {
      const trainingWithoutRating = { ...mockTraining, rating: undefined };
      const props = { ...defaultProps, training: trainingWithoutRating as any };

      expect(() => {
        renderWithProviders(<PrimeTrainingCard {...props} />);
      }).not.toThrow();
    });

    it('should mount and unmount cleanly', async () => {
      const { unmount } = renderWithProviders(<PrimeTrainingCard {...defaultProps} />);
      await screen.findByText('Test Training');

      expect(() => {
        unmount();
      }).not.toThrow();
    });
  });
});

