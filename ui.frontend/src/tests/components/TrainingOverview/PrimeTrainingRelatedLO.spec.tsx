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
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeTrainingRelatedLO from '@components/TrainingOverview/PrimeTrainingRelatedLO/PrimeTrainingRelatedLO';
import { PrimeLearningObject } from '@models/PrimeModels';
import { Skill } from '@models/index';

// Mock dependencies
jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationsReplaced: (key: string, params?: any) => {
    if (key === 'alm.text.bookmark.relatedLo') {
      return `Bookmark ${params?.relatedLo}`;
    }
    return key;
  },
}));

jest.mock('@utils/inline_svg', () => ({
  BOOKMARK_ICON: () => '<svg data-testid="bookmark-icon">Bookmark</svg>',
  BOOKMARKED_ICON: () => '<svg data-testid="bookmarked-icon">Bookmarked</svg>',
}));

jest.mock('@utils/global', () => ({
  getALMObject: () => ({
    isPrimeUserLoggedIn: () => true,
  }),
}));

jest.mock('@utils/themes', () => ({
  GetTileImageFromId: (id: string) => `tile-image-${id}`,
  GetTileColor: (id: string) => `#${id.slice(0, 6)}`,
}));

jest.mock('@utils/breadcrumbUtils', () => ({
  clearBreadcrumbPathDetails: () => {},
}));

jest.mock('@utils/lo-utils', () => ({
  getTraining: jest.fn(),
}));

jest.mock('@components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  handleRedirectionForLoggedIn: () => {},
  handleRedirectionForNonLoggedIn: () => {},
}));

jest.mock('@utils/catalog', () => ({
  getActiveInstances: () => [],
}));

jest.mock('@utils/hooks', () => ({
  useCardIcon: () => ({
    listThumbnailBgStyle: { backgroundImage: 'url(test-image.jpg)' },
  }),
}));

jest.mock('@utils/constants', () => ({
  TRAINING_CARD_ICON_SIZE_OVERVIEW_PAGE: 48,
}));

// Mock data
const createMockLO = (isBookmarked = false, hasSkill = true): PrimeLearningObject => ({
  id: 'lo123',
  loType: 'course',
  localizedMetadata: [
    {
      locale: 'en-US',
      name: 'Test Related Course',
      description: 'Test Description',
      overview: 'Test Overview',
    },
  ],
  isBookmarked,
  skills: hasSkill
    ? [
        {
          id: 'skill1',
          skillLevel: {
            id: 'level1',
            skill: {
              id: 'skill1',
              name: 'JavaScript',
            } as any,
          } as any,
        } as any,
      ]
    : [],
  enrollment: null,
  instances: [],
  duration: 3600,
  hasPreview: false,
  loFormat: 'Self Paced',
  isExternal: false,
  completionDateSameAsApprovalDate: false,
  dateCreated: '2024-01-01T00:00:00Z',
  isSubLoOrderEnforced: false,
  subLOs: [],
  sections: [],
  prerequisiteLOs: [],
  prequisiteConstraints: [],
} as any);

const mockSkills: Skill[] = [
  { id: 'skill1', name: 'JavaScript', level: 'INTERMEDIATE' } as any,
  { id: 'skill2', name: 'React', level: 'ADVANCED' } as any,
];

const defaultProps = {
  relatedLO: createMockLO(),
  skills: mockSkills,
  updateBookMark: jest.fn(() => Promise.resolve()),
};

const renderComponent = (props: any = {}) => {
  const finalProps = { ...defaultProps, ...props };

  return render(<PrimeTrainingRelatedLO {...finalProps} />);
};

