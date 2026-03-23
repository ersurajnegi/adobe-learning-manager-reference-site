import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeTrainingPageExtraJobAid from '../../../almLib/components/TrainingOverview/PrimeTrainingPageExtraDetailsJobAids/PrimeTrainingPageExtraDetailsJobAids';
import {
  PrimeLearningObject,
  PrimeResource,
} from '../../../almLib/models';

// Mock dependencies
const mockEnrollJobAid = jest.fn();
const mockUnenrollJobAid = jest.fn();
const mockNameClickHandler = jest.fn();
const mockAlert = jest.fn();

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => {
    const translations: any = {
      'alm.overview.job.aid.not.in.list': 'Job aid not in list',
    };
    return returnKey ? translations[key] || key : translations[key] || key;
  },
}));

jest.mock('../../../almLib/hooks/useJobAids', () => ({
  useJobAids: jest.fn(() => ({
    enrollJobAid: mockEnrollJobAid,
    unenrollJobAid: mockUnenrollJobAid,
    jobAidAddToListMsg: 'Add to my list',
    jobAidRemoveToListMsg: 'Remove from my list',
    nameClickHandler: mockNameClickHandler,
    isEnrolled: false,
    showAlert: false,
  })),
}));

jest.mock('../../../almLib/common/Alert/useAlert', () => ({
  useAlert: () => [mockAlert],
}));

const createMockSvg = (testId: string, text: string) => {
  const React = require('react');
  return () => React.createElement('svg', { 'data-testid': testId }, text);
};

jest.mock('../../../almLib/utils/inline_svg', () => ({
  JOBAID_ICON_ADD: createMockSvg('add-icon', '+'),
  JOBAID_ICON_REMOVE: createMockSvg('remove-icon', '-'),
  VIRTUAL_COACH_JOB_AID_ICON: createMockSvg('virtual-coach-icon', 'Virtual Coach'),
}));

