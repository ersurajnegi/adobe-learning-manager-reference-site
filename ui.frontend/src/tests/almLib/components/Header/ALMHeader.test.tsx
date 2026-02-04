import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import ALMHeader from '../../../../almLib/components/Header/ALMHeader';
import { getALMObject, getALMConfig } from '../../../../almLib/utils/global';
import { GetTranslation } from '../../../../almLib/utils/translationService';

// Mock the utility functions
jest.mock('../../../../almLib/utils/global');
jest.mock('../../../../almLib/utils/translationService');

const mockGetALMObject = getALMObject as jest.MockedFunction<typeof getALMObject>;
const mockGetALMConfig = getALMConfig as jest.MockedFunction<typeof getALMConfig>;
const mockGetTranslation = GetTranslation as jest.MockedFunction<typeof GetTranslation>;

describe('ALMHeader Component', () => {
  const mockAccountJson = JSON.stringify({
    data: {
      attributes: {
        logoUrl: 'https://example.com/logo.png',
        name: 'Test Company',
        logoStyling: 'LOGO_NAME',
      },
    },
  });

  const mockNavigateToCatalogPage = jest.fn();
  const mockHandleLogIn = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();

    // Mock GetTranslation
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.header.companyLogo': 'Company Logo',
        'alm.header.search': 'Search',
        'alm.header.signUp': 'Sign Up',
      };
      return translations[key] || key;
    });

    // Mock getALMObject
    mockGetALMObject.mockReturnValue({
      navigateToCatalogPage: mockNavigateToCatalogPage,
      handleLogIn: mockHandleLogIn,
      getALMConfig: jest.fn(),
      getAccessToken: jest.fn(),
      getCsrfToken: jest.fn(),
      isPrimeUserLoggedIn: jest.fn(),
    } as any);

    // Mock getALMConfig
    mockGetALMConfig.mockReturnValue({
      guest: false,
      accountId: 'test-account',
      baseUrl: 'https://test.example.com',
      locale: 'en-US',
    } as any);
  });

  const renderWithIntl = (component: React.ReactElement) => {
    return render(<IntlProvider locale="en">{component}</IntlProvider>);
  };

  describe('Component Rendering', () => {
    it('should render without crashing', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
    });

    it('should be a function component', () => {
      expect(typeof ALMHeader).toBe('function');
    });

    it('should apply custom className when provided', () => {
      const customClass = 'custom-header-class';
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} className={customClass} />);
      const header = screen.getByRole('banner');
      expect(header).toHaveClass(customClass);
    });
  });

  describe('Logo Section', () => {
    it('should render company logo when logoUrl is provided and logoStyling includes LOGO', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const logo = screen.getByAltText('Test Company');
      expect(logo).toBeInTheDocument();
      expect(logo).toHaveAttribute('src', 'https://example.com/logo.png');
    });

    it('should render company name when logoStyling includes NAME', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const companyName = screen.getByText('Test Company');
      expect(companyName).toBeInTheDocument();
    });

    it('should not render logo when logoStyling does not include LOGO', () => {
      const accountJsonWithoutLogo = JSON.stringify({
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
            logoStyling: 'NAME',
          },
        },
      });
      renderWithIntl(<ALMHeader accountJson={accountJsonWithoutLogo} />);
      const logo = screen.queryByAltText('Test Company');
      expect(logo).not.toBeInTheDocument();
    });

    it('should not render company name when logoStyling does not include NAME', () => {
      const accountJsonWithoutName = JSON.stringify({
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
            logoStyling: 'LOGO',
          },
        },
      });
      renderWithIntl(<ALMHeader accountJson={accountJsonWithoutName} />);
      const companyName = screen.queryByText('Test Company');
      expect(companyName).not.toBeInTheDocument();
    });
  });

  describe('Search Functionality', () => {
    it('should render search input with placeholder', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      expect(searchInput).toBeInTheDocument();
    });

    it('should render search button', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchButtons = screen.getAllByLabelText('Search');
      const searchButton = searchButtons.find(el => el.tagName === 'BUTTON');
      expect(searchButton).toBeInTheDocument();
    });

    it('should update search text on input change', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search') as HTMLInputElement;

      fireEvent.change(searchInput, { target: { value: 'React Course' } });

      expect(searchInput.value).toBe('React Course');
    });

    it('should call navigateToCatalogPage on search submit', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      const form = searchInput.closest('form') as HTMLFormElement;

      fireEvent.change(searchInput, { target: { value: 'JavaScript' } });
      fireEvent.submit(form);

      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: 'JavaScript' });
    });

    it('should call navigateToCatalogPage with empty string when no search text', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      const form = searchInput.closest('form') as HTMLFormElement;

      fireEvent.submit(form);

      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: '' });
    });

    it('should call navigateToCatalogPage on search button click', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      const searchButtons = screen.getAllByLabelText('Search');
      const searchButton = searchButtons.find(el => el.tagName === 'BUTTON') as HTMLButtonElement;

      fireEvent.change(searchInput, { target: { value: 'TypeScript' } });
      fireEvent.click(searchButton);

      expect(mockNavigateToCatalogPage).toHaveBeenCalledWith({ searchText: 'TypeScript' });
    });
  });

  describe('Sign Up Button', () => {
    it('should render sign up button', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const signUpButton = screen.getByText('Sign Up');
      expect(signUpButton).toBeInTheDocument();
    });

    it('should call handleLogIn when sign up button is clicked', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const signUpButton = screen.getByText('Sign Up');

      fireEvent.click(signUpButton);

      expect(mockHandleLogIn).toHaveBeenCalledTimes(1);
    });
  });

  describe('Children Rendering', () => {
    it('should render children when provided', () => {
      const testChild = <div data-testid="test-child">Navigation Menu</div>;
      renderWithIntl(
        <ALMHeader accountJson={mockAccountJson}>
          {testChild}
        </ALMHeader>
      );

      const child = screen.getByTestId('test-child');
      expect(child).toBeInTheDocument();
      expect(child).toHaveTextContent('Navigation Menu');
    });

    it('should not render nav section when children are not provided', () => {
      const { container } = renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const navSection = container.querySelector('[class*="navSection"]');
      expect(navSection).not.toBeInTheDocument();
    });
  });

  describe('JSON Parsing', () => {
    it('should handle empty accountJson gracefully', () => {
      const emptyAccountJson = JSON.stringify({});
      renderWithIntl(<ALMHeader accountJson={emptyAccountJson} />);
      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
    });

    it('should handle missing attributes in accountJson', () => {
      const minimalAccountJson = JSON.stringify({
        data: {},
      });
      renderWithIntl(<ALMHeader accountJson={minimalAccountJson} />);
      const header = screen.getByRole('banner');
      expect(header).toBeInTheDocument();
    });

    it('should use default logoStyling when not provided', () => {
      const accountJsonWithoutLogoStyling = JSON.stringify({
        data: {
          attributes: {
            logoUrl: 'https://example.com/logo.png',
            name: 'Test Company',
          },
        },
      });
      renderWithIntl(<ALMHeader accountJson={accountJsonWithoutLogoStyling} />);

      // Default logoStyling is 'LOGO_NAME', so both logo and name should render
      const logo = screen.getByAltText('Test Company');
      const companyName = screen.getByText('Test Company');
      expect(logo).toBeInTheDocument();
      expect(companyName).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels for search input', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInputs = screen.getAllByLabelText('Search');
      expect(searchInputs.length).toBeGreaterThan(0);
    });

    it('should have proper ARIA label for sign up button', () => {
      mockGetALMConfig.mockReturnValue({
        guest: true,
        accountId: 'test-account',
        baseUrl: 'https://test.example.com',
        locale: 'en-US',
      } as any);

      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const signUpButton = screen.getByLabelText('Sign Up');
      expect(signUpButton).toBeInTheDocument();
    });

    it('should have semantic HTML header element', () => {
      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const header = screen.getByRole('banner');
      expect(header.tagName).toBe('HEADER');
    });
  });

  describe('Edge Cases', () => {
    it('should handle navigateToCatalogPage not being available', () => {
      mockGetALMObject.mockReturnValue({
        navigateToCatalogPage: undefined,
        handleLogIn: mockHandleLogIn,
      } as any);

      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      const form = searchInput.closest('form') as HTMLFormElement;

      fireEvent.change(searchInput, { target: { value: 'Test' } });

      // Should not throw error
      expect(() => fireEvent.submit(form)).not.toThrow();
    });

    it('should handle getALMObject returning null', () => {
      mockGetALMObject.mockReturnValue(null as any);

      renderWithIntl(<ALMHeader accountJson={mockAccountJson} />);
      const searchInput = screen.getByPlaceholderText('Search');
      const form = searchInput.closest('form') as HTMLFormElement;

      // Should not throw error
      expect(() => fireEvent.submit(form)).not.toThrow();
    });
  });
});
