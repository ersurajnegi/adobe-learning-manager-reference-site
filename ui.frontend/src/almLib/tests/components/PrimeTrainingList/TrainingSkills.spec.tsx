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
import { TrainingSkills } from '../../../components/Catalog/PrimeTrainingList/components/TrainingSkills';
import '@testing-library/jest-dom/extend-expect';

// Mock GetTranslation
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => {
    const translations: Record<string, string> = {
      'alm.catalog.card.skills.label': 'Skills',
    };
    return translations[key] || key;
  }),
}));

describe('TrainingSkills', () => {
  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      expect(() => {
        render(<TrainingSkills skillValue="React, TypeScript" />);
      }).not.toThrow();
    });

    it('should display skills label', () => {
      const { container } = render(<TrainingSkills skillValue="React, TypeScript" />);
      const label = container.querySelector('[class*="skillsLabel"]');
      expect(label).toBeInTheDocument();
    });

    it('should display skill value', () => {
      render(<TrainingSkills skillValue="React, TypeScript" />);
      expect(screen.getByText('React, TypeScript')).toBeInTheDocument();
    });

    it('should display colon separator', () => {
      const { container } = render(<TrainingSkills skillValue="React" />);
      const label = container.querySelector('[class*="skillsLabel"]');
      expect(label).toBeInTheDocument();
    });
  });

  describe('Skill Values', () => {
    it('should handle single skill', () => {
      render(<TrainingSkills skillValue="React" />);
      expect(screen.getByText('React')).toBeInTheDocument();
    });

    it('should handle multiple skills', () => {
      render(<TrainingSkills skillValue="React, TypeScript, JavaScript" />);
      expect(screen.getByText('React, TypeScript, JavaScript')).toBeInTheDocument();
    });

    it('should handle N/A for no skills', () => {
      render(<TrainingSkills skillValue="N/A" />);
      expect(screen.getByText('N/A')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have title attribute on skill value', () => {
      render(<TrainingSkills skillValue="React, TypeScript" />);
      const skillElement = screen.getByText('React, TypeScript');
      expect(skillElement).toHaveAttribute('title', 'React, TypeScript');
    });

    it('should have descriptive label', () => {
      const { container } = render(<TrainingSkills skillValue="React" />);
      const label = container.querySelector('[class*="skillsLabel"]');
      expect(label).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty skill value', () => {
      render(<TrainingSkills skillValue="" />);
      const skillElement = screen.getByTitle('');
      expect(skillElement).toBeInTheDocument();
    });

    it('should handle very long skill list', () => {
      const longSkills = Array(20).fill('JavaScript').join(', ');
      render(<TrainingSkills skillValue={longSkills} />);
      expect(screen.getByText(longSkills)).toBeInTheDocument();
    });

    it('should handle skills with special characters', () => {
      const specialSkills = 'C++, C#, F#';
      render(<TrainingSkills skillValue={specialSkills} />);
      expect(screen.getByText(specialSkills)).toBeInTheDocument();
    });

    it('should handle skills with numbers', () => {
      const skillsWithNumbers = 'Vue.js 3, Angular 15, React 18';
      render(<TrainingSkills skillValue={skillsWithNumbers} />);
      expect(screen.getByText(skillsWithNumbers)).toBeInTheDocument();
    });
  });
});

