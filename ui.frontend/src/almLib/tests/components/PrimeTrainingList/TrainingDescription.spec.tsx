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
import { render, screen } from '@testing-library/react';
import { TrainingDescription } from '../../../components/Catalog/PrimeTrainingList/components/TrainingDescription';
import '@testing-library/jest-dom/extend-expect';

describe('TrainingDescription', () => {
  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        render(<TrainingDescription description="Test description" />);
      }).not.toThrow();
    });

    it('should display the description text', () => {
      render(<TrainingDescription description="Learn React fundamentals" />);
      expect(screen.getByText('Learn React fundamentals')).toBeInTheDocument();
    });

    it('should render as a paragraph element', () => {
      const { container } = render(<TrainingDescription description="Test" />);
      const paragraph = container.querySelector('p');
      expect(paragraph).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have title attribute with description', () => {
      render(<TrainingDescription description="Test description" />);
      const paragraph = screen.getByText('Test description');
      expect(paragraph).toHaveAttribute('title', 'Test description');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty description', () => {
      render(<TrainingDescription description="" />);
      const { container } = render(<TrainingDescription description="" />);
      const paragraph = container.querySelector('p');
      expect(paragraph).toBeInTheDocument();
      expect(paragraph).toHaveTextContent('');
    });

    it('should handle very long descriptions', () => {
      const longDescription = 'A'.repeat(1000);
      render(<TrainingDescription description={longDescription} />);
      expect(screen.getByText(longDescription)).toBeInTheDocument();
    });

    it('should handle descriptions with special characters', () => {
      const specialChars = 'Test <>&"\'';
      render(<TrainingDescription description={specialChars} />);
      expect(screen.getByText(specialChars)).toBeInTheDocument();
    });

    it('should handle descriptions with line breaks', () => {
      const multiline = 'Line 1\nLine 2\nLine 3';
      const { container } = render(<TrainingDescription description={multiline} />);
      const paragraph = container.querySelector('p');
      // HTML renders newlines as spaces
      expect(paragraph).toHaveTextContent('Line 1 Line 2 Line 3');
    });

    it('should handle descriptions with HTML entities', () => {
      const htmlEntities = 'Price: $99 & up';
      render(<TrainingDescription description={htmlEntities} />);
      expect(screen.getByText(htmlEntities)).toBeInTheDocument();
    });
  });
});

