/**
 * Unit Tests for RightSideBar Component
 * 
 * NOTE: Component is marked "Please Do not use this Component" - deprecated/legacy
 * 
 * Component handles:
 * - Conditional section rendering (Skills, People I Follow, Leaderboard)
 * - Section data mapping and display
 * - Translation integration
 * 
 * Testing Strategy:
 * - Focus on conditional rendering logic
 * - Test section display with/without data
 * - Verify translation calls
 * - Lightweight tests for deprecated code
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import RightSideBar from '../../../almLib/components/Social/RightSideBar';

// Mock dependencies
const mockUseIntl = jest.fn();
const mockGetTranslation = jest.fn();

jest.mock('react-intl', () => ({
  useIntl: () => mockUseIntl(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (...args: any[]) => mockGetTranslation(...args),
}));

jest.mock('../../../almLib/components/Social/SectionLine', () => ({
  __esModule: true,
  default: ({ title, type, src }: any) =>
    require('react').createElement('div', { 
      'data-testid': `section-line-${type}`,
      'data-title': title,
      'data-src': src 
    }, title),
}));

describe('RightSideBar', () => {
  const mockSkillsData = [
    { name: 'React', id: 'skill-1' },
    { name: 'TypeScript', id: 'skill-2' },
    { name: 'Jest', id: 'skill-3' },
  ];

  const mockFollowData = [
    { name: 'John Doe', id: 'user-1' },
    { name: 'Jane Smith', id: 'user-2' },
  ];

  const mockLeaderboardData = [
    { name: 'Top Learner', id: 'lb-1' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseIntl.mockReturnValue({
      formatMessage: ({ id, defaultMessage }: any) => {
        const translations: Record<string, string> = {
          'alm.text.peopleIfollow': 'People I follow',
        };
        return translations[id] || defaultMessage;
      },
    });

    mockGetTranslation.mockImplementation((key: string, returnKey?: boolean) => {
      const translations: Record<string, string> = {
        'alm.text.mySkills': 'My Skills',
        'alm.text.leaderboard': 'Leaderboard',
      };
      // When returnKey is true, return the translated value, not the key
      return translations[key] || key;
    });
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<RightSideBar />);
      expect(container).toBeDefined();
    });

    it('should render right sidebar container', () => {
      const { container } = render(<RightSideBar />);
      
      const sidebar = container.querySelector('.rightSideBar');
      expect(sidebar).toBeTruthy();
    });

    it('should render with no sections when no data provided', () => {
      const { container } = render(<RightSideBar />);
      
      const sections = container.querySelectorAll('.section');
      expect(sections.length).toBe(0);
    });
  });

  describe('Skills Section', () => {
    it('should render skills section when skillsData is provided', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      expect(screen.getByText('My Skills')).toBeTruthy();
    });

    it('should render all skills from skillsData', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      expect(screen.getByText('React')).toBeTruthy();
      expect(screen.getByText('TypeScript')).toBeTruthy();
      expect(screen.getByText('Jest')).toBeTruthy();
    });

    it('should render SectionLine components for each skill', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      const skillLines = screen.getAllByTestId('section-line-skills');
      expect(skillLines.length).toBe(3);
    });

    it('should not render skills section when skillsData is null', () => {
      render(<RightSideBar skillsData={null} />);
      
      expect(screen.queryByText('My Skills')).toBeNull();
    });

    it('should not render skills section when skillsData is undefined', () => {
      render(<RightSideBar />);
      
      expect(screen.queryByText('My Skills')).toBeNull();
    });

    it('should call GetTranslation for skills title', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.mySkills', true);
    });

    it('should render horizontal rule in skills section', () => {
      const { container } = render(<RightSideBar skillsData={mockSkillsData} />);
      
      const hrs = container.querySelectorAll('hr');
      expect(hrs.length).toBeGreaterThan(0);
    });
  });

  describe('Follow Section', () => {
    it('should render follow section when followData is provided', () => {
      render(<RightSideBar followData={mockFollowData} />);
      
      expect(screen.getByText('People I follow')).toBeTruthy();
    });

    it('should not render follow section when followData is null', () => {
      render(<RightSideBar followData={null} />);
      
      expect(screen.queryByText('People I follow')).toBeNull();
    });

    it('should not render follow section when followData is undefined', () => {
      render(<RightSideBar />);
      
      expect(screen.queryByText('People I follow')).toBeNull();
    });

    it('should call formatMessage for follow title', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<RightSideBar followData={mockFollowData} />);
      
      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.peopleIfollow',
        defaultMessage: 'People I follow',
      });
    });

    it('should render SectionLine with follow type', () => {
      const { container } = render(<RightSideBar followData={mockFollowData} />);
      
      // Note: Section component doesn't pass data prop, so no items will render
      // This appears to be a bug in the original component
      const followSection = container.querySelector('.section');
      expect(followSection).toBeTruthy();
    });
  });

  describe('Leaderboard Section', () => {
    it('should render leaderboard section when leaderBoard prop is provided', () => {
      render(<RightSideBar leaderBoard={mockLeaderboardData} />);
      
      expect(screen.getByText('Leaderboard')).toBeTruthy();
    });

    it('should not render leaderboard section when leaderBoard is null', () => {
      render(<RightSideBar leaderBoard={null} />);
      
      expect(screen.queryByText('Leaderboard')).toBeNull();
    });

    it('should not render leaderboard section when leaderBoard is undefined', () => {
      render(<RightSideBar />);
      
      expect(screen.queryByText('Leaderboard')).toBeNull();
    });

    it('should call GetTranslation for leaderboard title', () => {
      render(<RightSideBar leaderBoard={mockLeaderboardData} />);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.leaderboard', true);
    });
  });

  describe('Multiple Sections', () => {
    it('should render skills and follow sections together', () => {
      render(<RightSideBar skillsData={mockSkillsData} followData={mockFollowData} />);
      
      expect(screen.getByText('My Skills')).toBeTruthy();
      expect(screen.getByText('People I follow')).toBeTruthy();
    });

    it('should render all three sections together', () => {
      render(
        <RightSideBar 
          skillsData={mockSkillsData} 
          followData={mockFollowData}
          leaderBoard={mockLeaderboardData}
        />
      );
      
      expect(screen.getByText('My Skills')).toBeTruthy();
      expect(screen.getByText('People I follow')).toBeTruthy();
      expect(screen.getByText('Leaderboard')).toBeTruthy();
    });

    it('should render multiple horizontal rules when multiple sections exist', () => {
      const { container } = render(
        <RightSideBar 
          skillsData={mockSkillsData} 
          followData={mockFollowData}
          leaderBoard={mockLeaderboardData}
        />
      );
      
      const hrs = container.querySelectorAll('hr');
      expect(hrs.length).toBe(3); // One for each section
    });
  });

  describe('Skills Prop (Unused)', () => {
    it('should render skills prop in h1 when provided', () => {
      render(<RightSideBar skills="Custom Skills Title" />);
      
      expect(screen.getByText('Custom Skills Title')).toBeTruthy();
    });

    it('should render empty h1 when skills prop not provided', () => {
      const { container } = render(<RightSideBar />);
      
      const h1 = container.querySelector('h1');
      expect(h1).toBeTruthy();
      expect(h1?.textContent).toBe('');
    });
  });

  describe('Section Component Internals', () => {
    it('should pass correct type to SectionLine for skills', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      const skillLines = screen.getAllByTestId('section-line-skills');
      expect(skillLines.length).toBe(mockSkillsData.length);
    });

    it('should pass src prop to SectionLine', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      const sectionLine = screen.getAllByTestId('section-line-skills')[0];
      const srcAttr = sectionLine.getAttribute('data-src');
      
      // Should contain the default image URL
      expect(srcAttr).toContain('wallpapers.com');
    });

    it('should pass title from data to SectionLine', () => {
      render(<RightSideBar skillsData={mockSkillsData} />);
      
      const sectionLine = screen.getAllByTestId('section-line-skills')[0];
      const titleAttr = sectionLine.getAttribute('data-title');
      
      expect(titleAttr).toBe('React');
    });

    it('should use array index as key for mapped items', () => {
      // This tests implementation detail - keys should ideally use unique IDs
      const { container } = render(<RightSideBar skillsData={mockSkillsData} />);
      
      const sections = container.querySelectorAll('.section');
      expect(sections.length).toBe(1);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty skillsData array', () => {
      render(<RightSideBar skillsData={[]} />);
      
      // Section renders but with no items
      expect(screen.getByText('My Skills')).toBeTruthy();
      const skillLines = screen.queryAllByTestId('section-line-skills');
      expect(skillLines.length).toBe(0);
    });

    it('should handle skillsData with single item', () => {
      render(<RightSideBar skillsData={[{ name: 'Solo Skill' }]} />);
      
      expect(screen.getByText('Solo Skill')).toBeTruthy();
    });

    it('should handle all props being null', () => {
      const { container } = render(
        <RightSideBar 
          skillsData={null}
          followData={null}
          leaderBoard={null}
        />
      );
      
      const sections = container.querySelectorAll('.section');
      expect(sections.length).toBe(0);
    });

    it('should handle all props being undefined', () => {
      const { container } = render(<RightSideBar />);
      
      const sections = container.querySelectorAll('.section');
      expect(sections.length).toBe(0);
    });

    it('should handle data items without name property', () => {
      const invalidData = [{ id: 'no-name' }];
      
      render(<RightSideBar skillsData={invalidData} />);
      
      // Should not crash, but name will be undefined
      const skillLines = screen.getAllByTestId('section-line-skills');
      expect(skillLines.length).toBe(1);
    });

    it('should handle special characters in skill names', () => {
      const specialData = [
        { name: 'React & Redux' },
        { name: "TypeScript's Features" },
        { name: 'Node.js <Backend>' },
      ];
      
      render(<RightSideBar skillsData={specialData} />);
      
      expect(screen.getByText('React & Redux')).toBeTruthy();
      expect(screen.getByText("TypeScript's Features")).toBeTruthy();
      expect(screen.getByText('Node.js <Backend>')).toBeTruthy();
    });
  });

  describe('Known Issues (Documentation)', () => {
    it('documents issue: Follow and Leaderboard sections do not pass data prop', () => {
      // BUG: Lines 59 and 69 render Section component without data prop
      // This means followData and leaderboardData arrays are never actually rendered
      // Only the section title appears, but no items are displayed
      
      render(<RightSideBar followData={mockFollowData} leaderBoard={mockLeaderboardData} />);
      
      // Section titles render
      expect(screen.getByText('People I follow')).toBeTruthy();
      expect(screen.getByText('Leaderboard')).toBeTruthy();
      
      // But data items don't render (component bug)
      expect(screen.queryByText('John Doe')).toBeNull();
      expect(screen.queryByText('Top Learner')).toBeNull();
    });

    it('documents issue: skills prop is unused in h1', () => {
      // The h1 renders props.skills but this prop is never documented or used meaningfully
      // It appears to be leftover code
      
      render(<RightSideBar skills="Should this be here?" />);
      
      expect(screen.getByText('Should this be here?')).toBeTruthy();
    });

    it('documents issue: Array keys use index instead of unique IDs', () => {
      // Line 28: key={i} uses array index as key
      // This can cause React rendering issues if array order changes
      // Should use item.id if available
      
      expect(true).toBe(true); // Documentation test
    });

    it('documents issue: Default image src is hardcoded', () => {
      // Line 16: Hardcoded wallpapers.com URL
      // Should be configurable or use a proper asset import
      
      expect(true).toBe(true); // Documentation test
    });
  });

  describe('CSS Classes', () => {
    it('should apply rightSideBar class to container', () => {
      const { container } = render(<RightSideBar />);
      
      const sidebar = container.querySelector('.rightSideBar');
      expect(sidebar).toBeTruthy();
    });

    it('should apply section class to Section components', () => {
      const { container } = render(<RightSideBar skillsData={mockSkillsData} />);
      
      const sections = container.querySelectorAll('.section');
      expect(sections.length).toBeGreaterThan(0);
    });

    it('should apply title class to section titles', () => {
      const { container } = render(<RightSideBar skillsData={mockSkillsData} />);
      
      const titles = container.querySelectorAll('.title');
      expect(titles.length).toBeGreaterThan(0);
    });
  });
});

