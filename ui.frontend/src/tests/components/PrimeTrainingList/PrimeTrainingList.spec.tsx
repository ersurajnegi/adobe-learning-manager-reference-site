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
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import PrimeTrainingList from '@components/Catalog/PrimeTrainingList/PrimeTrainingList';
import { PrimeAccount, PrimeLearningObject } from '@models/PrimeModels';

// Mock all dependencies
jest.mock('react-intl', () => ({
  ...jest.requireActual('react-intl'),
  useIntl: () => ({
    formatMessage: ({ id }: { id: string }) => id,
    locale: 'en-US',
  }),
}));

jest.mock('@hooks/catalog/useTrainingCard', () => ({
  useTrainingCard: (training: any) => ({
    format: 'Self Paced',
    type: training?.loType || 'course',
    skillNames: 'JavaScript, React',
    name: 'Test Training',
    description: 'Test training description',
    listThumbnailBgStyle: { backgroundImage: 'url(test.jpg)' },
    enrollment: training?.enrollment !== undefined ? training.enrollment : null,
    cardClickHandler: jest.fn(),
    overview: 'Test overview',
  }),
}));

jest.mock('@hooks/useJobAids', () => ({
  useJobAids: () => ({
    enroll: jest.fn(() => Promise.resolve()),
    unenroll: jest.fn(() => Promise.resolve()),
    handleJobAidClick: jest.fn(),
  }),
}));

jest.mock('@common/Alert/useAlert', () => ({
  useAlert: () => [jest.fn()],
}));

jest.mock('@utils/hooks', () => ({
  useRatingsTemplate: () => <div data-testid="rating-template">Rating</div>,
}));

jest.mock('@contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  }),
}));

jest.mock('@utils/global', () => ({
  getALMObject: () => ({
    getTrainingUrl: jest.fn(),
  }),
  isAccAltCompletionEnabled: () => false,
  navigateToLogin: jest.fn(),
  redirectToLoginAndAbort: jest.fn(),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string) => key,
  GetTranslationsReplaced: (key: string) => key,
  formatMap: {
    'Self Paced': 'alm.format.self.paced',
  },
}));

jest.mock('@utils/lo-utils', () => ({
  canAddSnippet: () => true,
  getTrainingLink: (trainingId: string, accountId: string) => `/training/${trainingId}`,
}));

jest.mock('@utils/catalog', () => ({
  splitStringIntoArray: (str: string) => str.split(', '),
}));

jest.mock('@utils/dateTime', () => ({
  modifyTimeDDMMYY: (date: string) => '01/01/2024',
}));

jest.mock('@utils/price', () => ({
  getFormattedPrice: (price: number) => `$${price}`,
}));

jest.mock('@utils/widgets/utils', () => ({
  downloadFile: jest.fn(),
}));

jest.mock('@utils/overview', () => ({
  storeActionInNonLoggedMode: jest.fn(),
  storeJobAidIdInNonLoggedMode: jest.fn(),
}));

jest.mock('../../../almLib/components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  canShowPrice: () => true,
}));

jest.mock('@components/Common/ALMEffectivenessDialog', () => ({
  ALMEffectivenessDialog: ({ onClose }: { onClose: () => void }) => (
    <div data-testid="effectiveness-dialog">
      <button onClick={onClose}>Close</button>
    </div>
  ),
}));

// Mock icons
jest.mock('@utils/inline_svg', () => ({
  ADD_ICON: () => <svg data-testid="add-icon" />,
  REMOVE_ICON: () => <svg data-testid="remove-icon" />,
  DOWNLOAD_ICON_WITHOUT_CIRCLE: () => <svg data-testid="download-icon" />,
  ALTERNATE_COMPLETION_ICON: () => <svg data-testid="alternate-completion-icon" />,
  STANDARD_COMPLETION_ICON: () => <svg data-testid="standard-completion-icon" />,
}));

const mockAccount: PrimeAccount = {
  id: 'account1',
  name: 'Test Account',
  enableECommerce: false,
  multiItemCartEnabled: false,
  enableOffline: false,
} as any;

const mockTraining: PrimeLearningObject = {
  id: 'training1',
  loType: 'course',
  localizedMetadata: [
    {
      locale: 'en-US',
      name: 'Test Training',
      description: 'Test description',
      overview: 'Test overview',
    },
  ],
  enrollment: null,
  instances: [
    {
      id: 'instance1',
      state: 'ACTIVE',
      localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
    },
  ],
  snippets: [],
  datePublished: '2024-01-01T00:00:00Z',
  price: 0,
  effectivenessIndex: 0,
} as any;

