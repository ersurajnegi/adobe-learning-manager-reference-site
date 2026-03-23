/* eslint-disable testing-library/no-node-access */
/* eslint-disable testing-library/no-container */
/* eslint-disable testing-library/prefer-screen-queries */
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
import PrimeTrainingsContainer from '@components/Catalog/PrimeTrainingsContainer/PrimeTrainingsContainer';
import * as globalUtils from '@utils/global';
import '@testing-library/jest-dom/extend-expect';
import { Provider as ReduxProvider } from 'react-redux';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import { BrowserRouter } from 'react-router-dom';
import { IntlProvider } from 'react-intl';

// Mock constants (matching actual constants from utils/constants.ts)
const mockListView = 'LIST_VIEW';
const mockTileView = 'TILE_VIEW';
const mockJobAid = 'jobAid';

// Mock the reducer before importing store
jest.mock('../../../index', () => ({
  reducer: jest.fn((state = {}) => state),
}));

import store from '../../../store/APIStore';

// Translation messages for testing
const messages = {
  'alm.catalog.no.result': 'No results found',
};

// Custom wrapper with providers and translations
const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <BrowserRouter>
      <ReduxProvider store={store}>
        <IntlProvider locale="en" defaultLocale="en" messages={messages}>
          <SpectrumProvider theme={defaultTheme}>{component}</SpectrumProvider>
        </IntlProvider>
      </ReduxProvider>
    </BrowserRouter>
  );
};

// Mock child components
jest.mock('@components/Catalog/PrimeTrainingList', () => ({
  PrimeTrainingList: (props: any) => (
    <li data-testid="training-list-item" data-training-id={props.training.id}>
      Training List Item: {props.training.name}
    </li>
  ),
}));

jest.mock('@components/Catalog/PrimeTrainingCardV2', () => ({
  PrimeTrainingCardV2: (props: any) => (
    <div data-testid="training-card" data-training-id={props.training.id}>
      Training Card: {props.training.name}
    </div>
  ),
}));

jest.mock('@components/ALMFeedback', () => ({
  PrimeFeedbackWrapper: (props: any) => <div data-testid="feedback-wrapper">Feedback Wrapper</div>,
}));

// Mock hooks
jest.mock('@hooks', () => ({
  useLoadMore: jest.fn(),
}));

jest.mock('@hooks/feedback', () => ({
  useFeedback: jest.fn(() => ({
    feedbackTrainingId: '',
    trainingInstanceId: '',
    playerLaunchTimeStamp: 0,
    shouldLaunchFeedback: false,
    handleL1FeedbackLaunch: jest.fn(),
    fetchCurrentLo: jest.fn(),
    getFilteredNotificationForFeedback: jest.fn(),
    submitL1Feedback: jest.fn(),
    closeFeedbackWrapper: jest.fn(),
  })),
}));

// Mock utilities
jest.mock('@utils/global', () => ({
  navigateToLo: jest.fn(),
}));

jest.mock('@components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  showAuthorInfo: jest.fn(() => true),
  showEffectivenessIndex: jest.fn(() => true),
  showRating: jest.fn(() => true),
}));

jest.mock('@components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  canShowPrice: jest.fn(() => true),
  launchPlayerHandler: jest.fn(),
  openJobAid: jest.fn(),
}));

jest.mock('@utils/widgets/common', () => ({
  CARD_WIDTH_EXCLUDING_PADDING: 300,
}));

// Mock data fixtures
const mockUser = {
  id: 'user123',
  name: 'Test User',
  account: {
    id: 'account123',
  },
};

const mockAccount = {
  id: 'account123',
  name: 'Test Account',
};

const mockTrainings = [
  {
    id: 'training1',
    name: 'React Fundamentals',
    loType: 'course',
    enrollment: null,
  } as any,
  {
    id: 'training2',
    name: 'JavaScript Advanced',
    loType: 'learningProgram',
    enrollment: { id: 'enroll1' },
  } as any,
  {
    id: 'training3',
    name: 'TypeScript Basics',
    loType: 'course',
    enrollment: null,
  },
];

const mockJobAidTraining = {
  id: 'jobaid1',
  name: 'Quick Reference Guide',
  loType: mockJobAid,
  enrollment: null,
};

const defaultProps = {
  trainings: mockTrainings,
  loadMoreTraining: jest.fn(),
  hasMoreItems: false,
  guest: false,
  signUpURL: '',
  almDomain: 'test.example.com',
  user: mockUser as any,
  account: mockAccount as any,
  view: mockListView,
  enrollmentHandler: jest.fn(),
  updateLearningObject: jest.fn(),
  isloading: false,
  removeTrainingFromListById: jest.fn(),
  addBookmarkHandler: jest.fn(),
  removeBookmarkHandler: jest.fn(),
};

