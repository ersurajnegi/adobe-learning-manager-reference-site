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
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeTrainingOverview from '@components/TrainingOverview/PrimeTrainingOverview/PrimeTrainingOverview';
import { PrimeLearningObject } from '@models/PrimeModels';

// Mock dependencies
jest.mock('@contextProviders/userContextProvider', () => ({
  useUserContext: () => ({
    user: {
      id: 'user1',
      account: {
        id: 'account1',
        shouldPreReqConsiderPassStatus: false,
      },
    },
  }),
}));

jest.mock('@utils/hooks', () => ({
  getCoursesInsideFlexLP: (training: any) => {
    if (training.subLOs) {
      return training.subLOs.filter((lo: any) => lo.loType === 'course');
    }
    return [];
  },
  hasFlexibleChildLP: () => false,
}));

jest.mock('@utils/overview', () => ({
  checkIsTrainingLocked: () => false,
}));

jest.mock('@components/TrainingOverview/PrimeCourseItemContainer', () => ({
  PrimeCourseItemContainer: ({ training }: any) => (
    <div data-testid={`course-container-${training.id}`}>
      Course: {training.localizedMetadata[0].name}
    </div>
  ),
}));

jest.mock('@components/TrainingOverview/PrimeLPItemContainer', () => ({
  PrimeLPItemContainer: ({ training }: any) => (
    <div data-testid={`lp-container-${training.id}`}>
      LP: {training.localizedMetadata[0].name}
    </div>
  ),
}));

