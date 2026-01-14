import { render, fireEvent } from '@testing-library/react';
import ALMPageNotFound from '../../../components/CustomPages/ALMPageNotFound/ALMPageNotFound';
import { GetTranslation, GetTranslationsReplaced } from '../../../utils/translationService';
import { LEFT_ARROW_SVG } from '../../../utils/inline_svg';
import { getLocalizedData } from '../../../utils/hooks';
import { getALMConfig } from '../../../utils/global';
import { PrimePage } from '../../../models';

// Mock getALMConfig at module level to prevent loading errors
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    locale: 'en-US',
    almBaseURL: 'https://test.com',
    primeApiURL: 'https://test.com/primeapi',
    commerceURL: 'https://test.com/commerce',
    graphqlProxyPath: 'https://test.com/graphql',
    accountId: 'test-account',
    baseUrl: 'https://test.com',
    accessToken: 'test-token',
    csrfToken: 'test-csrf',
    trainingOverviewPath: '/overview',
  })),
  getALMObject: jest.fn(() => ({})),
  getAuthKey: jest.fn(() => 'test-auth-key'),
  getWindowObject: jest.fn(() => ({} as any)),
}));

// Mock dependencies
jest.mock('../../../utils/translationService');
jest.mock('../../../utils/hooks');

// Mock WidgetType and widgetRegistry to prevent module load errors
jest.mock('../../../components/CustomPages/ALMCustomWidgetRenderer/widgetRegistry', () => ({
  WidgetType: {
    HTML_WIDGET: 'HTML_WIDGET',
    CUSTOM_CONTENT_BOX: 'CUSTOM_CONTENT_BOX',
    CATEGORY: 'CATEGORY',
    COURSES_AND_PATHS: 'COURSES_AND_PATHS',
    IFRAME_WIDGET: 'IFRAME_WIDGET',
    SOCIAL_LEARNING: 'SOCIAL_LEARNING',
    CALENDAR: 'CALENDAR',
    LEADERBOARD: 'LEADERBOARD',
    COMPLIANCE: 'COMPLIANCE',
  },
  widgetRegistry: {
    registerWidget: jest.fn(),
    getWidget: jest.fn(),
  },
}));

// Mock image import
jest.mock('../../../assets/images/almPageNotFound.png', () => 'mocked-image.png');

// Mock CSS module
jest.mock('../../../components/CustomPages/ALMPageNotFound/ALMPageNotFound.module.css', () => ({
  centerWrapper: 'centerWrapper',
  content: 'content',
  messageContainer: 'messageContainer',
  messageTitle: 'messageTitle',
  messageDescription: 'messageDescription',
  link: 'link',
  imageContainer: 'imageContainer',
  image: 'image',
}));

const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;
const mockGetTranslationsReplaced = GetTranslationsReplaced as jest.MockedFunction<
  typeof GetTranslationsReplaced
>;
const mockLeftArrowSvg = LEFT_ARROW_SVG as jest.MockedFunction<typeof LEFT_ARROW_SVG>;
const mockGetLocalizedData = getLocalizedData as jest.MockedFunction<typeof getLocalizedData>;
const mockGetALMConfig = getALMConfig as jest.MockedFunction<typeof getALMConfig>;

