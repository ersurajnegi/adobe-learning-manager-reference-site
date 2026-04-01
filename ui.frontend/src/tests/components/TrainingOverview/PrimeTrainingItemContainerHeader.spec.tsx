import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeTrainingItemContainerHeader from '../../../almLib/components/TrainingOverview/PrimeTrainingItemContainerHeader/PrimeTrainingItemContainerHeader';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '../../../almLib/models';

// Mock user data
const mockUser = {
  id: 'user123',
  account: {
    shouldPreReqConsiderPassStatus: false,
  },
  contentLocale: 'en-US',
};

// Mock dependencies
jest.mock('react-intl', () => ({
  useIntl: () => ({
    formatMessage: ({ id, defaultMessage }: any) => {
      if (id === 'alm.overview.label.completed') return 'Completed';
      if (id === 'alm.overview.label.inProgress') return 'In Progress';
      if (id === 'alm.overview.section.required') return 'Required';
      if (id === 'alm.module.session.preview') return 'Preview';
      return defaultMessage || id;
    },
    locale: 'en-US',
  }),
}));

jest.mock('@spectrum-icons/workflow/Visibility', () => ({
  __esModule: true,
  default: () => <span data-testid="visibility-icon">Visibility</span>,
}));

jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => ({
  __esModule: true,
  default: ({ ...props }) => (
    <span data-testid="checkmark-circle" {...props}>
      ✓
    </span>
  ),
}));

jest.mock('@spectrum-icons/workflow/LockClosed', () => ({
  __esModule: true,
  default: ({ ...props }) => (
    <span data-testid="lock-closed" {...props}>
      🔒
    </span>
  ),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: mockUser,
  }),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: jest.fn(() => ({
    navigateToInstancePage: jest.fn(),
    navigateToTrainingOverviewPage: jest.fn(),
  })),
  getTrimmedText: (text: string) => text,
  isAccAltCompletionEnabled: jest.fn(() => false),
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  getEnrolledInstancesCount: jest.fn(() => 1),
  hasSingleActiveInstance: jest.fn(() => true),
  useCanShowRating: () => true,
  useCardIcon: () => ({
    listThumbnailBgStyle: {
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    },
  }),
}));

jest.mock('../../../almLib/utils/dateTime', () => ({
  calculateSecondsToTime: (seconds: number) => `${Math.floor(seconds / 60)} min`,
}));

jest.mock('../../../almLib/utils/catalog', () => ({
  debounce: (fn: Function) => fn,
  splitStringIntoArray: (str: string, separator: string) => str.split(separator),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: any = {
      'text.completedViaAlternate': 'Completed via Alternate',
      'cpw.loType.course': 'Course',
      'text.durationLabel': 'Duration: {0}',
      'alm.overview.complete.prerequisite.message.course': 'Complete prerequisite',
    };
    return translations[key] || key;
  },
  GetTranslationReplaced: (key: string, value: any) => `Duration: ${value}`,
  formatMap: {},
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  ALTERNATE_COMPLETION_ICON: () => <span data-testid="alternate-icon">Alt</span>,
}));

jest.mock('../../../almLib/components/ALMRatings', () => ({
  ALMStarRating: () => <div data-testid="star-rating">★★★★☆</div>,
}));

jest.mock('../../../almLib/common/Alert/useAlert', () => ({
  useAlert: () => [jest.fn()],
}));

jest.mock('../../../almLib/utils/overview', () => ({
  arePrerequisitesEnforcedAndCompleted: jest.fn(() => true),
  storeActionInNonLoggedMode: jest.fn(),
}));

jest.mock('../../../almLib/utils/lo-utils', () => ({
  checkIsLockedForDisplay: jest.fn(() => false),
  displayPendingRequirements: jest.fn(),
  isTrainingCompleted: (enrollment: any) => enrollment?.state === 'COMPLETED',
  shouldShowOnlyExternalAuthor: jest.fn(() => false),
}));

jest.mock('../../../almLib/utils/breadcrumbUtils', () => ({
  pushToBreadcrumbPath: jest.fn(),
}));

