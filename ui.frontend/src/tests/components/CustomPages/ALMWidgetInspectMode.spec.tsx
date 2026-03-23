import { render } from '@testing-library/react';
import ALMWidgetInspectMode from '@components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode';
import { GetTranslation } from '@utils/translationService';
import { WidgetType } from '@utils/widgets/common';
import { NOT_APPLICABLE, PIXEL_SYMBOL } from '@utils/constants';

// Mock WidgetType to prevent module load errors
jest.mock('@utils/widgets/common', () => ({
  WidgetType: {
    CATEGORY: 'CATEGORY',
    COURSES_AND_PATHS: 'COURSES_AND_PATHS',
    MYLEARNING: 'MYLEARNING',
    SOCIAL: 'SOCIAL',
    COMPLIANCE: 'COMPLIANCE',
    GAMIFICATION: 'GAMIFICATION',
    HTML_WIDGET: 'HTML_WIDGET',
    CUSTOM_CONTENT_BOX: 'CUSTOM_CONTENT_BOX',
    IFRAME: 'IFRAME',
    CALENDAR: 'CALENDAR',
  },
}));

// Mock dependencies
jest.mock('@utils/translationService');

// Mock CSS module
jest.mock(
  '../../../components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode.module.css',
  () => ({
    tooltip: 'tooltip',
    widgetType: 'widgetType',
    widgetDimensions: 'widgetDimensions',
    widgetDimensionsValue: 'widgetDimensionsValue',
    widgetOverlay: 'widgetOverlay',
  })
);

