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
import PrimeNotificationText from '../../../components/Notifications/PrimeNotificationText/PrimeNotificationText';

// Mock utilities
jest.mock('../../../utils/dateTime', () => ({
  modifyTimeDDMMYY: jest.fn((date, locale) => `Formatted: ${date}`),
  modifyTimeForSessionReminderNotif: jest.fn((id, locale) => 'Session Time'),
}));

jest.mock('../../../utils/translationService', () => ({
  ReplaceLoTypeWithAccountTerminology: jest.fn((type) => {
    const mapping: any = {
      course: 'Course',
      learningProgram: 'Learning Program',
      certification: 'Certification',
    };
    return mapping[type] || type;
  }),
}));

describe('PrimeNotificationText', () => {
  const mockRedirectOverviewPage = jest.fn();
  const mockSetAnnouncementOpen = jest.fn();
  const mockSetShowNotifications = jest.fn();
  const mockSetAnnouncementData = jest.fn();

  const baseNotification = {
    id: 'notif-1',
    message: 'Simple notification message',
    channel: 'course::completed',
    dateCreated: '2024-01-01T12:00:00Z',
    read: false,
    announcement: null,
    modelNames: ['Course Name', 'Session Time'],
    modelTypes: ['learningObject', 'date'],
    modelIds: ['lo-123', '2024-01-15T10:00:00Z'],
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
        <PrimeNotificationText {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render simple message', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Simple notification message');
    });

    it('should render as div', () => {
      const { container } = renderComponent();
      const div = container.querySelector('div');
      expect(div).toBeTruthy();
    });
  });

  describe('Terminology Replacement', () => {
    it('should replace course with account terminology', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed the course successfully',
      };
      const { ReplaceLoTypeWithAccountTerminology } = require('../../../utils/translationService');
      renderComponent({ notification });
      expect(ReplaceLoTypeWithAccountTerminology).toHaveBeenCalledWith('course');
    });

    it('should replace program with account terminology', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed the program successfully',
      };
      const { ReplaceLoTypeWithAccountTerminology } = require('../../../utils/translationService');
      renderComponent({ notification });
      expect(ReplaceLoTypeWithAccountTerminology).toHaveBeenCalledWith('learningProgram');
    });

    it('should replace certification with account terminology', () => {
      const notification = {
        ...baseNotification,
        message: 'Your certification is expiring',
      };
      const { ReplaceLoTypeWithAccountTerminology } = require('../../../utils/translationService');
      renderComponent({ notification });
      expect(ReplaceLoTypeWithAccountTerminology).toHaveBeenCalledWith('certification');
    });
  });

  describe('Message Parsing with name0 and name1', () => {
    it('should parse message with {{{name0}}} placeholder', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed {{{name0}}} successfully',
        modelNames: ['Advanced JavaScript'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('You completed');
      expect(container.textContent).toContain('Advanced JavaScript');
      expect(container.textContent).toContain('successfully');
    });

    it('should parse message with {{name0}} placeholder (2 braces)', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed {{name0}} successfully',
        modelNames: ['React Basics'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('React Basics');
    });

    it('should parse message with {{{name1}}} placeholder', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name0}}} by {{{name1}}}',
        modelNames: ['TypeScript Course', '2024-12-31'],
        modelTypes: ['learningObject', 'date'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Complete');
      expect(container.textContent).toContain('TypeScript Course');
      expect(container.textContent).toContain('by');
    });

    it('should parse message with {{name1}} placeholder (2 braces)', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{name0}} by {{name1}}',
        modelNames: ['Python Course', '2024-12-31'],
        modelTypes: ['learningObject', 'date'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Python Course');
    });

    it('should handle message with both name0 and name1 in order', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name0}}} before {{{name1}}}',
        modelNames: ['Course A', 'Course B'],
        modelTypes: ['learningObject', 'learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Course A');
      expect(container.textContent).toContain('Course B');
    });

    it('should handle message with name1 before name0 (reversed order)', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name1}}} before {{{name0}}}',
        modelNames: ['Course A', 'Course B'],
        modelTypes: ['learningObject', 'learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Course A');
      expect(container.textContent).toContain('Course B');
    });

    it('should handle message with only name0', () => {
      const notification = {
        ...baseNotification,
        message: 'You enrolled in {{{name0}}}',
        modelNames: ['Data Science'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Data Science');
    });
  });

  describe('Feedback Channel Handling', () => {
    it('should remove name1 placeholder for course::l1FeedbackPrompt', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::l1FeedbackPrompt',
        message: 'Please provide feedback for {{{name0}}}\n{{{name1}}}',
        modelNames: ['React Course', 'Extra Info'],
        modelTypes: ['learningObject', 'text'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('React Course');
      expect(container.textContent).not.toContain('Extra Info');
    });

    it('should remove name1 placeholder with 2 braces for feedback channel', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::l1FeedbackPrompt',
        message: 'Please provide feedback for {{name0}}\n{{name1}}',
        modelNames: ['Python Course', 'Extra Info'],
        modelTypes: ['learningObject', 'text'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Python Course');
    });

    it('should remove name1 for learningProgram::l1Feedback', () => {
      const notification = {
        ...baseNotification,
        channel: 'learningProgram::l1Feedback',
        message: 'Feedback for {{{name0}}}\n{{{name1}}}',
        modelNames: ['Program Name', 'Extra'],
        modelTypes: ['learningObject', 'text'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Program Name');
    });
  });

  describe('Date/Time Formatting', () => {
    it('should format date with modifyTimeDDMMYY for non-reminder channels', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::completed',
        message: 'Completed on {{{name0}}}',
        modelNames: ['2024-01-15'],
        modelTypes: ['date'],
      };
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      renderComponent({ notification });
      expect(modifyTimeDDMMYY).toHaveBeenCalledWith('2024-01-15 ', 'en-US');
    });

    it('should format time for session reminder channel', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::sessionReminder',
        message: 'Session starts at {{{name1}}}',
        modelNames: ['React Course', '2024-01-15T10:00:00Z'],
        modelTypes: ['learningObject', 'date'],
        modelIds: ['lo-123', 'session-456'],
      };
      const { modifyTimeForSessionReminderNotif } = require('../../../utils/dateTime');
      renderComponent({ notification });
      expect(modifyTimeForSessionReminderNotif).toHaveBeenCalledWith('session-456', 'en-US');
    });

    it('should format time for completion reminder channel', () => {
      const notification = {
        ...baseNotification,
        channel: 'course::completionReminder',
        message: 'Complete by {{{name1}}}',
        modelNames: ['TypeScript', '2024-12-31'],
        modelTypes: ['learningObject', 'time'],
        modelIds: ['lo-123', 'deadline-789'],
      };
      const { modifyTimeForSessionReminderNotif } = require('../../../utils/dateTime');
      renderComponent({ notification });
      expect(modifyTimeForSessionReminderNotif).toHaveBeenCalledWith('deadline-789', 'en-US');
    });

    it('should format time for certification completion reminder', () => {
      const notification = {
        ...baseNotification,
        channel: 'certification::completionReminder',
        message: 'Expires on {{{name1}}}',
        modelNames: ['Cert Name', '2024-06-30'],
        modelTypes: ['learningObject', 'date'],
        modelIds: ['cert-123', 'expiry-456'],
      };
      const { modifyTimeForSessionReminderNotif } = require('../../../utils/dateTime');
      renderComponent({ notification });
      expect(modifyTimeForSessionReminderNotif).toHaveBeenCalled();
    });

    it('should format time for learning program completion reminder', () => {
      const notification = {
        ...baseNotification,
        channel: 'learningProgram::completionReminder',
        message: 'Complete by {{{name1}}}',
        modelNames: ['Program Name', '2024-08-15'],
        modelTypes: ['learningObject', 'time'],
        modelIds: ['lp-123', 'deadline-789'],
      };
      const { modifyTimeForSessionReminderNotif } = require('../../../utils/dateTime');
      renderComponent({ notification });
      expect(modifyTimeForSessionReminderNotif).toHaveBeenCalled();
    });
  });

  describe('Learning Object Link', () => {
    it('should render learning object as clickable link', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed {{{name0}}}',
        modelNames: ['React Course'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]');
      expect(link).toBeTruthy();
    });

    it('should call redirectOverviewPage when learning object clicked', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed {{{name0}}}',
        modelNames: ['React Course'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]') as HTMLElement;
      
      fireEvent.click(link);
      
      expect(mockRedirectOverviewPage).toHaveBeenCalledWith(notification);
    });

    it('should apply loLink class to learning object', () => {
      const notification = {
        ...baseNotification,
        message: 'Enroll in {{{name0}}}',
        modelNames: ['Python Course'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]');
      expect(link?.className).toContain('loLink');
    });

    it('should not apply loLink class to non-learning objects', () => {
      const notification = {
        ...baseNotification,
        message: 'Completed on {{{name0}}}',
        modelNames: ['2024-01-15'],
        modelTypes: ['date'],
      };
      const { container } = renderComponent({ notification });
      // Date is rendered as text, not a link with loLink class
      const link = container.querySelector('[role="link"]');
      expect(link).toBeNull();
    });
  });

  describe('Announcement Handling', () => {
    const announcementNotification = {
      ...baseNotification,
      announcement: {
        id: 'ann-1',
        title: 'Important Update',
      },
    } as any;

    it('should use announcement click handler when announcement present', () => {
      const { container } = renderComponent({ notification: announcementNotification });
      const div = container.querySelector('div');
      expect(div).toBeTruthy();
    });

    it('should call setAnnouncementOpen when announcement text clicked', () => {
      const notification = {
        ...announcementNotification,
        message: 'Check out {{{name0}}}',
        modelNames: ['New Feature'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]') as HTMLElement;
      
      fireEvent.click(link);
      
      expect(mockSetAnnouncementOpen).toHaveBeenCalledWith(true);
    });

    it('should call setShowNotifications(false) when announcement clicked', () => {
      const notification = {
        ...announcementNotification,
        message: 'New {{{name0}}}',
        modelNames: ['Announcement'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]') as HTMLElement;
      
      fireEvent.click(link);
      
      expect(mockSetShowNotifications).toHaveBeenCalledWith(false);
    });

    it('should call setAnnouncementData with notification', () => {
      const notification = {
        ...announcementNotification,
        message: 'Read {{{name0}}}',
        modelNames: ['Update'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      const link = container.querySelector('[role="link"]') as HTMLElement;
      
      fireEvent.click(link);
      
      expect(mockSetAnnouncementData).toHaveBeenCalledWith(notification);
    });
  });

  describe('Complex Message Structures', () => {
    it('should handle message with multiple parts', () => {
      const notification = {
        ...baseNotification,
        message: 'You must complete {{{name0}}} before starting {{{name1}}} to proceed',
        modelNames: ['Prerequisite Course', 'Advanced Course'],
        modelTypes: ['learningObject', 'learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('You must complete');
      expect(container.textContent).toContain('Prerequisite Course');
      expect(container.textContent).toContain('before starting');
      expect(container.textContent).toContain('Advanced Course');
      expect(container.textContent).toContain('to proceed');
    });

    it('should handle message with mixed types', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name0}}} by {{{name1}}}',
        modelNames: ['Final Exam', '2024-12-31'],
        modelTypes: ['learningObject', 'date'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Complete');
      expect(container.textContent).toContain('Final Exam');
      expect(container.textContent).toContain('by');
      // Verify the date formatter was called
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      expect(modifyTimeDDMMYY).toHaveBeenCalled();
    });

    it('should render all three parts when both placeholders present', () => {
      const notification = {
        ...baseNotification,
        message: 'Start {{{name0}}} end {{{name1}}} final',
        modelNames: ['Part 1', 'Part 2'],
        modelTypes: ['learningObject', 'learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Start');
      expect(container.textContent).toContain('Part 1');
      expect(container.textContent).toContain('end');
      expect(container.textContent).toContain('Part 2');
      expect(container.textContent).toContain('final');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty message', () => {
      const notification = {
        ...baseNotification,
        message: '',
        modelNames: [],
        modelTypes: [],
      };
      const { container } = renderComponent({ notification });
      expect(container).toBeTruthy();
    });

    it('should handle message without placeholders', () => {
      const notification = {
        ...baseNotification,
        message: 'This is a plain notification',
        modelNames: ['Name1', 'Name2'],
        modelTypes: ['type1', 'type2'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('This is a plain notification');
    });

    it('should handle missing modelNames', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name0}}}',
        modelNames: [],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Complete');
    });

    it('should handle missing modelTypes', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete {{{name0}}}',
        modelNames: ['Course Name'],
        modelTypes: [],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Complete');
    });

    it('should handle notification without optional props', () => {
      const notification = {
        ...baseNotification,
        message: 'Simple message',
        modelNames: ['Name'],
        modelTypes: ['type'],
      };
      const propsWithoutOptional = {
        notification,
        redirectOverviewPage: mockRedirectOverviewPage,
      };
      const { container } = render(
        <IntlProvider locale="en-US">
          <PrimeNotificationText {...propsWithoutOptional} />
        </IntlProvider>
      );
      expect(container.textContent).toContain('Simple message');
    });

    it('should handle message with name0 at start', () => {
      const notification = {
        ...baseNotification,
        message: '{{{name0}}} is now available',
        modelNames: ['New Course'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('New Course');
      expect(container.textContent).toContain('is now available');
    });

    it('should handle message with name1 at end', () => {
      const notification = {
        ...baseNotification,
        message: 'Complete before {{{name1}}}',
        modelNames: ['Course Name', '2024-12-31'],
        modelTypes: ['learningObject', 'date'],
      };
      const { container } = renderComponent({ notification });
      expect(container.textContent).toContain('Complete before');
      // Verify the date formatter was called
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      expect(modifyTimeDDMMYY).toHaveBeenCalled();
    });

    it('should handle different locale', () => {
      const notification = {
        ...baseNotification,
        message: 'Completed on {{{name0}}}',
        modelNames: ['2024-01-15'],
        modelTypes: ['date'],
      };
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      render(
        <IntlProvider locale="fr-FR">
          <PrimeNotificationText {...defaultProps} notification={notification} />
        </IntlProvider>
      );
      expect(modifyTimeDDMMYY).toHaveBeenCalledWith('2024-01-15 ', 'fr-FR');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for simple notification', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for learning object notification', () => {
      const notification = {
        ...baseNotification,
        message: 'You completed {{{name0}}}',
        modelNames: ['React Course'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for date notification', () => {
      const notification = {
        ...baseNotification,
        message: 'Completed on {{{name0}}}',
        modelNames: ['2024-01-15'],
        modelTypes: ['date'],
      };
      const { container } = renderComponent({ notification });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for announcement notification', () => {
      const notification = {
        ...baseNotification,
        announcement: { id: 'ann-1' },
        message: 'New announcement: {{{name0}}}',
        modelNames: ['Important Update'],
        modelTypes: ['learningObject'],
      };
      const { container } = renderComponent({ notification });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

