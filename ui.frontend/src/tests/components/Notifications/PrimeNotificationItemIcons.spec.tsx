jest.mock('@utils/dateTime', () => ({
  modifyTime: () => 'time',
}));

jest.mock('@components/Notifications/PrimeNotificationText', () => ({
  PrimeNotificationText: ({ notification }: any) => <div data-testid="notification-text">{notification.message}</div>,
}));

jest.mock('../../../almLib/assets/images/announce.svg', () => 'announce.svg');
jest.mock('@spectrum-icons/workflow/Alert', () => () => <svg data-testid="alert-icon" />);
jest.mock('@spectrum-icons/workflow/AlertCircleFilled', () => () => <svg data-testid="alert-circle-filled-icon" />);
jest.mock('@spectrum-icons/workflow/EditCircle', () => () => <svg data-testid="edit-circle-icon" />);
jest.mock('@spectrum-icons/workflow/Star', () => () => <svg data-testid="star-icon" />);

import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeNotificationItem from '@components/Notifications/PrimeNotificationItem/PrimeNotificationItem';

const renderItem = (notification: any) =>
  render(
    <IntlProvider locale="en-US">
      <PrimeNotificationItem
        notification={{ id: 'n', message: 'm', dateCreated: '2024-01-01T00:00:00Z', announcement: null, ...notification }}
        redirectOverviewPage={jest.fn()}
        setAnnouncementOpen={jest.fn()}
        setShowNotifications={jest.fn()}
        setAnnouncementData={jest.fn()}
      />
    </IntlProvider>
  );

const ICON_IDS = ['alert-icon', 'star-icon', 'alert-circle-filled-icon', 'edit-circle-icon'];
const renderedIcons = (container: HTMLElement) =>
  ICON_IDS.filter(id => container.querySelector(`[data-testid="${id}"]`));
const announcementImg = (container: HTMLElement) => container.querySelector('img[alt="AnnouncementIcon"]');

describe('PrimeNotificationItem — icon selection', () => {
  it.each([
    ['certification::completionReminder', 'alert-icon'],
    ['course::completed', 'star-icon'],
    ['course::teamFormed', 'star-icon'],
    ['course::activitySubmissionApproved', 'star-icon'],
    ['course::sessionReminder', 'alert-circle-filled-icon'],
    ['course::l1FeedbackPrompt', 'edit-circle-icon'],
  ])('%s renders exactly the %s icon', (channel, iconId) => {
    const { container } = renderItem({ channel });
    expect(renderedIcons(container)).toEqual([iconId]);
    expect(announcementImg(container)).toBeNull();
  });

  it.each([
    'course::completionReminder',
    'certification::completed',
    'learningProgram::sessionReminder',
    'learningProgram::l1Feedback',
    'certification::l1FeedbackPrompt',
    'user::somethingElse',
  ])('%s falls back to the default alert-circle icon', channel => {
    const { container } = renderItem({ channel });
    expect(renderedIcons(container)).toEqual(['alert-circle-filled-icon']);
  });

  it('renders only the announcement image (no spectrum icon) for the announcement channel', () => {
    const { container } = renderItem({ channel: 'announcement::general' });
    expect(announcementImg(container)).not.toBeNull();
    expect(renderedIcons(container)).toEqual([]);
  });
});

describe('PrimeNotificationItem — content cursor class', () => {
  const contentView = (container: HTMLElement) =>
    container.querySelector('[data-testid="notification-text"]')!.parentElement as HTMLElement;

  it('uses the pointer class when the notification has an announcement', () => {
    const { container } = renderItem({
      channel: 'announcement::general',
      announcement: { contentType: 'IMAGE', thumbnailUrl: 'https://example.com/t.png' },
    });
    expect(contentView(container).className).toContain('pointer');
    expect(contentView(container).className).not.toContain('cursorDefault');
  });

  it('uses the cursorDefault class when the notification has no announcement', () => {
    const { container } = renderItem({ channel: 'course::completed' });
    expect(contentView(container).className).toContain('cursorDefault');
    expect(contentView(container).className).not.toContain('pointer');
  });
});
