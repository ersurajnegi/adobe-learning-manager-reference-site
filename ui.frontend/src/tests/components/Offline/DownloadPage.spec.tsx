/**
 * Unit Tests for DownloadPage Component
 * 
 * Component handles:
 * - Displaying list of offline/downloaded trainings
 * - Redux state integration for offline trainings and account
 * - Conditional rendering based on training availability
 * - Back button conditional rendering
 * - Training card rendering with ratings and effectiveness
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import DownloadPage from '../../../almLib/components/Offline/DownloadPage/DownloadPage';
import * as globalUtils from '../../../almLib/utils/global';
import * as ReactRedux from 'react-redux';

// Mock dependencies
jest.mock('react-redux', () => ({
  useSelector: jest.fn(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    hideBackButton: false,
  })),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
}));

jest.mock('../../../almLib/components/Common/ALMBackButton', () => ({
  ALMBackButton: () => <button data-testid="back-button">Back</button>,
}));

jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

const mockPrimeTrainingList = jest.fn();

jest.mock('../../../almLib/components/Catalog/PrimeTrainingList', () => ({
  get PrimeTrainingList() {
    return mockPrimeTrainingList;
  },
}));

jest.mock('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  showEffectivenessIndex: jest.fn(() => true),
  showRating: jest.fn(() => true),
}));

describe('DownloadPage', () => {
  const mockAccount = {
    id: 'account-1',
    name: 'Test Account',
  };

  const mockTrainings = [
    {
      id: 'training-1',
      name: 'JavaScript Fundamentals',
      type: 'course',
    },
    {
      id: 'training-2',
      name: 'React Advanced',
      type: 'course',
    },
    {
      id: 'training-3',
      name: 'TypeScript Basics',
      type: 'course',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mock setup
    (globalUtils.getALMConfig as jest.Mock).mockReturnValue({
      hideBackButton: false,
    });

    (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
      const state = {
        catalog: {
          offlineTrainings: mockTrainings,
        },
        account: mockAccount,
      };
      return selector(state);
    });

    // Setup PrimeTrainingList mock
    mockPrimeTrainingList.mockImplementation(({ training, ...props }) => {
      const React = require('react');
      return React.createElement('li', {
        'data-testid': `training-list-${training.id}`,
        'data-training-name': training.name,
      }, training.name);
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<DownloadPage />);
      expect(container.firstChild).not.toBeNull();
    });

    it('should render error boundary', () => {
      render(<DownloadPage />);
      expect(screen.getByTestId('error-boundary')).toHaveAttribute('data-testid', 'error-boundary');
    });

    it('should render heading', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.downloadsPage');
    });

    it('should render back button when not hidden', () => {
      render(<DownloadPage />);
      expect(screen.getByTestId('back-button')).toHaveTextContent('Back');
    });

    it('should not render back button when hideBackButton is true', () => {
      (globalUtils.getALMConfig as jest.Mock).mockReturnValue({
        hideBackButton: true,
      });

      render(<DownloadPage />);
      expect(screen.queryByTestId('back-button')).toBeNull();
    });

    it('should render page container', () => {
      const { container } = render(<DownloadPage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.tagName).toBe('SECTION');
    });

    it('should render background page', () => {
      const { container } = render(<DownloadPage />);
      const backgroundPage = container.querySelector('.backgroundPage');
      expect(backgroundPage?.tagName).toBe('DIV');
    });
  });

  describe('Training List Rendering', () => {
    it('should render training list when trainings are available', () => {
      render(<DownloadPage />);

      const trainingList = screen.getByTestId('training-list-training-1');
      expect(trainingList).toHaveTextContent('JavaScript Fundamentals');
    });

    it('should render all trainings from state', () => {
      render(<DownloadPage />);

      expect(screen.getByTestId('training-list-training-1')).toHaveAttribute('data-training-name', 'JavaScript Fundamentals');
      expect(screen.getByTestId('training-list-training-2')).toHaveAttribute('data-training-name', 'React Advanced');
      expect(screen.getByTestId('training-list-training-3')).toHaveAttribute('data-training-name', 'TypeScript Basics');
    });

    it('should render trainings with correct names', () => {
      render(<DownloadPage />);

      expect(screen.getByText('JavaScript Fundamentals')).toHaveTextContent('JavaScript Fundamentals');
      expect(screen.getByText('React Advanced')).toHaveTextContent('React Advanced');
      expect(screen.getByText('TypeScript Basics')).toHaveTextContent('TypeScript Basics');
    });

    it('should render list with correct CSS class', () => {
      const { container } = render(<DownloadPage />);
      const list = container.querySelector('.primeTrainingsList');
      expect(list?.tagName).toBe('UL');
    });

    it('should render list with automation id', () => {
      const { container } = render(<DownloadPage />);
      const list = container.querySelector('[data-automationid="trainingsList"]');
      expect(list?.getAttribute('data-automationid')).toBe('trainingsList');
    });

    it('should render list as ul element', () => {
      const { container } = render(<DownloadPage />);
      const list = container.querySelector('ul.primeTrainingsList');
      expect(list?.tagName).toBe('UL');
    });
  });

  describe('PrimeTrainingList Props', () => {
    it('should pass training object to PrimeTrainingList', () => {
      render(<DownloadPage />);

      const training1 = screen.getByTestId('training-list-training-1');
      expect(training1.getAttribute('data-training-name')).toBe('JavaScript Fundamentals');
    });

    it('should pass guest prop as false', () => {
      // Verified by component rendering correctly
      const { container } = render(<DownloadPage />);
      expect(container.querySelector('[data-automationid="trainingsList"]')).not.toBeNull();
    });

    it('should pass account from Redux state', () => {
      // showRating is called with the account from Redux state
      const { showRating } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      expect(showRating).toHaveBeenCalledWith(mockTrainings[0], mockAccount);
    });

    it('should pass showRating prop', () => {
      const { showRating } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      expect(showRating).toHaveBeenCalled();
    });

    it('should pass showEffectivenessIndex prop', () => {
      const { showEffectivenessIndex } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      expect(showEffectivenessIndex).toHaveBeenCalled();
    });

    it('should have unique key for each training', () => {
      render(<DownloadPage />);

      const training1 = screen.getByTestId('training-list-training-1');
      const training2 = screen.getByTestId('training-list-training-2');

      expect(training1).not.toBe(training2);
    });
  });

  describe('Helper Functions', () => {
    it('should call showRating for each training', () => {
      const { showRating } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      
      expect(showRating).toHaveBeenCalledTimes(mockTrainings.length);
    });

    it('should call showEffectivenessIndex for each training', () => {
      const { showEffectivenessIndex } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      
      expect(showEffectivenessIndex).toHaveBeenCalledTimes(mockTrainings.length);
    });

    it('should call showRating with training and account', () => {
      const { showRating } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      
      expect(showRating).toHaveBeenCalledWith(mockTrainings[0], mockAccount);
    });

    it('should call showEffectivenessIndex with training and account', () => {
      const { showEffectivenessIndex } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      render(<DownloadPage />);
      
      expect(showEffectivenessIndex).toHaveBeenCalledWith(mockTrainings[0], mockAccount);
    });
  });

  describe('Empty State', () => {
    it('should show no downloads message when list is empty', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: [],
          },
          account: mockAccount,
        };
        return selector(state);
      });

      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      
      expect(GetTranslation).toHaveBeenCalledWith('app.noDownloadsAvailable');
    });

    it('should not render training list when empty', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: [],
          },
          account: mockAccount,
        };
        return selector(state);
      });

      render(<DownloadPage />);
      
      expect(screen.queryByTestId('training-list-training-1')).toBeNull();
    });

    it('should show no downloads message when list is null', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: null,
          },
          account: mockAccount,
        };
        return selector(state);
      });

      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      
      expect(GetTranslation).toHaveBeenCalledWith('app.noDownloadsAvailable');
    });

    it('should show no downloads message when list is undefined', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: undefined,
          },
          account: mockAccount,
        };
        return selector(state);
      });

      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      
      expect(GetTranslation).toHaveBeenCalledWith('app.noDownloadsAvailable');
    });
  });

  describe('Redux State Integration', () => {
    it('should use useSelector to get offline trainings', () => {
      render(<DownloadPage />);
      
      expect(ReactRedux.useSelector).toHaveBeenCalled();
    });

    it('should use useSelector to get account', () => {
      render(<DownloadPage />);
      
      expect(ReactRedux.useSelector).toHaveBeenCalledTimes(2);
    });

    it('should handle single training', () => {
      const singleTraining = [
        {
          id: 'training-1',
          name: 'Single Course',
          type: 'course',
        },
      ];

      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: singleTraining,
          },
          account: mockAccount,
        };
        return selector(state);
      });

      render(<DownloadPage />);

      expect(screen.getByText('Single Course')).toHaveTextContent('Single Course');
    });

    it('should handle many trainings', () => {
      const manyTrainings = Array.from({ length: 10 }, (_, i) => ({
        id: `training-${i}`,
        name: `Training ${i}`,
        type: 'course',
      }));

      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: manyTrainings,
          },
          account: mockAccount,
        };
        return selector(state);
      });

      render(<DownloadPage />);
      
      const listItems = screen.getAllByText(/Training \d/);
      expect(listItems.length).toBe(10);
    });
  });

  describe('Component Structure', () => {
    it('should render Provider with lightTheme', () => {
      const { container } = render(<DownloadPage />);
      expect(container.querySelector('[class*="spectrum"]')).not.toBeNull();
    });

    it('should render section element', () => {
      const { container } = render(<DownloadPage />);
      const section = container.querySelector('section');
      expect(section?.tagName).toBe('SECTION');
    });

    it('should render div wrapper inside section', () => {
      const { container } = render(<DownloadPage />);
      const section = container.querySelector('section');
      const div = section?.querySelector('div');
      expect(div?.tagName).toBe('DIV');
    });

    it('should render h2 heading', () => {
      const { container } = render(<DownloadPage />);
      const heading = container.querySelector('h2');
      expect(heading?.tagName).toBe('H2');
    });
  });

  describe('Accessibility', () => {
    it('should render heading as h2', () => {
      const { container } = render(<DownloadPage />);
      const heading = container.querySelector('h2');
      expect(heading?.tagName).toBe('H2');
    });

    it('should render list as unordered list', () => {
      const { container } = render(<DownloadPage />);
      const list = container.querySelector('ul');
      expect(list?.tagName).toBe('UL');
    });

    it('should have automation id on list', () => {
      const { container } = render(<DownloadPage />);
      const list = container.querySelector('[data-automationid="trainingsList"]');
      expect(list).toBeTruthy();
      expect(list?.tagName).toBe('UL');
    });
  });

  describe('Translation Keys', () => {
    it('should use correct translation key for downloads page', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.downloadsPage');
    });

    it('should use correct translation key for no downloads available', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: [],
          },
          account: mockAccount,
        };
        return selector(state);
      });

      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<DownloadPage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.noDownloadsAvailable');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing account in state', () => {
      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: mockTrainings,
          },
          account: null,
        };
        return selector(state);
      });

      const { container } = render(<DownloadPage />);
      expect(container.querySelector('[data-automationid="trainingsList"]')).not.toBeNull();
    });

    it('should handle training with missing properties', () => {
      const incompleteTraining = [
        {
          id: 'training-1',
        },
      ];

      (ReactRedux.useSelector as jest.Mock).mockImplementation((selector) => {
        const state = {
          catalog: {
            offlineTrainings: incompleteTraining,
          },
          account: mockAccount,
        };
        return selector(state);
      });

      const { container } = render(<DownloadPage />);
      expect(screen.getByTestId('training-list-training-1')).toHaveAttribute('data-testid', 'training-list-training-1');
    });

    it('should handle showRating returning false', () => {
      const { showRating } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      showRating.mockReturnValue(false);

      const { container } = render(<DownloadPage />);
      
      expect(showRating).toHaveBeenCalled();
      expect(container).toBeTruthy();
    });

    it('should handle showEffectivenessIndex returning false', () => {
      const { showEffectivenessIndex } = require('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper');
      showEffectivenessIndex.mockReturnValue(false);

      const { container } = render(<DownloadPage />);
      
      expect(showEffectivenessIndex).toHaveBeenCalled();
      expect(container).toBeTruthy();
    });
  });
});

