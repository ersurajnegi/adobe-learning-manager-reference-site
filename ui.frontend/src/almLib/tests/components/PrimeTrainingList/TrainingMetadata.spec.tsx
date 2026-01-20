/**
 * Unit tests for TrainingMetadata component
 * Tests due date and progress bar rendering
 */

import React from 'react';

// Import jest-dom matchers
import '@testing-library/jest-dom/extend-expect';

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://test.api.com/primeapi/v2',
    locale: 'en-US',
  })),
  getALMObject: jest.fn(() => ({
    storage: { getItem: jest.fn(), setItem: jest.fn() },
  })),
  getALMUser: jest.fn(),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
  GetTranslationReplaced: jest.fn((key, values) => key),
  getPreferredLocalizedMetadata: jest.fn((metadata) => metadata?.[0]?.name || ''),
}));

// Mock ProgressBar component
jest.mock('@adobe/react-spectrum', () => ({
  ...jest.requireActual('@adobe/react-spectrum'),
  ProgressBar: ({ value, UNSAFE_className }: any) => (
    <div data-testid="progress-bar" data-value={value} className={UNSAFE_className} />
  ),
}));

// Mock DeviceContextProvider
const mockUseDeviceTypeContext = jest.fn(() => ({
  isMobile: false,
  isTablet: false,
  isDesktop: true,
  screenWidth: 1024,
}));

jest.mock('../../../contextProviders/DeviceContextProvider', () => ({
  DeviceTypeProvider: ({ children }: any) => children,
  useDeviceTypeContext: () => mockUseDeviceTypeContext(),
}));

import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import { TrainingMetadata } from '../../../components/Catalog/PrimeTrainingList/components/TrainingMetadata';
import { PrimeLearningObjectInstanceEnrollment } from '../../../models/PrimeModels';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

const renderWithProviders = (component: React.ReactElement, deviceType = 'desktop') => {
  // Update the mock to return the appropriate device type
  mockUseDeviceTypeContext.mockReturnValue({
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
    screenWidth: deviceType === 'mobile' ? 375 : deviceType === 'tablet' ? 768 : 1024,
  });

  return render(
    <IntlProvider locale="en" messages={{}}>
      <DeviceTypeProvider>
        {component}
      </DeviceTypeProvider>
    </IntlProvider>
  );
};

