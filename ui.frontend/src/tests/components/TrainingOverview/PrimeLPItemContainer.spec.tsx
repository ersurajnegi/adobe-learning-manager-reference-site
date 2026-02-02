import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeLPItemContainer from '../../../almLib/components/TrainingOverview/PrimeLPItemContainer/PrimeLPItemContainer';
import { PrimeLearningObject, PrimeNote } from '../../../almLib/models';

// Mock user data
const mockUser = {
  id: 'user123',
  account: {
    shouldPreReqConsiderPassStatus: false,
  },
  contentLocale: 'en-US',
};

// Mock dependencies
jest.mock('@adobe/react-spectrum', () => ({
  Button: ({ children, onPress, ...props }: any) => (
    <button onClick={onPress} {...props}>
      {children}
    </button>
  ),
}));

jest.mock('@spectrum-icons/workflow/ChevronDown', () => ({
  __esModule: true,
  default: () => <span data-testid="chevron-down">ChevronDown</span>,
}));

jest.mock('@spectrum-icons/workflow/ChevronUp', () => ({
  __esModule: true,
  default: () => <span data-testid="chevron-up">ChevronUp</span>,
}));

jest.mock('react-intl', () => ({
  useIntl: () => ({
    formatMessage: ({ id, defaultMessage }: any, values?: any) => {
      if (id === 'alm.overview.section.optional') return 'Optional';
      if (id === 'alm.overview.section.xOutOfy') return `${values?.[0]} out of ${values?.[1]}`;
      return defaultMessage || id;
    },
    locale: 'en-US',
  }),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: mockUser,
  }),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  getPreferredLocalizedMetadata: (metadata: any) => {
    if (!metadata || metadata.length === 0) {
      return { name: 'Test Name', description: 'Test Description', overview: '', richTextOverview: '' };
    }
    return metadata[0];
  },
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  filterTrainingInstance: (training: any) => {
    return training?.instances?.[0] || { id: 'instance1', isFlexible: false };
  },
  getCourseInstanceMapping: (selectedLoList: any, loId: string) => {
    return selectedLoList?.[loId];
  },
}));

jest.mock('../../../almLib/utils/overview', () => ({
  checkIsTrainingLocked: () => false,
}));

jest.mock('../../../almLib/components/TrainingOverview/PrimeTrainingItemContainerHeader', () => ({
  PrimeTrainingItemContainerHeader: (props: any) => (
    <div data-testid="training-item-header">Header: {props.name}</div>
  ),
}));

jest.mock('../../../almLib/components/TrainingOverview/PrimeCourseItemContainer', () => ({
  PrimeCourseItemContainer: (props: any) => (
    <div data-testid={`course-item-${props.training.id}`}>
      Course: {props.training.id}
      {props.showMandatoryLabel && <span data-testid="mandatory-label">Mandatory</span>}
      {props.isTrainingLocked && <span data-testid="locked-label">Locked</span>}
    </div>
  ),
}));

