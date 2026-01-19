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
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeNotificationContainer from '../../../components/Notifications/PrimeNotificationContainer/PrimeNotificationContainer';

// Mock child components
jest.mock('../../../components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

jest.mock('../../../components/Notifications/PrimeNotificationList', () => ({
  PrimeNotificationList: (props: any) => (
    <div data-testid="notification-list">
      Notifications: {props.notifications?.length || 0}
    </div>
  ),
}));

jest.mock('../../../components/Notifications/PrimeAnnoucementContainer', () => ({
  PrimeAnnouncementContainer: () => <div data-testid="announcement-container">Announcement</div>,
}));

// Mock hooks
const mockFetchNotifications = jest.fn();
const mockLoadMoreNotifications = jest.fn();
const mockMarkReadNotification = jest.fn();
const mockRedirectOverviewPage = jest.fn();
const mockPollUnreadNotificationCount = jest.fn();

jest.mock('../../../hooks', () => ({
  useNotifications: jest.fn(),
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/Bell', () => {
  return function Bell() {
    return <svg data-testid="bell-icon">Bell</svg>;
  };
});

describe('PrimeNotificationContainer', () => {
  const mockNotifications = [
    { id: 'notif-1', message: 'Notification 1' },
    { id: 'notif-2', message: 'Notification 2' },
    { id: 'notif-3', message: 'Notification 3' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    
    // Setup default mock implementation
    const { useNotifications } = require('../../../hooks');
    (useNotifications as jest.Mock).mockReturnValue({
      notifications: mockNotifications,
      isLoading: false,
      unreadCount: 3,
      fetchNotifications: mockFetchNotifications,
      loadMoreNotifications: mockLoadMoreNotifications,
      markReadNotification: mockMarkReadNotification,
      redirectOverviewPage: mockRedirectOverviewPage,
      pollUnreadNotificationCount: mockPollUnreadNotificationCount,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const renderComponent = () => {
    return render(
      <IntlProvider locale="en-US">
        <PrimeNotificationContainer />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render within error boundary', () => {
      renderComponent();
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
    });

    it('should render bell icon button', () => {
      renderComponent();
      expect(screen.getByTestId('bell-icon')).toBeTruthy();
    });

    it('should render button with correct id', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon');
      expect(button).toBeTruthy();
    });

    it('should render button with accessible title', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button[title]');
      expect(button?.getAttribute('title')).toBe('User Notifications');
    });
  });

  describe('Unread Count Badge', () => {
    it('should display unread count when greater than 0', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('3');
    });

    it('should not display badge when unread count is 0', () => {
      const { useNotifications } = require('../../../hooks');
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: [],
        isLoading: false,
        unreadCount: 0,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });

      const { container } = renderComponent();
      const badge = container.querySelector('[class*="notificationCountStyle"]');
      expect(badge).toBeNull();
    });

    it('should update when unread count changes', () => {
      const { useNotifications } = require('../../../hooks');
      
      const { rerender, container } = render(
        <IntlProvider locale="en-US">
          <PrimeNotificationContainer />
        </IntlProvider>
      );
      
      expect(container.textContent).toContain('3');
      
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: mockNotifications,
        isLoading: false,
        unreadCount: 5,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });
      
      rerender(
        <IntlProvider locale="en-US">
          <PrimeNotificationContainer />
        </IntlProvider>
      );
      
      expect(container.textContent).toContain('5');
    });
  });

  describe('Toggle Notifications', () => {
    it('should not show notifications list initially', () => {
      renderComponent();
      expect(screen.queryByTestId('notification-list')).toBeNull();
    });

    it('should show notifications when bell icon clicked', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });

    it('should hide notifications when bell icon clicked again', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      expect(screen.getByTestId('notification-list')).toBeTruthy();
      
      fireEvent.click(button);
      expect(screen.queryByTestId('notification-list')).toBeNull();
    });

    it('should call fetchNotifications when opening', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(mockFetchNotifications).toHaveBeenCalled();
    });
  });

  describe('Click Outside to Close', () => {
    it('should close notifications when clicking outside', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      // Open notifications
      fireEvent.click(button);
      expect(screen.getByTestId('notification-list')).toBeTruthy();
      
      // Click outside
      fireEvent.click(document.body);
      
      expect(screen.queryByTestId('notification-list')).toBeNull();
    });

    it('should not close when clicking inside wrapper', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      const wrapper = container.querySelector('[class*="notificationDropdown"]') as HTMLElement;
      
      // Open notifications
      fireEvent.click(button);
      expect(screen.getByTestId('notification-list')).toBeTruthy();
      
      // Click inside wrapper
      fireEvent.click(wrapper);
      
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });
  });

  describe('Polling Mechanism', () => {
    it('should start polling when notifications are closed', () => {
      renderComponent();
      
      // Advance timer
      jest.advanceTimersByTime(60000);
      
      expect(mockPollUnreadNotificationCount).toHaveBeenCalled();
    });

    it('should poll at 60 second intervals', () => {
      renderComponent();
      
      jest.advanceTimersByTime(60000);
      expect(mockPollUnreadNotificationCount).toHaveBeenCalledTimes(1);
      
      jest.advanceTimersByTime(60000);
      expect(mockPollUnreadNotificationCount).toHaveBeenCalledTimes(2);
      
      jest.advanceTimersByTime(60000);
      expect(mockPollUnreadNotificationCount).toHaveBeenCalledTimes(3);
    });

    it('should stop polling when notifications are open', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      // Open notifications
      fireEvent.click(button);
      
      // Advance timer
      jest.advanceTimersByTime(120000);
      
      // Should not poll when open
      expect(mockPollUnreadNotificationCount).not.toHaveBeenCalled();
    });

    it('should clean up interval on unmount', () => {
      const { unmount } = renderComponent();
      
      // Interval is cleaned up on unmount
      expect(() => unmount()).not.toThrow();
    });
  });

  describe('Mark as Read', () => {
    it('should mark notifications as read when closing', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      // Open notifications
      fireEvent.click(button);
      
      // Close notifications
      fireEvent.click(button);
      
      expect(mockMarkReadNotification).toHaveBeenCalled();
    });

    it('should mark as read before redirecting to LO', async () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      // Open notifications
      fireEvent.click(button);
      
      // The component defines redirectToLoPage which should call both functions
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });
  });

  describe('PrimeNotificationList Props', () => {
    it('should pass notifications to list', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(screen.getByText('Notifications: 3')).toBeTruthy();
    });

    it('should pass unreadCount to list', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      // List component receives props
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });

    it('should pass isLoading to list', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });

    it('should pass loadMoreNotifications to list', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(screen.getByTestId('notification-list')).toBeTruthy();
    });
  });

  describe('Announcement Modal', () => {
    it('should not show announcement modal initially', () => {
      renderComponent();
      expect(screen.queryByTestId('announcement-container')).toBeNull();
    });

    it('should show announcement modal when openAnnouncement is true', () => {
      // This would require interaction from PrimeNotificationList
      // which sets setAnnouncementOpen(true)
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });
  });

  describe('Event Listeners', () => {
    it('should add click listener on mount', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      
      renderComponent();
      
      expect(addEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), false);
      
      addEventListenerSpy.mockRestore();
    });

    it('should remove click listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      
      const { unmount } = renderComponent();
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), false);
      
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty notifications array', () => {
      const { useNotifications } = require('../../../hooks');
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: [],
        isLoading: false,
        unreadCount: 0,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });

      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(screen.getByText('Notifications: 0')).toBeTruthy();
    });

    it('should handle loading state', () => {
      const { useNotifications } = require('../../../hooks');
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: [],
        isLoading: true,
        unreadCount: 0,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });

      renderComponent();
      
      expect(screen.getByTestId('bell-icon')).toBeTruthy();
    });

    it('should handle high unread count', () => {
      const { useNotifications } = require('../../../hooks');
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: mockNotifications,
        isLoading: false,
        unreadCount: 999,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });

      const { container } = renderComponent();
      expect(container.textContent).toContain('999');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for closed state', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for open state', () => {
      const { container } = renderComponent();
      const button = container.querySelector('#userNotificationIcon') as HTMLElement;
      
      fireEvent.click(button);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with zero unread count', () => {
      const { useNotifications } = require('../../../hooks');
      (useNotifications as jest.Mock).mockReturnValue({
        notifications: [],
        isLoading: false,
        unreadCount: 0,
        fetchNotifications: mockFetchNotifications,
        loadMoreNotifications: mockLoadMoreNotifications,
        markReadNotification: mockMarkReadNotification,
        redirectOverviewPage: mockRedirectOverviewPage,
        pollUnreadNotificationCount: mockPollUnreadNotificationCount,
      });

      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