describe('PrimeTrainingPageExtraJobAid', () => {
  const mockEnrollmentHandler = jest.fn();
  const mockUnEnrollmentHandler = jest.fn();
  const mockJobAidClickHandler = jest.fn();

  const mockResource: PrimeResource = {
    id: 'resource123',
    name: 'Test Job Aid Resource',
  } as any;

  const mockTraining: PrimeLearningObject = {
    id: 'jobaid123',
    loType: 'jobAid',
    localizedMetadata: [],
  } as any;

  const defaultProps = {
    resource: mockResource,
    training: mockTraining,
    enrollmentHandler: mockEnrollmentHandler,
    unEnrollmentHandler: mockUnEnrollmentHandler,
    jobAidClickHandler: mockJobAidClickHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    const { useJobAids } = require('../../../almLib/hooks/useJobAids');
    useJobAids.mockReturnValue({
      enrollJobAid: mockEnrollJobAid,
      unenrollJobAid: mockUnenrollJobAid,
      jobAidAddToListMsg: 'Add to my list',
      jobAidRemoveToListMsg: 'Remove from my list',
      nameClickHandler: mockNameClickHandler,
      isEnrolled: false,
      showAlert: false,
    });
  });

  describe('Basic Rendering', () => {
    it('should render job aid resource name', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(screen.getByText('Test Job Aid Resource').tagName).toBe('A');
    });

    it('should render resource name as a link', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      expect(link.tagName).toBe('A');
    });

    it('should render add icon when not enrolled', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      // Add icon appears when not enrolled; remove icon does not
      expect(screen.getByTestId('add-icon')).toBeInTheDocument();
      expect(screen.queryByTestId('remove-icon')).not.toBeInTheDocument();
    });

    it('should render remove icon when enrolled', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
        showAlert: false,
      });

      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      // Remove icon appears when enrolled; add icon does not
      expect(screen.getByTestId('remove-icon')).toBeInTheDocument();
      expect(screen.queryByTestId('add-icon')).not.toBeInTheDocument();
    });

    it('should not render both icons simultaneously', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(screen.getByTestId('add-icon')).toBeInTheDocument();
      expect(screen.queryByTestId('remove-icon')).not.toBeInTheDocument();
    });
  });

  describe('Name Click Handler', () => {
    it('should call nameClickHandler when name is clicked', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      fireEvent.click(link);
      expect(mockNameClickHandler).toHaveBeenCalled();
    });

    it('should prevent default link behavior on click', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      const event = new MouseEvent('click', { bubbles: true, cancelable: true });
      const preventDefaultSpy = jest.spyOn(event, 'preventDefault');
      
      link.dispatchEvent(event);
      
      expect(preventDefaultSpy).toHaveBeenCalled();
    });

    it('should be accessible via keyboard', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      expect(link.getAttribute('tabIndex')).toBe('0');
    });

    it('should have role="button"', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      expect(link.getAttribute('role')).toBe('button');
    });

    it('should have empty href attribute', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const link = screen.getByText('Test Job Aid Resource');
      expect(link.getAttribute('href')).toBe('');
    });
  });

  describe('Enroll Functionality', () => {
    it('should show add icon with correct title when not enrolled', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      expect(iconContainer?.getAttribute('title')).toBe('Add to my list');
    });

    it('should call enrollJobAid when add icon is clicked', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      if (iconContainer) {
        fireEvent.click(iconContainer);
      }
      expect(mockEnrollJobAid).toHaveBeenCalled();
    });

    it('should have role="button" on add icon', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      expect(iconContainer?.getAttribute('role')).toBe('button');
    });

    it('should be keyboard accessible on add icon', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      expect(iconContainer?.getAttribute('tabIndex')).toBe('0');
    });

    it('should call enrollJobAid only once per click', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      if (iconContainer) {
        fireEvent.click(iconContainer);
        fireEvent.click(iconContainer);
      }
      expect(mockEnrollJobAid).toHaveBeenCalledTimes(2);
    });
  });

  describe('Unenroll Functionality', () => {
    beforeEach(() => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
        showAlert: false,
      });
    });

    it('should show remove icon with correct title when enrolled', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('remove-icon').parentElement;
      expect(iconContainer?.getAttribute('title')).toBe('Remove from my list');
    });

    it('should call unenrollJobAid when remove icon is clicked', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('remove-icon').parentElement;
      if (iconContainer) {
        fireEvent.click(iconContainer);
      }
      expect(mockUnenrollJobAid).toHaveBeenCalled();
    });

    it('should have role="button" on remove icon', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('remove-icon').parentElement;
      expect(iconContainer?.getAttribute('role')).toBe('button');
    });

    it('should be keyboard accessible on remove icon', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('remove-icon').parentElement;
      expect(iconContainer?.getAttribute('tabIndex')).toBe('0');
    });

    it('should not show add icon when enrolled', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(screen.queryByTestId('add-icon')).toBeNull();
    });
  });

  describe('Alert Functionality', () => {
    it('should show alert when showAlert is true', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: true,
      });

      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);

      expect(mockAlert).toHaveBeenCalledWith(
        true,
        'Job aid not in list',
        expect.anything()
      );
    });

    it('should not show alert when showAlert is false', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(mockAlert).not.toHaveBeenCalled();
    });

    it('should show alert with error type', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: true,
      });

      const { AlertType } = require('../../../almLib/common/Alert/AlertDialog');
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);

      expect(mockAlert).toHaveBeenCalledWith(
        true,
        'Job aid not in list',
        AlertType.error
      );
    });

    it('should trigger alert on showAlert change', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      
      // Initial render with showAlert false
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: false,
      });

      const { rerender } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(mockAlert).not.toHaveBeenCalled();

      // Update to showAlert true
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: true,
      });

      rerender(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      
      // Alert should be called after rerender
      expect(mockAlert).toHaveBeenCalled();
    });
  });

  describe('useJobAids Hook Integration', () => {
    it('should call useJobAids with correct parameters', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);

      expect(useJobAids).toHaveBeenCalledWith(
        mockTraining,
        mockEnrollmentHandler,
        expect.any(Function),
        mockUnEnrollmentHandler
      );
    });

    it('should pass enrollmentHandler to useJobAids', () => {
      const customEnrollHandler = jest.fn();
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          enrollmentHandler={customEnrollHandler}
        />
      );

      expect(useJobAids).toHaveBeenCalledWith(
        mockTraining,
        customEnrollHandler,
        expect.any(Function),
        mockUnEnrollmentHandler
      );
    });

    it('should pass unEnrollmentHandler to useJobAids', () => {
      const customUnenrollHandler = jest.fn();
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          unEnrollmentHandler={customUnenrollHandler}
        />
      );

      expect(useJobAids).toHaveBeenCalledWith(
        mockTraining,
        mockEnrollmentHandler,
        expect.any(Function),
        customUnenrollHandler
      );
    });
  });

  describe('Component Structure', () => {
    it('should render job aid container', () => {
      const { container } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const jobAidDiv = container.querySelector('.jobAid');
      expect(jobAidDiv).toBeInTheDocument();
      expect(jobAidDiv?.tagName).toBe('DIV');
    });

    it('should render name with correct class', () => {
      const { container } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const nameLink = container.querySelector('.name');
      expect(nameLink).toBeInTheDocument();
      expect(nameLink?.textContent).toBe('Test Job Aid Resource');
    });

    it('should render icon container', () => {
      const { container } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = container.querySelector('.jobAidIcon');
      expect(iconContainer).toBeInTheDocument();
      // Icon container holds either the add or remove icon
      expect(iconContainer?.querySelector('[data-testid="add-icon"]')).not.toBeNull();
    });

    it('should maintain proper DOM structure', () => {
      const { container } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const jobAidDiv = container.querySelector('.jobAid');
      const nameLink = jobAidDiv?.querySelector('.name');
      const iconContainer = jobAidDiv?.querySelector('.jobAidIcon');

      expect(nameLink?.textContent).toContain('Test Job Aid Resource');
      expect(iconContainer?.querySelector('[data-testid="add-icon"]')).not.toBeNull();
    });
    it('should render Virtual Coach icon', () => {
      const { container } = render(<PrimeTrainingPageExtraJobAid
        {...defaultProps}
        resource={{...mockResource, contentType: 'AI_COACH'}}
      />);
      const icon = container.querySelector('[data-testid="virtual-coach-icon"]');
      expect(icon).toBeInTheDocument();
      expect(icon?.tagName.toLowerCase()).toBe('svg');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long resource names', () => {
      const longName = 'A'.repeat(500);
      const resourceWithLongName = {
        ...mockResource,
        name: longName,
      };

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          resource={resourceWithLongName as any}
        />
      );
      expect(screen.getByText(longName).tagName).toBe('A');
    });

    it('should handle special characters in resource name', () => {
      const specialName = '<script>alert("XSS")</script> & "quotes" \'apostrophes\'';
      const resourceWithSpecialName = {
        ...mockResource,
        name: specialName,
      };

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          resource={resourceWithSpecialName as any}
        />
      );
      expect(screen.getByText(specialName).tagName).toBe('A');
    });

    it('should handle empty resource name', () => {
      const resourceWithEmptyName = {
        ...mockResource,
        name: '',
      };

      const { container } = render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          resource={resourceWithEmptyName as any}
        />
      );
      const nameLink = container.querySelector('.name');
      expect(nameLink?.textContent).toBe('');
    });

    it('should handle rapid enrollment state changes', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: false,
      });

      const { rerender } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(screen.queryByTestId('remove-icon')).not.toBeInTheDocument();

      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
        showAlert: false,
      });

      rerender(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      expect(screen.queryByTestId('add-icon')).not.toBeInTheDocument();
    });

    it('should handle missing resource properties', () => {
      const minimalResource = {
        id: 'resource456',
        name: 'Minimal Resource',
      };

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          resource={minimalResource as any}
        />
      );
      expect(screen.getByText('Minimal Resource').tagName).toBe('A');
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA roles', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const nameLink = screen.getByText('Test Job Aid Resource');
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      
      expect(nameLink.getAttribute('role')).toBe('button');
      expect(iconContainer?.getAttribute('role')).toBe('button');
    });

    it('should be keyboard navigable', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const nameLink = screen.getByText('Test Job Aid Resource');
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      
      expect(nameLink.getAttribute('tabIndex')).toBe('0');
      expect(iconContainer?.getAttribute('tabIndex')).toBe('0');
    });

    it('should provide title attribute for icon tooltips', () => {
      render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      const iconContainer = screen.getByTestId('add-icon').parentElement;
      expect(iconContainer?.getAttribute('title')).toBe('Add to my list');
    });

    it('should have different tooltips for enrolled vs not enrolled', () => {
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      
      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: false,
        showAlert: false,
      });

      const { rerender } = render(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      let iconContainer = screen.getByTestId('add-icon').parentElement;
      expect(iconContainer?.getAttribute('title')).toBe('Add to my list');

      useJobAids.mockReturnValue({
        enrollJobAid: mockEnrollJobAid,
        unenrollJobAid: mockUnenrollJobAid,
        jobAidAddToListMsg: 'Add to my list',
        jobAidRemoveToListMsg: 'Remove from my list',
        nameClickHandler: mockNameClickHandler,
        isEnrolled: true,
        showAlert: false,
      });

      rerender(<PrimeTrainingPageExtraJobAid {...defaultProps} />);
      iconContainer = screen.getByTestId('remove-icon').parentElement;
      expect(iconContainer?.getAttribute('title')).toBe('Remove from my list');
    });
  });

  describe('Props Validation', () => {
    it('should accept and use resource prop', () => {
      const customResource = {
        id: 'custom-resource',
        name: 'Custom Job Aid',
      };

      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          resource={customResource as any}
        />
      );
      expect(screen.getByText('Custom Job Aid').tagName).toBe('A');
    });

    it('should accept and use training prop', () => {
      const customTraining = {
        id: 'custom-training',
        loType: 'jobAid',
        localizedMetadata: [],
      };

      const { useJobAids } = require('../../../almLib/hooks/useJobAids');
      
      render(
        <PrimeTrainingPageExtraJobAid
          {...defaultProps}
          training={customTraining as any}
        />
      );

      expect(useJobAids).toHaveBeenCalledWith(
        customTraining,
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('should pass all handler functions correctly', () => {
      const customEnrollHandler = jest.fn();
      const customUnenrollHandler = jest.fn();
      const customJobAidClickHandler = jest.fn();
      const { useJobAids } = require('../../../almLib/hooks/useJobAids');

      render(
        <PrimeTrainingPageExtraJobAid
          resource={mockResource}
          training={mockTraining}
          enrollmentHandler={customEnrollHandler}
          unEnrollmentHandler={customUnenrollHandler}
          jobAidClickHandler={customJobAidClickHandler}
        />
      );

      expect(useJobAids).toHaveBeenCalledWith(
        mockTraining,
        customEnrollHandler,
        expect.any(Function),
        customUnenrollHandler
      );
    });
  });
});

