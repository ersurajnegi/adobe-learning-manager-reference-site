/**
 * Unit Tests for SectionLine Component
 * 
 * NOTE: Component is marked "Please Do not use this Component" - deprecated/legacy
 * 
 * Component handles:
 * - Thumbnail rendering based on type (FAVOURITES, SKILLS, or image)
 * - Metadata display (count + "Points" or "Posts")
 * - Title display with accessibility
 * 
 * Testing Strategy:
 * - Test all thumbnail variations
 * - Test metadata conditional rendering
 * - Verify translation integration
 * - Lightweight tests for deprecated code
 */

import React from 'react';
import { render, screen } from '@testing-library/react';
import SectionLine from '../../../almLib/components/Social/SectionLine';

// Mock dependencies
const mockUseIntl = jest.fn();

jest.mock('react-intl', () => ({
  useIntl: () => mockUseIntl(),
}));

jest.mock('@spectrum-icons/workflow/Send', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'send-icon' }),
}));

jest.mock('@spectrum-icons/workflow/Archive', () => ({
  __esModule: true,
  default: () => require('react').createElement('svg', { 'data-testid': 'archive-icon' }),
}));

describe('SectionLine', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockUseIntl.mockReturnValue({
      formatMessage: ({ id, defaultMessage }: any) => {
        const translations: Record<string, string> = {
          'alm.text.points': ' Points',
          'alm.text.posts': ' Posts',
        };
        return translations[id] || defaultMessage;
      },
    });
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<SectionLine title="Test Title" />);
      expect(container).toBeDefined();
    });

    it('should render title', () => {
      render(<SectionLine title="My Section Title" />);
      
      expect(screen.getByText('My Section Title')).toBeTruthy();
    });

    it('should render title with tabIndex for accessibility', () => {
      const { container } = render(<SectionLine title="Accessible Title" />);
      
      const titleElement = screen.getByText('Accessible Title');
      expect(titleElement.getAttribute('tabindex')).toBe('0');
    });

    it('should render section grid container', () => {
      const { container } = render(<SectionLine title="Title" />);
      
      const gridContainer = container.querySelector('.sectionGridContainer');
      expect(gridContainer).toBeTruthy();
    });
  });

  describe('Thumbnail Rendering - FAVOURITES Type', () => {
    it('should render Archive icon for FAVOURITES type', () => {
      render(<SectionLine title="Favorite" type="favs" />);
      
      expect(screen.getByTestId('archive-icon')).toBeTruthy();
    });

    it('should apply sectionImage class to Archive icon container', () => {
      const { container } = render(<SectionLine title="Favorite" type="favs" />);
      
      const archiveContainer = screen.getByTestId('archive-icon').parentElement;
      expect(archiveContainer?.className).toContain('sectionImage');
    });

    it('should render image when type is FAVOURITES with src (overrides icon)', () => {
      const { container } = render(
        <SectionLine title="Favorite" type="favs" src="https://example.com/image.jpg" />
      );
      
      // The condition on line 33 (props.type !== SKILLS && props.src) is true
      // So the image overrides the Archive icon
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe('https://example.com/image.jpg');
    });
  });

  describe('Thumbnail Rendering - SKILLS Type', () => {
    it('should render Send icon for SKILLS type', () => {
      render(<SectionLine title="Skill" type="skills" />);
      
      expect(screen.getByTestId('send-icon')).toBeTruthy();
    });

    it('should apply sectionImage class to Send icon container', () => {
      const { container } = render(<SectionLine title="Skill" type="skills" />);
      
      const sendContainer = screen.getByTestId('send-icon').parentElement;
      expect(sendContainer?.className).toContain('sectionImage');
    });

    it('should not render image when type is SKILLS even with src prop', () => {
      const { container } = render(
        <SectionLine title="Skill" type="skills" src="https://example.com/image.jpg" />
      );
      
      const img = container.querySelector('img');
      expect(img).toBeNull();
    });
  });

  describe('Thumbnail Rendering - Image (Non-SKILLS)', () => {
    it('should render image for LEADERBOARD type with src', () => {
      const { container } = render(
        <SectionLine 
          title="Leader" 
          type="leaderboard" 
          src="https://example.com/avatar.jpg" 
        />
      );
      
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe('https://example.com/avatar.jpg');
    });

    it('should render image for FOLLOW type with src', () => {
      const { container } = render(
        <SectionLine 
          title="User" 
          type="follow" 
          src="https://example.com/user.jpg" 
        />
      );
      
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe('https://example.com/user.jpg');
    });

    it('should apply correct classes to image', () => {
      const { container } = render(
        <SectionLine 
          title="User" 
          type="leaderboard" 
          src="https://example.com/image.jpg" 
        />
      );
      
      const img = container.querySelector('img');
      expect(img?.className).toContain('sectionImage');
    });

    it('should apply sectionImageContainer class to image container', () => {
      const { container } = render(
        <SectionLine 
          title="User" 
          type="leaderboard" 
          src="https://example.com/image.jpg" 
        />
      );
      
      const imgContainer = container.querySelector('.sectionImageContainer');
      expect(imgContainer).toBeTruthy();
    });

    it('should render image alt text', () => {
      const { container } = render(
        <SectionLine 
          title="User" 
          type="follow" 
          src="https://example.com/user.jpg" 
        />
      );
      
      const img = container.querySelector('img');
      expect(img?.getAttribute('alt')).toBe('Icon thummnail');
    });

    it('should not render image when src is not provided', () => {
      const { container } = render(
        <SectionLine title="User" type="leaderboard" />
      );
      
      const img = container.querySelector('img');
      expect(img).toBeNull();
    });
  });

  describe('Metadata Rendering - Points (LEADERBOARD)', () => {
    it('should render count with Points for LEADERBOARD type', () => {
      const { container } = render(<SectionLine title="User" type="leaderboard" count={100} />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('100');
      expect(metaData?.textContent).toContain('Points');
    });

    it('should call formatMessage for Points text', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<SectionLine title="User" type="leaderboard" count={50} />);
      
      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.points',
        defaultMessage: ' Points',
      });
    });

    it('should render different point counts', () => {
      const { rerender, container } = render(
        <SectionLine title="User" type="leaderboard" count={250} />
      );
      let metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('250');

      rerender(<SectionLine title="User" type="leaderboard" count={1000} />);
      metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('1000');
    });

    it('should apply metaData class to metadata container', () => {
      const { container } = render(
        <SectionLine title="User" type="leaderboard" count={100} />
      );
      
      const metaData = container.querySelector('.metaData');
      expect(metaData).toBeTruthy();
      expect(metaData?.textContent).toContain('100');
      expect(metaData?.textContent).toContain('Points');
    });
  });

  describe('Metadata Rendering - Posts (Non-LEADERBOARD)', () => {
    it('should render count with Posts for FAVOURITES type', () => {
      const { container } = render(<SectionLine title="Board" type="favs" count={25} />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('25');
      expect(metaData?.textContent).toContain('Posts');
    });

    it('should render count with Posts for SKILLS type', () => {
      const { container } = render(<SectionLine title="Skill" type="skills" count={15} />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('15');
      expect(metaData?.textContent).toContain('Posts');
    });

    it('should render count with Posts for FOLLOW type', () => {
      const { container } = render(<SectionLine title="User" type="follow" count={42} />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('42');
      expect(metaData?.textContent).toContain('Posts');
    });

    it('should call formatMessage for Posts text', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<SectionLine title="Board" type="favs" count={10} />);
      
      expect(mockFormatMessage).toHaveBeenCalledWith({
        id: 'alm.text.posts',
        defaultMessage: ' Posts',
      });
    });

    it('should not render metadata when count is not provided', () => {
      const { container } = render(<SectionLine title="Board" type="favs" />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toBe('');
    });

    it('should not render metadata when count is 0', () => {
      const { container } = render(<SectionLine title="Board" type="favs" count={0} />);
      
      // count={0} is falsy, so metadata won't render
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toBe('');
    });
  });

  describe('Edge Cases', () => {
    it('should handle no type provided', () => {
      const { container } = render(<SectionLine title="No Type" />);
      
      // No icon should render, no image
      expect(screen.queryByTestId('send-icon')).toBeNull();
      expect(screen.queryByTestId('archive-icon')).toBeNull();
      expect(container.querySelector('img')).toBeNull();
    });

    it('should handle undefined type', () => {
      const { container } = render(<SectionLine title="Undefined" type={undefined} />);
      
      expect(screen.queryByTestId('send-icon')).toBeNull();
      expect(screen.queryByTestId('archive-icon')).toBeNull();
    });

    it('should handle null type', () => {
      const { container } = render(<SectionLine title="Null" type={null} />);
      
      expect(screen.queryByTestId('send-icon')).toBeNull();
      expect(screen.queryByTestId('archive-icon')).toBeNull();
    });

    it('should handle unknown type', () => {
      const { container } = render(<SectionLine title="Unknown" type="unknown-type" />);
      
      // No icon should render
      expect(screen.queryByTestId('send-icon')).toBeNull();
      expect(screen.queryByTestId('archive-icon')).toBeNull();
    });

    it('should handle empty title', () => {
      const { container } = render(<SectionLine title="" type="skills" />);
      
      const titleElement = container.querySelector('.subTitle');
      expect(titleElement?.textContent).toBe('');
    });

    it('should handle title with special characters', () => {
      const specialTitle = 'Board\'s & <Special> "Name"';
      render(<SectionLine title={specialTitle} type="favs" />);
      
      expect(screen.getByText(specialTitle)).toBeTruthy();
    });

    it('should handle very large count', () => {
      const { container } = render(<SectionLine title="Popular" type="leaderboard" count={9999999} />);
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('9999999');
    });

    it('should handle negative count', () => {
      const { container } = render(<SectionLine title="Negative" type="favs" count={-10} />);
      
      // Negative counts are truthy, so metadata will render
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('-10');
    });

    it('should handle src with special characters', () => {
      const specialSrc = 'https://example.com/image-name_with-chars.jpg?param=value&other=123';
      const { container } = render(
        <SectionLine title="User" type="follow" src={specialSrc} />
      );
      
      const img = container.querySelector('img');
      expect(img?.getAttribute('src')).toBe(specialSrc);
    });

    it('should handle all props together', () => {
      const { container } = render(
        <SectionLine 
          title="Complete Section"
          type="leaderboard"
          src="https://example.com/avatar.jpg"
          count={150}
        />
      );
      
      expect(screen.getByText('Complete Section')).toBeTruthy();
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('150');
      expect(metaData?.textContent).toContain('Points');
      
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
    });
  });

  describe('CSS Classes', () => {
    it('should apply sectionGridContainer class to root', () => {
      const { container } = render(<SectionLine title="Title" />);
      
      expect(container.querySelector('.sectionGridContainer')).toBeTruthy();
    });

    it('should apply subTitle class to title element', () => {
      const { container } = render(<SectionLine title="Title" />);
      
      const titleElement = container.querySelector('.subTitle');
      expect(titleElement).toBeTruthy();
    });

    it('should apply metaData class to metadata container', () => {
      const { container } = render(
        <SectionLine title="Title" type="skills" count={5} />
      );
      
      expect(container.querySelector('.metaData')).toBeTruthy();
    });
  });

  describe('Known Issues (Documentation)', () => {
    it('documents issue: Typo in alt text "thummnail"', () => {
      // Line 37: alt="Icon thummnail" should be alt="Icon thumbnail"
      const { container } = render(
        <SectionLine title="User" type="follow" src="test.jpg" />
      );
      
      const img = container.querySelector('img');
      expect(img?.getAttribute('alt')).toBe('Icon thummnail'); // Typo in original
    });

    it('documents issue: count={0} does not render metadata', () => {
      // Line 42: if (props.count) - fails for count=0
      // Zero is a valid count but is falsy, so it won't render
      const { container } = render(
        <SectionLine title="Board" type="favs" count={0} />
      );
      
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toBe(''); // Bug: 0 should display
    });

    it('documents issue: Thumbnail rendering logic is unclear', () => {
      // Lines 16-40: Switch statement sets thumbnail, then line 33 overrides it
      // The logic flow is confusing - should refactor to if-else chain
      expect(true).toBe(true); // Documentation test
    });

    it('documents issue: Image alt text is not dynamic', () => {
      // Line 37: alt="Icon thummnail" is hardcoded
      // Should use props.title or a meaningful alt text
      const { container } = render(
        <SectionLine title="Meaningful Name" type="follow" src="test.jpg" />
      );
      
      const img = container.querySelector('img');
      expect(img?.getAttribute('alt')).not.toBe('Meaningful Name'); // Not using title
    });
  });

  describe('Translation Integration', () => {
    it('should use formatMessage from useIntl', () => {
      const mockFormatMessage = jest.fn((msg) => msg.defaultMessage);
      mockUseIntl.mockReturnValue({
        formatMessage: mockFormatMessage,
      });

      render(<SectionLine title="Test" type="leaderboard" count={100} />);
      
      expect(mockFormatMessage).toHaveBeenCalled();
    });

    it('should handle missing translations gracefully', () => {
      mockUseIntl.mockReturnValue({
        formatMessage: ({ defaultMessage }: any) => defaultMessage,
      });

      const { container } = render(<SectionLine title="Test" type="favs" count={10} />);
      
      // Should use defaultMessage
      const metaData = container.querySelector('.metaData');
      expect(metaData?.textContent).toContain('Posts');
    });
  });
});

