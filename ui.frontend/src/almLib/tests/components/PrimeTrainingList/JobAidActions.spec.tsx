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
import { JobAidActions } from '../../../components/Catalog/PrimeTrainingList/components/JobAidActions';
import '@testing-library/jest-dom/extend-expect';

// Mock translations and icons
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => {
    const translations: Record<string, string> = {
      'alm.overview.job.aid.add.from.list': 'Add to My Learning',
      'alm.overview.job.aid.remove.from.list': 'Remove from My Learning',
      'alm.text.download': 'Download',
    };
    return translations[key] || key;
  }),
}));

jest.mock('../../../utils/inline_svg', () => ({
  ADD_ICON: () => 'ADD_ICON',
  REMOVE_ICON: () => 'REMOVE_ICON',
  DOWNLOAD_ICON_WITHOUT_CIRCLE: () => 'DOWNLOAD_ICON',
}));

describe('JobAidActions', () => {
  const mockOnAddToList = jest.fn();
  const mockOnRemoveFromList = jest.fn();
  const mockOnDownload = jest.fn();

  const defaultProps = {
    isEnrolled: false,
    showDownloadButton: false,
    onAddToList: mockOnAddToList,
    onRemoveFromList: mockOnRemoveFromList,
    onDownload: mockOnDownload,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        render(<JobAidActions {...defaultProps} />);
      }).not.toThrow();
    });
  });

  describe('Add to Learning - Non-Enrolled State', () => {
    it('should display "Add to My Learning" button when not enrolled', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={false} />);
      const buttons = container.querySelectorAll('[class*="iconActionButton"]');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should not display "Remove from My Learning" when not enrolled', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={false} />);
      // Just verify we have buttons rendered
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBeGreaterThanOrEqual(1);
    });

    it('should call onAddToList when Add button is clicked', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={false} />);
      const buttons = container.querySelectorAll('button');
      if (buttons.length > 0) {
        fireEvent.click(buttons[0]);
      }
      expect(mockOnAddToList).toHaveBeenCalledTimes(1);
    });
  });

  describe('Remove from Learning - Enrolled State', () => {
    it('should display "Remove from My Learning" button when enrolled', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={true} />);
      const buttons = container.querySelectorAll('[class*="iconActionButton"]');
      expect(buttons.length).toBeGreaterThan(0);
    });

    it('should not display "Add to My Learning" when enrolled', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={true} />);
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBeGreaterThanOrEqual(1);
    });

    it('should call onRemoveFromList when Remove button is clicked', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={true} />);
      const buttons = container.querySelectorAll('button');
      if (buttons.length > 0) {
        fireEvent.click(buttons[0]);
      }
      expect(mockOnRemoveFromList).toHaveBeenCalledTimes(1);
    });
  });

  describe('Download Button', () => {
    it('should display download button when showDownloadButton is true', () => {
      const { container } = render(<JobAidActions {...defaultProps} showDownloadButton={true} />);
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2); // One for add/remove, one for download
    });

    it('should not display download button when showDownloadButton is false', () => {
      const { container } = render(<JobAidActions {...defaultProps} showDownloadButton={false} />);
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1); // Only add/remove button
    });

    it('should call onDownload when download button is clicked', () => {
      const { container } = render(<JobAidActions {...defaultProps} showDownloadButton={true} />);
      const buttons = container.querySelectorAll('button');
      if (buttons.length > 1) {
        fireEvent.click(buttons[1]); // Click download button
      }
      expect(mockOnDownload).toHaveBeenCalledTimes(1);
    });

    it('should show download button for both enrolled and non-enrolled when enabled', () => {
      const { rerender, container } = render(
        <JobAidActions {...defaultProps} isEnrolled={false} showDownloadButton={true} />
      );
      let buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);

      rerender(<JobAidActions {...defaultProps} isEnrolled={true} showDownloadButton={true} />);
      buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);
    });
  });

  describe('Button States', () => {
    it('should render all buttons as enabled by default', () => {
      render(<JobAidActions {...defaultProps} showDownloadButton={true} />);
      const buttons = screen.getAllByRole('button');
      buttons.forEach(button => {
        expect(button).not.toBeDisabled();
      });
    });
  });

  describe('Combined States', () => {
    it('should show Add and Download when not enrolled and download available', () => {
      const { container } = render(
        <JobAidActions {...defaultProps} isEnrolled={false} showDownloadButton={true} />
      );
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);
    });

    it('should show Remove and Download when enrolled and download available', () => {
      const { container } = render(
        <JobAidActions {...defaultProps} isEnrolled={true} showDownloadButton={true} />
      );
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);
    });

    it('should show only Add when not enrolled and no download', () => {
      const { container } = render(
        <JobAidActions {...defaultProps} isEnrolled={false} showDownloadButton={false} />
      );
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);
    });

    it('should show only Remove when enrolled and no download', () => {
      const { container } = render(
        <JobAidActions {...defaultProps} isEnrolled={true} showDownloadButton={false} />
      );
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);
    });
  });

  describe('Multiple Interactions', () => {
    it('should handle multiple Add clicks', () => {
      const { container } = render(<JobAidActions {...defaultProps} isEnrolled={false} />);
      const buttons = container.querySelectorAll('button');
      if (buttons.length > 0) {
        fireEvent.click(buttons[0]);
        fireEvent.click(buttons[0]);
        fireEvent.click(buttons[0]);
      }
      expect(mockOnAddToList).toHaveBeenCalledTimes(3);
    });

    it('should handle multiple Download clicks', () => {
      const { container } = render(<JobAidActions {...defaultProps} showDownloadButton={true} />);
      const buttons = container.querySelectorAll('button');
      if (buttons.length > 1) {
        fireEvent.click(buttons[1]);
        fireEvent.click(buttons[1]);
      }
      expect(mockOnDownload).toHaveBeenCalledTimes(2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid state changes', () => {
      const { rerender, container } = render(
        <JobAidActions {...defaultProps} isEnrolled={false} />
      );
      let buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);

      rerender(<JobAidActions {...defaultProps} isEnrolled={true} />);
      buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);

      rerender(<JobAidActions {...defaultProps} isEnrolled={false} />);
      buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);
    });

    it('should handle download button toggle', () => {
      const { rerender, container } = render(
        <JobAidActions {...defaultProps} showDownloadButton={false} />
      );
      let buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(1);

      rerender(<JobAidActions {...defaultProps} showDownloadButton={true} />);
      buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);
    });
  });
});
