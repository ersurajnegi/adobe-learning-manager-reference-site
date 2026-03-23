import { render, fireEvent } from '@testing-library/react';
import ALMStripWidgetHeader from '@components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader';
import { GetTranslation } from '@utils/translationService';
import { LEFT_ARROW_SVG } from '@utils/inline_svg';

// Mock dependencies
jest.mock('@utils/translationService');

// Mock CSS module
jest.mock(
  '../../../components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader.module.css',
  () => ({
    stripHeaderContainer: 'stripHeaderContainer',
    stripHeader: 'stripHeader',
    stripHeaderLeft: 'stripHeaderLeft',
    stripContainerName: 'stripContainerName',
    stripDescription: 'stripDescription',
    stripHeaderRight: 'stripHeaderRight',
    stripHeaderNavIcons: 'stripHeaderNavIcons',
    navIcon: 'navIcon',
    left: 'left',
  })
);

const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMStripWidgetHeader Component', () => {
  const defaultProps = {
    heading: 'Test Widget Heading',
    widgetId: 'widget-123',
    widgetDescription: 'Test widget description',
    isLeftNavIconDisabled: false,
    isRightNavIconDisabled: false,
    rollAPage: jest.fn(),
    showNavIcons: true,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => `Translated: ${key}`);
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render without errors', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      expect(container.querySelector('.stripHeaderContainer')).not.toBeNull();
    });

    it('should render stripHeaderContainer', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      expect(container.querySelector('.stripHeaderContainer')?.className).toBe('stripHeaderContainer');
    });

    it('should render stripHeader', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      expect(container.querySelector('.stripHeader')?.className).toBe('stripHeader');
    });

    it('should return null when heading is empty', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} heading="" />);
      expect(container.firstChild).toBeFalsy();
    });

    it('should return null when heading is undefined', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={undefined as any} />
      );
      expect(container.firstChild).toBeFalsy();
    });

    it('should return null when heading is null', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={null as any} />
      );
      expect(container.firstChild).toBeFalsy();
    });
  });

  // ============================================================================
  // 2. HEADING RENDERING TESTS
  // ============================================================================

  describe('Heading Rendering', () => {
    it('should render heading in h2 tag', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.innerHTML).toBe('Test Widget Heading');
    });

    it('should render heading text via dangerouslySetInnerHTML', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.innerHTML).toBe('Test Widget Heading');
    });

    it('should render HTML content in heading', () => {
      const htmlHeading = '<strong>Bold Heading</strong>';
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={htmlHeading} />
      );
      const h2 = container.querySelector('h2');
      expect(h2?.innerHTML).toBe(htmlHeading);
    });

    it('should set title attribute on heading', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('title')).toBe('Test Widget Heading');
    });

    it('should set aria-label on heading', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('aria-label')).toBe('Test Widget Heading');
    });

    it('should set data-automationid with widget title ID', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('data-automationid')).toBe('cb-title-Test Widget Heading');
    });

    it('should set data-skip-link-target with widgetId', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('data-skip-link-target')).toBe('widget-123');
    });

    it('should set tabIndex to -1', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('tabindex')).toBe('-1');
    });

    it('should apply stripContainerName class', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const h2 = container.querySelector('h2');
      expect(h2?.className).toBe('stripContainerName');
    });
  });

  // ============================================================================
  // 3. DESCRIPTION RENDERING TESTS
  // ============================================================================

  describe('Description Rendering', () => {
    it('should render description when provided', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const description = container.querySelector('.stripDescription');
      expect(description?.textContent).toBe('Test widget description');
    });

    it('should not render description when not provided', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} widgetDescription={undefined} />
      );
      const description = container.querySelector('.stripDescription');
      expect(description).toBeFalsy();
    });

    it('should not render description when empty string', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} widgetDescription="" />);
      const description = container.querySelector('.stripDescription');
      expect(description).toBeFalsy();
    });

    it('should display description text', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const description = container.querySelector('.stripDescription');
      expect(description?.textContent).toBe('Test widget description');
    });

    it('should set title attribute on description', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const description = container.querySelector('.stripDescription');
      expect(description?.getAttribute('title')).toBe('Test widget description');
    });

    it('should set aria-label on description', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const description = container.querySelector('.stripDescription');
      expect(description?.getAttribute('aria-label')).toBe('Test widget description');
    });

    it('should set data-automationid with description ID', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const description = container.querySelector('.stripDescription');
      expect(description?.getAttribute('data-automationid')).toBe(
        'cb-description-Test Widget Heading'
      );
    });
  });

  // ============================================================================
  // 4. NAVIGATION ICONS CONDITIONAL RENDERING
  // ============================================================================

  describe('Navigation Icons Conditional Rendering', () => {
    it('should show navigation when showNavIcons is true', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const navIcons = container.querySelector('.stripHeaderNavIcons');
      expect(navIcons?.querySelectorAll('button').length).toBe(2);
    });

    it('should hide navigation when showNavIcons is false', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} showNavIcons={false} />);
      const navIcons = container.querySelector('.stripHeaderNavIcons');
      expect(navIcons).toBeFalsy();
    });

    it('should render stripHeaderRight when showNavIcons is true', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const rightContainer = container.querySelector('.stripHeaderRight');
      expect(rightContainer?.className).toBe('stripHeaderRight');
    });

    it('should not render stripHeaderRight when showNavIcons is false', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} showNavIcons={false} />);
      const rightContainer = container.querySelector('.stripHeaderRight');
      expect(rightContainer).toBeFalsy();
    });
  });

  // ============================================================================
  // 5. NAVIGATION BUTTONS RENDERING
  // ============================================================================

  describe('Navigation Buttons Rendering', () => {
    it('should render left navigation button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('#cb-leftNav-Test\\ Widget\\ Heading');
      expect(leftButton?.getAttribute('id')).toBe('cb-leftNav-Test Widget Heading');
    });

    it('should render right navigation button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const rightButton = container.querySelector('#cb-rightNav-Test\\ Widget\\ Heading');
      expect(rightButton?.getAttribute('id')).toBe('cb-rightNav-Test Widget Heading');
    });

    it('should set correct id for left button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.getAttribute('id')).toBe('cb-leftNav-Test Widget Heading');
    });

    it('should set correct id for right button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.getAttribute('id')).toBe('cb-rightNav-Test Widget Heading');
    });

    it('should set data-automationid for left button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.getAttribute('data-automationid')).toBe('cb-leftNav-Test Widget Heading');
    });

    it('should set data-automationid for right button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.getAttribute('data-automationid')).toBe(
        'cb-rightNav-Test Widget Heading'
      );
    });

    it('should apply navIcon and left classes to left button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.className).toContain('navIcon');
      expect(leftButton?.className).toContain('left');
    });

    it('should apply navIcon class to right button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.className).toContain('navIcon');
    });
  });

  // ============================================================================
  // 6. BUTTON DISABLED STATES
  // ============================================================================

  describe('Button Disabled States', () => {
    it('should disable left button when isLeftNavIconDisabled is true', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isLeftNavIconDisabled={true} />
      );
      const leftButton = container.querySelector('button.left') as HTMLButtonElement;
      expect(leftButton?.disabled).toBe(true);
    });

    it('should enable left button when isLeftNavIconDisabled is false', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isLeftNavIconDisabled={false} />
      );
      const leftButton = container.querySelector('button.left') as HTMLButtonElement;
      expect(leftButton?.disabled).toBe(false);
    });

    it('should disable right button when isRightNavIconDisabled is true', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isRightNavIconDisabled={true} />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1] as HTMLButtonElement;
      expect(rightButton?.disabled).toBe(true);
    });

    it('should enable right button when isRightNavIconDisabled is false', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isRightNavIconDisabled={false} />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1] as HTMLButtonElement;
      expect(rightButton?.disabled).toBe(false);
    });

    it('should set aria-disabled="true" for disabled left button', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isLeftNavIconDisabled={true} />
      );
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.getAttribute('aria-disabled')).toBe('true');
    });

    it('should set aria-disabled="false" for enabled left button', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isLeftNavIconDisabled={false} />
      );
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.getAttribute('aria-disabled')).toBe('false');
    });

    it('should set aria-disabled="true" for disabled right button', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isRightNavIconDisabled={true} />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.getAttribute('aria-disabled')).toBe('true');
    });

    it('should set aria-disabled="false" for enabled right button', () => {
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} isRightNavIconDisabled={false} />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.getAttribute('aria-disabled')).toBe('false');
    });
  });

  // ============================================================================
  // 7. CLICK HANDLERS
  // ============================================================================

  describe('Click Handlers', () => {
    it('should call rollAPage(false) when left button is clicked', () => {
      const mockRollAPage = jest.fn();
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} rollAPage={mockRollAPage} />
      );
      const leftButton = container.querySelector('button.left') as HTMLElement;
      fireEvent.click(leftButton);

      expect(mockRollAPage).toHaveBeenCalledWith(false);
    });

    it('should call rollAPage(true) when right button is clicked', () => {
      const mockRollAPage = jest.fn();
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} rollAPage={mockRollAPage} />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1] as HTMLElement;
      fireEvent.click(rightButton);

      expect(mockRollAPage).toHaveBeenCalledWith(true);
    });

    it('should not call rollAPage when left button is disabled', () => {
      const mockRollAPage = jest.fn();
      const { container } = render(
        <ALMStripWidgetHeader
          {...defaultProps}
          rollAPage={mockRollAPage}
          isLeftNavIconDisabled={true}
        />
      );
      const leftButton = container.querySelector('button.left') as HTMLElement;
      fireEvent.click(leftButton);

      expect(mockRollAPage).not.toHaveBeenCalled();
    });

    it('should not call rollAPage when right button is disabled', () => {
      const mockRollAPage = jest.fn();
      const { container } = render(
        <ALMStripWidgetHeader
          {...defaultProps}
          rollAPage={mockRollAPage}
          isRightNavIconDisabled={true}
        />
      );
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1] as HTMLElement;
      fireEvent.click(rightButton);

      expect(mockRollAPage).not.toHaveBeenCalled();
    });

    it('should call rollAPage multiple times', () => {
      const mockRollAPage = jest.fn();
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} rollAPage={mockRollAPage} />
      );
      const leftButton = container.querySelector('button.left') as HTMLElement;
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1] as HTMLElement;

      fireEvent.click(leftButton);
      fireEvent.click(rightButton);
      fireEvent.click(leftButton);

      expect(mockRollAPage).toHaveBeenCalledTimes(3);
      expect(mockRollAPage).toHaveBeenNthCalledWith(1, false);
      expect(mockRollAPage).toHaveBeenNthCalledWith(2, true);
      expect(mockRollAPage).toHaveBeenNthCalledWith(3, false);
    });
  });

  // ============================================================================
  // 8. ARIA LABELS
  // ============================================================================

  describe('ARIA Labels', () => {
    it('should set correct aria-label for left button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('button.left');
      expect(leftButton?.getAttribute('aria-label')).toBe(
        'Test Widget Heading, Translated: text.leftNavigation'
      );
    });

    it('should set correct aria-label for right button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      expect(rightButton?.getAttribute('aria-label')).toBe(
        'Test Widget Heading, Translated: text.rightNavigation'
      );
    });

    it('should call GetTranslation for left navigation', () => {
      render(<ALMStripWidgetHeader {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('text.leftNavigation');
    });

    it('should call GetTranslation for right navigation', () => {
      render(<ALMStripWidgetHeader {...defaultProps} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('text.rightNavigation');
    });

    it('should include heading in aria-label', () => {
      const customHeading = 'Custom Heading';
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={customHeading} />
      );
      const leftButton = container.querySelector('button.left');
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];

      expect(leftButton?.getAttribute('aria-label')).toContain(customHeading);
      expect(rightButton?.getAttribute('aria-label')).toContain(customHeading);
    });
  });

  // ============================================================================
  // 9. SVG ICONS
  // ============================================================================

  describe('SVG Icons', () => {
    it('should render LEFT_ARROW_SVG in left button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const leftButton = container.querySelector('button.left');
      // SVG from setupTests.ts mock
      expect(leftButton?.innerHTML).toContain('data-icon="left-arrow"');
    });

    it('should render LEFT_ARROW_SVG in right button', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const buttons = container.querySelectorAll('button');
      const rightButton = buttons[1];
      // SVG from setupTests.ts mock
      expect(rightButton?.innerHTML).toContain('data-icon="left-arrow"');
    });

    it('should render two arrow icons total', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      // Each button has an SVG
      const buttons = container.querySelectorAll('button');
      expect(buttons.length).toBe(2);
      // Each button should contain SVG content
      expect(buttons[0].innerHTML).toContain('svg');
      expect(buttons[1].innerHTML).toContain('svg');
    });
  });

  // ============================================================================
  // 10. EDGE CASES
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle heading with special characters', () => {
      const specialHeading = 'Widget <>&"\'';
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={specialHeading} />
      );
      const h2 = container.querySelector('h2');
      // dangerouslySetInnerHTML renders HTML entities as-is, but React will encode them
      // when rendering to the DOM
      expect(h2?.innerHTML).toContain('Widget');
    });

    it('should handle very long heading', () => {
      const longHeading = 'A'.repeat(1000);
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} heading={longHeading} />
      );
      const h2 = container.querySelector('h2');
      expect(h2?.innerHTML).toBe(longHeading);
    });

    it('should handle description with special characters', () => {
      const specialDescription = 'Description <>&"\'';
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} widgetDescription={specialDescription} />
      );
      const description = container.querySelector('.stripDescription');
      expect(description?.textContent).toBe(specialDescription);
    });

    it('should handle both buttons disabled', () => {
      const { container } = render(
        <ALMStripWidgetHeader
          {...defaultProps}
          isLeftNavIconDisabled={true}
          isRightNavIconDisabled={true}
        />
      );
      const buttons = container.querySelectorAll('button');
      expect((buttons[0] as HTMLButtonElement).disabled).toBe(true);
      expect((buttons[1] as HTMLButtonElement).disabled).toBe(true);
    });

    it('should handle both buttons enabled', () => {
      const { container } = render(
        <ALMStripWidgetHeader
          {...defaultProps}
          isLeftNavIconDisabled={false}
          isRightNavIconDisabled={false}
        />
      );
      const buttons = container.querySelectorAll('button');
      expect((buttons[0] as HTMLButtonElement).disabled).toBe(false);
      expect((buttons[1] as HTMLButtonElement).disabled).toBe(false);
    });

    it('should handle widgetId with special characters', () => {
      const specialWidgetId = 'widget-<>&"\'';
      const { container } = render(
        <ALMStripWidgetHeader {...defaultProps} widgetId={specialWidgetId} />
      );
      const h2 = container.querySelector('h2');
      expect(h2?.getAttribute('data-skip-link-target')).toBe(specialWidgetId);
    });
  });

  // ============================================================================
  // 11. COMPONENT STRUCTURE
  // ============================================================================

  describe('Component Structure', () => {
    it('should have proper nested structure', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const stripHeaderContainer = container.querySelector('.stripHeaderContainer');
      const stripHeader = stripHeaderContainer?.querySelector('.stripHeader');
      const stripHeaderLeft = stripHeader?.querySelector('.stripHeaderLeft');
      const stripHeaderRight = stripHeaderContainer?.querySelector('.stripHeaderRight');

      expect(stripHeaderContainer?.className).toBe('stripHeaderContainer');
      expect(stripHeader?.className).toBe('stripHeader');
      expect(stripHeaderLeft?.className).toBe('stripHeaderLeft');
      expect(stripHeaderRight?.className).toBe('stripHeaderRight');
    });

    it('should render heading inside stripHeaderLeft', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const stripHeaderLeft = container.querySelector('.stripHeaderLeft');
      const h2 = stripHeaderLeft?.querySelector('h2');
      expect(h2?.innerHTML).toBe('Test Widget Heading');
    });

    it('should render description inside stripHeader', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const stripHeader = container.querySelector('.stripHeader');
      const description = stripHeader?.querySelector('.stripDescription');
      expect(description?.textContent).toBe('Test widget description');
    });

    it('should render navigation inside stripHeaderRight', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const stripHeaderRight = container.querySelector('.stripHeaderRight');
      const navIcons = stripHeaderRight?.querySelector('.stripHeaderNavIcons');
      expect(navIcons?.querySelectorAll('button').length).toBe(2);
    });

    it('should render buttons inside stripHeaderNavIcons', () => {
      const { container } = render(<ALMStripWidgetHeader {...defaultProps} />);
      const navIcons = container.querySelector('.stripHeaderNavIcons');
      const buttons = navIcons?.querySelectorAll('button');
      expect(buttons?.length).toBe(2);
    });
  });
});