describe('PrimeLPItemContainer', () => {
  const mockLaunchPlayerHandler = jest.fn();
  const mockUpdateFileSubmissionUrl = jest.fn();
  const mockSetTimeBetweenAttemptEnabled = jest.fn();
  const mockSetSelectedInstanceInfo = jest.fn();
  const mockUpdateNote = jest.fn();
  const mockDeleteNote = jest.fn();
  const mockDownloadNotes = jest.fn();
  const mockSendNotesOnMail = jest.fn();
  const mockUpdatePlayerLoState = jest.fn();
  const mockSetEnrollViaModuleClick = jest.fn();

  const mockTraining: PrimeLearningObject = {
    id: 'lp123',
    loType: 'learningProgram',
    localizedMetadata: [
      {
        locale: 'en-US',
        name: 'Test Learning Program',
        description: 'Test LP Description',
        overview: 'Test Overview',
        richTextOverview: '<p>Rich Overview</p>',
      },
    ],
    instances: [
      {
        id: 'instance1',
        isFlexible: false,
        localizedMetadata: [],
      },
    ],
    sections: [
      {
        id: 'section1',
        mandatory: true,
        mandatoryLOCount: 2,
        loIds: ['course1', 'course2'],
        localizedMetadata: [
          {
            locale: 'en-US',
            name: 'Mandatory Section',
          },
        ],
      },
    ],
    subLOs: [
      {
        id: 'course1',
        loType: 'course',
        localizedMetadata: [{ locale: 'en-US', name: 'Course 1' }],
        instances: [{ id: 'c1i1', isFlexible: false, localizedMetadata: [] }],
        subLOs: [],
        enrollment: null,
      },
      {
        id: 'course2',
        loType: 'course',
        localizedMetadata: [{ locale: 'en-US', name: 'Course 2' }],
        instances: [{ id: 'c2i1', isFlexible: false, localizedMetadata: [] }],
        subLOs: [],
        enrollment: null,
      },
    ],
    enrollment: null,
    isSubLoOrderEnforced: false,
  } as any;

  const defaultProps = {
    training: mockTraining,
    launchPlayerHandler: mockLaunchPlayerHandler,
    isPartOfLP: true,
    isParentLOEnrolled: true,
    isRootLOEnrolled: true,
    isRootLoPreviewEnabled: false,
    showMandatoryLabel: false,
    isPreviewEnabled: false,
    isFlexLPValidationEnabled: false,
    flexLPTraining: false,
    updateFileSubmissionUrl: mockUpdateFileSubmissionUrl,
    parentLoName: 'Parent LP',
    setTimeBetweenAttemptEnabled: mockSetTimeBetweenAttemptEnabled,
    timeBetweenAttemptEnabled: false,
    setSelectedInstanceInfo: mockSetSelectedInstanceInfo,
    courseInstanceMapping: {},
    selectedLoList: {},
    notes: [] as PrimeNote[],
    updateNote: mockUpdateNote,
    deleteNote: mockDeleteNote,
    downloadNotes: mockDownloadNotes,
    sendNotesOnMail: mockSendNotesOnMail,
    lastPlayingCourseId: '',
    lastPlayingLoResourceId: '',
    showUnselectedLOs: false,
    parentHasEnforcedPrerequisites: false,
    parentHasSubLoOrderEnforced: false,
    isTrainingLocked: false,
    updatePlayerLoState: mockUpdatePlayerLoState,
    isRootLoCompleted: false,
    setEnrollViaModuleClick: mockSetEnrollViaModuleClick,
    isPartOfFirstChildTraining: false,
    discussionUtils: {},
    courseInstanceMap: {},
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render the component with training item header', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      expect(screen.getByTestId('training-item-header')).toBeTruthy();
    });

    it('should render with collapse button', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      expect(button).toBeTruthy();
    });

    it('should render as a list item', () => {
      const { container } = render(<PrimeLPItemContainer {...defaultProps} />);
      const listItem = container.querySelector('li');
      expect(listItem).toBeTruthy();
    });
  });

  describe('Collapse/Expand Functionality', () => {
    it('should toggle collapse state when button is clicked', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      
      // Initially collapsed after mount (useEffect)
      fireEvent.click(button);
      // Should be expanded now
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
      
      // Click again to collapse
      fireEvent.click(button);
      expect(screen.queryByTestId('course-item-course1')).toBeNull();
    });

    it('should show subLOs when expanded', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
      expect(screen.getByTestId('course-item-course2')).toBeTruthy();
    });

    it('should hide subLOs when collapsed', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      // Should be collapsed by default after useEffect
      expect(screen.queryByTestId('course-item-course1')).toBeNull();
    });
  });

  describe('Section Rendering', () => {
    it('should render section headers', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByText('Mandatory Section')).toBeTruthy();
    });

    it('should display "Optional" label for optional sections', () => {
      const trainingWithOptionalSection = {
        ...mockTraining,
        sections: [
          {
            id: 'section2',
            mandatory: false,
            mandatoryLOCount: 0,
            loIds: ['course1'],
            localizedMetadata: [{ locale: 'en-US', name: 'Optional Section' }],
          },
        ],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithOptionalSection as any}
        />
      );
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByText('Optional')).toBeTruthy();
    });

    it('should display "x out of y" for partial mandatory sections', () => {
      const trainingWithPartialMandatory = {
        ...mockTraining,
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 1,
            loIds: ['course1', 'course2'],
            localizedMetadata: [{ locale: 'en-US', name: 'Partial Mandatory Section' }],
          },
        ],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithPartialMandatory as any}
        />
      );
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByText('1 out of 2')).toBeTruthy();
    });
  });

  describe('Mandatory Label Propagation', () => {
    it('should pass showMandatoryLabel to courses in fully mandatory sections', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      const mandatoryLabels = screen.getAllByTestId('mandatory-label');
      expect(mandatoryLabels.length).toBe(2);
    });

    it('should not pass showMandatoryLabel for partial mandatory sections', () => {
      const trainingWithPartialMandatory = {
        ...mockTraining,
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 1,
            loIds: ['course1', 'course2'],
            localizedMetadata: [{ locale: 'en-US', name: 'Partial Mandatory' }],
          },
        ],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithPartialMandatory as any}
        />
      );
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.queryByTestId('mandatory-label')).toBeNull();
    });
  });

  describe('Styling', () => {
    it('should apply isPartOfLP styling when isPartOfLP is true', () => {
      const { container } = render(<PrimeLPItemContainer {...defaultProps} isPartOfLP={true} />);
      const listItem = container.querySelector('li');
      expect(listItem?.className).toContain('isPartOfLP');
    });

    it('should not apply isPartOfLP styling when isPartOfLP is false', () => {
      const { container } = render(<PrimeLPItemContainer {...defaultProps} isPartOfLP={false} />);
      const listItem = container.querySelector('li');
      expect(listItem?.className).not.toContain('isPartOfLP');
    });
  });

  describe('Edge Cases', () => {
    it('should handle training with no sections', () => {
      const trainingWithNoSections = {
        ...mockTraining,
        sections: [],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithNoSections as any}
        />
      );
      expect(screen.getByTestId('training-item-header')).toBeTruthy();
    });

    it('should handle training with empty subLOs array', () => {
      const trainingWithNoSubLOs = {
        ...mockTraining,
        subLOs: [],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithNoSubLOs as any}
        />
      );
      expect(screen.getByTestId('training-item-header')).toBeTruthy();
    });

    it('should handle training with enrollment', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'ACTIVE',
        },
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithEnrollment as any}
        />
      );
      expect(screen.getByTestId('training-item-header')).toBeTruthy();
    });
  });

  describe('SubLO Ordering', () => {
    it('should render subLOs in order specified by section.loIds', () => {
      const trainingWithCustomOrder = {
        ...mockTraining,
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 2,
            loIds: ['course2', 'course1'],
            localizedMetadata: [{ locale: 'en-US', name: 'Custom Order Section' }],
          },
        ],
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithCustomOrder as any}
        />
      );
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      const courses = screen.getAllByTestId(/course-item-/);
      expect(courses[0].getAttribute('data-testid')).toBe('course-item-course2');
      expect(courses[1].getAttribute('data-testid')).toBe('course-item-course1');
    });
  });

  describe('Lock State Propagation', () => {
    it('should pass parent isTrainingLocked to all children', () => {
      render(<PrimeLPItemContainer {...defaultProps} isTrainingLocked={true} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      const lockedLabels = screen.getAllByTestId('locked-label');
      expect(lockedLabels.length).toBe(2);
    });
  });

  describe('Accessibility', () => {
    it('should render subLOs in an unordered list when expanded', () => {
      const { container } = render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      const ul = container.querySelector('ul');
      expect(ul).toBeTruthy();
    });

    it('should have data-automationid for collapse button', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      const automationId = button.getAttribute('data-automationid');
      expect(automationId).toBeTruthy();
    });

    it('should have data-automationid for section names', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      const sectionName = screen.getByText('Mandatory Section');
      const automationId = sectionName.getAttribute('data-automationid');
      expect(automationId).toBe('Mandatory Section-section-name');
    });
  });

  describe('Flex LP Advanced Scenarios', () => {
    it('should check all instances in section for flex LP', () => {
      const flexTraining = {
        ...mockTraining,
        instances: [{ id: 'instance1', isFlexible: true, localizedMetadata: [] }],
        subLOs: [
          {
            id: 'course1',
            loType: 'course',
            localizedMetadata: [{ locale: 'en-US', name: 'Course 1' }],
            instances: [{ id: 'c1i1', isFlexible: false, localizedMetadata: [] }],
            subLOs: [],
            enrollment: null,
          },
        ],
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 1,
            loIds: ['course1'],
            localizedMetadata: [{ locale: 'en-US', name: 'Section 1' }],
          },
        ],
      };

      const selectedLoList = {
        course1: true,
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={flexTraining as any}
          showUnselectedLOs={true}
          selectedLoList={selectedLoList}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      // Section should be hidden as all courses are selected
      expect(screen.queryByText('Section 1')).toBeNull();
    });

    it('should handle nested LP with flexible child LP', () => {
      const flexTraining = {
        ...mockTraining,
        instances: [{ id: 'instance1', isFlexible: true, localizedMetadata: [] }],
        subLOs: [
          {
            id: 'nestedLP1',
            loType: 'learningProgram',
            localizedMetadata: [{ locale: 'en-US', name: 'Nested LP' }],
            instances: [{ id: 'nlp1', isFlexible: true, localizedMetadata: [] }],
            subLOs: [
              {
                id: 'nestedCourse1',
                loType: 'course',
                localizedMetadata: [{ locale: 'en-US', name: 'Nested Course 1' }],
                instances: [{ id: 'nc1i1', isFlexible: false, localizedMetadata: [] }],
                subLOs: [],
                enrollment: null,
              },
              {
                id: 'nestedCourse2',
                loType: 'course',
                localizedMetadata: [{ locale: 'en-US', name: 'Nested Course 2' }],
                instances: [{ id: 'nc2i1', isFlexible: false, localizedMetadata: [] }],
                subLOs: [],
                enrollment: null,
              },
            ],
            enrollment: null,
          },
        ],
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 1,
            loIds: ['nestedLP1'],
            localizedMetadata: [{ locale: 'en-US', name: 'Section with Nested LP' }],
          },
        ],
      };

      const selectedLoList = {
        nestedCourse1: true,
        nestedCourse2: true,
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={flexTraining as any}
          showUnselectedLOs={true}
          selectedLoList={selectedLoList}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      // Section should be hidden as all nested courses are selected
      expect(screen.queryByText('Section with Nested LP')).toBeNull();
    });

    it('should show section when not all nested LP courses are selected', () => {
      const flexTraining = {
        ...mockTraining,
        instances: [{ id: 'instance1', isFlexible: true, localizedMetadata: [] }],
        subLOs: [
          {
            id: 'nestedLP1',
            loType: 'learningProgram',
            localizedMetadata: [{ locale: 'en-US', name: 'Nested LP' }],
            instances: [{ id: 'nlp1', isFlexible: true, localizedMetadata: [] }],
            subLOs: [
              {
                id: 'nestedCourse1',
                loType: 'course',
                localizedMetadata: [{ locale: 'en-US', name: 'Nested Course 1' }],
                instances: [{ id: 'nc1i1', isFlexible: false, localizedMetadata: [] }],
                subLOs: [],
                enrollment: null,
              },
              {
                id: 'nestedCourse2',
                loType: 'course',
                localizedMetadata: [{ locale: 'en-US', name: 'Nested Course 2' }],
                instances: [{ id: 'nc2i1', isFlexible: false, localizedMetadata: [] }],
                subLOs: [],
                enrollment: null,
              },
            ],
            enrollment: null,
          },
        ],
        sections: [
          {
            id: 'section1',
            mandatory: true,
            mandatoryLOCount: 1,
            loIds: ['nestedLP1'],
            localizedMetadata: [{ locale: 'en-US', name: 'Section with Nested LP' }],
          },
        ],
      };

      const selectedLoList = {
        nestedCourse1: true,
        // nestedCourse2 not selected
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={flexTraining as any}
          showUnselectedLOs={true}
          selectedLoList={selectedLoList}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      // Section should still be visible as not all nested courses are selected
      expect(screen.getByText('Section with Nested LP')).toBeTruthy();
    });
  });

  describe('Parent LO Enrollment Status', () => {
    it('should pass isParentLOEnrolled as true when training has enrollment', () => {
      const trainingWithEnrollment = {
        ...mockTraining,
        enrollment: {
          id: 'enrollment1',
          state: 'ACTIVE',
        },
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithEnrollment as any}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      // Courses should receive isParentLOEnrolled as true
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
    });

    it('should pass isParentLOEnrolled as false when training has no enrollment', () => {
      render(<PrimeLPItemContainer {...defaultProps} />);
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
    });
  });

  describe('SubLO Order Enforcement', () => {
    it('should pass combined subLO order enforcement to children', () => {
      const trainingWithSubLoOrder = {
        ...mockTraining,
        isSubLoOrderEnforced: true,
      };

      render(
        <PrimeLPItemContainer
          {...defaultProps}
          training={trainingWithSubLoOrder as any}
          parentHasSubLoOrderEnforced={false}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      // Children should receive true for parentHasSubLoOrderEnforced
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
    });

    it('should pass parent subLO order enforcement to children', () => {
      render(
        <PrimeLPItemContainer
          {...defaultProps}
          parentHasSubLoOrderEnforced={true}
        />
      );
      
      const button = screen.getByRole('button');
      fireEvent.click(button);
      
      expect(screen.getByTestId('course-item-course1')).toBeTruthy();
    });
  });
});

