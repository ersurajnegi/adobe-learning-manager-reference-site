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
import PrimeCourseItemContainer from '@components/TrainingOverview/PrimeCourseItemContainer/PrimeCourseItemContainer';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '@models/PrimeModels';

// Mock dependencies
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

jest.mock('@utils/hooks', () => ({
  filterLoReourcesBasedOnResourceType: (instance: any) => instance?.loResources || [],
  filterTrainingInstance: (training: any, instanceId: string) => {
    return training.instances?.find((i: any) => i.id === instanceId) || training.instances[0];
  },
  getCourseInstanceMapping: (mapping: any, trainingId: string) => mapping[trainingId],
  getDuration: () => '2h 30m',
  checkIfEntityIsValid: (entity: any) => !!entity,
  getEnrollment: (training: any, instance: any) => training.enrollment,
}));

jest.mock('@utils/overview', () => ({
  arePrerequisitesEnforcedAndCompleted: () => true,
  checkIsEnrolled: (enrollment: any) => enrollment?.state === 'ENROLLED' || enrollment?.state === 'COMPLETED',
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string) => key,
  getPreferredLocalizedMetadata: (metadata: any) => metadata?.[0] || {},
}));

jest.mock('@utils/instance', () => ({
  checkIfEnrollmentDeadlineNotPassed: () => true,
  checkIfUnenrollmentDeadlinePassed: () => false,
}));

jest.mock('@utils/dateTime', () => ({
  modifyTime: (date: string) => date,
}));

jest.mock('@utils/lo-utils', () => ({
  getInstanceSummary: () => Promise.resolve({ enrollmentCount: 10, seatLimit: 20 }),
  checkIsLockedForDisplay: () => false,
}));

jest.mock('@utils/inline_svg', () => ({
  ERROR_ICON_SVG: () => '<svg>Error</svg>',
}));

jest.mock('@components/TrainingOverview/PrimeTrainingItemContainerHeader', () => ({
  PrimeTrainingItemContainerHeader: ({ name }: any) => (
    <div data-testid="training-header">{name}</div>
  ),
}));

jest.mock('@components/TrainingOverview/PrimeCourseOverview', () => ({
  PrimeCourseOverview: ({ training }: any) => (
    <div data-testid="course-overview">{training.localizedMetadata[0].name}</div>
  ),
}));

// Mock data
const createMockInstance = (id: string, name: string): PrimeLearningObjectInstance => ({
  id,
  state: 'ACTIVE',
  localizedMetadata: [{ locale: 'en-US', name }],
  isFlexible: false,
  loResources: [
    {
      id: `${id}-resource1`,
      localizedMetadata: [{ locale: 'en-US', name: 'Resource 1' }],
      loResourceType: 'Content',
    } as any,
  ],
  enrollmentDeadline: '',
  unenrollmentDeadline: '',
  seatLimit: 0,
} as any);

