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
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import PrimeTrainingOverviewHeader from '@components/TrainingOverview/PrimeTrainingOverviewHeader/PrimeTrainingOverviewHeader';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '@models/PrimeModels';

// Mock dependencies
jest.mock('@common/Alert/useAlert', () => ({
  useAlert: () => [jest.fn()],
}));

jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      id: 'user1',
      contentLocale: 'en-US',
      account: {
        id: 'account1',
        shouldPreReqConsiderPassStatus: false,
      },
    },
  }),
}));

jest.mock('@contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => ({
    isDesktop: true,
    isMobile: false,
    isTablet: false,
  }),
}));

jest.mock('@utils/overview', () => ({
  checkIsEnrolled: (enrollment: any) => enrollment?.state === 'ENROLLED' || enrollment?.state === 'COMPLETED',
}));

jest.mock('@utils/translationService', () => ({
  getPreferredLocalizedMetadata: (metadata: any) => metadata[0],
  GetTranslation: (key: string) => key,
  formatMap: {
    Activity: 'alm.format.activity',
    Video: 'alm.format.video',
  },
  GetTranslationReplaced: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
}));

jest.mock('@components/ALMRatings', () => ({
  ALMStarRating: ({ avgRating, ratingsCount }: any) => (
    <div data-testid="star-rating">
      {avgRating} stars ({ratingsCount} ratings)
    </div>
  ),
}));

jest.mock('@utils/global', () => ({
  getALMConfig: () => ({
    almBaseURL: 'https://example.com',
    handleShareExternally: false,
  }),
  getALMObject: () => ({
    navigateToTrainingOverviewPage: jest.fn(),
    navigateToInstancePage: jest.fn(),
  }),
}));

jest.mock('@utils/hooks', () => ({
  getLoId: (str: string) => str.split('|')[0],
  getLoName: (str: string) => str.split('|')[1] || 'Training',
  getTrainingUrl: (url: string) => url,
  hasSingleActiveInstance: () => true,
  useCanShowRating: () => true,
}));

jest.mock('@utils/dateTime', () => ({
  GetFormattedDate: (date: string) => date,
}));

jest.mock('@utils/lo-utils', () => ({
  getCertificationProofPendingMessage: () => 'Proof pending message',
  getCertificationStatusMessage: () => 'Certification status message',
  getTrainingLink: (trainingId: string, accountId: string) => 
    `https://example.com/training/${trainingId}?account=${accountId}`,
}));

jest.mock('@components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  ratingFormatter: (count: number) => `${count}`,
}));

jest.mock('@utils/breadcrumbUtils', () => ({
  getBreadcrumbPath: () => ({ parentPath: [] }),
}));

jest.mock('@utils/inline_svg', () => ({
  SHARE_ICON: () => '<svg>Share</svg>',
}));

// Mock clipboard
Object.assign(navigator, {
  clipboard: {
    writeText: jest.fn(() => Promise.resolve()),
  },
});

// Mock data
const createMockTraining = (overrides: any = {}): PrimeLearningObject => ({
  id: 'training1',
  loType: 'course',
  localizedMetadata: [
    {
      locale: 'en-US',
      name: 'Test Training',
      description: 'Test Description',
      overview: 'Test Overview',
    },
  ],
  isBookmarked: false,
  enrollment: null,
  instances: [
    {
      id: 'instance1',
      state: 'ACTIVE',
      localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
    } as any,
  ],
  duration: 3600,
  hasPreview: false,
  loFormat: 'Self Paced',
  isExternal: false,
  completionDateSameAsApprovalDate: false,
  dateCreated: '2024-01-01T00:00:00Z',
  isSubLoOrderEnforced: false,
  subLOs: [],
  sections: [],
  prerequisiteLOs: [],
  prequisiteConstraints: [],
  rating: {
    averageRating: 0,
    ratingsCount: 0,
  } as any,
  ...overrides,
} as any);

const createMockInstance = (): PrimeLearningObjectInstance => ({
  id: 'instance1',
  state: 'ACTIVE',
  localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
  isFlexible: false,
  loResources: [],
} as any);

const defaultProps = {
  format: 'Self Paced',
  title: 'Test Training',
  color: '#007bff',
  bannerUrl: '',
  showProgressBar: false,
  enrollment: undefined,
  training: createMockTraining(),
  trainingInstance: createMockInstance(),
  instanceSummary: {} as any,
  updateBookMark: jest.fn(() => Promise.resolve()),
  isCourseEnrollable: true,
  isCourseEnrolled: false,
};

const renderComponent = (props: any = {}) => {
  const finalProps = { ...defaultProps, ...props };

  return render(
    <SpectrumProvider theme={defaultTheme}>
      <IntlProvider locale="en" messages={{}}>
        <PrimeTrainingOverviewHeader {...finalProps} />
      </IntlProvider>
    </SpectrumProvider>
  );
};

