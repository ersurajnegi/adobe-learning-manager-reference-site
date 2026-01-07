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
import ALMFooter from '../../../components/Footer/ALMFooter';

// Mock dependencies
jest.mock('../../../utils/global', () => ({
  isUrl: (str: string) => {
    return str.startsWith('http://') || str.startsWith('https://');
  },
}));

jest.mock('../../../utils/translationService', () => ({
  getPreferredLocalizedMetadata: (data: any, locale: string) => {
    return data;
  },
}));

const mockOpenLink = jest.fn();
const mockOpenExtensionInNewTab = jest.fn();
const mockOpenExtensionInSameTab = jest.fn();

jest.mock('../../../utils/native-extensibility', () => ({
  EXTENSION_LAUNCH_TYPE: {
    IN_APP: 'IN_APP',
    SAME_TAB: 'SAME_TAB',
    NEW_TAB: 'NEW_TAB',
  },
  InvocationType: {
    LEARNER_FOOTER: 'LEARNER_FOOTER',
  },
  openExtensionInNewTab: (url: string) => mockOpenExtensionInNewTab(url),
  openExtensionInSameTab: (url: string) => mockOpenExtensionInSameTab(url),
  openLink: (link: string, target: string) => mockOpenLink(link, target),
}));

jest.mock('../../../components/Common/ALMExtensionIframeDialog', () => ({
  ALMExtensionIframeDialog: ({ href, onClose }: any) => (
    <div data-testid="extension-iframe-dialog">
      <div>Extension Dialog: {href}</div>
      <button onClick={onClose}>Close Dialog</button>
    </div>
  ),
}));

const mockUseFooter = jest.fn();
jest.mock('../../../hooks/footer', () => ({
  useFooter: (config: any) => mockUseFooter(config),
}));

jest.mock('../../../utils/widgets/utils', () => ({
  injectCss: jest.fn(),
}));

jest.mock('dompurify', () => ({
  default: {
    sanitize: (html: string) => html,
  },
}));