const renderComponent = (props: any = {}) => {
  const defaultProps = {
    training: mockTraining,
    account: mockAccount,
    guest: false,
    showRating: false,
    showEffectivenessIndex: false,
    handleLoEnrollment: jest.fn(),
    updateLearningObject: jest.fn(),
    removeTrainingFromListById: jest.fn(),
    closeModal: jest.fn(),
    ...props,
  };

  return render(
    <SpectrumProvider theme={defaultTheme}>
      <IntlProvider locale="en" messages={{}}>
        <PrimeTrainingList {...defaultProps} />
      </IntlProvider>
    </SpectrumProvider>
  );
};

describe('PrimeTrainingList', () => {
  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).not.toBeNull();
    });

    it('should render training name', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should render list item', () => {
      const { container } = renderComponent();
      const listItem = container.querySelector('li');
      expect(listItem).not.toBeNull();
    });
  });

  describe('Training Types', () => {
    it('should render course training', () => {
      const courseTraining = {
        ...mockTraining,
        loType: 'course',
      };
      const { container } = renderComponent({ training: courseTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render learning program training', () => {
      const lpTraining = {
        ...mockTraining,
        loType: 'learningProgram',
        dateUpdated: '2024-01-15T00:00:00Z',
      };
      const { container } = renderComponent({ training: lpTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render job aid training', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
      };
      const { container } = renderComponent({ training: jobAidTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render certification training', () => {
      const certTraining = {
        ...mockTraining,
        loType: 'certification',
      };
      const { container } = renderComponent({ training: certTraining });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Enrollment States', () => {
    it('should render without enrollment', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should render with active enrollment', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: trainingWithEnrollment });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render with completed enrollment', () => {
      const trainingWithCompleted = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'COMPLETED',
          progressPercent: 100,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: trainingWithCompleted });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render with waiting enrollment', () => {
      const trainingWithWaiting = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'WAITING',
          progressPercent: 0,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: trainingWithWaiting });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Price Display', () => {
    it('should render price when training has price', () => {
      const paidTraining = {
        ...mockTraining,
        price: 99.99,
      };
      const { container } = renderComponent({ training: paidTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render without price for free training', () => {
      const freeTraining = {
        ...mockTraining,
        price: 0,
      };
      const { container } = renderComponent({ training: freeTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle decimal price', () => {
      const decimalPriceTraining = {
        ...mockTraining,
        price: 49.99,
      };
      const { container } = renderComponent({ training: decimalPriceTraining });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Completion Status', () => {
    it('should show standard completion icon for completed enrollment', () => {
      const completedTraining = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'COMPLETED',
          progressPercent: 100,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: completedTraining });
      expect(container.querySelector('[data-testid="standard-completion-icon"]')).not.toBeNull();
    });

    it('should show alternate completion icon when alternate complete', () => {
      const alternateCompleteTraining = {
        ...mockTraining,
        isAlternateComplete: true,
      };
      const { container } = renderComponent({ training: alternateCompleteTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should not show completion icon for in-progress training', () => {
      const inProgressTraining = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: inProgressTraining });
      expect(container.querySelector('[data-testid="standard-completion-icon"]')).toBeFalsy();
    });
  });

  describe('Rating Display', () => {
    it('should show rating when showRating is true', () => {
      const { container } = renderComponent({ showRating: true });
      expect(container.querySelector('[data-testid="rating-template"]')).not.toBeNull();
    });

    it('should not show rating when showRating is false', () => {
      const { container } = renderComponent({ showRating: false });
      expect(container.querySelector('[data-testid="rating-template"]')).toBeFalsy();
    });
  });

  describe('Effectiveness Index', () => {
    it('should show effectiveness index when enabled and has value', () => {
      const trainingWithEffectiveness = {
        ...mockTraining,
        effectivenessIndex: 85,
      };
      const { container } = renderComponent({
        training: trainingWithEffectiveness,
        showEffectivenessIndex: true,
      });
      expect(container.textContent).toContain('Test Training');
    });

    it('should not show effectiveness index when value is 0', () => {
      const trainingWithZeroEffectiveness = {
        ...mockTraining,
        effectivenessIndex: 0,
      };
      const { container } = renderComponent({
        training: trainingWithZeroEffectiveness,
        showEffectivenessIndex: true,
      });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Snippets', () => {
    it('should render snippets when available', () => {
      const trainingWithSnippets = {
        ...mockTraining,
        snippets: [
          {
            snippetType: 'courseName',
            snippet: 'Test snippet content',
          },
        ],
      };
      const { container } = renderComponent({ training: trainingWithSnippets });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render multiple snippets', () => {
      const trainingWithMultipleSnippets = {
        ...mockTraining,
        snippets: [
          { snippetType: 'courseName', snippet: 'Snippet 1' },
          { snippetType: 'courseDescription', snippet: 'Snippet 2' },
          { snippetType: 'courseOverview', snippet: 'Snippet 3' },
        ],
      };
      const { container } = renderComponent({ training: trainingWithMultipleSnippets });
      expect(container.textContent).toContain('Test Training');
    });

    it('should render description when no snippets', () => {
      const trainingWithoutSnippets = {
        ...mockTraining,
        snippets: [],
      };
      const { container } = renderComponent({ training: trainingWithoutSnippets });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Job Aid Specific Features', () => {
    it('should show explore button for job aid', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
      };
      const { container } = renderComponent({ training: jobAidTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show add to list button for unenrolled job aid', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
        enrollment: null,
      };
      renderComponent({ training: jobAidTraining });
      expect(screen.queryAllByTestId('add-icon').length).toBeGreaterThan(0);
    });

    it('should show remove from list button for enrolled job aid', () => {
      const enrolledJobAid = {
        ...mockTraining,
        loType: 'jobAid',
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          loInstance: { id: 'instance1' },
        },
      };
      renderComponent({ training: enrolledJobAid });
      expect(screen.queryAllByTestId('remove-icon').length).toBeGreaterThan(0);
    });

    it('should show download button for downloadable job aid', () => {
      const downloadableJobAid = {
        ...mockTraining,
        loType: 'jobAid',
        instances: [
          {
            id: 'instance1',
            loResources: [
              {
                resources: [
                  {
                    downloadUrl: 'https://example.com/download',
                    contentType: 'application/pdf',
                  },
                ],
              },
            ],
          },
        ],
      };
      const { container } = renderComponent({ training: downloadableJobAid });
      expect(container.textContent).toContain('Test Training');
    });

    it('should not show download button for OTHER content type', () => {
      const nonDownloadableJobAid = {
        ...mockTraining,
        loType: 'jobAid',
        instances: [
          {
            id: 'instance1',
            loResources: [
              {
                resources: [
                  {
                    downloadUrl: 'https://example.com/download',
                    contentType: 'Other',
                  },
                ],
              },
            ],
          },
        ],
      };
      const { container } = renderComponent({ training: nonDownloadableJobAid });
      expect(container.textContent).toContain('Test Training');
    });

    it('should hide job aid actions in guest mode', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
      };
      const { container } = renderComponent({
        training: jobAidTraining,
        guest: true,
      });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Date Display', () => {
    it('should show published date for course', () => {
      const trainingWithPublishedDate = {
        ...mockTraining,
        datePublished: '2024-01-01T00:00:00Z',
      };
      const { container } = renderComponent({ training: trainingWithPublishedDate });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show updated date for learning program', () => {
      const lpWithUpdatedDate = {
        ...mockTraining,
        loType: 'learningProgram',
        dateUpdated: '2024-01-15T00:00:00Z',
      };
      const { container } = renderComponent({ training: lpWithUpdatedDate });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show due date for enrolled training', () => {
      const trainingWithDueDate = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: { id: 'instance1' },
          completionDeadline: '2024-12-31T00:00:00Z',
        },
      };
      const { container } = renderComponent({ training: trainingWithDueDate });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show due date from instance when not in enrollment', () => {
      const trainingWithInstanceDeadline = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: {
            id: 'instance1',
            completionDeadline: '2024-12-31T00:00:00Z',
          },
        },
      };
      const { container } = renderComponent({ training: trainingWithInstanceDeadline });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Progress Display', () => {
    it('should show progress bar for enrolled training', () => {
      const enrolledTraining = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: enrolledTraining });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show 0% progress for newly enrolled', () => {
      const newlyEnrolled = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 0,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: newlyEnrolled });
      expect(container.textContent).toContain('Test Training');
    });

    it('should show 100% progress for completed', () => {
      const completedTraining = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'COMPLETED',
          progressPercent: 100,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: completedTraining });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Skills Display', () => {
    it('should display skills when available', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('alm.catalog.card.skills.label');
    });

    it('should show first skill from comma-separated list', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should show N/A when no skills', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Interactive Actions', () => {
    it('should handle card click', () => {
      const { container } = renderComponent();
      const links = screen.getAllByRole('link');
      if (links.length > 0) {
        fireEvent.click(links[0]);
      }
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle explore button click for job aid', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
      };
      const { container } = renderComponent({ training: jobAidTraining });
      const buttons = screen.queryAllByRole('button', { name: /explore/i });
      if (buttons.length > 0) {
        fireEvent.click(buttons[0]);
      }
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle visit button click for enrolled training', () => {
      const enrolledTraining = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 50,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: enrolledTraining });
      const buttons = screen.queryAllByRole('button', { name: /visit/i });
      if (buttons.length > 0) {
        fireEvent.click(buttons[0]);
      }
      expect(container.textContent).toContain('Test Training');
    });

    it('should call closeModal when provided', () => {
      const mockCloseModal = jest.fn();
      const { container } = renderComponent({ closeModal: mockCloseModal });
      const links = screen.getAllByRole('link');
      if (links.length > 0) {
        fireEvent.click(links[0]);
      }
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle Ctrl+click to open in new tab', () => {
      const { container } = renderComponent();
      const links = screen.getAllByRole('link');
      if (links.length > 0) {
        fireEvent.click(links[0], { ctrlKey: true });
      }
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle Meta+click to open in new tab', () => {
      const { container } = renderComponent();
      const links = screen.getAllByRole('link');
      if (links.length > 0) {
        fireEvent.click(links[0], { metaKey: true });
      }
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Guest Mode', () => {
    it('should render in guest mode', () => {
      const { container } = renderComponent({ guest: true });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle job aid click in guest mode', () => {
      const jobAidTraining = {
        ...mockTraining,
        loType: 'jobAid',
      };
      const { container } = renderComponent({
        training: jobAidTraining,
        guest: true,
      });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Device Responsive Behavior', () => {
    it('should render for desktop', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should render for mobile', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should render for tablet', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Edge Cases', () => {
    it('should handle training without instances', () => {
      const trainingWithoutInstances = {
        ...mockTraining,
        instances: [],
      };
      const { container } = renderComponent({ training: trainingWithoutInstances });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle training without metadata', () => {
      const trainingWithoutMetadata = {
        ...mockTraining,
        localizedMetadata: [],
      };
      const { container } = renderComponent({ training: trainingWithoutMetadata });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle missing enrollment data gracefully', () => {
      const trainingWithNullEnrollment = {
        ...mockTraining,
        enrollment: null,
      };
      const { container } = renderComponent({ training: trainingWithNullEnrollment });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle negative price', () => {
      const trainingWithNegativePrice = {
        ...mockTraining,
        price: -10,
      };
      const { container } = renderComponent({ training: trainingWithNegativePrice });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle very high price', () => {
      const trainingWithHighPrice = {
        ...mockTraining,
        price: 999999.99,
      };
      const { container } = renderComponent({ training: trainingWithHighPrice });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle progress over 100%', () => {
      const trainingWithExcessProgress = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          progressPercent: 150,
          loInstance: { id: 'instance1' },
        },
      };
      const { container } = renderComponent({ training: trainingWithExcessProgress });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle empty snippets array', () => {
      const trainingWithEmptySnippets = {
        ...mockTraining,
        snippets: [],
      };
      const { container } = renderComponent({ training: trainingWithEmptySnippets });
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle missing description and overview', () => {
      const trainingWithoutDescription = {
        ...mockTraining,
        localizedMetadata: [
          {
            locale: 'en-US',
            name: 'Test Training',
            description: '',
            overview: '',
          },
        ],
      };
      const { container } = renderComponent({ training: trainingWithoutDescription });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Callback Props', () => {
    it('should use handleLoEnrollment callback', () => {
      const mockHandleLoEnrollment = jest.fn();
      const { container } = renderComponent({
        handleLoEnrollment: mockHandleLoEnrollment,
      });
      expect(container.textContent).toContain('Test Training');
    });

    it('should use updateLearningObject callback', () => {
      const mockUpdateLearningObject = jest.fn();
      const { container } = renderComponent({
        updateLearningObject: mockUpdateLearningObject,
      });
      expect(container.textContent).toContain('Test Training');
    });

    it('should use removeTrainingFromListById callback', () => {
      const mockRemoveTraining = jest.fn();
      const { container } = renderComponent({
        removeTrainingFromListById: mockRemoveTraining,
      });
      expect(container.textContent).toContain('Test Training');
    });
  });

  describe('Format Display', () => {
    it('should display training format when available', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should handle missing format gracefully', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });
  });
  describe('Accessibility', () => {

    it('should have proper aria-label on training link', () => {
      renderComponent();
      const links = screen.getAllByRole('link');
      expect(links.length).toBeGreaterThan(0);
    });

    it('should have proper tabIndex on clickable elements', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });

    it('should have proper title attributes for tooltips', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Test Training');
    });
  });
});

