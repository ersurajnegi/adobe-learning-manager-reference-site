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

// Import jest-dom matchers
import '@testing-library/jest-dom/extend-expect';

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({ 
    primeApiURL: 'https://test.api.com/primeapi/v2', 
    locale: 'en-US',
    almBaseURL: 'https://example.com'
  })),
  getALMObject: jest.fn(() => ({ storage: { getItem: jest.fn(), setItem: jest.fn() } })),
  getALMUser: jest.fn(),
  getAuthKey: jest.fn(() => 'test-auth-key'),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
  getPreferredLocalizedMetadata: jest.fn(),
}));

// Mock child components
jest.mock('../../../components/Common/ALMLoader/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="loader">Loading...</div>,
}));

// Mock utilities
jest.mock('../../../utils/dateTime', () => ({
  modifyTimeDDMMYY: jest.fn((date, locale) => '01/15/2024'),
}));

// Mock assets
jest.mock('../../../assets/images/aposInv.svg', () => 'aposInv.svg');

import React from 'react';
import { render, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import PrimeAnnouncementContainer from '../../../components/Notifications/PrimeAnnoucementContainer/PrimeAnnouncementContainer';

describe('PrimeAnnouncementContainer', () => {
  const mockSetAnnouncementOpen = jest.fn();

  const baseNotification = {
    id: 'notif-1',
    message: 'Test notification',
    channel: 'announcement::general',
    dateCreated: '2024-01-01T12:00:00Z',
    modelIds: ['asset-123'],
    modelTypes: ['course'],
    announcement: {
      id: 'ann-1',
      description: 'Important announcement about new features',
      contentType: 'IMAGE',
      contentUrl: 'https://example.com/image.jpg',
      sentDate: '2024-01-15T10:00:00Z',
      contentId: 'content-123',
    },
  } as any;

  const defaultProps = {
    notifications: baseNotification,
    setAnnouncementOpen: mockSetAnnouncementOpen,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    // Setup mocks
    const { getALMConfig, getAuthKey } = require('../../../utils/global');
    const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
    
    (getALMConfig as jest.Mock).mockReturnValue({
      almBaseURL: 'https://example.com',
    });
    (getAuthKey as jest.Mock).mockReturnValue('auth_key=test123');
    (modifyTimeDDMMYY as jest.Mock).mockImplementation((date, locale) => '01/15/2024');
  });

  const renderComponent = (props = {}) => {
    const messages = {
      'alm.announcement.descriptionText': '{desc}',
      'alm.text.sentOn': 'Sent On ',
    };
    
    return render(
      <IntlProvider locale="en-US" messages={messages}>
        <PrimeAnnouncementContainer {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render announcement description', () => {
      renderComponent();
      // Dialog renders in a portal, so check the document
      expect(document.body.textContent).toContain('Important announcement about new features');
    });

    it('should render sent date label', () => {
      renderComponent();
      // Dialog renders in a portal, so check the document
      expect(document.body.textContent).toContain('Sent On');
    });

    it('should format and display sent date', () => {
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      renderComponent();
      expect(modifyTimeDDMMYY).toHaveBeenCalledWith('2024-01-15T10:00:00Z', 'en-US');
      expect(document.body.textContent).toContain('01/15/2024');
    });
  });

  describe('Configuration Usage', () => {
    it('should call getALMConfig', () => {
      const { getALMConfig } = require('../../../utils/global');
      renderComponent();
      expect(getALMConfig).toHaveBeenCalled();
    });

    it('should call getAuthKey', () => {
      const { getAuthKey } = require('../../../utils/global');
      renderComponent();
      expect(getAuthKey).toHaveBeenCalled();
    });
  });

  describe('Video Content', () => {
    const videoNotification = {
      ...baseNotification,
      announcement: {
        ...baseNotification.announcement,
        contentType: 'VIDEO',
        contentId: 'video-456',
      },
    };

    it('should render video iframe for VIDEO content type', () => {
      renderComponent({ notifications: videoNotification });
      // Query by title attribute
      const iframe = screen.getByTitle('primePostVideo');
      expect(iframe).toBeInTheDocument();
    });

    it('should construct iframe src with video ID', () => {
      renderComponent({ notifications: videoNotification });
      const iframe = screen.getByTitle('primePostVideo') as HTMLIFrameElement;
      expect(iframe?.src).toContain('videoId=video-456');
    });

    it('should include asset information in iframe src', () => {
      renderComponent({ notifications: videoNotification });
      const iframe = screen.getByTitle('primePostVideo') as HTMLIFrameElement;
      expect(iframe?.src).toContain('asset_id=asset-123');
      expect(iframe?.src).toContain('asset_type=course');
    });

    it('should set iframe to allow autoplay', () => {
      renderComponent({ notifications: videoNotification });
      const iframe = screen.getByTitle('primePostVideo') as HTMLIFrameElement;
      expect(iframe).toHaveAttribute('allow', 'autoplay');
    });

    it('should set iframe to lazy load', () => {
      renderComponent({ notifications: videoNotification });
      const iframe = screen.getByTitle('primePostVideo') as HTMLIFrameElement;
      expect(iframe).toHaveAttribute('loading', 'lazy');
    });
  });

  describe('Non-Video Content', () => {
    it('should not render iframe for IMAGE content type', () => {
      const { container } = renderComponent();
      const iframe = container.querySelector('iframe');
      expect(iframe).toBeNull();
    });

    it('should not render iframe for TEXT content type', () => {
      const textNotification = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          contentType: 'TEXT',
        },
      };
      
      const { container } = renderComponent({ notifications: textNotification });
      const iframe = container.querySelector('iframe');
      expect(iframe).toBeNull();
    });
  });

  describe('Internationalization', () => {
    it('should use formatMessage for "Sent On" text', () => {
      renderComponent();
      // Dialog renders in a portal, check document
      expect(document.body.textContent).toContain('Sent On');
    });

    it('should format date with current locale', () => {
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      renderComponent();
      expect(modifyTimeDDMMYY).toHaveBeenCalledWith('2024-01-15T10:00:00Z', 'en-US');
    });

    it('should use different locale when changed', () => {
      const { modifyTimeDDMMYY } = require('../../../utils/dateTime');
      render(
        <IntlProvider locale="fr-FR">
          <PrimeAnnouncementContainer {...defaultProps} />
        </IntlProvider>
      );
      expect(modifyTimeDDMMYY).toHaveBeenCalledWith('2024-01-15T10:00:00Z', 'fr-FR');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty description', () => {
      const emptyDescription = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          description: '',
        },
      };
      
      const { container } = renderComponent({ notifications: emptyDescription });
      expect(container).toBeTruthy();
    });

    it('should handle long description', () => {
      const longDescription = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          description: 'A'.repeat(1000),
        },
      };
      
      const { container } = renderComponent({ notifications: longDescription });
      expect(container).toBeTruthy();
    });

    it('should handle VIDEO content without crashing', () => {
      const videoNotification = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          contentType: 'VIDEO',
        },
      };
      
      expect(() => renderComponent({ notifications: videoNotification })).not.toThrow();
    });

    it('should handle IMAGE content without crashing', () => {
      expect(() => renderComponent()).not.toThrow();
    });

    it('should handle TEXT content without crashing', () => {
      const textNotification = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          contentType: 'TEXT',
        },
      };
      
      expect(() => renderComponent({ notifications: textNotification })).not.toThrow();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for IMAGE announcement', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for VIDEO announcement', () => {
      const videoNotification = {
        ...baseNotification,
        announcement: {
          ...baseNotification.announcement,
          contentType: 'VIDEO',
        },
      };
      const { container } = renderComponent({ notifications: videoNotification });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