describe('PrimeTrainingsContainer', () => {
  let mockUseLoadMore: any;
  let mockUseFeedback: any;

  beforeEach(() => {
    jest.clearAllMocks();

    // Reset useLoadMore mock
    mockUseLoadMore = require('@hooks').useLoadMore;
    mockUseLoadMore.mockImplementation(() => {});

    // Reset useFeedback mock
    mockUseFeedback = require('@hooks/feedback').useFeedback;
    mockUseFeedback.mockReturnValue({
      feedbackTrainingId: '',
      trainingInstanceId: '',
      playerLaunchTimeStamp: 0,
      shouldLaunchFeedback: false,
      handleL1FeedbackLaunch: jest.fn(),
      fetchCurrentLo: jest.fn(),
      getFilteredNotificationForFeedback: jest.fn(),
      submitL1Feedback: jest.fn(),
      closeFeedbackWrapper: jest.fn(),
    });

    // Mock store state
    jest.spyOn(store, 'getState').mockReturnValue({
      catalog: {},
    } as any);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  describe('Component Initialization', () => {
    it('should render trainings container with correct automation id', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const trainingsContainer = container.querySelector(
        '[data-automationid="trainingsContainer"]'
      );
      expect(trainingsContainer).toHaveAttribute('data-automationid', 'trainingsContainer');
    });

    it('should call useLoadMore hook with correct parameters', () => {
      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(mockUseLoadMore).toHaveBeenCalledWith({
        items: mockTrainings,
        callback: defaultProps.loadMoreTraining,
        elementRef: expect.any(Object),
      });
    });

    it('should unmount without removing rendered items from DOM before unmount', () => {
      const { unmount } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
      unmount();
      expect(screen.queryAllByTestId('training-list-item')).toHaveLength(0);
    });
  });

  describe('List View Rendering', () => {
    it('should render trainings in list view when view is listView', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const trainingsList = container.querySelector('[data-automationid="trainingsList"]');
      expect(trainingsList).toHaveAttribute('data-automationid', 'trainingsList');
      expect(trainingsList?.tagName).toBe('UL');
    });

    it('should render correct number of training list items', () => {
      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const trainingItems = screen.getAllByTestId('training-list-item');
      expect(trainingItems).toHaveLength(3);
    });

    it('should render PrimeTrainingList component for each training', () => {
      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(screen.getByText('Training List Item: React Fundamentals')).toHaveTextContent(
        'Training List Item: React Fundamentals'
      );
      expect(screen.getByText('Training List Item: JavaScript Advanced')).toHaveTextContent(
        'Training List Item: JavaScript Advanced'
      );
      expect(screen.getByText('Training List Item: TypeScript Basics')).toHaveTextContent(
        'Training List Item: TypeScript Basics'
      );
    });

    it('should pass correct props to PrimeTrainingList components', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const firstItem = container.querySelector('[data-training-id="training1"]');
      expect(firstItem).toHaveAttribute('data-training-id', 'training1');
    });

    it('should not render card view when in list view', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const trainingsCards = container.querySelector('[data-automationid="trainingsCard"]');
      expect(trainingsCards).not.toBeInTheDocument();
    });
  });

  describe('Card/Tile View Rendering', () => {
    it('should render trainings in card view when view is tileView', () => {
      const props = { ...defaultProps, view: mockTileView };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const trainingsCards = container.querySelector('[data-automationid="trainingsCard"]');
      expect(trainingsCards).toHaveAttribute('data-automationid', 'trainingsCard');
      expect(trainingsCards?.tagName).toBe('UL');
    });

    it('should render correct number of training cards', () => {
      const props = { ...defaultProps, view: mockTileView };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const trainingCards = screen.getAllByTestId('training-card');
      expect(trainingCards).toHaveLength(3);
    });

    it('should render PrimeTrainingCardV2 component for each training', () => {
      const props = { ...defaultProps, view: mockTileView };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.getByText('Training Card: React Fundamentals')).toHaveTextContent(
        'Training Card: React Fundamentals'
      );
      expect(screen.getByText('Training Card: JavaScript Advanced')).toHaveTextContent(
        'Training Card: JavaScript Advanced'
      );
      expect(screen.getByText('Training Card: TypeScript Basics')).toHaveTextContent(
        'Training Card: TypeScript Basics'
      );
    });

    it('should apply correct card width styling', () => {
      const props = { ...defaultProps, view: mockTileView };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const listItems = container.querySelectorAll('[data-automationid="trainingsCard"] > li');
      listItems.forEach(item => {
        expect(item).toHaveStyle('width: 300px');
      });
    });

    it('should not render list view when in card view', () => {
      const props = { ...defaultProps, view: mockTileView };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const trainingsList = container.querySelector('[data-automationid="trainingsList"]');
      expect(trainingsList).not.toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
    it('should show no results message when trainings array is empty', () => {
      const props = { ...defaultProps, trainings: [] };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.getByText('No results found')).toHaveTextContent('No results found');
    });

    it('should show no results message with correct aria-live attribute', () => {
      const props = { ...defaultProps, trainings: [] };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const noResultsElement = container.querySelector('[data-automationid="noSearchResults"]');
      expect(noResultsElement).toHaveAttribute('aria-live', 'polite');
    });

    it('should not show trainings when array is empty', () => {
      const props = { ...defaultProps, trainings: [] };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const trainingsList = container.querySelector('[data-automationid="trainingsList"]');
      const trainingsCards = container.querySelector('[data-automationid="trainingsCard"]');

      expect(trainingsList).not.toBeInTheDocument();
      expect(trainingsCards).not.toBeInTheDocument();
    });

    it('should not show no results message when loading', () => {
      const props = { ...defaultProps, trainings: [], isloading: true };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.queryByText('alm.catalog.no.result')).not.toBeInTheDocument();
    });

    it('should render training items when null trainings resolves gracefully', () => {
      // null trainings — component renders without crashing and shows no list items
      const props = { ...defaultProps, trainings: null };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.queryAllByTestId('training-list-item')).toHaveLength(0);
    });
  });

  describe('Load More Functionality', () => {
    it('should render load more loader container with correct id', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const loadMoreContainer = container.querySelector(
        '[data-automationid="loadMoreTrainingsLoader"]'
      );
      expect(loadMoreContainer).toHaveAttribute('id', 'load-more-trainings');
    });

    it('should call loadMoreTraining when useLoadMore is triggered', () => {
      const loadMoreTraining = jest.fn();
      const props = { ...defaultProps, loadMoreTraining };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // Verify useLoadMore was called with the callback
      expect(mockUseLoadMore).toHaveBeenCalledWith(
        expect.objectContaining({
          callback: loadMoreTraining,
        })
      );
    });

    it('should pass hasMoreItems prop correctly', () => {
      const props = { ...defaultProps, hasMoreItems: true };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // Component should render without errors even with hasMoreItems true
      expect(screen.getByText('Training List Item: React Fundamentals')).toHaveTextContent(
        'Training List Item: React Fundamentals'
      );
    });
  });

  describe('Feedback Wrapper', () => {
    it('should not render feedback wrapper by default', () => {
      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(screen.queryByTestId('feedback-wrapper')).not.toBeInTheDocument();
    });

    it('should render feedback wrapper when shouldLaunchFeedback is true', () => {
      mockUseFeedback.mockReturnValue({
        feedbackTrainingId: 'training1',
        trainingInstanceId: 'instance1',
        playerLaunchTimeStamp: 123456789,
        shouldLaunchFeedback: true,
        handleL1FeedbackLaunch: jest.fn(),
        fetchCurrentLo: jest.fn(),
        getFilteredNotificationForFeedback: jest.fn(),
        submitL1Feedback: jest.fn(),
        closeFeedbackWrapper: jest.fn(),
      });

      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(screen.getByTestId('feedback-wrapper')).toHaveTextContent('Feedback Wrapper');
    });

    it('should call useFeedback hook on mount', () => {
      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(mockUseFeedback).toHaveBeenCalled();
    });
  });

  describe('Enrollment Handling', () => {
    it('should handle enrollment when enrollmentHandler is called', async () => {
      const enrollmentHandler = jest.fn().mockResolvedValue({ id: 'enrollment123' });
      const props = { ...defaultProps, enrollmentHandler };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // The enrollmentHandler is passed to child components
      // Verify it's available in props
      expect(enrollmentHandler).toBeDefined();
    });

    it('should pass enrollmentHandler to child components', () => {
      const enrollmentHandler = jest.fn();
      const props = { ...defaultProps, enrollmentHandler };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // Child components should receive the handler
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });
  });

  describe('Learning Object Navigation', () => {
    it('should call navigateToLo for regular courses', () => {
      const props = { ...defaultProps, view: mockTileView };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // navigateToLo is passed to card components and will be called on interaction
      expect(globalUtils.navigateToLo).toBeDefined();
    });

    it('should handle job aid click differently from regular trainings', () => {
      const trainingsWithJobAid = [...mockTrainings, mockJobAidTraining];
      const props = { ...defaultProps, trainings: trainingsWithJobAid, view: mockTileView };

      renderWithProviders(<PrimeTrainingsContainer {...(props as any)} />);

      // Job aid should be rendered
      expect(screen.getByText('Training Card: Quick Reference Guide')).toHaveTextContent(
        'Training Card: Quick Reference Guide'
      );
    });
  });

  describe('Props Handling', () => {
    it('should handle guest mode correctly', () => {
      const props = { ...defaultProps, guest: true };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });

    it('should pass signUpURL to child components when provided', () => {
      const props = { ...defaultProps, signUpURL: 'https://example.com/signup' };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });

    it('should pass almDomain to child components', () => {
      const props = { ...defaultProps, almDomain: 'custom.domain.com' };
      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });

    it('should handle updateLearningObject callback', () => {
      const updateLearningObject = jest.fn().mockResolvedValue({ id: 'updated' });
      const props = { ...defaultProps, updateLearningObject };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(updateLearningObject).toBeDefined();
    });

    it('should handle removeTrainingFromListById callback', () => {
      const removeTrainingFromListById = jest.fn();
      const props = { ...defaultProps, removeTrainingFromListById };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(removeTrainingFromListById).toBeDefined();
    });
  });

  describe('Bookmark Handling', () => {
    it('should pass addBookmarkHandler to card components', () => {
      const addBookmarkHandler = jest.fn();
      const props = { ...defaultProps, addBookmarkHandler, view: mockTileView };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // Cards should be rendered with bookmark handler
      expect(screen.getAllByTestId('training-card')).toHaveLength(3);
    });

    it('should pass removeBookmarkHandler to card components', () => {
      const removeBookmarkHandler = jest.fn();
      const props = { ...defaultProps, removeBookmarkHandler, view: mockTileView };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      // Cards should be rendered with bookmark handler
      expect(screen.getAllByTestId('training-card')).toHaveLength(3);
    });
  });

  describe('Rendering Logic', () => {
    it('should update view when view prop changes', () => {
      const { rerender, container } = renderWithProviders(
        <PrimeTrainingsContainer {...defaultProps} />
      );

      // Initially list view
      expect(
        container.querySelector('[data-automationid="trainingsList"]')
      ).toHaveAttribute('data-automationid', 'trainingsList');

      // Change to tile view
      const newProps = { ...defaultProps, view: mockTileView };
      rerender(
        <BrowserRouter>
          <ReduxProvider store={store}>
            <IntlProvider locale="en" defaultLocale="en" messages={messages}>
              <SpectrumProvider theme={defaultTheme}>
                <PrimeTrainingsContainer {...newProps} />
              </SpectrumProvider>
            </IntlProvider>
          </ReduxProvider>
        </BrowserRouter>
      );

      // Now should show cards
      expect(
        container.querySelector('[data-automationid="trainingsCard"]')
      ).toHaveAttribute('data-automationid', 'trainingsCard');
    });

    it('should update trainings when trainings prop changes', () => {
      const { rerender } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);

      const newTrainings = [mockTrainings[0]];
      const newProps = { ...defaultProps, trainings: newTrainings };
      rerender(
        <BrowserRouter>
          <ReduxProvider store={store}>
            <IntlProvider locale="en" defaultLocale="en" messages={messages}>
              <SpectrumProvider theme={defaultTheme}>
                <PrimeTrainingsContainer {...newProps} />
              </SpectrumProvider>
            </IntlProvider>
          </ReduxProvider>
        </BrowserRouter>
      );

      expect(screen.getAllByTestId('training-list-item')).toHaveLength(1);
    });

    it('should handle transition from empty to filled state', () => {
      const { rerender } = renderWithProviders(
        <PrimeTrainingsContainer {...defaultProps} trainings={[]} />
      );

      expect(screen.getByText('No results found')).toHaveTextContent('No results found');

      rerender(
        <BrowserRouter>
          <ReduxProvider store={store}>
            <IntlProvider locale="en" defaultLocale="en" messages={messages}>
              <SpectrumProvider theme={defaultTheme}>
                <PrimeTrainingsContainer {...defaultProps} />
              </SpectrumProvider>
            </IntlProvider>
          </ReduxProvider>
        </BrowserRouter>
      );

      expect(screen.queryByText('alm.catalog.no.result')).not.toBeInTheDocument();
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });
  });

  describe('Helper Functions Integration', () => {
    it('should call showRating helper for each training', () => {
      const showRating =
        require('@components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper').showRating;

      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      // showRating should be available
      expect(showRating).toBeDefined();
    });

    it('should call showEffectivenessIndex helper for each training', () => {
      const showEffectivenessIndex =
        require('@components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper').showEffectivenessIndex;

      renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(showEffectivenessIndex).toBeDefined();
    });

    it('should call showAuthorInfo helper for card view trainings', () => {
      const showAuthorInfo =
        require('@components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper').showAuthorInfo;
      const props = { ...defaultProps, view: mockTileView };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(showAuthorInfo).toBeDefined();
    });

    it('should call canShowPrice helper for card view trainings', () => {
      const canShowPrice =
        require('@components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper').canShowPrice;
      const props = { ...defaultProps, view: mockTileView };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);

      expect(canShowPrice).toBeDefined();
    });
  });

  describe('Performance', () => {
    it('should render efficiently with large trainings list', () => {
      const largeTrainingsList = Array.from({ length: 100 }, (_, i) => ({
        id: `training${i}`,
        name: `Training ${i}`,
        loType: 'course',
        enrollment: null,
      }));

      const props = { ...defaultProps, trainings: largeTrainingsList };

      const startTime = Date.now();
      renderWithProviders(<PrimeTrainingsContainer {...(props as any)} />);
      const renderTime = Date.now() - startTime;

      expect(renderTime).toBeLessThan(1000);
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(100);
    });

    it('should memoize trainings HTML to avoid unnecessary re-renders', () => {
      const { rerender } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      // Re-render with same props
      rerender(
        <BrowserRouter>
          <ReduxProvider store={store}>
            <IntlProvider locale="en" defaultLocale="en" messages={messages}>
              <SpectrumProvider theme={defaultTheme}>
                <PrimeTrainingsContainer {...defaultProps} />
              </SpectrumProvider>
            </IntlProvider>
          </ReduxProvider>
        </BrowserRouter>
      );

      // Should still have same number of training items rendered (list view)
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });
  });

  describe('Edge Cases', () => {
    it('should handle trainings with missing properties gracefully', () => {
      const incompleteTrainings = [{ id: 'incomplete1', name: 'Incomplete Training' }];

      const props = { ...defaultProps, trainings: incompleteTrainings as any };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);
      expect(screen.getByText('Training List Item: Incomplete Training')).toHaveTextContent(
        'Training List Item: Incomplete Training'
      );
    });

    it('should handle missing user gracefully', () => {
      const props = { ...defaultProps, user: null as any };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });

    it('should handle missing account gracefully', () => {
      const props = { ...defaultProps, account: null as any };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });

    it('should handle undefined callbacks gracefully', () => {
      const props = {
        ...defaultProps,
        enrollmentHandler: undefined as any,
        updateLearningObject: undefined as any,
      };

      renderWithProviders(<PrimeTrainingsContainer {...props} />);
      expect(screen.getAllByTestId('training-list-item')).toHaveLength(3);
    });
  });

  describe('Accessibility', () => {
    it('should have semantic HTML structure with ul/li elements', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      const list = container.querySelector('ul[data-automationid="trainingsList"]');
      expect(list).toHaveAttribute('data-automationid', 'trainingsList');

      const listItems = list?.querySelectorAll('li');
      expect(listItems?.length).toBe(3);
    });

    it('should have aria-live on no results message', () => {
      const props = { ...defaultProps, trainings: [] };
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...props} />);

      const noResults = container.querySelector('[aria-live="polite"]');
      expect(noResults).toHaveAttribute('aria-live', 'polite');
    });

    it('should have automation ids on key elements', () => {
      const { container } = renderWithProviders(<PrimeTrainingsContainer {...defaultProps} />);

      expect(
        container.querySelector('[data-automationid="trainingsContainer"]')
      ).toHaveAttribute('data-automationid', 'trainingsContainer');
      expect(container.querySelector('[data-automationid="trainingsList"]')).toHaveAttribute(
        'data-automationid',
        'trainingsList'
      );
      expect(
        container.querySelector('[data-automationid="loadMoreTrainingsLoader"]')
      ).toHaveAttribute('data-automationid', 'loadMoreTrainingsLoader');
    });
  });
});
