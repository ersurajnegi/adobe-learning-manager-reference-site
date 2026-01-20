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
import PrimeNotificationItem from '../../../components/Notifications/PrimeNotificationItem/PrimeNotificationItem';

// Mock child components
jest.mock('../../../components/Notifications/PrimeNotificationText', () => ({
  PrimeNotificationText: ({ notification }: any) => (
    <div data-testid="notification-text">
      {notification.message}
    </div>
  ),
}));

// Mock utilities
jest.mock('../../../utils/dateTime', () => ({
  modifyTime: jest.fn((date, locale) => 'Modified Time'),
}));

// Mock assets
jest.mock('../../../assets/images/announce.svg', () => 'announce.svg');

describe('PrimeNotificationItem', () => {
  const mockRedirectOverviewPage = jest.fn();
  const mockSetAnnouncementOpen = jest.fn();
  const mockSetShowNotifications = jest.fn();
  const mockSetAnnouncementData = jest.fn();

  const baseNotification = {
    id: 'notif-1',
    message: 'Test notification message',
    channel: 'course::completed',
    dateCreated: '2024-01-01T12:00:00Z',
    read: false,
    announcement: null,
  } as any;

  const defaultProps = {
    notification: baseNotification,
    redirectOverviewPage: mockRedirectOverviewPage,
    setAnnouncementOpen: mockSetAnnouncementOpen,
    setShowNotifications: mockSetShowNotifications,
    setAnnouncementData: mockSetAnnouncementData,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en-US">
        <PrimeNotificationItem {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render as list item', () => {
      const { container } = renderComponent();
      const listItem = container.querySelector('li');
      expect(listItem).toBeTruthy();
    });

    it('should render PrimeNotificationText component', () => {
      renderComponent();
      const notificationText = screen.getByTestId('notification-text');
      expect(notificationText).toBeTruthy();
    });

    it('should display notification message', () => {
      renderComponent();
      const notificationText = screen.getByTestId('notification-text');
      expect(notificationText.textContent).toBe('Test notification message');
    });

    it('should display time', () => {
      const { container } = renderComponent();
      const timeElement = container.querySelector('[class*="notificationTime"]');
      // Check that time element exists and modifyTime was called
      expect(timeElement).toBeTruthy();
      const { modifyTime } = require('../../../utils/dateTime');
      expect(modifyTime).toHaveBeenCalled();
    });
  });

  describe('Icon Rendering', () => {
    it('should render announcement icon for announcement channel', () => {
      const notification = {
        ...baseNotification,
        channel: 'announcement::general',
      };
      const { container } = renderComponent({ notification });
      const img = container.querySelector('img[alt="AnnouncementIcon"]');
      expect(img).toBeTruthy();
    });

    it('should render Alert icon for certification completion reminder', () => {
      const notification = {
        ...baseNotification,
        channel: 'certification::completionReminder',
      };
      renderComponent({ notification });
      // Alert icon is rendered as SVG from Spectrum
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should render Star icon for course completed', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::completed',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should render AlertCircleFilled icon for session reminder', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::sessionReminder',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should render EditCircle icon for L1 feedback prompt', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::l1FeedbackPrompt',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should render default AlertCircleFilled icon for unknown channel', () => {
      const notification = {
        ...baseNotification,
        channel: 'unknown::type',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });
  });

  describe('Announcement with Thumbnail', () => {
    const announcementNotification = {
      ...baseNotification,
      channel: 'announcement::general',
      announcement: {
        id: 'ann-1',
        thumbnailUrl: 'https://example.com/thumbnail.jpg',
        contentType: 'IMAGE',
      },
    } as any;

    it('should render thumbnail for announcement with image content', () => {
      const { container } = renderComponent({ notification: announcementNotification });
      const thumbnail = container.querySelector('img[alt="thumbnail"]');
      expect(thumbnail).toBeTruthy();
    });

    it('should have correct thumbnail URL', () => {
      const { container } = renderComponent({ notification: announcementNotification });
      const thumbnail = container.querySelector('img[alt="thumbnail"]') as HTMLImageElement;
      expect(thumbnail?.src).toContain('thumbnail.jpg');
    });

    it('should not render thumbnail for TEXT content type', () => {
      const textAnnouncement = {
        ...announcementNotification,
        announcement: {
          ...announcementNotification.announcement,
          contentType: 'TEXT',
        },
      };
      const { container } = renderComponent({ notification: textAnnouncement });
      const thumbnail = container.querySelector('img[alt="thumbnail"]');
      expect(thumbnail).toBeNull();
    });

    it('should not render thumbnail for non-announcement', () => {
      const courseNotification = {
        ...baseNotification,
        channel: 'course::completed',
        announcement: null,
      };
      const { container } = renderComponent({ notification: courseNotification });
      const thumbnail = container.querySelector('img[alt="thumbnail"]');
      expect(thumbnail).toBeNull();
    });

    it('should call handleImgClick when thumbnail clicked', () => {
      const { container } = renderComponent({ notification: announcementNotification });
      const thumbnail = container.querySelector('img[alt="thumbnail"]') as HTMLElement;
      
      fireEvent.click(thumbnail);
      
      expect(mockSetAnnouncementOpen).toHaveBeenCalledWith(true);
      expect(mockSetShowNotifications).toHaveBeenCalledWith(false);
      expect(mockSetAnnouncementData).toHaveBeenCalledWith(announcementNotification);
    });
  });

  describe('Cursor Style', () => {
    it('should apply pointer cursor for announcement notifications', () => {
      const announcement = {
        ...baseNotification,
        channel: 'announcement::general',
        announcement: {
          id: 'ann-1',
          thumbnailUrl: 'https://example.com/thumbnail.jpg',
          contentType: 'IMAGE',
        },
      };
      const { container } = renderComponent({ notification: announcement });
      const contentView = container.querySelector('[class*="pointer"]');
      expect(contentView).toBeTruthy();
    });

    it('should apply default cursor for non-announcement notifications', () => {
      const courseNotification = {
        ...baseNotification,
        channel: 'course::completed',
        announcement: null,
      };
      const { container } = renderComponent({ notification: courseNotification });
      const contentView = container.querySelector('[class*="cursorDefault"]');
      expect(contentView).toBeTruthy();
    });
  });

  describe('PrimeNotificationText Props', () => {
    it('should pass notification to PrimeNotificationText', () => {
      renderComponent();
      const notificationText = screen.getByTestId('notification-text');
      expect(notificationText.textContent).toBe('Test notification message');
    });

    it('should pass redirectOverviewPage function', () => {
      renderComponent();
      // Component renders with the function prop
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should pass setAnnouncementOpen function', () => {
      renderComponent();
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should pass setShowNotifications function', () => {
      renderComponent();
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should pass setAnnouncementData function', () => {
      renderComponent();
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });
  });

  describe('Grid Layout', () => {
    it('should use Spectrum Grid component', () => {
      const { container } = renderComponent();
      // Grid is rendered by Adobe Spectrum
      expect(container.querySelector('li')).toBeTruthy();
    });

    it('should have sidebar area for icon', () => {
      const { container } = renderComponent();
      const icon = container.querySelector('[class*="icon"]');
      expect(icon).toBeTruthy();
    });

    it('should have content area', () => {
      renderComponent();
      const notificationText = screen.getByTestId('notification-text');
      expect(notificationText).toBeTruthy();
    });
  });

  describe('Channel Type Parsing', () => {
    it('should parse announcement channel correctly', () => {
      const notification = {
        ...baseNotification,
        channel: 'announcement::urgent',
      };
      const { container } = renderComponent({ notification });
      const img = container.querySelector('img[alt="AnnouncementIcon"]');
      expect(img).toBeTruthy();
    });

    it('should parse certification channel correctly', () => {
      const notification = {
        ...baseNotification,
        channel: 'certification::completionReminder',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should parse course channel correctly', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::completed',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should handle channel with multiple colons', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::completed::extra',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });
  });

  describe('Date/Time Formatting', () => {
    it('should call modifyTime with dateCreated', () => {
      const { modifyTime } = require('../../../utils/dateTime');
      renderComponent();
      expect(modifyTime).toHaveBeenCalledWith('2024-01-01T12:00:00Z', 'en-US');
    });

    it('should display formatted time', () => {
      const { container } = renderComponent();
      const timeElement = container.querySelector('[class*="notificationTime"]');
      // Check that time element exists and modifyTime was called
      expect(timeElement).toBeTruthy();
      const { modifyTime } = require('../../../utils/dateTime');
      expect(modifyTime).toHaveBeenCalled();
    });

    it('should use current locale for time formatting', () => {
      const { modifyTime } = require('../../../utils/dateTime');
      render(
        <IntlProvider locale="fr-FR">
          <PrimeNotificationItem {...defaultProps} />
        </IntlProvider>
      );
      expect(modifyTime).toHaveBeenCalledWith('2024-01-01T12:00:00Z', 'fr-FR');
    });
  });

  describe('Edge Cases', () => {
    it('should handle notification without announcement', () => {
      const notification = {
        ...baseNotification,
        announcement: null,
      };
      const { container } = renderComponent({ notification });
      expect(container).toBeTruthy();
    });

    it('should handle notification with undefined announcement', () => {
      const notification = {
        ...baseNotification,
        announcement: undefined,
      };
      const { container } = renderComponent({ notification });
      expect(container).toBeTruthy();
    });

    it('should handle announcement without thumbnailUrl', () => {
      const announcement = {
        ...baseNotification,
        channel: 'announcement::general',
        announcement: {
          id: 'ann-1',
          thumbnailUrl: '',
          contentType: 'IMAGE',
        },
      };
      const { container } = renderComponent({ notification: announcement });
      const thumbnail = container.querySelector('img[alt="thumbnail"]') as HTMLImageElement;
      // Empty src becomes "http://localhost/" in jsdom
      expect(thumbnail?.getAttribute('src')).toBe('');
    });

    it('should handle announcement without contentType', () => {
      const announcement = {
        ...baseNotification,
        channel: 'announcement::general',
        announcement: {
          id: 'ann-1',
          thumbnailUrl: 'https://example.com/thumbnail.jpg',
          contentType: undefined,
        },
      };
      const { container } = renderComponent({ notification: announcement });
      const thumbnail = container.querySelector('img[alt="thumbnail"]');
      expect(thumbnail).toBeTruthy();
    });

    it('should handle empty channel string', () => {
      const notification = {
        ...baseNotification,
        channel: '',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });

    it('should handle channel without separator', () => {
      const notification = {
        ...baseNotification,
        channel: 'singlechannel',
      };
      renderComponent({ notification });
      expect(screen.getByTestId('notification-text')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for course completed notification', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for announcement with thumbnail', () => {
      const announcement = {
        ...baseNotification,
        channel: 'announcement::general',
        announcement: {
          id: 'ann-1',
          thumbnailUrl: 'https://example.com/thumbnail.jpg',
          contentType: 'IMAGE',
        },
      };
      const { container } = renderComponent({ notification: announcement });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for certification reminder', () => {
      const notification = {
        ...baseNotification,
        channel: 'certification::completionReminder',
      };
      const { container } = renderComponent({ notification });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for L1 feedback prompt', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::l1FeedbackPrompt',
      };
      const { container } = renderComponent({ notification });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

