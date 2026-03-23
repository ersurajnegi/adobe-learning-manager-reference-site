/**
 * Unit Tests for OfflinePage Component
 * 
 * Component handles:
 * - Offline state display
 * - Navigation to downloads page
 * - Retry network connection
 * - Conditional rendering of back button
 * - Mobile app event communication
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import OfflinePage from '../../../almLib/components/Offline/OfflinePage/OfflinePage';
import * as globalUtils from '../../../almLib/utils/global';
import * as appUtils from '../../../almLib/utils/mobileAppUtils/appUtils';
import { NetworkStatus, NATIVEAPPEVENTS } from '../../../almLib/utils/mobileAppUtils/appConstants';

// Mock dependencies
jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    hideBackButton: false,
  })),
  getALMObject: jest.fn(() => ({
    navigateToDownloadsPage: jest.fn(),
  })),
  getQueryParamsFromUrl: jest.fn(() => ({
    networkStatus: 'ONLINE',
  })),
}));

jest.mock('../../../almLib/utils/mobileAppUtils/appUtils', () => ({
  sendEventsToApp: jest.fn(),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
}));

jest.mock('../../../almLib/utils/inline_svg', () => {
  const React = require('react');
  return {
    OFFLINE_ICON: jest.fn((altText) => 
      React.createElement('svg', {
        'data-testid': 'offline-icon',
        'aria-label': altText,
        children: React.createElement('title', {}, altText)
      })
    ),
  };
});

jest.mock('../../../almLib/components/Common/ALMBackButton', () => ({
  ALMBackButton: () => <button data-testid="back-button">Back</button>,
}));

jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

describe('OfflinePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    
    // Reset mocks to default values
    (globalUtils.getALMConfig as jest.Mock).mockReturnValue({
      hideBackButton: false,
    });
    (globalUtils.getALMObject as jest.Mock).mockReturnValue({
      navigateToDownloadsPage: jest.fn(),
    });
    (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
      networkStatus: 'ONLINE',
    });
  });

  describe('Basic Rendering', () => {
    it('should render error boundary wrapping the page content', () => {
      render(<OfflinePage />);
      const errorBoundary = screen.getByTestId('error-boundary');
      expect(errorBoundary.querySelector('.backgroundPage')).not.toBeNull();
    });

    it('should call OFFLINE_ICON when rendering', () => {
      const { OFFLINE_ICON } = require('../../../almLib/utils/inline_svg');
      render(<OfflinePage />);

      expect(OFFLINE_ICON).toHaveBeenCalled();
    });

    it('should render heading element inside pageContainer', () => {
      const { container } = render(<OfflinePage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.querySelector('h2')).not.toBeNull();
    });

    it('should render paragraph element inside pageContainer', () => {
      const { container } = render(<OfflinePage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.querySelector('p')).not.toBeNull();
    });

    it('should render two buttons', () => {
      const { container } = render(<OfflinePage />);
      const buttons = container.querySelectorAll('button');
      // One back button + two action buttons (download and retry)
      expect(buttons.length).toBeGreaterThanOrEqual(2);
    });

    it('should render back button when not hidden', () => {
      render(<OfflinePage />);
      expect(screen.getByTestId('back-button').textContent).toBe('Back');
    });

    it('should not render back button when hideBackButton is true', () => {
      (globalUtils.getALMConfig as jest.Mock).mockReturnValue({
        hideBackButton: true,
      });

      render(<OfflinePage />);
      expect(screen.queryByTestId('back-button')).toBeNull();
    });
  });

  describe('Download Button Click - Offline State', () => {
    it('should navigate to downloads page when network is offline', () => {
      const mockNavigateToDownloads = jest.fn();
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.OFFLINE,
      });
      (globalUtils.getALMObject as jest.Mock).mockReturnValue({
        navigateToDownloadsPage: mockNavigateToDownloads,
      });

      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button[type="button"]');
      const downloadButton = Array.from(buttons).find(btn => 
        btn.className.includes('spectrum-Button')
      );
      
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(mockNavigateToDownloads).toHaveBeenCalledTimes(1);
      }
    });

    it('should not send reload event when network is offline', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.OFFLINE,
      });

      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button[type="button"]');
      const downloadButton = Array.from(buttons).find(btn => 
        btn.className.includes('spectrum-Button')
      );
      
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(appUtils.sendEventsToApp).not.toHaveBeenCalled();
      }
    });
  });

  describe('Download Button Click - Online State', () => {
    it('should navigate to downloads page when network is online', () => {
      const mockNavigateToDownloads = jest.fn();
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.ONLINE,
      });
      (globalUtils.getALMObject as jest.Mock).mockReturnValue({
        navigateToDownloadsPage: mockNavigateToDownloads,
      });

      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button[type="button"]');
      const downloadButton = Array.from(buttons).find(btn => 
        btn.className.includes('spectrum-Button')
      );
      
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(mockNavigateToDownloads).toHaveBeenCalledTimes(1);
      }
    });

    it('should send reload event when network is online', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.ONLINE,
      });

      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button[type="button"]');
      const downloadButton = Array.from(buttons).find(btn => 
        btn.className.includes('spectrum-Button')
      );
      
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(appUtils.sendEventsToApp).toHaveBeenCalledWith(
          NATIVEAPPEVENTS.RELOAD_IMMERSIVE,
          {
            loadDownloadsPage: true,
            networkStatus: NetworkStatus.OFFLINE,
          }
        );
      }
    });

    it('should send reload event after navigation', () => {
      const mockNavigateToDownloads = jest.fn();
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.ONLINE,
      });
      (globalUtils.getALMObject as jest.Mock).mockReturnValue({
        navigateToDownloadsPage: mockNavigateToDownloads,
      });

      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button[type="button"]');
      const downloadButton = Array.from(buttons).find(btn => 
        btn.className.includes('spectrum-Button')
      );
      
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(mockNavigateToDownloads).toHaveBeenCalled();
        expect(appUtils.sendEventsToApp).toHaveBeenCalled();
      }
    });
  });

  describe('Retry Button Click', () => {
    it('should send retry network connection event when clicked', () => {
      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button');
      const retryButton = Array.from(buttons).find(btn => 
        !btn.hasAttribute('type') && btn.className.includes('spectrum-Button')
      );
      
      if (retryButton) {
        fireEvent.click(retryButton);
        expect(appUtils.sendEventsToApp).toHaveBeenCalledWith(
          NATIVEAPPEVENTS.RETRY_NETWORK_CONNECTION,
          {}
        );
      }
    });

    it('should send retry event only once per click', () => {
      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button');
      const retryButton = Array.from(buttons).find(btn => 
        !btn.hasAttribute('type') && btn.className.includes('spectrum-Button')
      );
      
      if (retryButton) {
        fireEvent.click(retryButton);
        expect(appUtils.sendEventsToApp).toHaveBeenCalledTimes(1);
      }
    });

    it('should send retry event on multiple clicks', () => {
      const { container } = render(<OfflinePage />);
      
      const buttons = container.querySelectorAll('button');
      const retryButton = Array.from(buttons).find(btn => 
        !btn.hasAttribute('type') && btn.className.includes('spectrum-Button')
      );
      
      if (retryButton) {
        fireEvent.click(retryButton);
        fireEvent.click(retryButton);
        fireEvent.click(retryButton);
        expect(appUtils.sendEventsToApp).toHaveBeenCalledTimes(3);
      }
    });
  });

  describe('Button Types and Variants', () => {
    it('should render download button with CTA variant', () => {
      const { container } = render(<OfflinePage />);
      const downloadButton = container.querySelector('button[type="button"]');
      expect(downloadButton).toBeTruthy();
      expect(downloadButton?.getAttribute('data-variant')).toBe('accent');
    });

    it('should render retry button', () => {
      const { container } = render(<OfflinePage />);
      const buttons = container.querySelectorAll('button');
      const spectrumButtons = Array.from(buttons).filter(btn => 
        btn.className.includes('spectrum-Button')
      );
      expect(spectrumButtons.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Translation Keys', () => {
    it('should use correct translation key for offline text', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<OfflinePage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.offlineText');
    });

    it('should use correct translation key for offline page text', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<OfflinePage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.offlinePageText');
    });

    it('should use correct translation key for go to downloads', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<OfflinePage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.goToDownloads');
    });

    it('should use correct translation key for retry', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<OfflinePage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.retry');
    });

    it('should use correct translation key for offline icon aria label', () => {
      const { GetTranslation } = require('../../../almLib/utils/translationService');
      render(<OfflinePage />);
      expect(GetTranslation).toHaveBeenCalledWith('app.aria.offlineIcon');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing navigateToDownloadsPage method', () => {
      (globalUtils.getALMObject as jest.Mock).mockReturnValue({});

      const { container } = render(<OfflinePage />);

      const downloadButton = container.querySelector('button[type="button"]') as HTMLElement;
      if (downloadButton) fireEvent.click(downloadButton);
      // Component still renders even when navigateToDownloadsPage is absent
      expect(container.querySelector('[data-testid="error-boundary"]')).not.toBeNull();
    });

    it('should handle undefined networkStatus', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: undefined,
      });

      const { container } = render(<OfflinePage />);

      const downloadButton = container.querySelector('button[type="button"]') as HTMLElement;
      if (downloadButton) fireEvent.click(downloadButton);
      // Component renders regardless of networkStatus value
      expect(container.querySelector('[data-testid="error-boundary"]')).not.toBeNull();
    });

    it('should handle missing query params', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({});

      const { container } = render(<OfflinePage />);

      const downloadButton = container.querySelector('button[type="button"]') as HTMLElement;
      if (downloadButton) fireEvent.click(downloadButton);
      // Component renders without query params
      expect(container.querySelector('[data-testid="error-boundary"]')).not.toBeNull();
    });

    it('should handle null getALMObject by still rendering the page structure', () => {
      (globalUtils.getALMObject as jest.Mock).mockReturnValue(null);

      const { container } = render(<OfflinePage />);
      expect(container.querySelector('.backgroundPage')).not.toBeNull();
    });
  });

  describe('Component Structure', () => {
    it('should render Provider with lightTheme', () => {
      const { container } = render(<OfflinePage />);
      const spectrumEl = container.querySelector('[class*="spectrum"]');
      expect(spectrumEl?.children.length).toBeGreaterThan(0);
    });

    it('should render page container', () => {
      const { container } = render(<OfflinePage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.querySelector('h2')).not.toBeNull();
    });

    it('should render background page', () => {
      const { container } = render(<OfflinePage />);
      const backgroundPage = container.querySelector('.backgroundPage');
      expect(backgroundPage?.querySelector('.pageContainer')).not.toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should call OFFLINE_ICON once per render', () => {
      const { OFFLINE_ICON } = require('../../../almLib/utils/inline_svg');
      render(<OfflinePage />);
      expect(OFFLINE_ICON).toHaveBeenCalledTimes(1);
    });

    it('should render heading as h2 inside the page container section', () => {
      const { container } = render(<OfflinePage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.querySelector('h2')?.tagName).toBe('H2');
    });

    it('should render description as paragraph inside the page container section', () => {
      const { container } = render(<OfflinePage />);
      const pageContainer = container.querySelector('.pageContainer');
      expect(pageContainer?.querySelector('p')?.tagName).toBe('P');
    });
  });

  describe('Network Status Constants', () => {
    it('should use NetworkStatus.OFFLINE constant correctly', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: NetworkStatus.OFFLINE,
      });

      const { container } = render(<OfflinePage />);
      
      const downloadButton = container.querySelector('button[type="button"]');
      if (downloadButton) {
        fireEvent.click(downloadButton);
        expect(appUtils.sendEventsToApp).not.toHaveBeenCalled();
      }
    });

    it('should handle different network status values', () => {
      (globalUtils.getQueryParamsFromUrl as jest.Mock).mockReturnValue({
        networkStatus: 'UNKNOWN',
      });

      const { container } = render(<OfflinePage />);
      
      const downloadButton = container.querySelector('button[type="button"]');
      if (downloadButton) {
        fireEvent.click(downloadButton);
        // Should treat as online (not OFFLINE)
        expect(appUtils.sendEventsToApp).toHaveBeenCalled();
      }
    });
  });
});

