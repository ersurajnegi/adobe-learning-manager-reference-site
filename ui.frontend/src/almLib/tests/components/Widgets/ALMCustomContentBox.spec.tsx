import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMCustomContentBox from '../../../components/Widgets/ALMCustomContentBox/ALMCustomContentBox';
import { ElementAlignmentValues } from '../../../models';

// Mock hooks and providers
const mockChangeHoverState = jest.fn();
const mockUseWidgetInspectMode = jest.fn();
const mockUseCustomPageContextProvider = jest.fn();

jest.mock('../../../hooks/customPages/useALMInspectMode', () => ({
  useWidgetInspectMode: () => mockUseWidgetInspectMode(),
}));

jest.mock('../../../contextProviders/ALMCustomPageProvider', () => ({
  useCustomPageContextProvider: () => mockUseCustomPageContextProvider(),
}));

const mockGetTranslation = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
}));

jest.mock('../../../components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: ({ widget }: any) => (
    <div data-testid="inspect-mode">Inspect Mode: {widget.id}</div>
  ),
}));

describe('ALMCustomContentBox', () => {
  const mockWidget = {
    id: 'widget-1',
    type: 'customContentBox',
    attributes: {
      pageUrl: 'https://example.com/learn',
      alignment: ElementAlignmentValues.LEFT,
      showGradient: false,
      height: 300,
      bgColor: '#4A90E2',
      titleColor: '#ffffff',
      descriptionColor: '#f0f0f0',
    },
  } as any;

  const mockAssets = {
    backgroundImage: {
      contentUrl: 'https://example.com/background.jpg',
      altText: 'Background',
    },
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup translation mock
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: { [k: string]: string } = {
        'widget-1.title': 'Welcome to Learning',
        'widget-1.description': 'Start your learning journey today',
        'widget-1.actionText': 'Get Started',
        'widget-1.backgroundAltText': 'Background image description',
        'widget-2.title': '',
        'widget-2.description': '',
        'widget-2.actionText': '',
        'widget-long.title': 'A'.repeat(200),
      };
      return translations[key] || '';
    });
    
    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 800,
      widgetContainerHeight: 300,
      changeHoverState: mockChangeHoverState,
    });
    
    mockUseCustomPageContextProvider.mockReturnValue({
      isInspectMode: false,
    });
  });

  const renderComponent = (props = {}) => {
    return render(
      <ALMCustomContentBox 
        widget={mockWidget}
        assets={mockAssets}
        disableLinks={false}
        {...props}
      />
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render as section element', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      expect(section).toBeTruthy();
    });

    it('should have widget id', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      expect(section?.id).toBe('widget-1');
    });

    it('should call GetTranslation for title', () => {
      renderComponent();
      expect(mockGetTranslation).toHaveBeenCalledWith('widget-1.title');
    });

    it('should display title', () => {
      renderComponent();
      const title = screen.queryByText('Welcome to Learning');
      expect(title).toBeTruthy();
    });

    it('should display description', () => {
      renderComponent();
      const description = screen.queryByText('Start your learning journey today');
      expect(description).toBeTruthy();
    });

    it('should display action text', () => {
      renderComponent();
      const actionText = screen.queryByText('Get Started');
      expect(actionText).toBeTruthy();
    });
  });

  describe('Styling', () => {
    it('should apply height from attributes', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section') as HTMLElement;
      expect(section.style.height).toBe('300px');
    });

    it('should apply background color', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section') as HTMLElement;
      // jsdom converts hex to rgb
      expect(section.style.backgroundColor).toBe('rgb(74, 144, 226)');
    });

    it('should apply title color', () => {
      const { container } = renderComponent();
      const title = container.querySelector('h2') as HTMLElement;
      expect(title.style.color).toBe('rgb(255, 255, 255)');
    });

    it('should apply description color', () => {
      const { container } = renderComponent();
      const description = container.querySelector('p') as HTMLElement;
      expect(description.style.color).toBe('rgb(240, 240, 240)');
    });

    it('should use default text color when not provided', () => {
      const widgetNoColors = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          titleColor: undefined,
          descriptionColor: undefined,
        },
      };
      
      const { container } = renderComponent({ widget: widgetNoColors });
      const title = container.querySelector('h2') as HTMLElement;
      const description = container.querySelector('p') as HTMLElement;
      
      expect(title.style.color).toBe('rgb(255, 255, 255)');
      expect(description.style.color).toBe('rgb(255, 255, 255)');
    });
  });

  describe('Background Image', () => {
    it('should render background image when provided', () => {
      const { container } = renderComponent();
      const img = container.querySelector('img');
      
      expect(img).toBeTruthy();
      expect(img?.src).toBe('https://example.com/background.jpg');
    });

    it('should not render background image when not provided', () => {
      const { container } = renderComponent({ assets: {} });
      const img = container.querySelector('img');
      
      expect(img).toBeNull();
    });

    it('should add hasImage class when background image exists', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      
      expect(section?.className).toContain('hasImage');
    });

    it('should not add hasImage class when no background image', () => {
      const { container } = renderComponent({ assets: {} });
      const section = container.querySelector('section');
      
      expect(section?.className).not.toContain('hasImage');
    });

    it('should use alt text from translation', () => {
      const { container } = renderComponent();
      const img = container.querySelector('img');
      
      expect(img?.alt).toBe('Background image description');
    });

    it('should use empty alt text when translation not available', () => {
      const widgetNoAlt = { ...mockWidget, id: 'widget-no-alt' };
      const { container } = renderComponent({ widget: widgetNoAlt });
      const img = container.querySelector('img');
      
      expect(img?.alt).toBe('');
    });
  });

  describe('Gradient Overlay', () => {
    it('should render gradient when showGradient is true', () => {
      const widgetWithGradient = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          showGradient: true,
        },
      };
      
      const { container } = renderComponent({ widget: widgetWithGradient });
      const gradient = container.querySelector('[class*="gradient"]');
      
      expect(gradient).toBeTruthy();
    });

    it('should not render gradient when showGradient is false', () => {
      const { container } = renderComponent();
      const gradient = container.querySelector('[class*="gradient"]');
      
      expect(gradient).toBeNull();
    });
  });

  describe('Alignment', () => {
    it('should apply left alignment', () => {
      const { container } = renderComponent();
      const contents = container.querySelector('[class*="contents"]');
      
      // Default alignment is LEFT which maps to "start" in CSS
      expect(contents?.className).toContain('start');
    });

    it('should apply center alignment', () => {
      const widgetCenter = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          alignment: 'center' as any,
        },
      };
      
      const { container } = renderComponent({ widget: widgetCenter });
      const contents = container.querySelector('[class*="contents"]');
      
      expect(contents?.className).toContain('center');
    });

    it('should apply right alignment', () => {
      const widgetRight = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          alignment: 'right' as any,
        },
      };
      
      const { container } = renderComponent({ widget: widgetRight });
      const contents = container.querySelector('[class*="contents"]');
      
      expect(contents?.className).toContain('right');
    });

    it('should default to left alignment when not specified', () => {
      const widgetNoAlign = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          alignment: undefined,
        },
      };
      
      const { container } = renderComponent({ widget: widgetNoAlign });
      const contents = container.querySelector('[class*="contents"]');
      
      // Default is start
      expect(contents?.className).toContain('start');
    });
  });

  describe('Action Link', () => {
    it('should render action link with correct href', () => {
      const { container } = renderComponent();
      const link = container.querySelector('a');
      
      expect(link?.href).toBe('https://example.com/learn');
    });

    it('should open link in new tab', () => {
      const { container } = renderComponent();
      const link = container.querySelector('a');
      
      expect(link?.target).toBe('_blank');
      expect(link?.rel).toBe('noreferrer');
    });

    it('should disable link when disableLinks is true', () => {
      const { container } = renderComponent({ disableLinks: true });
      const link = container.querySelector('a');
      
      expect(link?.className).toContain('disabled');
      expect(link?.getAttribute('aria-disabled')).toBe('true');
      expect(link?.tabIndex).toBe(-1);
    });

    it('should enable link when disableLinks is false', () => {
      const { container } = renderComponent({ disableLinks: false });
      const link = container.querySelector('a');
      
      expect(link?.className).not.toContain('disabled');
      expect(link?.getAttribute('aria-disabled')).toBe('false');
      expect(link?.tabIndex).toBe(0);
    });

    it('should not render action link when no action text', () => {
      const widgetNoAction = {
        ...mockWidget,
        id: 'widget-2',
      };
      
      const { container } = renderComponent({ widget: widgetNoAction });
      const link = container.querySelector('a');
      
      expect(link).toBeNull();
    });
  });

  describe('Conditional Content Rendering', () => {
    it('should not render title when empty', () => {
      const widgetNoTitle = {
        ...mockWidget,
        id: 'widget-2',
      };
      
      const { container } = renderComponent({ widget: widgetNoTitle });
      const title = container.querySelector('h2');
      
      expect(title).toBeNull();
    });

    it('should not render description when empty', () => {
      const widgetNoDesc = {
        ...mockWidget,
        id: 'widget-2',
      };
      
      const { container } = renderComponent({ widget: widgetNoDesc });
      const description = container.querySelector('p');
      
      expect(description).toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-labelledby when title exists', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      
      expect(section?.getAttribute('aria-labelledby')).toBe('widget-1-title');
    });

    it('should have aria-describedby when description exists', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      
      expect(section?.getAttribute('aria-describedby')).toBe('widget-1-description');
    });

    it('should have empty aria-labelledby when no title', () => {
      const widgetNoTitle = {
        ...mockWidget,
        id: 'widget-2',
      };
      
      const { container } = renderComponent({ widget: widgetNoTitle });
      const section = container.querySelector('section');
      
      expect(section?.getAttribute('aria-labelledby')).toBe('');
    });

    it('should have empty aria-describedby when no description', () => {
      const widgetNoDesc = {
        ...mockWidget,
        id: 'widget-2',
      };
      
      const { container } = renderComponent({ widget: widgetNoDesc });
      const section = container.querySelector('section');
      
      expect(section?.getAttribute('aria-describedby')).toBe('');
    });

    it('should have skip link target', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      
      expect(section?.getAttribute('data-skip-link-target')).toBe('widget-1');
    });

    it('should have tabIndex -1 for skip link', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section');
      
      expect(section?.tabIndex).toBe(-1);
    });
  });

  describe('Inspect Mode', () => {
    it('should not render inspect mode by default', () => {
      renderComponent();
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });

    it('should render inspect mode when hovered and in inspect mode', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 800,
        widgetContainerHeight: 300,
        changeHoverState: mockChangeHoverState,
      });
      
      mockUseCustomPageContextProvider.mockReturnValue({
        isInspectMode: true,
      });
      
      renderComponent();
      expect(screen.getByTestId('inspect-mode')).toBeTruthy();
    });

    it('should not render inspect mode when not hovered', () => {
      mockUseCustomPageContextProvider.mockReturnValue({
        isInspectMode: true,
      });
      
      renderComponent();
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });

    it('should not render inspect mode when not in inspect mode', () => {
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 800,
        widgetContainerHeight: 300,
        changeHoverState: mockChangeHoverState,
      });
      
      renderComponent();
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });

    it('should call changeHoverState on mouse enter', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section') as HTMLElement;
      
      fireEvent.mouseEnter(section);
      expect(mockChangeHoverState).toHaveBeenCalled();
    });

    it('should call changeHoverState on mouse leave', () => {
      const { container } = renderComponent();
      const section = container.querySelector('section') as HTMLElement;
      
      fireEvent.mouseLeave(section);
      expect(mockChangeHoverState).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing attributes gracefully', () => {
      const widgetMinimal = {
        id: 'widget-minimal',
        type: 'customContentBox',
        attributes: {},
      };
      
      const { container } = renderComponent({ 
        widget: widgetMinimal,
        assets: {},
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle undefined assets', () => {
      const { container } = renderComponent({ assets: undefined });
      expect(container).toBeTruthy();
    });

    it('should handle very long text content', () => {
      const widgetLong = { ...mockWidget, id: 'widget-long' };
      renderComponent({ widget: widgetLong });
      
      const longText = 'A'.repeat(200);
      expect(screen.getByText(longText)).toBeTruthy();
    });

    it('should handle extreme height values', () => {
      const widgetTall = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          height: 9999,
        },
      };
      
      const { container } = renderComponent({ widget: widgetTall });
      const section = container.querySelector('section') as HTMLElement;
      
      expect(section.style.height).toBe('9999px');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with all features', () => {
      const widgetFull = {
        ...mockWidget,
        attributes: {
          ...mockWidget.attributes,
          showGradient: true,
          alignment: 'center' as any,
        },
      };
      
      const { container } = renderComponent({ widget: widgetFull });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot minimal', () => {
      const widgetMinimal = {
        id: 'widget-2',
        type: 'customContentBox',
        attributes: {},
      };
      
      const { container } = renderComponent({ 
        widget: widgetMinimal,
        assets: {},
      });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