describe('TrainingMetadata', () => {
  const mockEnrollment: PrimeLearningObjectInstanceEnrollment = {
    id: 'enrollment:123',
    progressPercent: 60,
  } as PrimeLearningObjectInstanceEnrollment;

  const mockDueDate = {
    translationKey: 'alm.text.dueDate',
    value: 'Dec 31, 2024',
    id: 'dueDate',
  };

  describe('Progress Bar', () => {
    it('should render progress bar with correct value', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata enrollment={mockEnrollment} name="Test Course" />
      );

      const progressBar = screen.getByTestId('progress-bar');
      expect(progressBar).toBeInTheDocument();
      expect(progressBar).toHaveAttribute('data-value', '60');
    });

    it('should show progress percentage text', () => {
      renderWithProviders(<TrainingMetadata enrollment={mockEnrollment} name="Test Course" />);

      expect(screen.getByText(/60% complete/i)).toBeInTheDocument();
    });

    it('should render progress bar with 0% progress', () => {
      const enrollment = { ...mockEnrollment, progressPercent: 0 };

      const { container } = renderWithProviders(
        <TrainingMetadata enrollment={enrollment} name="Test Course" />
      );

      const progressBar = screen.getByTestId('progress-bar');
      expect(progressBar).toHaveAttribute('data-value', '0');
      expect(screen.getByText(/0% complete/i)).toBeInTheDocument();
    });

    it('should render progress bar with 100% progress', () => {
      const enrollment = { ...mockEnrollment, progressPercent: 100 };

      const { container } = renderWithProviders(
        <TrainingMetadata enrollment={enrollment} name="Test Course" />
      );

      const progressBar = screen.getByTestId('progress-bar');
      expect(progressBar).toHaveAttribute('data-value', '100');
      expect(screen.getByText(/100% complete/i)).toBeInTheDocument();
    });

    it('should render progress text with title attribute', () => {
      renderWithProviders(<TrainingMetadata enrollment={mockEnrollment} name="Test Course" />);

      const progressText = screen.getByText(/60% complete/i);
      expect(progressText).toHaveAttribute('title');
    });
  });

  describe('Due Date - Desktop', () => {
    it('should render due date on desktop', () => {
      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      expect(screen.getByText('Dec 31, 2024')).toBeInTheDocument();
    });

    it('should render due date label with automation id', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      const label = container.querySelector('[data-automationid="Test Course-dueDate"]');
      expect(label).toBeInTheDocument();
      expect(label).toHaveAttribute('id', 'dueDate');
    });

    it('should render colon separator with aria-hidden', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      const separator = container.querySelector('.separator[aria-hidden="true"]');
      expect(separator).toBeInTheDocument();
      expect(separator?.textContent).toBe(':');
    });

    it('should render due date with title attribute', () => {
      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      const dateElement = screen.getByTitle('Dec 31, 2024');
      expect(dateElement).toBeInTheDocument();
    });

    it('should not render due date when translationKey is missing', () => {
      const dueDateWithoutKey = {
        value: 'Dec 31, 2024',
        id: 'dueDate',
      };

      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={dueDateWithoutKey}
          name="Test Course"
        />,
        'desktop'
      );

      expect(screen.queryByText('Dec 31, 2024')).not.toBeInTheDocument();
    });
  });

  describe('Due Date - Tablet', () => {
    it('should render due date on tablet', () => {
      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'tablet'
      );

      expect(screen.getByText('Dec 31, 2024')).toBeInTheDocument();
    });

    it('should render due date even without value on tablet', () => {
      const dueDateWithoutValue = {
        translationKey: 'alm.text.dueDate',
        id: 'dueDate',
      };

      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={dueDateWithoutValue}
          name="Test Course"
        />,
        'tablet'
      );

      // Due date container should be present even without value
      const dueDateContainer = container.querySelector('.dueDateContainer');
      expect(dueDateContainer).toBeInTheDocument();
    });
  });

  describe('Due Date - Mobile', () => {
    it('should render due date on mobile when value is present', () => {
      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'mobile'
      );

      expect(screen.getByText('Dec 31, 2024')).toBeInTheDocument();
    });

    it('should not render due date on mobile when value is missing', () => {
      const dueDateWithoutValue = {
        translationKey: 'alm.text.dueDate',
        id: 'dueDate',
      };

      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={dueDateWithoutValue}
          name="Test Course"
        />,
        'mobile'
      );

      const dueDateContainer = container.querySelector('.dueDateContainer');
      expect(dueDateContainer).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined dueDate', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata enrollment={mockEnrollment} name="Test Course" />
      );

      // Container is rendered on desktop even without dueDate
      const dueDateContainer = container.querySelector('.dueDateContainer');
      expect(dueDateContainer).toBeInTheDocument();
      
      // But the label and value should not be present
      const dueDateLabel = container.querySelector('.dueDateLabel');
      expect(dueDateLabel).not.toBeInTheDocument();
    });

    it('should render with all props', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      expect(container.querySelector('.dueDateContainer')).toBeInTheDocument();
      expect(container.querySelector('.progressContainer')).toBeInTheDocument();
      expect(screen.getByTestId('progress-bar')).toBeInTheDocument();
    });

    it('should handle enrollment with partial progress', () => {
      const enrollment = { ...mockEnrollment, progressPercent: 45 };

      renderWithProviders(<TrainingMetadata enrollment={enrollment} name="Test Course" />);

      const progressBar = screen.getByTestId('progress-bar');
      expect(progressBar).toHaveAttribute('data-value', '45');
      expect(screen.getByText(/45% complete/i)).toBeInTheDocument();
    });

    it('should handle different name values', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Advanced React Course"
        />,
        'desktop'
      );

      const label = container.querySelector('[data-automationid="Advanced React Course-dueDate"]');
      expect(label).toBeInTheDocument();
    });

    it('should handle long due date values', () => {
      const longDueDate = {
        ...mockDueDate,
        value: 'December 31, 2024 11:59 PM PST',
      };

      renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={longDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      expect(screen.getByTitle('December 31, 2024 11:59 PM PST')).toBeInTheDocument();
    });

    it('should render progress container with correct class', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata enrollment={mockEnrollment} name="Test Course" />
      );

      const progressContainer = container.querySelector('.progressContainer');
      expect(progressContainer).toBeInTheDocument();
    });

    it('should render due date container with correct class', () => {
      const { container } = renderWithProviders(
        <TrainingMetadata
          enrollment={mockEnrollment}
          dueDate={mockDueDate}
          name="Test Course"
        />,
        'desktop'
      );

      const dueDateContainer = container.querySelector('.dueDateContainer');
      expect(dueDateContainer).toBeInTheDocument();
    });
  });
});