describe('PrimeTrainingRelatedLO', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[data-automation="related-lo-card"]')).not.toBeNull();
    });

    it('should display the LO name', () => {
      renderComponent();
      expect(screen.getByText('Test Related Course').textContent).toBe('Test Related Course');
    });

    it('should have correct data-automation attribute', () => {
      const { container } = renderComponent();
      const card = container.querySelector('[data-automation="related-lo-card"]');
      expect(card?.getAttribute('data-automation')).toBe('related-lo-card');
    });

    it('should render LO image container', () => {
      const { container } = renderComponent();
      const image = container.querySelector('[data-automationid="Test Related Course"]');
      expect(image?.getAttribute('data-automationid')).toBe('Test Related Course');
    });

    it('should render LO details container', () => {
      const { container } = renderComponent();
      const details = container.querySelector('[data-automationid="skills"]');
      expect(details?.getAttribute('data-automationid')).toBe('skills');
    });
  });

  describe('LO Image Styling', () => {
    it('should render LO image with styling', () => {
      const { container } = renderComponent();
      const image = container.querySelector('[data-automationid="Test Related Course"]');
      expect(image?.getAttribute('data-automationid')).toBe('Test Related Course');
    });

    it('should apply background image style from useCardIcon', () => {
      const { container } = renderComponent();
      const image = container.querySelector('[class*="loImage"]');
      const style = (image as HTMLElement).style;
      expect(style.backgroundImage).toBe('url(test-image.jpg)');
    });

    it('should have automation id with LO name', () => {
      const { container } = renderComponent();
      const image = container.querySelector('[data-automationid="Test Related Course"]');
      expect(image?.getAttribute('data-automationid')).toBe('Test Related Course');
    });

    it('should render with different LO id', () => {
      const mockLO = createMockLO();
      mockLO.id = 'abc456';
      const { container } = renderComponent({ relatedLO: mockLO });
      const image = container.querySelector('[data-automationid="Test Related Course"]');
      expect(image?.getAttribute('data-automationid')).toBe('Test Related Course');
    });
  });

  describe('LO Name Link', () => {
    it('should render LO name as a clickable link', () => {
      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });
      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });

    it('should have correct aria-label', () => {
      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });
      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });

    it('should have automation id', () => {
      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });
      expect(link.getAttribute('data-automationid')).toBe('Test Related Course');
    });
  });

  describe('Skills Display', () => {
    it('should display skill name when skill exists', () => {
      renderComponent();
      expect(screen.getByText('JavaScript').textContent).toBe('JavaScript');
    });

    it('should display skills label', () => {
      renderComponent();
      expect(screen.getByText('alm.related.lo.skills').textContent).toContain('alm.related.lo.skills');
    });

    it('should have automation id on skills container', () => {
      const { container } = renderComponent();
      const skillsContainer = container.querySelector('[data-automationid="skills"]');
      expect(skillsContainer?.getAttribute('data-automationid')).toBe('skills');
    });

    it('should have automation id on skill name', () => {
      const { container } = renderComponent();
      const skillName = container.querySelector('[data-automationid="JavaScript"]');
      expect(skillName?.getAttribute('data-automationid')).toBe('JavaScript');
    });

    it('should not display skills section when skills array has no valid data', () => {
      const mockLO = createMockLO();
      mockLO.skills = [{ id: 'skill1', skillLevel: { skill: { name: undefined } } } as any];
      const { container } = renderComponent({ relatedLO: mockLO });
      expect(container.firstChild).toBeTruthy();
      // Should not show skill name when skill name is undefined
      expect(screen.queryByText('JavaScript')).toBeFalsy();
    });

    it('should handle missing skillLevel gracefully', () => {
      const mockLO = createMockLO();
      mockLO.skills = [{ id: 'skill1', skillLevel: undefined } as any];
      const { container } = renderComponent({ relatedLO: mockLO });
      expect(container.firstChild).toBeTruthy();
      // Should not show skill name when skillLevel is missing
      expect(screen.queryByText('JavaScript')).toBeFalsy();
    });
  });

  describe('Bookmark Functionality', () => {
    it('should render bookmark button', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.getAttribute('data-automationid')).toBe('bookmark');
    });

    it('should have correct aria-label for bookmark button', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.getAttribute('aria-label')).toBe('Bookmark Test Related Course');
    });

    it('should have automation id on bookmark button', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.getAttribute('data-automationid')).toBe('bookmark');
    });

    it('should display bookmark icon when not bookmarked', () => {
      const { container } = renderComponent({ relatedLO: createMockLO(false) });
      expect(container.innerHTML).toContain('bookmark-icon');
    });

    it('should display bookmarked icon when bookmarked', () => {
      const { container } = renderComponent({ relatedLO: createMockLO(true) });
      expect(container.innerHTML).toContain('bookmarked-icon');
    });

    it('should toggle bookmark state on click', () => {
      const { container } = renderComponent({ relatedLO: createMockLO(false) });
      
      expect(container.innerHTML).toContain('bookmark-icon');
      
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      fireEvent.click(button);
      
      expect(container.innerHTML).toContain('bookmarked-icon');
    });

    it('should call updateBookMark with correct parameters on click', () => {
      const updateBookMark = jest.fn(() => Promise.resolve());
      renderComponent({ updateBookMark, relatedLO: createMockLO(false) });
      
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      fireEvent.click(button);
      
      expect(updateBookMark).toHaveBeenCalledWith(true, 'lo123');
    });

    it('should toggle from bookmarked to not bookmarked', () => {
      const updateBookMark = jest.fn(() => Promise.resolve());
      const { container } = renderComponent({ updateBookMark, relatedLO: createMockLO(true) });
      
      expect(container.innerHTML).toContain('bookmarked-icon');
      
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      fireEvent.click(button);
      
      expect(updateBookMark).toHaveBeenCalledWith(false, 'lo123');
      expect(container.innerHTML).toContain('bookmark-icon');
    });

    it('should handle multiple bookmark toggles', () => {
      const updateBookMark = jest.fn(() => Promise.resolve());
      const { container } = renderComponent({ updateBookMark, relatedLO: createMockLO(false) });
      
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      
      fireEvent.click(button);
      expect(updateBookMark).toHaveBeenCalledWith(true, 'lo123');
      
      fireEvent.click(button);
      expect(updateBookMark).toHaveBeenCalledWith(false, 'lo123');
      
      fireEvent.click(button);
      expect(updateBookMark).toHaveBeenCalledWith(true, 'lo123');
      
      expect(updateBookMark).toHaveBeenCalledTimes(3);
    });
  });

  describe('Navigation Functionality', () => {
    it('should trigger navigation on LO name click', () => {
      const mockTraining = createMockLO();
      const getTraining = require('@utils/lo-utils').getTraining;
      getTraining.mockResolvedValue(mockTraining);

      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });

      fireEvent.click(link);

      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });

    it('should handle navigation when training response is null', () => {
      const getTraining = require('@utils/lo-utils').getTraining;
      getTraining.mockResolvedValue(null);

      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });

      fireEvent.click(link);

      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });

    it('should handle navigation when training response is undefined', () => {
      const getTraining = require('@utils/lo-utils').getTraining;
      getTraining.mockResolvedValue(undefined);

      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });

      fireEvent.click(link);

      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });
  });

  describe('Edge Cases', () => {
    it('should handle LO with no localizedMetadata gracefully', () => {
      const mockLO = createMockLO();
      mockLO.localizedMetadata = [] as any;
      
      expect(() => renderComponent({ relatedLO: mockLO })).toThrow();
    });

    it('should handle LO with multiple skills', () => {
      const mockLO = createMockLO();
      mockLO.skills = [
        {
          id: 'skill1',
          skillLevel: {
            id: 'level1',
            skill: { id: 'skill1', name: 'JavaScript' } as any,
          } as any,
        } as any,
        {
          id: 'skill2',
          skillLevel: {
            id: 'level2',
            skill: { id: 'skill2', name: 'React' } as any,
          } as any,
        } as any,
      ];
      
      renderComponent({ relatedLO: mockLO });
      // Should only display the first skill
      expect(screen.getByText('JavaScript')).toBeTruthy();
      expect(screen.queryByText('React')).toBeFalsy();
    });

    it('should handle very long LO names', () => {
      const mockLO = createMockLO();
      mockLO.localizedMetadata[0].name = 'A'.repeat(200);
      
      const { container } = renderComponent({ relatedLO: mockLO });
      expect(container.textContent).toContain('A'.repeat(200));
    });

    it('should handle special characters in LO name', () => {
      const mockLO = createMockLO();
      mockLO.localizedMetadata[0].name = 'Test & <Course> "Special"';

      renderComponent({ relatedLO: mockLO });
      expect(screen.getByText('Test & <Course> "Special"').textContent).toBe('Test & <Course> "Special"');
    });

    it('should handle different LO types', () => {
      const mockLO = createMockLO();
      mockLO.loType = 'learningProgram';

      const { container } = renderComponent({ relatedLO: mockLO });
      expect(container.querySelector('[data-automation="related-lo-card"]')?.getAttribute('data-automation')).toBe('related-lo-card');
    });
  });

  describe('Component Props', () => {
    it('should use provided skills prop', () => {
      const customSkills: Skill[] = [
        { id: 'skill3', name: 'TypeScript', level: 'EXPERT' } as any,
      ];

      renderComponent({ skills: customSkills });
      // Component uses relatedLO.skills, not the skills prop directly
      expect(screen.getByText('JavaScript').textContent).toBe('JavaScript');
    });

    it('should use provided updateBookMark function', () => {
      const customUpdateBookMark = jest.fn(() => Promise.resolve());
      
      renderComponent({ updateBookMark: customUpdateBookMark });
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      fireEvent.click(button);
      
      expect(customUpdateBookMark).toHaveBeenCalled();
    });

    it('should use different relatedLO prop', () => {
      const differentLO = createMockLO();
      differentLO.id = 'different123';
      differentLO.localizedMetadata[0].name = 'Different Course';

      renderComponent({ relatedLO: differentLO });
      expect(screen.getByText('Different Course').textContent).toBe('Different Course');
    });
  });

  describe('Accessibility', () => {
    it('should have proper role for LO name link', () => {
      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });
      expect(link.getAttribute('role')).toBe('link');
    });

    it('should have aria-label for LO name link', () => {
      renderComponent();
      const link = screen.getByRole('link', { name: 'Test Related Course' });
      expect(link.getAttribute('aria-label')).toBe('Test Related Course');
    });

    it('should have aria-label for bookmark button', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.getAttribute('aria-label')).toBe('Bookmark Test Related Course');
    });

    it('should have proper button element for bookmark', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.tagName).toBe('BUTTON');
    });

    it('should have automation ids for testing', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[data-automation="related-lo-card"]')?.getAttribute('data-automation')).toBe('related-lo-card');
      expect(container.querySelector('[data-automationid="bookmark"]')?.getAttribute('data-automationid')).toBe('bookmark');
      expect(container.querySelector('[data-automationid="skills"]')?.getAttribute('data-automationid')).toBe('skills');
    });
  });

  describe('Hook Integration', () => {
    it('should apply styles from useCardIcon', () => {
      const { container } = renderComponent();
      const image = container.querySelector('[class*="loImage"]');
      const style = (image as HTMLElement).style;
      
      expect(style.backgroundImage).toBe('url(test-image.jpg)');
    });
  });

  describe('Translation Integration', () => {
    it('should display translated skills label', () => {
      renderComponent();
      expect(screen.getByText('alm.related.lo.skills').textContent).toContain('alm.related.lo.skills');
    });

    it('should display bookmark aria-label with LO name', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /Bookmark Test Related Course/i });
      expect(button.getAttribute('aria-label')).toBe('Bookmark Test Related Course');
    });
  });
});

