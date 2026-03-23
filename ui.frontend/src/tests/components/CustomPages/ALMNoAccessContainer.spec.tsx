import { render } from '@testing-library/react';
import ALMNoAccessContainer from '@components/CustomPages/ALMNoAccessContainer/ALMNoAccessContainer';
import { GetTranslation } from '@utils/translationService';

// Mock dependencies
jest.mock('@utils/translationService');
jest.mock('@spectrum-icons/workflow/Info', () => {
  return function MockInfo() {
    return <svg data-testid="info-icon">Info Icon</svg>;
  };
});

// Mock CSS module
jest.mock(
  '../../../components/CustomPages/ALMNoAccessContainer/ALMNoAccessContainer.module.css',
  () => ({
    noAccessSection: 'noAccessSection',
    noAccessContainer: 'noAccessContainer',
    noAccessIcon: 'noAccessIcon',
    noAccessText: 'noAccessText',
  })
);

const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMNoAccessContainer Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => `Translated: ${key}`);
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render without errors', () => {
      const { container } = render(<ALMNoAccessContainer />);
      expect(container.querySelector('.noAccessSection')).not.toBeNull();
    });

    it('should render the component', () => {
      const { container } = render(<ALMNoAccessContainer />);
      expect((container.firstChild as HTMLElement)?.className).toBe('noAccessSection');
    });

    it('should render noAccessSection container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const section = container.querySelector('.noAccessSection');
      expect(section?.className).toBe('noAccessSection');
    });

    it('should render noAccessContainer', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const noAccessContainer = container.querySelector('.noAccessContainer');
      expect(noAccessContainer?.className).toBe('noAccessContainer');
    });

    it('should render noAccessIcon container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const iconContainer = container.querySelector('.noAccessIcon');
      expect(iconContainer?.className).toBe('noAccessIcon');
    });

    it('should render noAccessText container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.textContent).toBe('Translated: alm.default.widget.noAccess');
    });
  });

  // ============================================================================
  // 2. CSS CLASSES TESTS
  // ============================================================================

  describe('CSS Classes', () => {
    it('should apply noAccessSection class to outer div', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const section = container.firstChild as HTMLElement;
      expect(section?.className).toBe('noAccessSection');
    });

    it('should apply noAccessContainer class', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const noAccessContainer = container.querySelector('.noAccessContainer');
      expect(noAccessContainer?.className).toBe('noAccessContainer');
    });

    it('should apply noAccessIcon class to icon container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const iconContainer = container.querySelector('.noAccessIcon');
      expect(iconContainer?.className).toBe('noAccessIcon');
    });

    it('should apply noAccessText class to text container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.className).toBe('noAccessText');
    });

    it('should have proper nesting structure', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const section = container.querySelector('.noAccessSection');
      const noAccessContainer = section?.querySelector('.noAccessContainer');
      const iconContainer = noAccessContainer?.querySelector('.noAccessIcon');
      const textContainer = noAccessContainer?.querySelector('.noAccessText');

      expect(section?.className).toBe('noAccessSection');
      expect(noAccessContainer?.className).toBe('noAccessContainer');
      expect(iconContainer?.className).toBe('noAccessIcon');
      expect(textContainer?.className).toBe('noAccessText');
    });
  });

  // ============================================================================
  // 3. ICON RENDERING TESTS
  // ============================================================================

  describe('Icon Rendering', () => {
    it('should render Info icon', () => {
      const { queryByTestId } = render(<ALMNoAccessContainer />);
      const icon = queryByTestId('info-icon');
      expect(icon?.tagName).toBe('svg');
    });

    it('should render icon inside noAccessIcon container', () => {
      const { container, queryByTestId } = render(<ALMNoAccessContainer />);
      const iconContainer = container.querySelector('.noAccessIcon');
      const icon = queryByTestId('info-icon');

      expect(iconContainer?.contains(icon as Node)).toBe(true);
    });

    it('should render only one icon', () => {
      const { queryAllByTestId } = render(<ALMNoAccessContainer />);
      const icons = queryAllByTestId('info-icon');
      expect(icons.length).toBe(1);
    });
  });

  // ============================================================================
  // 4. TRANSLATION INTEGRATION TESTS
  // ============================================================================

  describe('Translation Integration', () => {
    it('should call GetTranslation', () => {
      render(<ALMNoAccessContainer />);
      expect(mockGetTranslation).toHaveBeenCalled();
    });

    it('should call GetTranslation with correct key', () => {
      render(<ALMNoAccessContainer />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.default.widget.noAccess');
    });

    it('should call GetTranslation twice (for text and aria-label)', () => {
      render(<ALMNoAccessContainer />);
      expect(mockGetTranslation).toHaveBeenCalledTimes(2);
    });

    it('should display translated text', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.textContent).toBe('Translated: alm.default.widget.noAccess');
    });

    it('should display translated text even with different translation', () => {
      mockGetTranslation.mockReturnValue('No Access Available');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.textContent).toBe('No Access Available');
    });

    it('should handle empty translation', () => {
      mockGetTranslation.mockReturnValue('');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.textContent).toBe('');
    });
  });

  // ============================================================================
  // 5. ACCESSIBILITY TESTS
  // ============================================================================

  describe('Accessibility', () => {
    it('should have aria-label on text container', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.hasAttribute('aria-label')).toBe(true);
    });

    it('should set aria-label with translated text', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.getAttribute('aria-label')).toBe(
        'Translated: alm.default.widget.noAccess'
      );
    });

    it('should have matching aria-label and text content', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      const ariaLabel = textContainer?.getAttribute('aria-label');
      const textContent = textContainer?.textContent;

      expect(ariaLabel).toBe(textContent);
    });

    it('should update aria-label when translation changes', () => {
      mockGetTranslation.mockReturnValue('Custom No Access Message');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.getAttribute('aria-label')).toBe('Custom No Access Message');
      expect(textContainer?.textContent).toBe('Custom No Access Message');
    });

    it('should have text content for screen readers', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');
      expect(textContainer?.textContent).toBe('Translated: alm.default.widget.noAccess');
    });
  });

  // ============================================================================
  // 6. COMPONENT STRUCTURE TESTS
  // ============================================================================

  describe('Component Structure', () => {
    it('should have exactly 3 nested divs', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const section = container.querySelector('.noAccessSection');
      const noAccessContainer = section?.querySelector('.noAccessContainer');
      const divs = noAccessContainer?.querySelectorAll('div');

      // noAccessIcon and noAccessText
      expect(divs?.length).toBe(2);
    });

    it('should render icon before text', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const noAccessContainer = container.querySelector('.noAccessContainer');
      const children = noAccessContainer?.children;

      expect(children?.[0]?.className).toBe('noAccessIcon');
      expect(children?.[1]?.className).toBe('noAccessText');
    });

    it('should have noAccessIcon as first child of noAccessContainer', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const noAccessContainer = container.querySelector('.noAccessContainer');
      const firstChild = noAccessContainer?.firstChild as HTMLElement;

      expect(firstChild?.className).toBe('noAccessIcon');
    });

    it('should have noAccessText as second child of noAccessContainer', () => {
      const { container } = render(<ALMNoAccessContainer />);
      const noAccessContainer = container.querySelector('.noAccessContainer');
      const secondChild = noAccessContainer?.children[1] as HTMLElement;

      expect(secondChild?.className).toBe('noAccessText');
    });
  });

  // ============================================================================
  // 7. MULTIPLE RENDER TESTS
  // ============================================================================

  describe('Multiple Renders', () => {
    it('should render consistently on multiple renders', () => {
      const { container: container1 } = render(<ALMNoAccessContainer />);
      const { container: container2 } = render(<ALMNoAccessContainer />);

      const text1 = container1.querySelector('.noAccessText')?.textContent;
      const text2 = container2.querySelector('.noAccessText')?.textContent;

      expect(text1).toBe(text2);
    });

    it('should call GetTranslation on each render', () => {
      mockGetTranslation.mockClear();

      render(<ALMNoAccessContainer />);
      expect(mockGetTranslation).toHaveBeenCalledTimes(2);

      mockGetTranslation.mockClear();

      render(<ALMNoAccessContainer />);
      expect(mockGetTranslation).toHaveBeenCalledTimes(2);
    });

    it('should render same structure on multiple mounts', () => {
      const { container: container1 } = render(<ALMNoAccessContainer />);
      const { container: container2 } = render(<ALMNoAccessContainer />);

      expect(container1.innerHTML).toBe(container2.innerHTML);
    });
  });

  // ============================================================================
  // 8. INTEGRATION TESTS
  // ============================================================================

  describe('Integration', () => {
    it('should work with default mock implementation', () => {
      mockGetTranslation.mockImplementation(key => key);

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe('alm.default.widget.noAccess');
    });

    it('should handle special characters in translation', () => {
      mockGetTranslation.mockReturnValue('No Access: <restricted>');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe('No Access: <restricted>');
    });

    it('should handle unicode characters in translation', () => {
      mockGetTranslation.mockReturnValue('访问受限 🔒');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe('访问受限 🔒');
    });

    it('should render with RTL text', () => {
      mockGetTranslation.mockReturnValue('لا يمكن الوصول');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe('لا يمكن الوصول');
    });
  });

  // ============================================================================
  // 9. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle GetTranslation returning undefined', () => {
      mockGetTranslation.mockReturnValue(undefined as any);

      const { container } = render(<ALMNoAccessContainer />);
      expect(container.querySelector('.noAccessSection')).not.toBeNull();
    });

    it('should handle GetTranslation returning null', () => {
      mockGetTranslation.mockReturnValue(null as any);

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      // React will render null as empty string
      expect(textContainer?.textContent).toBe('');
    });

    it('should handle very long translation text', () => {
      const longText = 'A'.repeat(1000);
      mockGetTranslation.mockReturnValue(longText);

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe(longText);
    });

    it('should handle translation with HTML entities', () => {
      mockGetTranslation.mockReturnValue('No Access &amp; Restricted');

      const { container } = render(<ALMNoAccessContainer />);
      const textContainer = container.querySelector('.noAccessText');

      expect(textContainer?.textContent).toBe('No Access &amp; Restricted');
    });
  });

  // ============================================================================
  // 10. SNAPSHOT TEST (OPTIONAL)
  // ============================================================================

});