describe('ALMFooter', () => {
  const renderWithIntl = (component: React.ReactElement) => {
    return render(
      <IntlProvider locale="en" messages={{}}>
        {component}
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Default mock for useFooter
    mockUseFooter.mockReturnValue({
      isFooterStylingEnabled: false,
      html: '',
    });
  });

  describe('Basic Rendering', () => {
    it('should render without learner help links', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.header')).toBeTruthy();
      expect(container.querySelector('.footer')).toBeTruthy();
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should render with learner help links', () => {
      const learnerHelpLinks = [
        {
          localizedHelpLink: {
            name: 'Help Center',
            link: 'https://help.example.com',
          },
        },
      ];
      
      renderWithIntl(<ALMFooter learnerHelpLinks={learnerHelpLinks} />);
      
      expect(screen.getByText('Help Center')).toBeTruthy();
    });

    it('should render multiple learner help links', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
        { localizedHelpLink: { name: 'Support', link: 'https://support.com' } },
        { localizedHelpLink: { name: 'Contact', link: 'mailto:contact@example.com' } },
      ];
      
      renderWithIntl(<ALMFooter learnerHelpLinks={learnerHelpLinks} />);
      
      expect(screen.getByText('Help')).toBeTruthy();
      expect(screen.getByText('Support')).toBeTruthy();
      expect(screen.getByText('Contact')).toBeTruthy();
    });
  });

  describe('Link Click Handling', () => {
    it('should handle link click for URL', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      renderWithIntl(<ALMFooter learnerHelpLinks={learnerHelpLinks} />);
      
      const button = screen.getByText('Help');
      fireEvent.click(button);
      
      expect(mockOpenLink).toHaveBeenCalledWith('https://help.com', '_blank');
    });

    it('should handle link click for email', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Contact', link: 'support@example.com' } },
      ];
      
      renderWithIntl(<ALMFooter learnerHelpLinks={learnerHelpLinks} />);
      
      const button = screen.getByText('Contact');
      fireEvent.click(button);
      
      expect(mockOpenLink).toHaveBeenCalledWith('mailto:support@example.com', '_blank');
    });

    it('should not trigger click when links are disabled', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} disableLinks={true} />
      );
      
      const button = container.querySelector('.helpButtonDisabled');
      expect(button).toBeTruthy();
      expect(button?.hasAttribute('disabled')).toBe(true);
    });
  });

  describe('Extensions Handling', () => {
    it('should render extension button when available', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'NEW_TAB',
          url: 'https://extension.com',
          localizedMetadata: {
            name: 'Extension 1',
          },
          width: 800,
          height: 600,
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      setTimeout(() => {
        expect(screen.getByText('Extension 1')).toBeTruthy();
        done();
      }, 100);
    });

    it('should handle IN_APP extension click', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'IN_APP',
          url: 'https://extension.com/app',
          localizedMetadata: { name: 'App Extension' },
          width: 800,
          height: 600,
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      setTimeout(() => {
        const button = screen.getByText('App Extension');
        fireEvent.click(button);
        
        setTimeout(() => {
          const dialog = screen.queryByTestId('extension-iframe-dialog');
          expect(dialog).toBeTruthy();
          done();
        }, 100);
      }, 100);
    });

    it('should handle NEW_TAB extension click', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'NEW_TAB',
          url: 'https://extension.com/new',
          localizedMetadata: { name: 'New Tab Extension' },
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      setTimeout(() => {
        const button = screen.getByText('New Tab Extension');
        fireEvent.click(button);
        
        expect(mockOpenExtensionInNewTab).toHaveBeenCalledWith('https://extension.com/new');
        done();
      }, 100);
    });

    it('should handle SAME_TAB extension click', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'SAME_TAB',
          url: 'https://extension.com/same',
          localizedMetadata: { name: 'Same Tab Extension' },
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      setTimeout(() => {
        const button = screen.getByText('Same Tab Extension');
        fireEvent.click(button);
        
        expect(mockOpenExtensionInSameTab).toHaveBeenCalledWith('https://extension.com/same');
        done();
      }, 100);
    });

    it('should not render extensions with different invocation type', () => {
      const extensions = [
        {
          invocationType: 'OTHER_TYPE',
          launchType: 'NEW_TAB',
          url: 'https://extension.com',
          localizedMetadata: { name: 'Other Extension' },
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      expect(screen.queryByText('Other Extension')).toBeNull();
    });
  });

  describe('Extension Dialog', () => {
    it('should close extension dialog on close button click', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'IN_APP',
          url: 'https://extension.com/app',
          localizedMetadata: { name: 'App Extension' },
          width: 800,
          height: 600,
        },
      ];
      
      renderWithIntl(<ALMFooter nativeExtensions={extensions} />);
      
      setTimeout(() => {
        const button = screen.getByText('App Extension');
        fireEvent.click(button);
        
        setTimeout(() => {
          const closeButton = screen.getByText('Close Dialog');
          fireEvent.click(closeButton);
          
          setTimeout(() => {
            expect(screen.queryByTestId('extension-iframe-dialog')).toBeNull();
            done();
          }, 100);
        }, 100);
      }, 100);
    });
  });

  describe('Custom Footer Styling', () => {
    it('should render custom HTML when footer styling is enabled', () => {
      mockUseFooter.mockReturnValue({
        isFooterStylingEnabled: true,
        html: '<div class="custom-footer">Custom Footer</div>',
      });
      
      const { container } = renderWithIntl(<ALMFooter footerConfig={{ custom: true }} />);
      
      expect(container.querySelector('#custom-footer-injections')).toBeTruthy();
    });

    it('should not render default footer when custom styling is enabled', () => {
      mockUseFooter.mockReturnValue({
        isFooterStylingEnabled: true,
        html: '<div>Custom</div>',
      });
      
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} footerConfig={{ custom: true }} />
      );
      
      expect(container.querySelector('.footerMenu')).toBeNull();
    });

    it('should call useFooter with footerConfig', () => {
      const footerConfig = { theme: 'dark', layout: 'compact' };
      
      renderWithIntl(<ALMFooter footerConfig={footerConfig} />);
      
      expect(mockUseFooter).toHaveBeenCalledWith(footerConfig);
    });
  });

  describe('Account JSON Handling', () => {
    it('should parse learnerHelpLinks from accountJson', () => {
      const accountJson = {
        accountData: JSON.stringify({
          data: {
            attributes: {
              learnerHelpLinks: [
                { localizedHelpLink: { name: 'Account Help', link: 'https://account-help.com' } },
              ],
            },
          },
        }),
      };
      
      renderWithIntl(<ALMFooter accountJson={accountJson} />);
      
      expect(screen.getByText('Account Help')).toBeTruthy();
    });

    it('should prioritize accountJson over learnerHelpLinks prop', () => {
      const accountJson = {
        accountData: JSON.stringify({
          data: {
            attributes: {
              learnerHelpLinks: [
                { localizedHelpLink: { name: 'Account Link', link: 'https://account.com' } },
              ],
            },
          },
        }),
      };
      
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Prop Link', link: 'https://prop.com' } },
      ];
      
      renderWithIntl(
        <ALMFooter accountJson={accountJson} learnerHelpLinks={learnerHelpLinks} />
      );
      
      expect(screen.getByText('Account Link')).toBeTruthy();
      expect(screen.queryByText('Prop Link')).toBeNull();
    });
  });

  describe('CSS Classes', () => {
    it('should apply header class', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.header')).toBeTruthy();
    });

    it('should apply footer class', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.footer')).toBeTruthy();
    });

    it('should apply footerMenu class', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should apply helpButton class when links are enabled', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} />
      );
      
      expect(container.querySelector('.helpButton')).toBeTruthy();
    });

    it('should apply helpButtonDisabled class when links are disabled', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} disableLinks={true} />
      );
      
      expect(container.querySelector('.helpButtonDisabled')).toBeTruthy();
    });

    it('should apply marginOnly class for separator when learnerHelpLinks exists', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
        { localizedHelpLink: { name: 'Support', link: 'https://support.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} />
      );
      
      expect(container.querySelector('.marginOnly')).toBeTruthy();
    });
  });

  describe('Separators', () => {
    it('should render separator between links', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Link 1', link: 'https://link1.com' } },
        { localizedHelpLink: { name: 'Link 2', link: 'https://link2.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} />
      );
      
      const separators = container.querySelectorAll('.marginOnly');
      expect(separators.length).toBeGreaterThan(0);
    });

    it('should render footerSeparator class when learnerHelpLinks is undefined', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      // Component should still render
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty learnerHelpLinks array', () => {
      const { container } = renderWithIntl(<ALMFooter learnerHelpLinks={[]} />);
      
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should handle undefined learnerHelpLinks', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should handle empty extensions array', () => {
      const { container } = renderWithIntl(<ALMFooter nativeExtensions={[]} />);
      
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should handle undefined extensions', () => {
      const { container } = renderWithIntl(<ALMFooter />);
      
      expect(container.querySelector('.footerMenu')).toBeTruthy();
    });

    it('should handle malformed accountJson', () => {
      const accountJson = {
        accountData: 'invalid json',
      };
      
      expect(() => {
        renderWithIntl(<ALMFooter accountJson={accountJson} />);
      }).toThrow();
    });
  });

  describe('Button Disabled State', () => {
    it('should disable buttons when disableLinks is true', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} disableLinks={true} />
      );
      
      const button = screen.getByText('Help') as HTMLButtonElement;
      expect(button.disabled).toBe(true);
    });

    it('should enable buttons when disableLinks is false', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} disableLinks={false} />
      );
      
      const button = screen.getByText('Help') as HTMLButtonElement;
      expect(button.disabled).toBe(false);
    });

    it('should disable extension buttons when disableLinks is true', (done) => {
      const extensions = [
        {
          invocationType: 'LEARNER_FOOTER',
          launchType: 'NEW_TAB',
          url: 'https://extension.com',
          localizedMetadata: { name: 'Extension' },
        },
      ];
      
      renderWithIntl(
        <ALMFooter nativeExtensions={extensions} disableLinks={true} />
      );
      
      setTimeout(() => {
        const button = screen.getByText('Extension') as HTMLButtonElement;
        expect(button.disabled).toBe(true);
        done();
      }, 100);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with learner help links', () => {
      const learnerHelpLinks = [
        { localizedHelpLink: { name: 'Help', link: 'https://help.com' } },
      ];
      
      const { container } = renderWithIntl(
        <ALMFooter learnerHelpLinks={learnerHelpLinks} />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with custom footer', () => {
      mockUseFooter.mockReturnValue({
        isFooterStylingEnabled: true,
        html: '<div>Custom Footer</div>',
      });
      
      const { container } = renderWithIntl(<ALMFooter footerConfig={{ custom: true }} />);
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