describe('PrimeTrainingItemContainerHeader', () => {
  const mockLaunchPlayerHandler = jest.fn();

  const mockTraining: PrimeLearningObject = {
    id: 'course123',
    loType: 'course',
    loFormat: 'self-paced',
    authorNames: ['John Doe'],
    duration: 3600,
    hasPreview: false,
    rating: {
      averageRating: 4.5,
      ratingsCount: 100,
    },
    enrollment: null,
    isAlternateComplete: false,
  } as any;

  const mockInstance: PrimeLearningObjectInstance = {
    id: 'instance123',
    isFlexible: false,
  } as any;

  const defaultProps = {
    name: 'Test Course',
    description: 'Test description',
    overview: 'Test overview',
    richTextOverview: '',
    training: mockTraining,
    trainingInstance: mockInstance,
    launchPlayerHandler: mockLaunchPlayerHandler,
    isParentFlexLP: false,
    flexLPTraining: false,
    isRootLOEnrolled: false,
    isPartOfLP: false,
    isPartOfCertification: false,
    showMandatoryLabel: false,
    isprerequisiteLO: false,
    isPreviewEnabled: false,
    isParentLOEnrolled: false,
    parentLoName: '',
    parentHasEnforcedPrerequisites: false,
    parentHasSubLoOrderEnforced: false,
    isPartOfFirstChildTraining: false,
    isTrainingLocked: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render training name', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(screen.getByText('Test Course')).toBeTruthy();
    });

    it('should render author names', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(screen.getByText('John Doe')).toBeTruthy();
    });

    it('should render component without errors', () => {
      const { container } = render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(container.querySelector('button')).toBeTruthy();
    });
  });

  describe('Duration Display', () => {
    it('should display duration', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(screen.getByText(/Duration:/)).toBeTruthy();
    });

    it('should not display duration for prerequisite LO', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} isprerequisiteLO={true} />);
      expect(screen.queryByTestId('Test Course-duration')).toBeNull();
    });
  });

  describe('Mandatory Label', () => {
    it('should display required label when mandatory', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} showMandatoryLabel={true} />);
      expect(screen.getByText('Required')).toBeTruthy();
    });

    it('should not display required label by default', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(screen.queryByText('Required')).toBeNull();
    });
  });

  describe('Lock State', () => {
    it('should apply locked class when locked', () => {
      const { checkIsLockedForDisplay } = require('../../../almLib/utils/lo-utils');
      checkIsLockedForDisplay.mockReturnValue(true);

      const { container } = render(
        <PrimeTrainingItemContainerHeader {...defaultProps} isTrainingLocked={true} />
      );
      const header = container.querySelector('[data-automationid="Test Course-header"]');
      expect(header?.className).toContain('locked');
    });
  });

  describe('Rating Display', () => {
    it('should display rating', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      expect(screen.getByTestId('star-rating')).toBeTruthy();
    });
  });

  describe('Status Display', () => {
    it('should display completed status', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'COMPLETED',
          hasPassed: true,
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isParentLOEnrolled={true}
        />
      );
      expect(screen.getByText('Completed')).toBeTruthy();
    });

    it('should display in progress status', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isParentLOEnrolled={true}
        />
      );
      expect(screen.getByText('In Progress')).toBeTruthy();
    });
  });

  describe('Preview Functionality', () => {
    it('should display preview when enabled', () => {
      const trainingWithPreview = {
        ...mockTraining,
        hasPreview: true,
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithPreview as any}
          isPreviewEnabled={true}
        />
      );
      expect(screen.getByText('Preview')).toBeTruthy();
    });

    it('should call handler when preview clicked', () => {
      const trainingWithPreview = {
        ...mockTraining,
        hasPreview: true,
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithPreview as any}
          isPreviewEnabled={true}
        />
      );

      fireEvent.click(screen.getByText('Preview'));
      expect(mockLaunchPlayerHandler).toHaveBeenCalled();
    });
  });

  describe('Click Handlers', () => {
    it('should handle click without errors', () => {
      const { container } = render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }
      expect(header).toBeTruthy();
    });

    it('should launch player for enrolled course', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      const { container } = render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isRootLOEnrolled={true}
        />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(mockLaunchPlayerHandler).toHaveBeenCalledWith({
        id: 'course123',
        trainingInstanceId: 'instance123',
      });
    });
  });

  describe('Prerequisite Message', () => {
    it('should display prerequisite message', () => {
      const { arePrerequisitesEnforcedAndCompleted } = require('../../../almLib/utils/overview');
      arePrerequisitesEnforcedAndCompleted.mockReturnValue(false);

      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isPartOfLP={true}
          isParentLOEnrolled={true}
        />
      );

      expect(screen.getByText('Complete prerequisite')).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label for title', () => {
      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      const titleButton = screen.getByLabelText('Test Course');
      expect(titleButton).toBeTruthy();
    });

    it('should have data-automationid for header', () => {
      const { container } = render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      const header = container.querySelector('[data-automationid="Test Course-header"]');
      expect(header).toBeTruthy();
    });

    it('should have data-automationid for card', () => {
      const { container } = render(<PrimeTrainingItemContainerHeader {...defaultProps} />);
      const card = container.querySelector('[data-automationid="Test Course-lo-card"]');
      expect(card).toBeTruthy();
    });
  });

  describe('Styling', () => {
    it('should apply isPartOfParentLO class for LP', () => {
      const { container } = render(
        <PrimeTrainingItemContainerHeader {...defaultProps} isPartOfLP={true} />
      );
      const header = container.querySelector('[data-automationid="Test Course-header"]');
      expect(header?.className).toContain('isPartOfParentLO');
    });

    it('should apply locked class when disabled', () => {
      const { checkIsLockedForDisplay } = require('../../../almLib/utils/lo-utils');
      checkIsLockedForDisplay.mockReturnValue(true);

      const { container } = render(
        <PrimeTrainingItemContainerHeader {...defaultProps} isTrainingLocked={true} />
      );
      const header = container.querySelector('[data-automationid="Test Course-header"]');
      expect(header?.className).toContain('locked');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty author names', () => {
      const trainingWithoutAuthors = {
        ...mockTraining,
        authorNames: [],
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithoutAuthors as any}
        />
      );
      expect(screen.queryByTestId('Test Course-author-names')).toBeNull();
    });

    it('should handle no duration', () => {
      const trainingWithoutDuration = {
        ...mockTraining,
        duration: 0,
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithoutDuration as any}
        />
      );
      expect(screen.queryByTestId('Test Course-duration')).toBeNull();
    });

    it('should handle no rating', () => {
      const trainingWithoutRating = {
        ...mockTraining,
        rating: {
          averageRating: 0,
          ratingsCount: 0,
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithoutRating as any}
        />
      );
      expect(screen.queryByTestId('star-rating')).toBeNull();
    });
  });

  describe('Locked Training Behavior', () => {
    it('should call handleDisabledLoClick for locked course', () => {
      const {
        checkIsLockedForDisplay,
        displayPendingRequirements,
      } = require('../../../almLib/utils/lo-utils');
      checkIsLockedForDisplay.mockReturnValue(true);

      const { container } = render(
        <PrimeTrainingItemContainerHeader {...defaultProps} isTrainingLocked={true} />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(displayPendingRequirements).toHaveBeenCalled();
    });

    it('should not call handleDisabledLoClick for locked non-course', () => {
      const {
        checkIsLockedForDisplay,
        displayPendingRequirements,
      } = require('../../../almLib/utils/lo-utils');
      checkIsLockedForDisplay.mockReturnValue(true);

      const lpTraining = {
        ...mockTraining,
        loType: 'learningProgram',
      };

      const { container } = render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={lpTraining as any}
          isTrainingLocked={true}
        />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      // Should not call displayPendingRequirements for non-course types
      expect(displayPendingRequirements).not.toHaveBeenCalled();
    });
  });

  describe('Navigation and URL Handling', () => {
    beforeEach(() => {
      const { getALMObject } = require('../../../almLib/utils/global');
      getALMObject.mockReturnValue({
        navigateToInstancePage: jest.fn(),
        navigateToTrainingOverviewPage: jest.fn(),
      });
    });

    it('should handle trainingId URL pattern', () => {
      (window as any).location.href = 'http://localhost/trainingId/course123/instance456';
      const { pushToBreadcrumbPath } = require('../../../almLib/utils/breadcrumbUtils');

      render(<PrimeTrainingItemContainerHeader {...defaultProps} parentLoName="Parent" />);

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(pushToBreadcrumbPath).toHaveBeenCalled();
    });

    it('should handle learningProgram URL pattern', () => {
      (window as any).location.href = 'http://localhost/learningProgram/lp123';
      const { pushToBreadcrumbPath } = require('../../../almLib/utils/breadcrumbUtils');

      render(<PrimeTrainingItemContainerHeader {...defaultProps} parentLoName="Parent LP" />);

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(pushToBreadcrumbPath).toHaveBeenCalled();
    });

    it('should handle certification URL pattern', () => {
      (window as any).location.href = 'http://localhost/certification/cert123';
      const { pushToBreadcrumbPath } = require('../../../almLib/utils/breadcrumbUtils');

      render(<PrimeTrainingItemContainerHeader {...defaultProps} parentLoName="Parent Cert" />);

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(pushToBreadcrumbPath).toHaveBeenCalled();
    });

    it('should handle course URL pattern', () => {
      (window as any).location.href = 'http://localhost/course/course123';
      const { pushToBreadcrumbPath } = require('../../../almLib/utils/breadcrumbUtils');

      render(<PrimeTrainingItemContainerHeader {...defaultProps} parentLoName="Parent Course" />);

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(pushToBreadcrumbPath).toHaveBeenCalled();
    });

    it('should navigate to instance page when multiple instances exist', () => {
      const { getALMObject } = require('../../../almLib/utils/global');
      const { hasSingleActiveInstance } = require('../../../almLib/utils/hooks');

      hasSingleActiveInstance.mockReturnValue(false);
      const mockNavigateToInstancePage = jest.fn();
      getALMObject.mockReturnValue({
        navigateToInstancePage: mockNavigateToInstancePage,
        navigateToTrainingOverviewPage: jest.fn(),
      });

      render(<PrimeTrainingItemContainerHeader {...defaultProps} />);

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(mockNavigateToInstancePage).toHaveBeenCalledWith('course123');
    });

    it('should navigate to instance page when enrollment has no instance', () => {
      const { getALMObject } = require('../../../almLib/utils/global');
      const { hasSingleActiveInstance } = require('../../../almLib/utils/hooks');

      hasSingleActiveInstance.mockReturnValue(false);
      const mockNavigateToInstancePage = jest.fn();
      getALMObject.mockReturnValue({
        navigateToInstancePage: mockNavigateToInstancePage,
        navigateToTrainingOverviewPage: jest.fn(),
      });

      const trainingWithEnrollmentNoInstance = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
          loInstance: null,
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollmentNoInstance as any}
        />
      );

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(mockNavigateToInstancePage).toHaveBeenCalledWith('course123');
    });

    it('should navigate to instance page for multienrollment with multiple enrolled', () => {
      const { getALMObject } = require('../../../almLib/utils/global');
      const {
        hasSingleActiveInstance,
        getEnrolledInstancesCount,
      } = require('../../../almLib/utils/hooks');

      hasSingleActiveInstance.mockReturnValue(false);
      getEnrolledInstancesCount.mockReturnValue(2);
      const mockNavigateToInstancePage = jest.fn();
      getALMObject.mockReturnValue({
        navigateToInstancePage: mockNavigateToInstancePage,
        navigateToTrainingOverviewPage: jest.fn(),
      });

      const trainingWithMultienrollment = {
        ...mockTraining,
        multienrollmentEnabled: true,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithMultienrollment as any}
        />
      );

      const titleButton = screen.getByLabelText('Test Course');
      fireEvent.click(titleButton);

      expect(mockNavigateToInstancePage).toHaveBeenCalledWith('course123');
    });
  });

  describe('Alternate Completion', () => {
    it('should display alternate completion when enabled and training is alternate complete', () => {
      const { isAccAltCompletionEnabled } = require('../../../almLib/utils/global');
      isAccAltCompletionEnabled.mockReturnValue(true);

      const trainingWithAlternateCompletion = {
        ...mockTraining,
        isAlternateComplete: true,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithAlternateCompletion as any}
          isParentLOEnrolled={true}
        />
      );

      expect(screen.getByText('Completed via Alternate')).toBeTruthy();
      expect(screen.getByTestId('alternate-icon')).toBeTruthy();
    });

    it('should not display alternate completion when feature disabled', () => {
      const { isAccAltCompletionEnabled } = require('../../../almLib/utils/global');
      isAccAltCompletionEnabled.mockReturnValue(false);

      const trainingWithAlternateCompletion = {
        ...mockTraining,
        isAlternateComplete: true,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithAlternateCompletion as any}
          isParentLOEnrolled={true}
        />
      );

      expect(screen.queryByText('Completed via Alternate')).toBeNull();
    });
  });

  describe('Player Launch Scenarios', () => {
    it('should not launch player when not enrolled', () => {
      const { container } = render(
        <PrimeTrainingItemContainerHeader {...defaultProps} isRootLOEnrolled={true} />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not launch player for non-course training', () => {
      const lpTraining = {
        ...mockTraining,
        loType: 'learningProgram',
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      const { container } = render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={lpTraining as any}
          isRootLOEnrolled={true}
        />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not launch player when not root LO enrolled', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      const { container } = render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isRootLOEnrolled={false}
        />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not launch player for flex LP training', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'STARTED',
        },
      };

      const { container } = render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithEnrollment as any}
          isRootLOEnrolled={true}
          flexLPTraining={true}
        />
      );

      const header = container.querySelector('[data-automationid="Test Course-header"]');
      if (header) {
        fireEvent.click(header);
      }

      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should handle navigate-to-training button click', () => {
      const { container } = render(<PrimeTrainingItemContainerHeader {...defaultProps} />);

      const navigateButton = container.querySelector('#navigate-to-training');
      expect(navigateButton).toBeTruthy();
    });
  });

  describe('Pass Status Consideration', () => {
    it('should show completed status when pass status consideration is enabled and passed', () => {
      const trainingWithPassedEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'COMPLETED',
          hasPassed: true,
          progressPercent: 100,
        },
      };

      render(
        <PrimeTrainingItemContainerHeader
          {...defaultProps}
          training={trainingWithPassedEnrollment as any}
          isParentLOEnrolled={true}
        />
      );

      expect(screen.getByText('Completed')).toBeTruthy();
    });
  });
});
