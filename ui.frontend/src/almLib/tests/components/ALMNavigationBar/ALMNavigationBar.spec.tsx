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
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import ALMNavigationBar from '../../../components/NavigationBar/ALMNavigationBar';

// Mock dependencies
jest.mock('../../../utils/constants', () => ({
  HOME: 'home',
  CATALOG: 'catalog',
}));

const mockGetRegistrationsURLs = jest.fn();
jest.mock('../../../utils/global', () => ({
  getRegistrationsURLs: (config: any, domain: any) => mockGetRegistrationsURLs(config, domain),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'alm.text.catalog': 'Catalog',
    };
    return translations[key] || key;
  },
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/ShowMenu', () => {
  return function ShowMenu() {
    return <svg data-testid="show-menu-icon">ShowMenu</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/Close', () => {
  return function Close() {
    return <svg data-testid="close-icon">Close</svg>;
  };
});

describe('ALMNavigationBar', () => {
  const defaultMessages = {
    'alm.text.home': 'Home',
    'alm.text.signUp': 'Sign Up',
    'alm.text.signIn': 'Sign In',
  };

  const defaultAccountJson = {
    accountData: JSON.stringify({
      data: {
        attributes: {
          name: 'Test Company',
          logoUrl: 'https://example.com/logo.png',
          logoStyling: 'LOGO_NAME',
        },
      },
    }),
    accountConfig: { config: 'test' },
    almDomain: 'https://example.learningmanager.adobe.com',
  };

  const defaultProps = {
    accountJson: defaultAccountJson,
    homeLink: '/home',
    catalogLink: '/catalog',
  };

  const renderWithProviders = (
    component: React.ReactElement,
    { route = '/' } = {}
  ) => {
    return render(
      <MemoryRouter initialEntries={[route]}>
        <IntlProvider locale="en" messages={defaultMessages}>
          {component}
        </IntlProvider>
      </MemoryRouter>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetRegistrationsURLs.mockReturnValue({
      signUpURL: 'https://example.com/signup',
      signInURL: 'https://example.com/signin',
    });

    // Mock getElementById for active tab functionality
    Object.defineProperty(document, 'getElementById', {
      writable: true,
      value: jest.fn((id: string) => {
        const element = document.createElement('div');
        element.id = id;
        element.style.borderBottom = 'none';
        return element;
      }),
    });
  });

  describe('Basic Rendering', () => {
    it('should render navigation bar', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.header')).toBeTruthy();
      expect(container.querySelector('.navbar')).toBeTruthy();
    });

    it('should render company logo', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const logo = screen.getByAltText('https://example.com/logo.png');
      expect(logo).toBeTruthy();
      expect(logo.getAttribute('src')).toBe('https://example.com/logo.png');
    });

    it('should render company name', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should render home button', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const homeButtons = screen.getAllByText('Home');
      expect(homeButtons.length).toBeGreaterThan(0);
    });

    it('should render catalog button', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const catalogButtons = screen.getAllByText('Catalog');
      expect(catalogButtons.length).toBeGreaterThan(0);
    });

    it('should render sign up button', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const signUpButtons = screen.getAllByText('Sign Up');
      expect(signUpButtons.length).toBeGreaterThan(0);
    });

    it('should render sign in button', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const signInButtons = screen.getAllByText('Sign In');
      expect(signInButtons.length).toBeGreaterThan(0);
    });
  });

  describe('Logo Styling', () => {
    it('should show logo when logoStyling contains LOGO', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const logo = screen.getByAltText('https://example.com/logo.png');
      expect(logo).toBeTruthy();
    });

    it('should show company name when logoStyling contains NAME', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(screen.getByText('Test Company')).toBeTruthy();
    });

    it('should hide logo when logoStyling does not contain LOGO', () => {
      const propsWithoutLogo = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {
                name: 'Test Company',
                logoUrl: 'https://example.com/logo.png',
                logoStyling: 'NAME',
              },
            },
          }),
        },
      };
      
      const { container } = renderWithProviders(<ALMNavigationBar {...propsWithoutLogo} />);
      
      expect(container.querySelector('.companyLogo')).toBeNull();
    });

    it('should hide company name when logoStyling does not contain NAME', () => {
      const propsWithoutName = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {
                name: 'Test Company',
                logoUrl: 'https://example.com/logo.png',
                logoStyling: 'LOGO',
              },
            },
          }),
        },
      };
      
      renderWithProviders(<ALMNavigationBar {...propsWithoutName} />);
      
      expect(screen.queryByText('Test Company')).toBeNull();
    });

    it('should default to showing both logo and name when logoStyling is missing', () => {
      const propsWithoutStyling = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {
                name: 'Test Company',
                logoUrl: 'https://example.com/logo.png',
              },
            },
          }),
        },
      };
      
      renderWithProviders(<ALMNavigationBar {...propsWithoutStyling} />);
      
      expect(screen.getByText('Test Company')).toBeTruthy();
      expect(screen.getByAltText('https://example.com/logo.png')).toBeTruthy();
    });
  });

  describe('Navigation Links', () => {
    it('should have correct href for home link', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const homeLink = container.querySelector('#home');
      expect(homeLink?.getAttribute('href')).toBe('/home');
    });

    it('should have correct href for catalog link', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const catalogLink = container.querySelector('#catalog');
      expect(catalogLink?.getAttribute('href')).toBe('/catalog');
    });

    it('should have correct href for sign up button', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const signUpButtons = container.querySelectorAll('.signUpButton');
      expect(signUpButtons[0]?.getAttribute('href')).toBe('https://example.com/signup');
    });

    it('should have correct href for sign in button', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const signInButtons = container.querySelectorAll('.signInButton');
      expect(signInButtons[0]?.getAttribute('href')).toBe('https://example.com/signin');
    });
  });

  describe('Registration URLs', () => {
    it('should call getRegistrationsURLs with correct parameters', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(mockGetRegistrationsURLs).toHaveBeenCalledWith(
        { config: 'test' },
        'https://example.learningmanager.adobe.com'
      );
    });

    it('should use registration URLs from getRegistrationsURLs', () => {
      mockGetRegistrationsURLs.mockReturnValue({
        signUpURL: 'https://custom.com/signup',
        signInURL: 'https://custom.com/signin',
      });
      
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const signUpButtons = container.querySelectorAll('.signUpButton');
      const signInButtons = container.querySelectorAll('.signInButton');
      
      expect(signUpButtons[0]?.getAttribute('href')).toBe('https://custom.com/signup');
      expect(signInButtons[0]?.getAttribute('href')).toBe('https://custom.com/signin');
    });
  });

  describe('Mobile Menu', () => {
    it('should initially hide mobile menu', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.mobileMenu')).toBeNull();
    });

    it('should show mobile menu icon', () => {
      renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(screen.getByTestId('show-menu-icon')).toBeTruthy();
    });

    it('should toggle mobile menu on icon click', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      expect(menuIcon).toBeTruthy();
      
      fireEvent.click(menuIcon!);
      
      expect(container.querySelector('.mobileMenu')).toBeTruthy();
    });

    it('should show close icon in mobile menu', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      expect(screen.getByTestId('close-icon')).toBeTruthy();
    });

    it('should close mobile menu on close button click', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      expect(container.querySelector('.mobileMenu')).toBeTruthy();
      
      const closeButton = container.querySelector('.closeMenuButton');
      fireEvent.click(closeButton!);
      
      expect(container.querySelector('.mobileMenu')).toBeNull();
    });

    it('should close mobile menu on menu option click', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      const mobileMenuOptions = container.querySelectorAll('.mobileMenuOption');
      fireEvent.click(mobileMenuOptions[0]);
      
      expect(container.querySelector('.mobileMenu')).toBeNull();
    });

    it('should render all menu options in mobile menu', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      const mobileMenuOptions = container.querySelectorAll('.mobileMenuOption');
      expect(mobileMenuOptions.length).toBe(4); // Home, Catalog, Sign Up, Sign In
    });

    it('should render separators in mobile menu', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      const separators = container.querySelectorAll('.primeVerticalSeparator');
      expect(separators.length).toBeGreaterThan(0);
    });
  });

  describe('CSS Classes', () => {
    it('should apply header class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.header')).toBeTruthy();
    });

    it('should apply navbarFixed class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.navbarFixed')).toBeTruthy();
    });

    it('should apply navbar class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.navbar')).toBeTruthy();
    });

    it('should apply companyLogo class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.companyLogo')).toBeTruthy();
    });

    it('should apply companyName class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.companyName')).toBeTruthy();
    });

    it('should apply headerMenu class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.headerMenu')).toBeTruthy();
    });

    it('should apply homeButton class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.homeButton')).toBeTruthy();
    });

    it('should apply catalogButton class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.catalogButton')).toBeTruthy();
    });

    it('should apply actionMenu class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.actionMenu')).toBeTruthy();
    });

    it('should apply signUpButton class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.signUpButton')).toBeTruthy();
    });

    it('should apply signInButton class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.signInButton')).toBeTruthy();
    });

    it('should apply mobileMenuIcon class', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.querySelector('.mobileMenuIcon')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing logoUrl', () => {
      const propsWithoutLogo = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {
                name: 'Test Company',
                logoUrl: '',
              },
            },
          }),
        },
      };
      
      const { container } = renderWithProviders(<ALMNavigationBar {...propsWithoutLogo} />);
      
      const logo = container.querySelector('.companyLogo');
      expect(logo?.getAttribute('src')).toBe('');
    });

    it('should handle missing company name', () => {
      const propsWithoutName = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {
                name: '',
                logoUrl: 'https://example.com/logo.png',
              },
            },
          }),
        },
      };
      
      const { container } = renderWithProviders(<ALMNavigationBar {...propsWithoutName} />);
      
      const companyName = container.querySelector('.companyName');
      expect(companyName?.textContent).toBe('');
    });

    it('should handle undefined account attributes', () => {
      const propsWithoutAttributes = {
        ...defaultProps,
        accountJson: {
          ...defaultAccountJson,
          accountData: JSON.stringify({
            data: {
              attributes: {},
            },
          }),
        },
      };
      
      const { container } = renderWithProviders(<ALMNavigationBar {...propsWithoutAttributes} />);
      
      // Component should still render even with empty attributes
      expect(container.querySelector('.navbar')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with default props', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with mobile menu open', () => {
      const { container } = renderWithProviders(<ALMNavigationBar {...defaultProps} />);
      
      const menuIcon = container.querySelector('.mobileMenuIcon');
      fireEvent.click(menuIcon!);
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

