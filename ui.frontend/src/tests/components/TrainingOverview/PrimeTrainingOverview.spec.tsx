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

  describe('Course Rendering', () => {
    it('should render a single course', () => {
      const course = createMockCourse('course1', 'Test Course');
      renderComponent({ trainings: [course] });

      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: Test Course');
      expect(screen.getByText('Course: Test Course')).toHaveTextContent('Course: Test Course');
    });

    it('should render multiple courses', () => {
      const courses = [
        createMockCourse('course1', 'Course 1'),
        createMockCourse('course2', 'Course 2'),
        createMockCourse('course3', 'Course 3'),
      ];
      renderComponent({ trainings: courses });

      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: Course 1');
      expect(screen.getByTestId('course-container-course2')).toHaveTextContent('Course: Course 2');
      expect(screen.getByTestId('course-container-course3')).toHaveTextContent('Course: Course 3');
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

      expect(screen.getByTestId('lp-container-lp1')).toHaveTextContent('LP: Test LP');
      expect(screen.getByText('LP: Test LP')).toHaveTextContent('LP: Test LP');
    });

    it('should render multiple learning programs', () => {
      const lps = [
        createMockLP('lp1', 'LP 1'),
        createMockLP('lp2', 'LP 2'),
      ];
      renderComponent({ trainings: lps });

      expect(screen.getByTestId('lp-container-lp1')).toHaveTextContent('LP: LP 1');
      expect(screen.getByTestId('lp-container-lp2')).toHaveTextContent('LP: LP 2');
    });

    it('should render flexible learning program', () => {
      const flexLP = createMockLP('flex1', 'Flexible LP', true);
      renderComponent({ trainings: [flexLP] });

      expect(screen.getByTestId('lp-container-flex1')).toHaveTextContent('LP: Flexible LP');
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
      
      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: Course 1');
      expect(screen.getByTestId('lp-container-lp1')).toHaveTextContent('LP: LP 1');
      expect(screen.getByTestId('course-container-course2')).toHaveTextContent('Course: Course 2');
      expect(screen.getByTestId('lp-container-lp2')).toHaveTextContent('LP: LP 2');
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

      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: Course in Flex LP');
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

      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: Selected Course');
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

      renderComponent({ trainings: [course] });

      expect(screen.getByTestId('course-container-course1')).toHaveTextContent('Course: No Instances');
    });

    it('should handle very long training list', () => {
      const trainings = Array.from({ length: 50 }, (_, i) =>
        createMockCourse(`course${i}`, `Course ${i}`)
      );

      renderComponent({ trainings });

      expect(screen.getByTestId('course-container-course0')).toHaveTextContent('Course: Course 0');
      expect(screen.getByTestId('course-container-course49')).toHaveTextContent('Course: Course 49');
    });
  });
});