describe('ALMPageNotFound Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Default mocks
    mockGetTranslation.mockImplementation((key: string) => `Translated: ${key}`);
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => 
      `Replaced: ${key} with ${params.pageName}`
    );
    // LEFT_ARROW_SVG is already mocked above
    mockGetLocalizedData.mockReturnValue({ name: 'Custom Page Name' } as any);
    mockGetALMConfig.mockReturnValue({ locale: 'en-US' } as any);
  });

  // ============================================================================
  // 1. BASIC RENDERING TESTS
  // ============================================================================

  describe('Basic Rendering', () => {
    it('should render without errors with no props', () => {
      expect(() => render(<ALMPageNotFound />)).not.toThrow();
    });

    it('should render without errors with all props', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'HOME',
        isDefault: false,
        localizedMetadata: [],
      } as PrimePage;

      const mockHandleNavigation = jest.fn();

      expect(() =>
        render(
          <ALMPageNotFound
            url="/home"
            page={mockPage}
            showNavigationLink={true}
            handleNavigation={mockHandleNavigation}
          />
        )
      ).not.toThrow();
    });

    it('should render centerWrapper', () => {
      const { container } = render(<ALMPageNotFound />);
      expect(container.querySelector('.centerWrapper')).toBeTruthy();
    });

    it('should render content container', () => {
      const { container } = render(<ALMPageNotFound />);
      expect(container.querySelector('.content')).toBeTruthy();
    });

    it('should render messageContainer', () => {
      const { container } = render(<ALMPageNotFound />);
      expect(container.querySelector('.messageContainer')).toBeTruthy();
    });

    it('should render imageContainer', () => {
      const { container } = render(<ALMPageNotFound />);
      expect(container.querySelector('.imageContainer')).toBeTruthy();
    });
  });

  // ============================================================================
  // 2. TEXT CONTENT TESTS
  // ============================================================================

  describe('Text Content', () => {
    it('should display page not found title', () => {
      const { container } = render(<ALMPageNotFound />);
      const title = container.querySelector('.messageTitle');
      expect(title?.textContent).toBe('Translated: alm.custom.page.not.found');
    });

    it('should display page not found message', () => {
      const { container } = render(<ALMPageNotFound />);
      const description = container.querySelector('.messageDescription');
      expect(description?.textContent).toBe('Translated: alm.custom.page.not.found.message');
    });

    it('should call GetTranslation for title', () => {
      render(<ALMPageNotFound />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.custom.page.not.found');
    });

    it('should call GetTranslation for message', () => {
      render(<ALMPageNotFound />);
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.custom.page.not.found.message');
    });

    it('should render title in h1 tag', () => {
      const { container } = render(<ALMPageNotFound />);
      const h1 = container.querySelector('h1.messageTitle');
      expect(h1).toBeTruthy();
    });

    it('should render message in p tag', () => {
      const { container } = render(<ALMPageNotFound />);
      const p = container.querySelector('p.messageDescription');
      expect(p).toBeTruthy();
    });
  });

  // ============================================================================
  // 3. IMAGE RENDERING TESTS
  // ============================================================================

  describe('Image Rendering', () => {
    it('should render image element', () => {
      const { container } = render(<ALMPageNotFound />);
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
    });

    it('should set correct image src', () => {
      const { container } = render(<ALMPageNotFound />);
      const img = container.querySelector('img');
      expect(img?.getAttribute('src')).toBe('mocked-image.png');
    });

    it('should set alt text from translation', () => {
      const { container } = render(<ALMPageNotFound />);
      const img = container.querySelector('img');
      expect(img?.getAttribute('alt')).toBe('Translated: alm.custom.page.not.found');
    });

    it('should set role="presentation"', () => {
      const { container } = render(<ALMPageNotFound />);
      const img = container.querySelector('img');
      expect(img?.getAttribute('role')).toBe('presentation');
    });

    it('should apply image class', () => {
      const { container } = render(<ALMPageNotFound />);
      const img = container.querySelector('img');
      expect(img?.className).toBe('image');
    });
  });

  // ============================================================================
  // 4. NAVIGATION LINK CONDITIONAL RENDERING TESTS
  // ============================================================================

  describe('Navigation Link Conditional Rendering', () => {
    it('should show navigation link when showNavigationLink is true', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      const link = container.querySelector('.link');
      expect(link).toBeTruthy();
    });

    it('should hide navigation link when showNavigationLink is false', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={false} />);
      const link = container.querySelector('.link');
      expect(link).toBeFalsy();
    });

    it('should hide navigation link by default (no prop)', () => {
      const { container } = render(<ALMPageNotFound />);
      const link = container.querySelector('.link');
      expect(link).toBeFalsy();
    });

    it('should render link as anchor tag', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      const link = container.querySelector('a.link');
      expect(link).toBeTruthy();
    });
  });

  // ============================================================================
  // 5. NAVIGATION LINK URL TESTS
  // ============================================================================

  describe('Navigation Link URL', () => {
    it('should set href to provided url', () => {
      const { container } = render(
        <ALMPageNotFound showNavigationLink={true} url="/custom-url" />
      );
      const link = container.querySelector('a.link');
      expect(link?.getAttribute('href')).toBe('/custom-url');
    });

    it('should use "javascript:void(0)" when url is empty string', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} url="" />);
      const link = container.querySelector('a.link');
      expect(link?.getAttribute('href')).toBe('javascript:void(0)');
    });

    it('should use "javascript:void(0)" when url is not provided', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      const link = container.querySelector('a.link');
      expect(link?.getAttribute('href')).toBe('javascript:void(0)');
    });

    it('should handle complex URLs', () => {
      const { container } = render(
        <ALMPageNotFound
          showNavigationLink={true}
          url="https://example.com/path?param=value"
        />
      );
      const link = container.querySelector('a.link');
      expect(link?.getAttribute('href')).toBe('https://example.com/path?param=value');
    });
  });

  // ============================================================================
  // 6. NAVIGATION HANDLER TESTS
  // ============================================================================

  describe('Navigation Handler', () => {
    it('should call handleNavigation on link click', () => {
      const mockHandleNavigation = jest.fn();
      const mockPage: PrimePage = { id: 'page-123' } as PrimePage;

      const { container } = render(
        <ALMPageNotFound
          showNavigationLink={true}
          page={mockPage}
          handleNavigation={mockHandleNavigation}
        />
      );

      const link = container.querySelector('a.link') as HTMLElement;
      fireEvent.click(link);

      expect(mockHandleNavigation).toHaveBeenCalled();
    });

    it('should pass event and page to handleNavigation', () => {
      const mockHandleNavigation = jest.fn();
      const mockPage: PrimePage = { id: 'page-123', pageType: 'HOME' } as PrimePage;

      const { container } = render(
        <ALMPageNotFound
          showNavigationLink={true}
          page={mockPage}
          handleNavigation={mockHandleNavigation}
        />
      );

      const link = container.querySelector('a.link') as HTMLElement;
      fireEvent.click(link);

      expect(mockHandleNavigation).toHaveBeenCalledWith(expect.any(Object), mockPage);
    });

    it('should not throw error when handleNavigation is not provided', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      const link = container.querySelector('a.link') as HTMLElement;

      expect(() => fireEvent.click(link)).not.toThrow();
    });

    it('should not call handleNavigation when link is not shown', () => {
      const mockHandleNavigation = jest.fn();

      render(
        <ALMPageNotFound showNavigationLink={false} handleNavigation={mockHandleNavigation} />
      );

      expect(mockHandleNavigation).not.toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 7. GETPAGENAME HELPER FUNCTION TESTS
  // ============================================================================

  describe('getPageName Helper Function', () => {
    it('should handle page being undefined (uses default empty object)', () => {
      // When page is undefined, component uses default page = {} as PrimePage
      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={undefined} />)
      ).not.toThrow();
    });

    it('should handle page being null (uses default empty object)', () => {
      // When page is null, component uses default page = {} as PrimePage
      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={null as any} />)
      ).not.toThrow();
    });

    it('should handle page being empty object', () => {
      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={{} as PrimePage} />)
      ).not.toThrow();
    });

    it('should return translated page type for default pages', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CATALOG',
        isDefault: true,
      } as PrimePage;

      render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />);

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.default.page.CATALOG', true);
    });

    it('should return localized name for custom pages', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CUSTOM',
        isDefault: false,
        localizedMetadata: [{ locale: 'en-US', name: 'My Custom Page' }],
      } as PrimePage;

      mockGetLocalizedData.mockReturnValue({ name: 'My Custom Page' } as any);

      render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />);

      expect(mockGetLocalizedData).toHaveBeenCalledWith(
        mockPage.localizedMetadata,
        'en-US'
      );
    });

    it('should use correct locale from config', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CUSTOM',
        isDefault: false,
        localizedMetadata: [{ locale: 'fr-FR', name: 'Ma Page' }],
      } as PrimePage;

      mockGetALMConfig.mockReturnValue({ locale: 'fr-FR' } as any);

      render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />);

      expect(mockGetLocalizedData).toHaveBeenCalledWith(
        mockPage.localizedMetadata,
        'fr-FR'
      );
    });

    it('should handle empty localizedMetadata array', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CUSTOM',
        isDefault: false,
        localizedMetadata: [],
      } as PrimePage;

      mockGetLocalizedData.mockReturnValue({ name: '' } as any);

      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />)
      ).not.toThrow();
    });
  });

  // ============================================================================
  // 8. NAVIGATION LINK TEXT TESTS
  // ============================================================================

  describe('Navigation Link Text', () => {
    it('should call GetTranslationsReplaced with page name', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'HOME',
        isDefault: true,
      } as PrimePage;

      mockGetTranslation.mockImplementation((key: string, upperCase?: boolean) => {
        if (key === 'alm.default.page.HOME') return 'Home Page';
        return `Translated: ${key}`;
      });

      render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />);

      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.custom.page.not.found.action',
        { pageName: 'Home Page' }
      );
    });

    it('should render LEFT_ARROW_SVG in link', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      
      // LEFT_ARROW_SVG is called and renders SVG content
      const link = container.querySelector('a.link');
      const span = link?.querySelector('span');
      expect(span).toBeTruthy();
      expect(span?.innerHTML).toContain('svg');
    });

    it('should render arrow icon in span', () => {
      const { container } = render(<ALMPageNotFound showNavigationLink={true} />);
      const link = container.querySelector('a.link');
      const span = link?.querySelector('span');

      expect(span).toBeTruthy();
      // The setupTests.ts mock returns SVG with data-icon attribute
      expect(span?.innerHTML).toContain('data-icon="left-arrow"');
    });
  });

  // ============================================================================
  // 9. REACT.MEMO OPTIMIZATION TESTS
  // ============================================================================

  describe('React.memo Optimization', () => {
    it('should not re-render with same props', () => {
      const props = {
        url: '/home',
        showNavigationLink: true,
      };

      const { rerender } = render(<ALMPageNotFound {...props} />);

      // Clear mock calls
      mockGetTranslation.mockClear();

      // Re-render with same props
      rerender(<ALMPageNotFound {...props} />);

      // React.memo should prevent re-render, so translation should not be called again
      expect(mockGetTranslation).not.toHaveBeenCalled();
    });

    it('should re-render with different props', () => {
      const props1 = {
        url: '/home',
        showNavigationLink: true,
      };

      const props2 = {
        url: '/catalog',
        showNavigationLink: true,
      };

      const { rerender } = render(<ALMPageNotFound {...props1} />);

      // Clear mock calls
      mockGetTranslation.mockClear();

      // Re-render with different props
      rerender(<ALMPageNotFound {...props2} />);

      // Should re-render and call translation
      expect(mockGetTranslation).toHaveBeenCalled();
    });
  });

  // ============================================================================
  // 10. EDGE CASES TESTS
  // ============================================================================

  describe('Edge Cases', () => {
    it('should handle page with null localizedMetadata', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CUSTOM',
        isDefault: false,
        localizedMetadata: null as any,
      } as PrimePage;

      mockGetLocalizedData.mockReturnValue({ name: 'Fallback' } as any);

      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />)
      ).not.toThrow();
    });

    it('should handle page with undefined pageType', () => {
      const mockPage: PrimePage = {
        id: 'page-123',
        isDefault: true,
      } as PrimePage;

      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />)
      ).not.toThrow();
    });

    it('should handle very long URL', () => {
      const longUrl = 'https://example.com/' + 'a'.repeat(1000);

      const { container } = render(<ALMPageNotFound showNavigationLink={true} url={longUrl} />);
      const link = container.querySelector('a.link');

      expect(link?.getAttribute('href')).toBe(longUrl);
    });

    it('should handle special characters in URL', () => {
      const specialUrl = 'https://example.com/path?param=value&other=<test>';

      const { container } = render(
        <ALMPageNotFound showNavigationLink={true} url={specialUrl} />
      );
      const link = container.querySelector('a.link');

      expect(link?.getAttribute('href')).toBe(specialUrl);
    });

    it('should handle getALMConfig returning null locale', () => {
      mockGetALMConfig.mockReturnValue({ locale: null as any } as any);

      const mockPage: PrimePage = {
        id: 'page-123',
        pageType: 'CUSTOM',
        isDefault: false,
        localizedMetadata: [],
      } as PrimePage;

      expect(() =>
        render(<ALMPageNotFound showNavigationLink={true} page={mockPage} />)
      ).not.toThrow();
    });
  });

  // ============================================================================
  // 11. COMPONENT STRUCTURE TESTS
  // ============================================================================

  describe('Component Structure', () => {
    it('should have proper nested structure', () => {
      const { container } = render(<ALMPageNotFound />);

      const centerWrapper = container.querySelector('.centerWrapper');
      const content = centerWrapper?.querySelector('.content');
      const messageContainer = content?.querySelector('.messageContainer');
      const imageContainer = content?.querySelector('.imageContainer');

      expect(centerWrapper).toBeTruthy();
      expect(content).toBeTruthy();
      expect(messageContainer).toBeTruthy();
      expect(imageContainer).toBeTruthy();
    });

    it('should render message before image', () => {
      const { container } = render(<ALMPageNotFound />);
      const content = container.querySelector('.content');
      const children = content?.children;

      expect(children?.[0]?.className).toBe('messageContainer');
      expect(children?.[1]?.className).toBe('imageContainer');
    });

    it('should have displayName set', () => {
      expect(ALMPageNotFound.displayName).toBe('ALMPageNotFound');
    });
  });
});