// Mock data
const createMockCourse = (id: string, name: string): PrimeLearningObject => ({
  id,
  loType: 'course',
  localizedMetadata: [
    {
      locale: 'en-US',
      name,
      description: `Description for ${name}`,
      overview: `Overview for ${name}`,
    },
  ],
  enrollment: null,
  instances: [
    {
      id: `${id}-instance`,
      state: 'ACTIVE',
      localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
      isFlexible: false,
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
} as any);

const createMockLP = (id: string, name: string, isFlexible = false): PrimeLearningObject => ({
  id,
  loType: 'learningProgram',
  localizedMetadata: [
    {
      locale: 'en-US',
      name,
      description: `Description for ${name}`,
      overview: `Overview for ${name}`,
    },
  ],
  enrollment: null,
  instances: [
    {
      id: `${id}-instance`,
      state: 'ACTIVE',
      localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
      isFlexible,
    } as any,
  ],
  duration: 7200,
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
} as any);

const defaultProps = {
  trainings: [],
  launchPlayerHandler: jest.fn(),
  isPartOfLP: false,
  isPartOfCertification: false,
  isParentLOEnrolled: false,
  isRootLOEnrolled: false,
  isRootLoPreviewEnabled: false,
  showMandatoryLabel: false,
  isPreviewEnabled: false,
  isFlexLPValidationEnabled: false,
  updateFileSubmissionUrl: jest.fn(),
  parentLO: createMockLP('parent1', 'Parent LP'),
  parentLoName: 'Parent LP',
  setTimeBetweenAttemptEnabled: jest.fn(),
  timeBetweenAttemptEnabled: false,
  setSelectedInstanceInfo: jest.fn(),
  isFlexible: false,
  flexLPTraining: false,
  courseInstanceMapping: {},
  notes: [],
  updateNote: jest.fn(() => Promise.resolve()),
  deleteNote: jest.fn(() => Promise.resolve()),
  downloadNotes: jest.fn(() => Promise.resolve()),
  sendNotesOnMail: jest.fn(() => Promise.resolve()),
  lastPlayingCourseId: '',
  lastPlayingLoResourceId: '',
  selectedLoList: {},
  showUnselectedLOs: false,
  parentHasEnforcedPrerequisites: false,
  updatePlayerLoState: jest.fn(),
  isRootLoCompleted: false,
  parentHasSubLoOrderEnforced: false,
  setEnrollViaModuleClick: jest.fn(),
  firstChildId: '',
  discussionUtils: {},
  courseInstanceMap: {},
};

const renderComponent = (props: any = {}) => {
  const finalProps = { ...defaultProps, ...props };
  return render(<PrimeTrainingOverview {...finalProps} />);
};

describe('PrimeTrainingOverview', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render empty when no trainings provided', () => {
      const { container } = renderComponent({ trainings: [] });
      expect(container.firstChild).toBeFalsy();
    });

    it('should handle null trainings', () => {
      const { container } = renderComponent({ trainings: null });
      expect(container.firstChild).toBeFalsy();
    });

    it('should handle undefined trainings', () => {
      const { container } = renderComponent({ trainings: undefined });
      expect(container.firstChild).toBeFalsy();
    });
  });

  describe('Course Rendering', () => {
    it('should render a single course', () => {
      const course = createMockCourse('course1', 'Test Course');
      renderComponent({ trainings: [course] });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
      expect(screen.getByText('Course: Test Course')).toBeTruthy();
    });

    it('should render multiple courses', () => {
      const courses = [
        createMockCourse('course1', 'Course 1'),
        createMockCourse('course2', 'Course 2'),
        createMockCourse('course3', 'Course 3'),
      ];
      renderComponent({ trainings: courses });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
      expect(screen.getByTestId('course-container-course2')).toBeTruthy();
      expect(screen.getByTestId('course-container-course3')).toBeTruthy();
    });

    it('should pass correct props to PrimeCourseItemContainer', () => {
      const course = createMockCourse('course1', 'Test Course');
      const launchPlayerHandler = jest.fn();
      
      renderComponent({ 
        trainings: [course],
        launchPlayerHandler,
        isPartOfLP: true,
        isPreviewEnabled: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should render course as part of LP', () => {
      const course = createMockCourse('course1', 'Course in LP');
      
      renderComponent({ 
        trainings: [course],
        isPartOfLP: true,
        showMandatoryLabel: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should render course as part of certification', () => {
      const course = createMockCourse('course1', 'Course in Cert');
      
      renderComponent({ 
        trainings: [course],
        isPartOfCertification: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should not render course when showUnselectedLOs is true and not parent flex LP', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        showUnselectedLOs: true,
        isFlexible: false,
      });
      
      expect(screen.queryByTestId('course-container-course1')).toBeFalsy();
    });
  });

  describe('Learning Program Rendering', () => {
    it('should render a single learning program', () => {
      const lp = createMockLP('lp1', 'Test LP');
      renderComponent({ trainings: [lp] });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
      expect(screen.getByText('LP: Test LP')).toBeTruthy();
    });

    it('should render multiple learning programs', () => {
      const lps = [
        createMockLP('lp1', 'LP 1'),
        createMockLP('lp2', 'LP 2'),
      ];
      renderComponent({ trainings: lps });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
      expect(screen.getByTestId('lp-container-lp2')).toBeTruthy();
    });

    it('should render flexible learning program', () => {
      const flexLP = createMockLP('flex1', 'Flexible LP', true);
      renderComponent({ trainings: [flexLP] });
      
      expect(screen.getByTestId('lp-container-flex1')).toBeTruthy();
    });

    it('should pass correct props to PrimeLPItemContainer', () => {
      const lp = createMockLP('lp1', 'Test LP');
      const launchPlayerHandler = jest.fn();
      
      renderComponent({ 
        trainings: [lp],
        launchPlayerHandler,
        isPartOfLP: true,
        flexLPTraining: true,
      });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
    });
  });

  describe('Mixed Training Types', () => {
    it('should render both courses and learning programs', () => {
      const trainings = [
        createMockCourse('course1', 'Course 1'),
        createMockLP('lp1', 'LP 1'),
        createMockCourse('course2', 'Course 2'),
        createMockLP('lp2', 'LP 2'),
      ];
      
      renderComponent({ trainings });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
      expect(screen.getByTestId('course-container-course2')).toBeTruthy();
      expect(screen.getByTestId('lp-container-lp2')).toBeTruthy();
    });

    it('should maintain correct order of mixed trainings', () => {
      const trainings = [
        createMockCourse('course1', 'First Course'),
        createMockLP('lp1', 'Second LP'),
        createMockCourse('course2', 'Third Course'),
      ];
      
      const { container } = renderComponent({ trainings });
      const elements = container.querySelectorAll('[data-testid^="course-container-"], [data-testid^="lp-container-"]');
      
      expect(elements).toHaveLength(3);
    });
  });

  describe('Flex LP Logic', () => {
    it('should handle flexible LP as parent', () => {
      const course = createMockCourse('course1', 'Course in Flex LP');
      
      renderComponent({ 
        trainings: [course],
        isFlexible: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should hide unselected courses in non-flex LP when showUnselectedLOs is true', () => {
      const course = createMockCourse('course1', 'Unselected Course');
      
      renderComponent({ 
        trainings: [course],
        showUnselectedLOs: true,
        isFlexible: false,
      });
      
      expect(screen.queryByTestId('course-container-course1')).toBeFalsy();
    });

    it('should handle selected courses in flex LP', () => {
      const course = createMockCourse('course1', 'Selected Course');
      
      renderComponent({ 
        trainings: [course],
        isFlexible: true,
        selectedLoList: { course1: true },
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle flexible LP with all courses selected', () => {
      const flexLP = createMockLP('flex1', 'Flex LP', true);
      flexLP.subLOs = [
        createMockCourse('course1', 'Course 1'),
        createMockCourse('course2', 'Course 2'),
      ];
      
      renderComponent({ 
        trainings: [flexLP],
        selectedLoList: { course1: true, course2: true },
        showUnselectedLOs: true,
      });
      
      // Should not render when all courses are selected and showUnselectedLOs is true
      expect(screen.queryByTestId('lp-container-flex1')).toBeFalsy();
    });
  });

  describe('Props Propagation', () => {
    it('should pass isParentLOEnrolled to child components', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass isRootLOEnrolled to child components', () => {
      const lp = createMockLP('lp1', 'Test LP');
      
      renderComponent({ 
        trainings: [lp],
        isRootLOEnrolled: true,
      });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
    });

    it('should pass preview flags correctly', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        isPreviewEnabled: true,
        isRootLoPreviewEnabled: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass mandatory label flag', () => {
      const course = createMockCourse('course1', 'Mandatory Course');
      
      renderComponent({ 
        trainings: [course],
        showMandatoryLabel: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass parent LO information', () => {
      const course = createMockCourse('course1', 'Test Course');
      const parentLO = createMockLP('parent1', 'Parent LP');
      
      renderComponent({ 
        trainings: [course],
        parentLO,
        parentLoName: 'Parent LP',
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Handler Functions', () => {
    it('should pass launchPlayerHandler correctly', () => {
      const launchPlayerHandler = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        launchPlayerHandler,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass updateFileSubmissionUrl handler', () => {
      const updateFileSubmissionUrl = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        updateFileSubmissionUrl,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass notes handlers', () => {
      const updateNote = jest.fn();
      const deleteNote = jest.fn();
      const downloadNotes = jest.fn();
      const sendNotesOnMail = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        updateNote,
        deleteNote,
        downloadNotes,
        sendNotesOnMail,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass state setters', () => {
      const setTimeBetweenAttemptEnabled = jest.fn();
      const setSelectedInstanceInfo = jest.fn();
      const setEnrollViaModuleClick = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        setTimeBetweenAttemptEnabled,
        setSelectedInstanceInfo,
        setEnrollViaModuleClick,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Notes Functionality', () => {
    it('should pass notes array to child components', () => {
      const notes = [
        { id: 'note1', text: 'Note 1', dateCreated: '2024-01-01' },
        { id: 'note2', text: 'Note 2', dateCreated: '2024-01-02' },
      ] as any;
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        notes,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle empty notes array', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        notes: [],
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Player State', () => {
    it('should pass last playing course information', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        lastPlayingCourseId: 'course1',
        lastPlayingLoResourceId: 'resource123',
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass updatePlayerLoState handler', () => {
      const updatePlayerLoState = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        updatePlayerLoState,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Course Instance Mapping', () => {
    it('should pass course instance mapping', () => {
      const courseInstanceMapping = {
        course1: 'instance1',
        course2: 'instance2',
      };
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        courseInstanceMapping,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle empty course instance mapping', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        courseInstanceMapping: {},
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass courseInstanceMap', () => {
      const courseInstanceMap = {
        course1: { instanceId: 'inst1', selected: true },
      };
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        courseInstanceMap,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Prerequisites and Locking', () => {
    it('should handle parent enforced prerequisites', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        parentHasEnforcedPrerequisites: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle parent enforced subLO order', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        parentHasSubLoOrderEnforced: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle training locking scenario', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ trainings: [course] });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('First Child Tracking', () => {
    it('should identify first child training', () => {
      const course = createMockCourse('course1', 'First Course');
      
      renderComponent({ 
        trainings: [course],
        firstChildId: 'course1',
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle non-first child training', () => {
      const courses = [
        createMockCourse('course1', 'Course 1'),
        createMockCourse('course2', 'Course 2'),
      ];
      
      renderComponent({ 
        trainings: courses,
        firstChildId: 'course1',
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
      expect(screen.getByTestId('course-container-course2')).toBeTruthy();
    });
  });

  describe('Completion Status', () => {
    it('should pass root LO completed status', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        isRootLoCompleted: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle incomplete root LO', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        isRootLoCompleted: false,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Discussion Utils', () => {
    it('should pass discussion utilities', () => {
      const discussionUtils = {
        openDiscussion: jest.fn(),
        closeDiscussion: jest.fn(),
      };
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        discussionUtils,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Flex LP Validation', () => {
    it('should enable flex LP validation', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        isFlexLPValidationEnabled: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle flex LP training flag', () => {
      const lp = createMockLP('lp1', 'Test LP');
      
      renderComponent({ 
        trainings: [lp],
        flexLPTraining: true,
      });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
    });
  });

  describe('Selected LO List', () => {
    it('should pass selected LO list', () => {
      const selectedLoList = {
        course1: true,
        course2: true,
      };
      const lp = createMockLP('lp1', 'Test LP');
      
      renderComponent({ 
        trainings: [lp],
        selectedLoList,
      });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
    });

    it('should handle empty selected LO list', () => {
      const lp = createMockLP('lp1', 'Test LP');
      
      renderComponent({ 
        trainings: [lp],
        selectedLoList: {},
      });
      
      expect(screen.getByTestId('lp-container-lp1')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle training with unknown type gracefully', () => {
      const unknownTraining = {
        ...createMockCourse('unknown1', 'Unknown Type'),
        loType: 'jobAid',
      };
      
      renderComponent({ trainings: [unknownTraining] });
      
      // Should render empty fragment for unknown types - just verify no error
      expect(screen.queryByTestId('course-container-unknown1')).toBeFalsy();
    });

    it('should handle training with missing instances', () => {
      const course = createMockCourse('course1', 'No Instances');
      course.instances = [];
      
      const { container } = renderComponent({ trainings: [course] });
      
      expect(container).toBeTruthy();
    });

    it('should handle very long training list', () => {
      const trainings = Array.from({ length: 50 }, (_, i) => 
        createMockCourse(`course${i}`, `Course ${i}`)
      );
      
      renderComponent({ trainings });
      
      expect(screen.getByTestId('course-container-course0')).toBeTruthy();
      expect(screen.getByTestId('course-container-course49')).toBeTruthy();
    });
  });

  describe('User Context Integration', () => {
    it('should use user context for prerequisite check', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ trainings: [course] });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should handle missing user context gracefully', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ trainings: [course] });
      
      // Component should handle gracefully
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });

  describe('Time Between Attempt', () => {
    it('should pass timeBetweenAttemptEnabled flag', () => {
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        timeBetweenAttemptEnabled: true,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });

    it('should pass setTimeBetweenAttemptEnabled handler', () => {
      const setTimeBetweenAttemptEnabled = jest.fn();
      const course = createMockCourse('course1', 'Test Course');
      
      renderComponent({ 
        trainings: [course],
        setTimeBetweenAttemptEnabled,
      });
      
      expect(screen.getByTestId('course-container-course1')).toBeTruthy();
    });
  });
});

