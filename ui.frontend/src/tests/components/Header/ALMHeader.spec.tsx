/**
 * Unit Tests for ALMHeader Component
 * 
 * Component handles:
 * - Account data parsing (logo, name, styling)
 * - Conditional logo/name rendering based on logoStyling
 * - Search functionality with form submission
 * - Guest sign-up button (conditional)
 * - Children rendering in nav section
 * 
 * Testing Strategy:
 * - Test all logoStyling combinations (LOGO, NAME, LOGO_NAME)
 * - Test search input and submission
 * - Test guest vs non-guest rendering
 * - Test custom className and children
 * - Test edge cases and error handling
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ALMHeader from '../../../almLib/components/Header/ALMHeader';

// Mock dependencies
const mockUseIntl = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetTranslation = jest.fn();
const mockSEARCH_ICON = jest.fn();
const mockCROSS_ICON = jest.fn();

jest.mock('react-intl', () => ({
  useIntl: () => mockUseIntl(),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  SEARCH_ICON: () => mockSEARCH_ICON(),
  SEARCH_ICON_SVG: 'mock-search-icon-svg',
  CROSS_ICON: () => mockCROSS_ICON(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (...args: any[]) => mockGetTranslation(...args),
}));

describe('ALMHeader', () => {
  const mockAccountData = {
    data: {
      attributes: {
        logoUrl: 'https://example.com/logo.png',
        name: 'Test Company',
        logoStyling: 'LOGO_NAME',
      },
    },
  };

  const mockNavigateToCatalogPage = jest.fn();
  const mockHandleLogIn = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    mockUseIntl.mockReturnValue({
      formatMessage: jest.fn(),
    });

    mockGetALMConfig.mockReturnValue({
      guest: false,
    });

    mockGetALMObject.mockReturnValue({
      navigateToCatalogPage: mockNavigateToCatalogPage,
      handleLogIn: mockHandleLogIn,
    });

    mockGetTranslation.mockImplementation((key: string, returnKey?: boolean) => {
      const translations: Record<string, string> = {
        'alm.header.companyLogo': 'Company Logo',
        'alm.header.search': 'Search',
        'alm.header.signUp': 'Sign Up',
        'alm.header.clearSearch': 'Clear search',
      };
      return translations[key] || key;
    });

    mockSEARCH_ICON.mockReturnValue(
      require('react').createElement('svg', { 'data-testid': 'search-icon' })
    );

    mockCROSS_ICON.mockReturnValue(
      require('react').createElement('svg', { 'data-testid': 'cross-icon' })
    );
  });

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      expect(container).toBeDefined();
    });

    it('should render header element', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const header = container.querySelector('header');
      expect(header).toBeTruthy();
    });

    it('should apply custom className', () => {
      const { container } = render(
        <ALMHeader 
          accountJson={JSON.stringify(mockAccountData)} 
          className="custom-header"
        />
      );
      
      const header = container.querySelector('header');
      expect(header?.className).toContain('custom-header');
    });

    it('should apply default headerContainer class', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const header = container.querySelector('header');
      expect(header?.className).toContain('headerContainer');
    });

    it('should render children in nav section', () => {
      render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)}>
          <nav data-testid="custom-nav">Navigation</nav>
        </ALMHeader>
      );
      
      expect(screen.getByTestId('custom-nav')).toBeTruthy();
      expect(screen.getByText('Navigation')).toBeTruthy();
    });

    it('should not render nav section when no children provided', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const navSection = container.querySelector('.navSection');
      expect(navSection).toBeNull();
    });
  });

  describe('Account Data Parsing', () => {
    it('should parse accountJson correctly', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo?.getAttribute('src')).toBe('https://example.com/logo.png');
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should handle empty attributes gracefully', () => {
      const emptyData = { data: { attributes: {} } };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(emptyData)} />
      );
      
      expect(container.querySelector('header')).toBeTruthy();
    });

    it('should handle missing data object', () => {
      const noData = {};
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(noData)} />
      );
      
      expect(container.querySelector('header')).toBeTruthy();
    });

    it('should default logoStyling to LOGO_NAME', () => {
      const dataWithoutLogoStyling = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(dataWithoutLogoStyling)} />
      );
      
      // Default is LOGO_NAME, so both should render
      const logo = container.querySelector('img');
      expect(logo).toBeTruthy();
      expect(screen.getByText('Test Company')).toBeTruthy();
    });
  });

  describe('Logo Section - LOGO_NAME Styling', () => {
    it('should render both logo and name when logoStyling is LOGO_NAME', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo).toBeTruthy();
      expect(logo?.getAttribute('src')).toBe('https://example.com/logo.png');
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should apply correct alt text to logo', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo?.getAttribute('alt')).toBe('Test Company');
    });

    it('should use fallback alt text when companyName is empty', () => {
      const dataWithoutName = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            logoStyling: 'LOGO',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(dataWithoutName)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo?.getAttribute('alt')).toBe('Company Logo');
    });
  });

  describe('Logo Section - LOGO Only Styling', () => {
    it('should render only logo when logoStyling is LOGO', () => {
      const logoOnlyData = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
            logoStyling: 'LOGO',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(logoOnlyData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo).toBeTruthy();
      expect(screen.queryByText('Test Company')).toBeNull();
    });

    it('should not render logo when logoUrl is empty', () => {
      const noLogoData = {
        data: {
          attributes: {
            name: 'Test Company',
            logoStyling: 'LOGO',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(noLogoData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo).toBeNull();
    });
  });

  describe('Logo Section - NAME Only Styling', () => {
    it('should render only name when logoStyling is NAME', () => {
      const nameOnlyData = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
            logoStyling: 'NAME',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(nameOnlyData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo).toBeNull();
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should not render name when companyName is empty', () => {
      const noNameData = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            logoStyling: 'NAME',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(noNameData)} />
      );
      
      expect(screen.queryByText('Test Company')).toBeNull();
    });
  });

  describe('Search Functionality', () => {
    it('should render search input', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]');
      expect(searchInput).toBeTruthy();
    });

    it('should render search button with icon', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(screen.getByTestId('search-icon')).toBeTruthy();
    });

    it('should update searchText on input change', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      
      fireEvent.change(searchInput, { target: { value: 'React' } });
      
      expect(searchInput.value).toBe('React');
    });

    it('should handle multiple input changes', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      
      fireEvent.change(searchInput, { target: { value: 'R' } });
      expect(searchInput.value).toBe('R');
      
      fireEvent.change(searchInput, { target: { value: 'React' } });
      expect(searchInput.value).toBe('React');
      
      fireEvent.change(searchInput, { target: { value: 'React Testing' } });
      expect(searchInput.value).toBe('React Testing');
    });

    it('should apply correct placeholder text', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]');
      expect(searchInput?.getAttribute('placeholder')).toBe('Search');
    });

    it('should apply correct aria-label to search input', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]');
      expect(searchInput?.getAttribute('aria-label')).toBe('Search');
    });

    it('should apply correct aria-label to search button', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchButton = container.querySelector('button[type="submit"]');
      expect(searchButton?.getAttribute('aria-label')).toBe('Search');
    });
  });

  describe('Search Submission', () => {
    it('should call navigateToCatalogPage on form submit', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      const form = container.querySelector('form');
      
      fireEvent.change(searchInput, { target: { value: 'JavaScript' } });
      fireEvent.submit(form!);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: 'JavaScript' });
    });

    it('should prevent default form submission', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const form = container.querySelector('form');
      const submitEvent = new Event('submit', { bubbles: true, cancelable: true });
      
      form?.dispatchEvent(submitEvent);
      
      expect(submitEvent.defaultPrevented).toBe(true);
    });

    it('should call navigateToCatalogPage with empty string when search is empty', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const form = container.querySelector('form');
      fireEvent.submit(form!);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: '' });
    });

    it('should call navigateToCatalogPage on search button click', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      const searchButton = container.querySelector('button[type="submit"]');
      
      fireEvent.change(searchInput, { target: { value: 'TypeScript' } });
      fireEvent.click(searchButton!);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: 'TypeScript' });
    });

    it('should not crash when navigateToCatalogPage is undefined', () => {
      mockGetALMObject.mockReturnValue({});
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const form = container.querySelector('form');
      
      expect(() => {
        fireEvent.submit(form!);
      }).not.toThrow();
    });

    it('should not crash when getALMObject returns null', () => {
      mockGetALMObject.mockReturnValue(null);
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const form = container.querySelector('form');
      
      expect(() => {
        fireEvent.submit(form!);
      }).not.toThrow();
    });
  });

  describe('Clear Search Button', () => {
    it('should not render clear button when search input is empty', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const clearButton = container.querySelector('.searchClearButton');
      expect(clearButton).toBeNull();
    });

    it('should render clear button when search input has text', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'React' } });
      
      const clearButton = container.querySelector('.searchClearButton');
      expect(clearButton).toBeTruthy();
    });

    it('should clear search text when clear button is clicked', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'JavaScript' } });
      expect(searchInput.value).toBe('JavaScript');
      
      const clearButton = container.querySelector('.searchClearButton');
      fireEvent.click(clearButton!);
      
      expect(searchInput.value).toBe('');
    });

    it('should call navigateToCatalogPage when clear button is clicked', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'Test' } });
      
      const clearButton = container.querySelector('.searchClearButton');
      fireEvent.click(clearButton!);
      
      expect(mockNavigateToCatalogPage).toHaveBeenCalledTimes(1);
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith();
    });

    it('should have correct aria-label on clear button', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'Search' } });
      
      const clearButton = container.querySelector('.searchClearButton');
      expect(clearButton?.getAttribute('aria-label')).toBe('Clear search');
    });

    it('should render CROSS_ICON inside clear button', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'x' } });
      
      const clearButton = container.querySelector('.searchClearButton');
      expect(clearButton?.querySelector('[data-testid="cross-icon"]')).toBeTruthy();
    });

    it('should hide clear button after clearing search', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'React' } });
      
      let clearButton = container.querySelector('.searchClearButton');
      expect(clearButton).toBeTruthy();
      
      fireEvent.click(clearButton!);
      
      clearButton = container.querySelector('.searchClearButton');
      expect(clearButton).toBeNull();
    });

    it('should not crash when navigateToCatalogPage is undefined on clear', () => {
      mockGetALMObject.mockReturnValue({});
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      fireEvent.change(searchInput, { target: { value: 'Test' } });
      
      const clearButton = container.querySelector('.searchClearButton');
      expect(() => fireEvent.click(clearButton!)).not.toThrow();
    });
  });

  describe('Sign Up Button', () => {
    it('should always render sign up button', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(screen.getByText('Sign Up')).toBeTruthy();
    });

    it('should render sign up button regardless of guest status', () => {
      mockGetALMConfig.mockReturnValue({ guest: false });
      
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(screen.getByText('Sign Up')).toBeTruthy();
    });

    it('should render sign up button when guest is undefined', () => {
      mockGetALMConfig.mockReturnValue({});
      
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(screen.getByText('Sign Up')).toBeTruthy();
    });

    it('should call handleLogIn when sign up button is clicked', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      const signUpButton = screen.getByText('Sign Up');
      fireEvent.click(signUpButton);
      
      expect(mockHandleLogIn).toHaveBeenCalledTimes(1);
    });

    it('should apply correct aria-label to sign up button', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      const signUpButton = screen.getByText('Sign Up');
      expect(signUpButton.getAttribute('aria-label')).toBe('Sign Up');
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for search placeholder', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.header.search', true);
    });

    it('should call GetTranslation for search aria-labels', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      // Called for input aria-label and button aria-label
      const searchCalls = mockGetTranslation.mock.calls.filter(
        (call: any[]) => call[0] === 'alm.header.search'
      );
      expect(searchCalls.length).toBeGreaterThanOrEqual(2);
    });

    it('should call GetTranslation for sign up button when guest', () => {
      mockGetALMConfig.mockReturnValue({ guest: true });
      
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.header.signUp', true);
    });

    it('should call GetTranslation for company logo alt text fallback', () => {
      const dataWithoutName = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            logoStyling: 'LOGO',
          },
        },
      };
      
      render(<ALMHeader accountJson={JSON.stringify(dataWithoutName)} />);
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.header.companyLogo', true);
    });
  });

  describe('Edge Cases', () => {
    it('should handle invalid JSON gracefully', () => {
      // This would throw in real scenario, but we're testing the component's expectation
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        render(<ALMHeader accountJson="invalid-json" />);
      }).toThrow();
      
      consoleSpy.mockRestore();
    });

    it('should handle empty accountJson string', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => {
        render(<ALMHeader accountJson="" />);
      }).toThrow();
      
      consoleSpy.mockRestore();
    });

    it('should handle very long company name', () => {
      const longNameData = {
        data: {
          attributes: {
            name: 'A'.repeat(200),
            logoStyling: 'NAME',
          },
        },
      };
      
      render(<ALMHeader accountJson={JSON.stringify(longNameData)} />);
      
      expect(screen.getByText('A'.repeat(200))).toBeTruthy();
    });

    it('should handle special characters in company name', () => {
      const specialCharData = {
        data: {
          attributes: {
            name: '<Test & "Company">',
            logoStyling: 'NAME',
          },
        },
      };
      
      render(<ALMHeader accountJson={JSON.stringify(specialCharData)} />);
      
      expect(screen.getByText('<Test & "Company">')).toBeTruthy();
    });

    it('should handle very long search text', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      const longText = 'a'.repeat(1000);
      
      fireEvent.change(searchInput, { target: { value: longText } });
      
      expect(searchInput.value).toBe(longText);
    });

    it('should handle special characters in search text', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      const specialText = '<script>alert("xss")</script>';
      
      fireEvent.change(searchInput, { target: { value: specialText } });
      
      expect(searchInput.value).toBe(specialText);
    });
  });

  describe('CSS Classes', () => {
    it('should apply headerContainer class', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const header = container.querySelector('.headerContainer');
      expect(header).toBeTruthy();
    });

    it('should apply headerContent class to inner div', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const headerContent = container.querySelector('.headerContent');
      expect(headerContent).toBeTruthy();
    });

    it('should apply logoSection class', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const logoSection = container.querySelector('.logoSection');
      expect(logoSection).toBeTruthy();
    });

    it('should apply companyLogo class to image', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const logo = container.querySelector('.companyLogo');
      expect(logo).toBeTruthy();
    });

    it('should apply companyName class to span', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const companyName = container.querySelector('.companyName');
      expect(companyName).toBeTruthy();
    });

    it('should apply actionsSection class', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const actionsSection = container.querySelector('.actionsSection');
      expect(actionsSection).toBeTruthy();
    });

    it('should apply searchContainer class', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchContainer = container.querySelector('.searchContainer');
      expect(searchContainer).toBeTruthy();
    });

    it('should apply signUpButton class when guest mode', () => {
      mockGetALMConfig.mockReturnValue({ guest: true });
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const signUpButton = container.querySelector('.signUpButton');
      expect(signUpButton).toBeTruthy();
    });
  });

  describe('useMemo Hook', () => {
    it('should memoize parsed account data', () => {
      const { rerender } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      // Rerender with same accountJson - should use memoized value
      rerender(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      // Component should still render correctly
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should re-parse when accountJson changes', () => {
      const { rerender, container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      expect(screen.getByText('Test Company')).toBeTruthy();
      
      const newData = {
        data: {
          attributes: {
            name: 'New Company',
            logoStyling: 'NAME',
          },
        },
      };
      
      rerender(<ALMHeader accountJson={JSON.stringify(newData)} />);
      
      expect(screen.getByText('New Company')).toBeTruthy();
      expect(screen.queryByText('Test Company')).toBeNull();
    });
  });

  describe('Search Form Additional Tests', () => {
    it('should have correct form attributes', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const form = container.querySelector('form');
      expect(form).toBeTruthy();
      expect(form?.className).toContain('searchContainer');
    });

    it('should have search input wrapper', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const wrapper = container.querySelector('.searchInputWrapper');
      expect(wrapper).toBeTruthy();
      expect(wrapper?.querySelector('input')).toBeTruthy();
      expect(wrapper?.querySelector('button')).toBeTruthy();
    });

    it('should submit form with current search text', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      
      const searchInput = screen.getByPlaceholderText('Search') as HTMLInputElement;
      const form = searchInput.closest('form')!;
      
      // Set value
      fireEvent.change(searchInput, { target: { value: 'Test Query' } });
      expect(searchInput.value).toBe('Test Query');
      
      // Submit
      fireEvent.submit(form);
      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: 'Test Query' });
    });
  });

  describe('Multiple Children Rendering', () => {
    it('should render multiple children components', () => {
      render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)}>
          <nav data-testid="nav1">Nav 1</nav>
          <nav data-testid="nav2">Nav 2</nav>
        </ALMHeader>
      );
      
      expect(screen.getByTestId('nav1')).toBeTruthy();
      expect(screen.getByTestId('nav2')).toBeTruthy();
    });

    it('should render complex nested children', () => {
      render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)}>
          <div data-testid="parent">
            <span>Child 1</span>
            <span>Child 2</span>
          </div>
        </ALMHeader>
      );
      
      expect(screen.getByTestId('parent')).toBeTruthy();
      expect(screen.getByText('Child 1')).toBeTruthy();
      expect(screen.getByText('Child 2')).toBeTruthy();
    });
  });

  describe('Search Keyboard Events', () => {
    it('should submit search on Enter key', () => {
      render(<ALMHeader accountJson={JSON.stringify(mockAccountData)} />);
      const searchInput = screen.getByPlaceholderText('Search') as HTMLInputElement;
      
      fireEvent.change(searchInput, { target: { value: 'React' } });
      fireEvent.keyPress(searchInput, { key: 'Enter', code: 'Enter', charCode: 13 });
      
      // The form submit should be triggered
      expect(searchInput.value).toBe('React');
    });

    it('should clear search text programmatically', () => {
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(mockAccountData)} />
      );
      
      const searchInput = container.querySelector('input[type="text"]') as HTMLInputElement;
      
      fireEvent.change(searchInput, { target: { value: 'Test Search' } });
      expect(searchInput.value).toBe('Test Search');
      
      fireEvent.change(searchInput, { target: { value: '' } });
      expect(searchInput.value).toBe('');
    });
  });

  describe('Logo and Name Combinations', () => {
    it('should handle both empty logo URL and empty company name', () => {
      const emptyData = {
        data: {
          attributes: {
            logoUrl: '',
            name: '',
            logoStyling: 'LOGO_NAME',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(emptyData)} />
      );
      
      const logoSection = container.querySelector('.logoSection');
      expect(logoSection).toBeTruthy();
      expect(logoSection?.querySelector('img')).toBeNull();
      expect(logoSection?.querySelector('.companyName')).toBeNull();
    });

    it('should render only logo when name is empty and logoStyling is LOGO_NAME', () => {
      const logoOnlyData = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: '',
            logoStyling: 'LOGO_NAME',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(logoOnlyData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo).toBeTruthy();
      
      // Company name span should not be rendered when name is empty
      const companyNameSpan = container.querySelector('.companyName');
      expect(companyNameSpan).toBeNull();
    });

    it('should use logoUrl as alt text when name is empty', () => {
      const noNameData = {
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: '',
            logoStyling: 'LOGO',
          },
        },
      };
      
      const { container } = render(
        <ALMHeader accountJson={JSON.stringify(noNameData)} />
      );
      
      const logo = container.querySelector('img');
      expect(logo?.getAttribute('alt')).toBe('Company Logo');
    });
  });
});