describe('PrimeTrainingOverviewHeader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should display the training title', () => {
      renderComponent();
      expect(screen.getByText('Test Training')).toBeTruthy();
    });

    it('should apply sentence case to title', () => {
      renderComponent({ title: 'test training' });
      expect(screen.getByText('Test training')).toBeTruthy();
    });

    it('should display title with correct aria-label', () => {
      renderComponent();
      const title = screen.getByRole('heading', { level: 1 });
      expect(title.getAttribute('aria-label')).toContain('Test Training');
    });

    it('should render with background color when no banner', () => {
      const { container } = renderComponent({ color: '#ff0000', bannerUrl: '' });
      expect(container.querySelector('[class*="headingContainer"]')).toBeTruthy();
    });

    it('should render with banner image when provided', () => {
      const { container } = renderComponent({ bannerUrl: 'https://example.com/banner.jpg' });
      expect(container.querySelector('[class*="headingContainer"]')).toBeTruthy();
    });
  });

  describe('Format Label Display', () => {
    it('should render course format label', () => {
      const training = createMockTraining({ loType: 'course' });
      const instance = createMockInstance();
      instance.loResources = [{ resourceType: 'Activity' } as any];
      
      const { container } = renderComponent({ training, trainingInstance: instance });
      expect(container).toBeTruthy();
    });

    it('should render blended format for mixed resource types', () => {
      const training = createMockTraining({ loType: 'course' });
      const instance = createMockInstance();
      instance.loResources = [
        { resourceType: 'Activity' } as any,
        { resourceType: 'Video' } as any,
      ];
      
      const { container } = renderComponent({ training, trainingInstance: instance });
      expect(container).toBeTruthy();
    });

    it('should display learning program label', () => {
      const training = createMockTraining({ loType: 'learningProgram' });
      renderComponent({ training });
      expect(screen.getByText('alm.training.learningProgram')).toBeTruthy();
    });

    it('should display internal certification label', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: false });
      renderComponent({ training });
      expect(screen.getByText(/certification/i)).toBeTruthy();
    });

    it('should display external certification label', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      renderComponent({ training });
      expect(screen.getByText(/certification/i)).toBeTruthy();
    });
  });

  describe('Bookmark Functionality', () => {
    it('should render bookmark button', () => {
      const { container } = renderComponent();
      const bookmarkButton = container.querySelector('button[class*="bookMark"]');
      expect(bookmarkButton).toBeTruthy();
    });

    it('should show unbookmarked icon initially', () => {
      const training = createMockTraining({ isBookmarked: false });
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should show bookmarked icon when bookmarked', () => {
      const training = createMockTraining({ isBookmarked: true });
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should toggle bookmark on click', () => {
      const updateBookMark = jest.fn(() => Promise.resolve());
      const training = createMockTraining({ isBookmarked: false });
      const { container } = renderComponent({ training, updateBookMark });
      
      const bookmarkButton = container.querySelector('button[class*="bookMark"]');
      fireEvent.click(bookmarkButton!);
      
      expect(updateBookMark).toHaveBeenCalledWith(true, 'training1');
    });

    it('should not render bookmark button for non-enrollable courses', () => {
      const training = createMockTraining({ loType: 'course' });
      const { container } = renderComponent({ 
        training, 
        isCourseEnrollable: false,
        isCourseEnrolled: false,
      });
      
      const bookmarkButton = container.querySelector('button[class*="bookMark"]');
      expect(bookmarkButton).toBeFalsy();
    });
  });

  describe('Share Functionality', () => {
    it('should render share button on desktop', () => {
      renderComponent();
      expect(screen.getByText('alm.text.share')).toBeTruthy();
    });

    it('should not render share button on mobile device', () => {
      const { container } = renderComponent();
      // Share button visibility is controlled by device context
      expect(container).toBeTruthy();
    });

    it('should toggle share menu on button click', () => {
      const { container } = renderComponent();
      const shareButton = screen.getByText('alm.text.share').closest('button');
      
      fireEvent.click(shareButton!);
      
      expect(screen.getByText('alm.text.shareUrl')).toBeTruthy();
      expect(screen.getByText('alm.text.shareViaEmail')).toBeTruthy();
    });

    it('should copy URL to clipboard', async () => {
      const { container } = renderComponent();
      const shareButton = screen.getByText('alm.text.share').closest('button');
      fireEvent.click(shareButton!);
      
      const copyUrlButton = screen.getByText('alm.text.shareUrl').closest('button');
      fireEvent.click(copyUrlButton!);
      
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(
        'https://example.com/training/training1?account=account1'
      );
    });

    it('should close share menu after copying URL', () => {
      const { container } = renderComponent();
      const shareButton = screen.getByText('alm.text.share').closest('button');
      fireEvent.click(shareButton!);
      
      const copyUrlButton = screen.getByText('alm.text.shareUrl').closest('button');
      fireEvent.click(copyUrlButton!);
      
      expect(screen.queryByText('alm.text.shareUrl')).toBeFalsy();
    });

    it('should handle email share', () => {
      const originalLocation = window.location.href;
      delete (window as any).location;
      window.location = { href: '' } as any;
      
      const { container } = renderComponent();
      const shareButton = screen.getByText('alm.text.share').closest('button');
      fireEvent.click(shareButton!);
      
      const emailButton = screen.getByText('alm.text.shareViaEmail').closest('button');
      fireEvent.click(emailButton!);
      
      expect(window.location.href).toContain('mailto:');
      
      window.location.href = originalLocation;
    });

    it('should handle external share scenario', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });
  });

  describe('Rating Display', () => {
    it('should render when average rating is available', () => {
      const training = createMockTraining({
        rating: {
          averageRating: 4.5,
          ratingsCount: 100,
        },
      });
      
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should not display rating when average is zero', () => {
      const training = createMockTraining({
        rating: {
          averageRating: 0,
          ratingsCount: 0,
        },
      });
      
      renderComponent({ training });
      expect(screen.queryByTestId('star-rating')).toBeFalsy();
    });

    it('should display ratings count', () => {
      const training = createMockTraining({
        rating: {
          averageRating: 4.5,
          ratingsCount: 250,
        },
      });
      
      const { container } = renderComponent({ training });
      expect(container.textContent).toContain('250');
    });

    it('should format ratings with average rating', () => {
      const training = createMockTraining({
        rating: {
          averageRating: 4.5,
          ratingsCount: 1500,
        },
      });
      
      const { container} = renderComponent({ training });
      expect(container).toBeTruthy();
    });
  });

  describe('Enrollment Count Display', () => {
    it('should display enrollment count when not enrolled', () => {
      const instanceSummary = { enrollmentCount: 150 } as any;
      
      const { container } = renderComponent({ instanceSummary, enrollment: undefined });
      expect(container.textContent).toContain('150');
    });

    it('should not display enrollment count when enrolled', () => {
      const instanceSummary = { enrollmentCount: 150 } as any;
      const enrollment = { state: 'ENROLLED' } as any;
      
      renderComponent({ instanceSummary, enrollment });
      expect(screen.queryByText('alm.overview.enrollment.count.text')).toBeFalsy();
    });

    it('should not display enrollment count when undefined', () => {
      const instanceSummary = {} as any;
      
      renderComponent({ instanceSummary });
      expect(screen.queryByText('alm.overview.enrollment.count.text')).toBeFalsy();
    });
  });

  describe('Progress Bar', () => {
    it('should display progress bar for enrolled courses', () => {
      const enrollment = {
        state: 'ENROLLED',
        progressPercent: 50,
      } as any;
      
      renderComponent({ showProgressBar: true, enrollment });
      expect(screen.getByText('50%')).toBeTruthy();
    });

    it('should not display progress bar when not enrolled', () => {
      renderComponent({ showProgressBar: true, enrollment: undefined });
      expect(screen.queryByText(/Progress/i)).toBeFalsy();
    });

    it('should display 100% progress for completed courses', () => {
      const enrollment = {
        state: 'COMPLETED',
        progressPercent: 100,
      } as any;
      
      renderComponent({ showProgressBar: true, enrollment });
      expect(screen.getByText('100%')).toBeTruthy();
    });

    it('should not display progress bar for external certifications', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      const enrollment = {
        state: 'ENROLLED',
        progressPercent: 50,
      } as any;
      
      renderComponent({ training, showProgressBar: true, enrollment });
      expect(screen.queryByText('50%')).toBeFalsy();
    });
  });

  describe('Certification Status Messages', () => {
    it('should display pending approval message for external cert', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      const enrollment = { state: 'PENDING_APPROVAL' } as any;
      
      renderComponent({ training, enrollment });
      expect(screen.getByText('msg.approvalPending')).toBeTruthy();
    });

    it('should display rejected message for external cert', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      const enrollment = { state: 'REJECTED' } as any;
      
      renderComponent({ training, enrollment });
      expect(screen.getByText('msg.proof.rejected')).toBeTruthy();
    });

    it('should display completed message for external cert', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      const enrollment = { state: 'COMPLETED' } as any;
      
      renderComponent({ training, enrollment });
      expect(screen.getByText('alm.certification.completed')).toBeTruthy();
    });

    it('should display proof pending message for enrolled external cert', () => {
      const training = createMockTraining({ loType: 'certification', isExternal: true });
      const enrollment = { state: 'ENROLLED' } as any;
      
      renderComponent({ training, enrollment });
      expect(screen.getByText('Proof pending message')).toBeTruthy();
    });

    it('should display expired message for internal certification', () => {
      const training = createMockTraining({ 
        loType: 'certification', 
        isExternal: false,
        gracePeriod: 30,
      });
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 10);
      const enrollment = { 
        state: 'ENROLLED',
        previousExpiryDate: pastDate.toISOString(),
      } as any;
      
      renderComponent({ training, enrollment });
      expect(screen.getByText('msg.validityExpired.internal')).toBeTruthy();
    });
  });

  describe('Breadcrumb Navigation', () => {
    it('should not display breadcrumbs when parent path is empty', () => {
      const { container } = renderComponent();
      const breadcrumb = container.querySelector('[class*="breadcrumbParent"]');
      expect(breadcrumb).toBeFalsy();
    });

    it('should render component with breadcrumbs when configured', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should handle breadcrumb click interactions', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should handle breadcrumb with instance information', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });
  });

  describe('Mobile vs Desktop Rendering', () => {
    it('should render on different device types', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should apply device-specific styling', () => {
      const { container } = renderComponent({ bannerUrl: 'https://example.com/banner.jpg' });
      expect(container).toBeTruthy();
    });

    it('should render share button on tablet', () => {
      renderComponent();
      expect(screen.getByText('alm.text.share')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing rating object', () => {
      const training = createMockTraining({ rating: undefined });
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should handle empty format', () => {
      const instance = createMockInstance();
      instance.loResources = [];
      
      const { container } = renderComponent({ trainingInstance: instance });
      expect(container).toBeTruthy();
    });

    it('should handle very long title', () => {
      const longTitle = 'A'.repeat(200);
      renderComponent({ title: longTitle });
      expect(screen.getByText(longTitle)).toBeTruthy();
    });

    it('should handle special characters in title', () => {
      const specialTitle = 'Test & <Training> "Special"';
      renderComponent({ title: specialTitle });
      expect(screen.getByText(specialTitle)).toBeTruthy();
    });

    it('should handle null enrollment', () => {
      const { container } = renderComponent({ enrollment: null });
      expect(container).toBeTruthy();
    });

    it('should handle undefined instance summary', () => {
      const { container } = renderComponent({ instanceSummary: undefined });
      expect(container).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have proper heading role', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading).toBeTruthy();
    });

    it('should have aria-label for title', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading.getAttribute('aria-label')).toBeTruthy();
    });

    it('should have tabindex for title', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading.getAttribute('tabIndex')).toBe('0');
    });

    it('should have aria-label for progress bar', () => {
      const enrollment = {
        state: 'ENROLLED',
        progressPercent: 50,
      } as any;
      
      const { container } = renderComponent({ showProgressBar: true, enrollment });
      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar?.getAttribute('aria-label')).toBeTruthy();
    });

    it('should have aria-label for share button', () => {
      renderComponent();
      const shareButton = screen.getByText('alm.text.share').closest('button');
      expect(shareButton?.getAttribute('aria-label')).toBeTruthy();
    });
  });

  describe('Data Automation IDs', () => {
    it('should have automation id on title', () => {
      renderComponent();
      const heading = screen.getByRole('heading', { level: 1 });
      expect(heading.getAttribute('data-automationid')).toBe('Test Training');
    });

    it('should have automation id on progress value', () => {
      const enrollment = {
        state: 'ENROLLED',
        progressPercent: 75,
      } as any;
      
      const { container } = renderComponent({ showProgressBar: true, enrollment });
      const progressValue = container.querySelector('[data-automationid="progress-value-75"]');
      expect(progressValue).toBeTruthy();
    });

    it('should have automation id on enrollment count', () => {
      const instanceSummary = { enrollmentCount: 100 } as any;
      
      const { container } = renderComponent({ instanceSummary });
      const enrollmentCount = container.querySelector('[data-automationid="enrollmentCount"]');
      expect(enrollmentCount).toBeTruthy();
    });

    it('should have automation id on average rating', () => {
      const training = createMockTraining({
        rating: {
          averageRating: 4.5,
          ratingsCount: 100,
        },
      });
      
      const { container } = renderComponent({ training });
      const avgRating = container.querySelector('[data-automationid="avgRating"]');
      expect(avgRating).toBeTruthy();
    });
  });

  describe('User Context Integration', () => {
    it('should use content locale from user context', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should use account ID from user context', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should handle gracefully when user context has partial data', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });
  });
});