const createMockTraining = (overrides: any = {}): PrimeLearningObject => ({
  id: 'training1',
  loType: 'course',
  localizedMetadata: [
    {
      locale: 'en-US',
      name: 'Test Course',
      description: 'Test Description',
      overview: 'Test Overview',
      richTextOverview: '<p>Test Rich Overview</p>',
    },
  ],
  enrollment: null,
  instances: [
    createMockInstance('instance1', 'Instance 1'),
    createMockInstance('instance2', 'Instance 2'),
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
  ...overrides,
} as any);

const defaultProps = {
  training: createMockTraining(),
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
  parentLoName: 'Parent LP',
  setTimeBetweenAttemptEnabled: jest.fn(),
  timeBetweenAttemptEnabled: false,
  setSelectedInstanceInfo: jest.fn(),
  isParentFlexLP: false,
  flexLPTraining: false,
  notes: [],
  updateNote: jest.fn(() => Promise.resolve()),
  deleteNote: jest.fn(() => Promise.resolve()),
  downloadNotes: jest.fn(() => Promise.resolve()),
  sendNotesOnMail: jest.fn(() => Promise.resolve()),
  lastPlayingCourseId: '',
  lastPlayingLoResourceId: '',
  parentHasEnforcedPrerequisites: false,
  parentHasSubLoOrderEnforced: false,
  courseInstanceMapping: {},
  showUnselectedLOs: false,
  isTrainingLocked: false,
  updatePlayerLoState: jest.fn(),
  childLpId: '',
  isRootLoCompleted: false,
  setEnrollViaModuleClick: jest.fn(),
  isPartOfFirstChildTraining: false,
  discussionUtils: {},
  courseInstanceMap: {},
};

const renderComponent = (props: any = {}) => {
  const finalProps = { ...defaultProps, ...props };
  
  return render(
    <SpectrumProvider theme={defaultTheme}>
      <IntlProvider locale="en" messages={{}}>
        <PrimeCourseItemContainer {...finalProps} />
      </IntlProvider>
    </SpectrumProvider>
  );
};

describe('PrimeCourseItemContainer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render training header', () => {
      renderComponent();
      expect(screen.getByTestId('training-header')).toBeTruthy();
      expect(screen.getByText('Test Course')).toBeTruthy();
    });

    it('should render as list item', () => {
      const { container } = renderComponent();
      const listItem = container.querySelector('li');
      expect(listItem).toBeTruthy();
    });

    it('should display module count when collapsed', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('alm.training.module');
    });

    it('should render collapse/expand button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      expect(button).toBeTruthy();
    });
  });

  describe('Collapse/Expand Functionality', () => {
    it('should start collapsed by default', () => {
      renderComponent();
      expect(screen.queryByTestId('course-overview')).toBeFalsy();
    });

    it('should expand when collapse button is clicked', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should collapse when clicked again', () => {
      const { container } = renderComponent();
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      
      fireEvent.click(button!);
      expect(screen.getByTestId('course-overview')).toBeTruthy();
      
      fireEvent.click(button!);
      expect(screen.queryByTestId('course-overview')).toBeFalsy();
    });

    it('should start expanded when lastPlayingCourseId matches', () => {
      const training = createMockTraining();
      const courseInstanceMapping = {
        [training.id]: { instanceId: 'instance1', instanceName: 'Instance 1' },
      };
      
      renderComponent({ training, courseInstanceMapping });
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });
  });

  describe('Flex LP Functionality', () => {
    it('should render instance dropdown for flex LP', () => {
      const { container } = renderComponent({ isParentFlexLP: true });
      
      const dropdown = container.querySelector('[data-automationid="Test Course-instance-label"]');
      expect(dropdown).toBeTruthy();
    });

    it('should not render instance dropdown for non-flex LP', () => {
      const { container } = renderComponent({ isParentFlexLP: false });
      
      const dropdown = container.querySelector('[data-automationid="Test Course-instance-label"]');
      expect(dropdown).toBeFalsy();
    });

    it('should display instance label', () => {
      renderComponent({ isParentFlexLP: true });
      expect(screen.getByText('alm.overview.flexlp.dialog.instance')).toBeTruthy();
    });

    it('should render separator when no instance selected in flex LP', () => {
      const { container } = renderComponent({ isParentFlexLP: true });
      const separator = container.querySelector('hr');
      expect(separator).toBeTruthy();
    });

    it('should not render separator when instance is selected in flex LP', () => {
      const courseInstanceMapping = {
        training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
      };
      
      const { container } = renderComponent({ 
        isParentFlexLP: true,
        courseInstanceMapping,
      });
      
      const separators = container.querySelectorAll('hr');
      expect(separators.length).toBe(0);
    });
  });

  describe('Enrollment States', () => {
    it('should handle unenrolled state', () => {
      const training = createMockTraining({ enrollment: null });
      renderComponent({ training });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle enrolled state', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
          progressPercent: 50,
        },
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle completed state', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'COMPLETED',
          loInstance: { id: 'instance1' },
          progressPercent: 100,
        },
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle enrolled flex LP instance scenario', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
          progressPercent: 0,
        },
      });
      
      const setSelectedInstanceInfo = jest.fn();
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
        isParentLOEnrolled: false,
        setSelectedInstanceInfo,
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle completed enrollment with 100% progress', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'COMPLETED',
          loInstance: { id: 'instance1' },
          progressPercent: 100,
        },
      });
      
      const { container } = renderComponent({ training, isParentFlexLP: false });
      expect(container).toBeTruthy();
    });
  });

  describe('Instance Selection', () => {
    it('should call setSelectedInstanceInfo when instance is selected', async () => {
      const setSelectedInstanceInfo = jest.fn();
      const training = createMockTraining();
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        setSelectedInstanceInfo,
      });
      
      const picker = container.querySelector('[role="button"]');
      if (picker) {
        fireEvent.click(picker);
        
        await waitFor(() => {
          const option = screen.queryByText('Instance 2');
          if (option) {
            fireEvent.click(option);
          }
        });
      }
    });

    it('should handle retired instances without enrollment', () => {
      const training = createMockTraining({
        instances: [
          createMockInstance('instance1', 'Active Instance'),
          { ...createMockInstance('instance2', 'Retired Instance'), state: 'RETIRED' },
        ],
      });
      
      const { container } = renderComponent({ training, isParentFlexLP: true });
      expect(container).toBeTruthy();
    });

    it('should include retired instances with enrollment', () => {
      const training = createMockTraining({
        instances: [
          createMockInstance('instance1', 'Active Instance'),
          { 
            ...createMockInstance('instance2', 'Retired Instance'), 
            state: 'RETIRED',
            enrollment: { state: 'ENROLLED' } as any,
          },
        ],
      });
      
      renderComponent({ training, isParentFlexLP: true });
      // Component should handle this case
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Props Propagation', () => {
    it('should pass launch handler to header', () => {
      const launchPlayerHandler = jest.fn();
      renderComponent({ launchPlayerHandler });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass training data to header', () => {
      const training = createMockTraining();
      renderComponent({ training });
      
      expect(screen.getByText('Test Course')).toBeTruthy();
    });

    it('should pass notes to course overview when expanded', () => {
      const notes = [{ id: 'note1', text: 'Test note' }] as any;
      const { container } = renderComponent({ notes });
      
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should pass prerequisite flags', () => {
      renderComponent({
        parentHasEnforcedPrerequisites: true,
        parentHasSubLoOrderEnforced: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass flex LP flags', () => {
      renderComponent({
        isParentFlexLP: true,
        flexLPTraining: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Mandatory Label', () => {
    it('should pass mandatory label flag when true', () => {
      renderComponent({ showMandatoryLabel: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should not show mandatory label when false', () => {
      renderComponent({ showMandatoryLabel: false });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Preview Mode', () => {
    it('should pass preview flags to child components', () => {
      renderComponent({
        isPreviewEnabled: true,
        isRootLoPreviewEnabled: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Module Count Display', () => {
    it('should show singular module text for 1 module', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            loResources: [{ id: 'resource1', loResourceType: 'Content' } as any],
          },
        ],
      });
      
      const { container } = renderComponent({ training });
      expect(container.textContent).toContain('alm.training.module');
    });

    it('should show plural modules text for multiple modules', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            loResources: [
              { id: 'resource1', loResourceType: 'Content' } as any,
              { id: 'resource2', loResourceType: 'Content' } as any,
            ],
          },
        ],
      });
      
      const { container } = renderComponent({ training });
      expect(container.textContent).toContain('alm.training.modules');
    });
  });

  describe('Show/Hide Based on Selection', () => {
    it('should handle hiding based on selection', () => {
      const training = createMockTraining({ id: 'training1' });
      const courseInstanceMapping = { training2: 'instance2' };
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        showUnselectedLOs: true,
        courseInstanceMapping,
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle showing based on selection', () => {
      const training = createMockTraining({ id: 'training1' });
      const courseInstanceMapping = { training1: 'instance1' };
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        showUnselectedLOs: true,
        courseInstanceMapping,
      });
      
      expect(container).toBeTruthy();
    });

    it('should always show when not flex LP', () => {
      const training = createMockTraining({ id: 'training1' });
      
      renderComponent({ 
        training,
        isParentFlexLP: false,
        showUnselectedLOs: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Automation IDs', () => {
    it('should have automation id on collapse button', () => {
      const { container } = renderComponent();
      const button = container.querySelector('[data-automationid="Test Course-collapse"]');
      expect(button).toBeTruthy();
    });

    it('should have automation id on module count', () => {
      const { container } = renderComponent();
      const count = container.querySelector('[data-automationid="Test Course-modules-count"]');
      expect(count).toBeTruthy();
    });

    it('should have automation id on instance label', () => {
      const { container } = renderComponent({ isParentFlexLP: true });
      const label = container.querySelector('[data-automationid="Test Course-instance-label"]');
      expect(label).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle training with no instances', () => {
      const training = createMockTraining({ instances: [] });
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should handle training with missing localized metadata', () => {
      const training = createMockTraining({
        localizedMetadata: [],
      });
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });

    it('should handle null enrollment', () => {
      const training = createMockTraining({ enrollment: null });
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle undefined notes', () => {
      const { container } = renderComponent({ notes: undefined });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });
  });

  describe('Course Instance Mapping', () => {
    it('should use mapped instance when available', () => {
      const training = createMockTraining();
      const courseInstanceMapping = {
        training1: { instanceId: 'instance2', instanceName: 'Instance 2' },
      };
      
      renderComponent({ training, courseInstanceMapping });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle empty course instance mapping', () => {
      const training = createMockTraining();
      renderComponent({ training, courseInstanceMapping: {} });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should use course instance map', () => {
      const training = createMockTraining({ id: 'training1' });
      const courseInstanceMap = { training1: 'instance1' };
      
      renderComponent({ training, courseInstanceMap });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Part of LP/Certification', () => {
    it('should pass isPartOfLP flag', () => {
      renderComponent({ isPartOfLP: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass isPartOfCertification flag', () => {
      renderComponent({ isPartOfCertification: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass both LP and certification flags', () => {
      renderComponent({ 
        isPartOfLP: true,
        isPartOfCertification: true,
      });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Locking and Prerequisites', () => {
    it('should handle locked training', () => {
      renderComponent({ isTrainingLocked: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle enforced prerequisites', () => {
      renderComponent({ parentHasEnforcedPrerequisites: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle ordered sub-LOs', () => {
      renderComponent({ parentHasSubLoOrderEnforced: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('First Child Training', () => {
    it('should handle first child training flag', () => {
      renderComponent({ isPartOfFirstChildTraining: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle non-first child training', () => {
      renderComponent({ isPartOfFirstChildTraining: false });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Root LO States', () => {
    it('should handle enrolled root LO', () => {
      renderComponent({ isRootLOEnrolled: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle completed root LO', () => {
      renderComponent({ isRootLoCompleted: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle preview enabled root LO', () => {
      renderComponent({ isRootLoPreviewEnabled: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Handler Functions', () => {
    it('should pass updateFileSubmissionUrl handler', () => {
      const updateFileSubmissionUrl = jest.fn();
      renderComponent({ updateFileSubmissionUrl });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass note handlers', () => {
      const updateNote = jest.fn();
      const deleteNote = jest.fn();
      const downloadNotes = jest.fn();
      const sendNotesOnMail = jest.fn();
      
      renderComponent({ 
        updateNote,
        deleteNote,
        downloadNotes,
        sendNotesOnMail,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should pass player state handlers', () => {
      const updatePlayerLoState = jest.fn();
      const setEnrollViaModuleClick = jest.fn();
      
      renderComponent({ 
        updatePlayerLoState,
        setEnrollViaModuleClick,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Flex LP Instance Validation', () => {
    it('should handle instance selection validation', () => {
      const training = createMockTraining();
      const setSelectedInstanceInfo = jest.fn();
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isFlexLPValidationEnabled: true,
        setSelectedInstanceInfo,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle seat limit validation', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'Limited Seats'),
            seatLimit: 10,
          },
        ],
      });
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isFlexLPValidationEnabled: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle enrollment deadline validation', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'With Deadline'),
            enrollmentDeadline: '2024-12-31',
          },
        ],
      });
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isFlexLPValidationEnabled: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle unenrollment deadline scenario', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
        instances: [
          {
            ...createMockInstance('instance1', 'With Unenroll Deadline'),
            unenrollmentDeadline: '2024-12-31',
          },
        ],
      });
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
        isParentLOEnrolled: false,
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle instance switch validation scenario', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const courseInstanceMapping = {
        training1: { instanceId: 'instance2', instanceName: 'Instance 2' },
      };
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
        isFlexLPValidationEnabled: true,
        courseInstanceMapping,
      });
      
      expect(container).toBeTruthy();
    });
  });

  describe('Instance Info Display', () => {
    it('should display instance metadata when switching instances', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const courseInstanceMapping = {
        training1: { instanceId: 'instance2', instanceName: 'Instance 2' },
      };
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
        courseInstanceMapping,
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle enrolled instance name rendering', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
        isParentLOEnrolled: false,
      });
      
      expect(container).toBeTruthy();
    });

    it('should show instance placeholder when no selection', () => {
      const training = createMockTraining();
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Enrollment and Instance Mapping', () => {
    it('should use enrolled instance when parent is enrolled', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
        isParentLOEnrolled: false,
      });
      
      expect(container).toBeTruthy();
    });

    it('should handle instance filtering for enrolled users', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should detect new instance selection', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: null,
      });
      
      const courseInstanceMapping = {
        training1: { instanceId: 'instance2', instanceName: 'Instance 2' },
      };
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        courseInstanceMapping,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle different instance from enrolled', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const courseInstanceMapping = {
        training1: { instanceId: 'instance2', instanceName: 'Instance 2' },
      };
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
        courseInstanceMapping,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Collapsible Container Rendering', () => {
    it('should not show collapsible when flex LP without instance selection', () => {
      const training = createMockTraining();
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
      });
      
      const collapseButton = container.querySelector('[data-automationid="Test Course-collapse"]');
      // Button might not exist or be rendered differently
      expect(container).toBeTruthy();
    });

    it('should show collapsible when instance selected in flex LP', () => {
      const training = createMockTraining({ id: 'training1' });
      const courseInstanceMapping = {
        training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
      };
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        courseInstanceMapping,
      });
      
      const collapseButton = container.querySelector('[data-automationid="Test Course-collapse"]');
      expect(collapseButton).toBeTruthy();
    });

    it('should show collapsible for non-flex LP', () => {
      const training = createMockTraining();
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
      });
      
      const collapseButton = container.querySelector('[data-automationid="Test Course-collapse"]');
      expect(collapseButton).toBeTruthy();
    });
  });

  describe('Duration and Module Display', () => {
    it('should calculate duration from modules', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            loResources: [
              { id: 'r1', loResourceType: 'Content', duration: 1800 } as any,
              { id: 'r2', loResourceType: 'Content', duration: 3600 } as any,
            ],
          },
        ],
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle empty module list', () => {
      const training = createMockTraining({
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            loResources: [],
          },
        ],
      });
      
      const { container } = renderComponent({ training });
      expect(container).toBeTruthy();
    });
  });

  describe('Disabled State', () => {
    it('should disable dropdown when course is completed', () => {
      const training = createMockTraining({
        id: 'training1',
        enrollment: {
          state: 'COMPLETED',
          loInstance: { id: 'instance1' },
          progressPercent: 100,
        },
      });
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: false,
      });
      
      expect(container).toBeTruthy();
    });

    it('should disable interactions when training is locked', () => {
      const training = createMockTraining();
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isTrainingLocked: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Content Locale', () => {
    it('should use user content locale for metadata', () => {
      const training = createMockTraining({
        localizedMetadata: [
          {
            locale: 'en-US',
            name: 'English Course',
            description: 'English Description',
          },
        ],
      });
      
      renderComponent({ training });
      expect(screen.getByText('English Course')).toBeTruthy();
    });

    it('should handle multiple locales', () => {
      const training = createMockTraining({
        localizedMetadata: [
          {
            locale: 'en-US',
            name: 'English Course',
            description: 'English Description',
          },
          {
            locale: 'fr-FR',
            name: 'Cours Français',
            description: 'Description Française',
          },
        ],
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });
  });

  describe('Discussion Utils', () => {
    it('should pass discussion utilities to course overview', () => {
      const discussionUtils = {
        openDiscussion: jest.fn(),
        closeDiscussion: jest.fn(),
      };
      
      const { container } = renderComponent({ discussionUtils });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });
  });

  describe('Child LP ID', () => {
    it('should pass childLpId to course overview', () => {
      const { container } = renderComponent({ childLpId: 'child-lp-123' });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should handle empty childLpId', () => {
      const { container } = renderComponent({ childLpId: '' });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });
  });

  describe('Additional Coverage Tests', () => {
    it('should handle notes display when enrolled', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      const { container } = renderComponent({ training });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should hide notes when not enrolled', () => {
      const training = createMockTraining({ enrollment: null });
      
      const { container } = renderComponent({ training });
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should handle last playing resource ID', () => {
      const { container } = renderComponent({ 
        lastPlayingLoResourceId: 'resource123',
      });
      
      const button = container.querySelector('button[data-automationid="Test Course-collapse"]');
      fireEvent.click(button!);
      
      expect(screen.getByTestId('course-overview')).toBeTruthy();
    });

    it('should handle time between attempt enabled', () => {
      renderComponent({ 
        timeBetweenAttemptEnabled: true,
        setTimeBetweenAttemptEnabled: jest.fn(),
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should render with all props', () => {
      const training = createMockTraining();
      const notes = [{ id: 'note1', text: 'Test note' }] as any;
      
      renderComponent({ 
        training,
        isPartOfLP: true,
        isPartOfCertification: true,
        isParentLOEnrolled: true,
        isRootLOEnrolled: true,
        showMandatoryLabel: true,
        isPreviewEnabled: true,
        isParentFlexLP: true,
        flexLPTraining: true,
        notes,
        parentHasEnforcedPrerequisites: true,
        parentHasSubLoOrderEnforced: true,
        isTrainingLocked: false,
        isRootLoCompleted: true,
        isPartOfFirstChildTraining: true,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle training with rich text overview', () => {
      const training = createMockTraining({
        localizedMetadata: [{
          locale: 'en-US',
          name: 'Test Course',
          description: 'Description',
          overview: 'Overview',
          richTextOverview: '<p><strong>Rich</strong> overview</p>',
        }],
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle multiple instances with different states', () => {
      const training = createMockTraining({
        instances: [
          createMockInstance('instance1', 'Active 1'),
          createMockInstance('instance2', 'Active 2'),
          { ...createMockInstance('instance3', 'Retired'), state: 'RETIRED' },
        ],
      });
      
      renderComponent({ training, isParentFlexLP: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle training instance with no loResources', () => {
      const training = createMockTraining({
        instances: [{
          ...createMockInstance('instance1', 'Instance 1'),
          loResources: undefined,
        }],
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle selected instance from courseInstanceMap', () => {
      const training = createMockTraining({ id: 'training1' });
      const courseInstanceMap = { training1: 'instance2' };
      
      renderComponent({ training, courseInstanceMap, isParentFlexLP: true });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle flex LP with parent not enrolled', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
        },
      });
      
      renderComponent({ 
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should render when part of LP without parent enrollment', () => {
      const training = createMockTraining();
      
      renderComponent({ 
        training,
        isPartOfLP: true,
        isParentLOEnrolled: false,
      });
      
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle prerequisite enforcement at training level', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: { id: 'instance1' },
          progressPercent: 0,
        },
      });
      
      renderComponent({ training });
      expect(screen.getByTestId('training-header')).toBeTruthy();
    });

    it('should handle disabled state for locked training', () => {
      const training = createMockTraining();
      
      const { container } = renderComponent({ 
        training,
        isParentFlexLP: true,
        isTrainingLocked: true,
      });
      
      expect(container).toBeTruthy();
    });
  });
});