const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMWidgetInspectMode Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => `Translated: ${key}`);
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render without errors', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.firstChild).not.toBeNull();
    });

    it('should render tooltip div', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.tooltip')?.className).toBe('tooltip');
    });

    it('should render widgetOverlay div', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.widgetOverlay')?.className).toBe('widgetOverlay');
    });

    it('should render widget type span', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.widgetType')?.className).toBe('widgetType');
    });

    it('should render two dimension spans', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const dimensions = container.querySelectorAll('.widgetDimensions');
      expect(dimensions.length).toBe(2);
    });

    it('should have displayName set', () => {
      expect(ALMWidgetInspectMode.displayName).toBe('ALMWidgetInspectMode');
    });
  });

  // ============================================================================
  // 2. WIDGET TYPE DISPLAY TESTS
  // ============================================================================

  describe('Widget Type Display', () => {
    it('should display CATEGORY widget type', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.categoriesWidget' ? 'Categories Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Categories Widget');
    });

    it('should display COURSES_AND_PATHS widget type', () => {
      const widget = { widgetRef: WidgetType.COURSES_AND_PATHS };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.coursesAndPathsWidget' ? 'Courses and Paths' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Courses and Paths');
    });

    it('should display MYLEARNING widget type', () => {
      const widget = { widgetRef: WidgetType.MYLEARNING };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.myLearningWidget' ? 'My Learning' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('My Learning');
    });

    it('should display SOCIAL widget type', () => {
      const widget = { widgetRef: WidgetType.SOCIAL };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.socialLearningWidget' ? 'Social Learning' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Social Learning');
    });

    it('should display COMPLIANCE widget type', () => {
      const widget = { widgetRef: WidgetType.COMPLIANCE };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.complianceWidget' ? 'Compliance Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Compliance Widget');
    });

    it('should display GAMIFICATION widget type', () => {
      const widget = { widgetRef: WidgetType.GAMIFICATION };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.gamificationWidget' ? 'Gamification' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Gamification');
    });

    it('should display HTML_WIDGET widget type', () => {
      const widget = { widgetRef: WidgetType.HTML_WIDGET };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.htmlWidget' ? 'HTML Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('HTML Widget');
    });

    it('should display CUSTOM_CONTENT_BOX widget type', () => {
      const widget = { widgetRef: WidgetType.CUSTOM_CONTENT_BOX };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.customContentBoxWidget' ? 'Custom Content Box' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Custom Content Box');
    });

    it('should display IFRAME widget type', () => {
      const widget = { widgetRef: WidgetType.IFRAME };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.iframeWidget' ? 'iFrame Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('iFrame Widget');
    });

    it('should display CALENDAR widget type', () => {
      const widget = { widgetRef: WidgetType.CALENDAR };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.calendarWidget' ? 'Calendar Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.textContent).toBe('Calendar Widget');
    });

    it('should handle undefined widget type', () => {
      const widget = { widgetRef: 'UNKNOWN_TYPE' };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      // Unknown widgetRef has no mapping, so textContent should be empty
      expect(typeSpan).toBeInTheDocument();
      expect(typeSpan?.textContent).toBe('');
    });
  });

  // ============================================================================
  // 3. DIMENSION RENDERING TESTS
  // ============================================================================

  describe('Dimension Rendering', () => {
    it('should display height with pixel symbol when provided', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const heightSpan = container.querySelector('[data-automationid*="height"]');
      expect(heightSpan?.textContent).toContain('300');
      expect(heightSpan?.textContent).toContain(PIXEL_SYMBOL);
    });

    it('should display width with pixel symbol when provided', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const widthSpan = container.querySelector('[data-automationid*="width"]');
      expect(widthSpan?.textContent).toContain('500');
      expect(widthSpan?.textContent).toContain(PIXEL_SYMBOL);
    });

    it('should display N/A when height is undefined', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={undefined} />
      );
      const heightSpan = container.querySelector('[data-automationid*="height"]');
      expect(heightSpan?.textContent).toContain(NOT_APPLICABLE);
    });

    it('should display N/A when width is undefined', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={undefined} widgetHeight={300} />
      );
      const widthSpan = container.querySelector('[data-automationid*="width"]');
      expect(widthSpan?.textContent).toContain(NOT_APPLICABLE);
    });

    it('should display N/A when height is 0', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={0} />
      );
      const heightSpan = container.querySelector('[data-automationid*="height"]');
      expect(heightSpan?.textContent).toContain(NOT_APPLICABLE);
    });

    it('should display N/A when width is 0', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={0} widgetHeight={300} />
      );
      const widthSpan = container.querySelector('[data-automationid*="width"]');
      expect(widthSpan?.textContent).toContain(NOT_APPLICABLE);
    });

    it('should display both dimensions when both provided', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={800} widgetHeight={600} />
      );
      const heightSpan = container.querySelector('[data-automationid*="height"]');
      const widthSpan = container.querySelector('[data-automationid*="width"]');

      expect(heightSpan?.textContent).toContain('600');
      expect(widthSpan?.textContent).toContain('800');
    });

    it('should display N/A for both when both are undefined', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={undefined} widgetHeight={undefined} />
      );
      const dimensions = container.querySelectorAll('.widgetDimensionsValue');

      expect(dimensions[0]?.textContent).toBe(NOT_APPLICABLE);
      expect(dimensions[1]?.textContent).toBe(NOT_APPLICABLE);
    });
  });

  // ============================================================================
  // 4. AUTOMATION IDS TESTS
  // ============================================================================

  describe('Automation IDs', () => {
    it('should set correct automation ID for widget type', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.categoriesWidget' ? 'Categories Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const typeSpan = container.querySelector('.widgetType');
      expect(typeSpan?.getAttribute('data-automationid')).toBe('widget-type-Categories Widget');
    });

    it('should set correct automation ID for height', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.categoriesWidget' ? 'Categories Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const heightSpan = container.querySelector('[data-automationid*="height"]');
      expect(heightSpan?.getAttribute('data-automationid')).toBe('height-Categories Widget');
    });

    it('should set correct automation ID for width', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      mockGetTranslation.mockImplementation((key: string) =>
        key === 'alm.widget.inspect.mode.categoriesWidget' ? 'Categories Widget' : key
      );
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const widthSpan = container.querySelector('[data-automationid*="width"]');
      expect(widthSpan?.getAttribute('data-automationid')).toBe('width-Categories Widget');
    });
  });

  // ============================================================================
  // 5. TRANSLATION INTEGRATION TESTS
  // ============================================================================

  describe('Translation Integration', () => {
    it('should call GetTranslation for widget type', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.widget.inspect.mode.categoriesWidget');
    });

    it('should call GetTranslation for height label', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.widget.inspect.mode.widgetHeight');
    });

    it('should call GetTranslation for width label', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.widget.inspect.mode.widgetWidth');
    });

    it('should call GetTranslation with upperCase flag for COURSES_AND_PATHS', () => {
      const widget = { widgetRef: WidgetType.COURSES_AND_PATHS };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.widget.inspect.mode.coursesAndPathsWidget',
        true
      );
    });

    it('should call GetTranslation with upperCase flag for MYLEARNING', () => {
      const widget = { widgetRef: WidgetType.MYLEARNING };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.widget.inspect.mode.myLearningWidget',
        true
      );
    });

    it('should call GetTranslation with upperCase flag for SOCIAL', () => {
      const widget = { widgetRef: WidgetType.SOCIAL };
      render(<ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />);
      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.widget.inspect.mode.socialLearningWidget',
        true
      );
    });
  });

  // ============================================================================
  // 6. CSS CLASSES TESTS
  // ============================================================================

  describe('CSS Classes', () => {
    it('should apply tooltip class to container', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.tooltip')?.className).toBe('tooltip');
    });

    it('should apply widgetType class to type span', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.widgetType')?.className).toBe('widgetType');
    });

    it('should apply widgetDimensions class to dimension spans', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const dimensions = container.querySelectorAll('.widgetDimensions');
      expect(dimensions.length).toBe(2);
    });

    it('should apply widgetDimensionsValue class to value spans', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      const values = container.querySelectorAll('.widgetDimensionsValue');
      expect(values.length).toBe(2);
    });

    it('should apply widgetOverlay class to overlay', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.querySelector('.widgetOverlay')?.className).toBe('widgetOverlay');
    });
  });

  // ============================================================================
  // 7. COMPONENT STRUCTURE TESTS
  // ============================================================================

  describe('Component Structure', () => {
    it('should have proper nested structure', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );

      const outerDiv = container.firstChild as HTMLElement;
      const tooltip = outerDiv?.querySelector('.tooltip');
      const overlay = outerDiv?.querySelector('.widgetOverlay');

      expect(outerDiv?.tagName).toBe('DIV');
      expect(tooltip?.className).toBe('tooltip');
      expect(overlay?.className).toBe('widgetOverlay');
    });

    it('should render widget type before dimensions', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );

      const tooltip = container.querySelector('.tooltip');
      const children = tooltip?.children;

      expect(children?.[0]?.className).toBe('widgetType');
      expect(children?.[1]?.className).toBe('widgetDimensions');
      expect(children?.[2]?.className).toBe('widgetDimensions');
    });

    it('should render height before width', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      mockGetTranslation.mockImplementation((key: string) => {
        if (key === 'alm.widget.inspect.mode.widgetHeight') return 'Height:';
        if (key === 'alm.widget.inspect.mode.widgetWidth') return 'Width:';
        return key;
      });

      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );

      const dimensions = container.querySelectorAll('.widgetDimensions');
      expect(dimensions[0]?.textContent).toContain('Height:');
      expect(dimensions[1]?.textContent).toContain('Width:');
    });
  });

  // ============================================================================
  // 8. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle very large dimensions', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={99999} widgetHeight={99999} />
      );

      const heightSpan = container.querySelector('[data-automationid*="height"]');
      const widthSpan = container.querySelector('[data-automationid*="width"]');

      expect(heightSpan?.textContent).toContain('99999');
      expect(widthSpan?.textContent).toContain('99999');
    });

    it('should handle negative dimensions as falsy', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={-100} widgetHeight={-200} />
      );

      const dimensions = container.querySelectorAll('.widgetDimensionsValue');
      // Negative numbers are truthy, so they will be rendered with pixel symbol
      expect(dimensions[0]?.textContent).toContain('-200');
      expect(dimensions[1]?.textContent).toContain('-100');
    });

    it('should handle decimal dimensions', () => {
      const widget = { widgetRef: WidgetType.CATEGORY };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500.5} widgetHeight={300.75} />
      );

      const heightSpan = container.querySelector('[data-automationid*="height"]');
      const widthSpan = container.querySelector('[data-automationid*="width"]');

      expect(heightSpan?.textContent).toContain('300.75');
      expect(widthSpan?.textContent).toContain('500.5');
    });

    it('should handle widget with empty widgetRef', () => {
      const widget = { widgetRef: '' };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.firstChild).not.toBeNull();
    });

    it('should handle widget with null widgetRef', () => {
      const widget = { widgetRef: null };
      const { container } = render(
        <ALMWidgetInspectMode widget={widget} widgetWidth={500} widgetHeight={300} />
      );
      expect(container.firstChild).not.toBeNull();
    });
  });
});
