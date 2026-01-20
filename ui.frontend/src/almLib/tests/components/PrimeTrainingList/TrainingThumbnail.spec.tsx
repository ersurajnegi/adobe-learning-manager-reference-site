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
import { TrainingThumbnail } from '../../../components/Catalog/PrimeTrainingList/components/TrainingThumbnail';
import '@testing-library/jest-dom/extend-expect';

describe('TrainingThumbnail', () => {
  const defaultProps = {
    listThumbnailBgStyle: { backgroundImage: 'url(test.jpg)' },
    priceHtml: <div>$99.99</div>,
    name: 'Test Training',
    onClick: jest.fn(),
    completionStatusHtml: { icon: <div>Icon</div>, title: 'Completed' },
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        render(<TrainingThumbnail {...defaultProps} />);
      }).not.toThrow();
    });

    it('should render as an anchor element', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      expect(anchor).toBeInTheDocument();
    });

    it('should display price when provided', () => {
      render(<TrainingThumbnail {...defaultProps} />);
      expect(screen.getByText('$99.99')).toBeInTheDocument();
    });

    it('should not display price when null', () => {
      const props = { ...defaultProps, priceHtml: null };
      render(<TrainingThumbnail {...props} />);
      expect(screen.queryByText('$99.99')).not.toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('should apply background style', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      expect(anchor).toHaveStyle('background-image: url(test.jpg)');
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label with training name', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      expect(anchor).toHaveAttribute('aria-label', 'Test Training');
    });

    it('should have tabIndex for keyboard navigation', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      expect(anchor).toHaveAttribute('tabIndex', '0');
    });
  });

  describe('Interactions', () => {
    it('should call onClick when clicked', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      if (anchor) {
        fireEvent.click(anchor);
      }
      expect(defaultProps.onClick).toHaveBeenCalledTimes(1);
    });

    it('should pass event to onClick handler', () => {
      const { container } = render(<TrainingThumbnail {...defaultProps} />);
      const anchor = container.querySelector('a');
      if (anchor) {
        fireEvent.click(anchor);
      }
      expect(defaultProps.onClick).toHaveBeenCalledWith(expect.any(Object));
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty background style', () => {
      const props = { ...defaultProps, listThumbnailBgStyle: {} };
      expect(() => {
        render(<TrainingThumbnail {...props} />);
      }).not.toThrow();
    });

    it('should handle very long training names', () => {
      const longName = 'A'.repeat(200);
      const props = { ...defaultProps, name: longName };
      const { container } = render(<TrainingThumbnail {...props} />);
      const anchor = container.querySelector('a');
      expect(anchor).toHaveAttribute('aria-label', longName);
    });
  });
});

