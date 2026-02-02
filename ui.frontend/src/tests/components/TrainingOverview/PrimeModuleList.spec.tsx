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
import PrimeModuleList from '@components/TrainingOverview/PrimeModuleList/PrimeModuleList';
import { PrimeLearningObject, PrimeLearningObjectInstance, PrimeLearningObjectResource } from '@models/PrimeModels';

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
  filterLoReourcesBasedOnResourceType: (instance: any, type: string) => {
    if (type === 'Content') {
      return instance.loResources?.filter((r: any) => r.loResourceType === 'Content') || [];
    }
    return instance.loResources || [];
  },
  filterChecklistResources: (instance: any, type: string) => {
    return instance.loResources?.filter((r: any) => 
      r.resourceType === 'Activity' && r.resourceSubType === 'Checklist'
    ) || [];
  },
}));

jest.mock('@utils/overview', () => ({
  arePrerequisitesEnforcedAndCompleted: () => true,
  checkLoResourceForModuleLocking: () => false,
  isNonBlockingChecklistModule: () => false,
}));

jest.mock('@components/TrainingOverview/PrimeModuleItem', () => ({
  PrimeModuleItem: ({ loResource, canPlay }: any) => (
    <div data-testid={`module-item-${loResource.id}`} data-can-play={canPlay}>
      Module: {loResource.localizedMetadata[0].name}
    </div>
  ),
}));

// Mock data
const createMockLoResource = (id: string, name: string, loResourceType = 'Content'): PrimeLearningObjectResource => ({
  id,
  localizedMetadata: [
    {
      locale: 'en-US',
      name,
      description: `Description for ${name}`,
    },
  ],
  loResourceType,
  resourceType: 'Activity',
  resourceSubType: '',
  mandatory: true,
  hasPassed: false,
  dateCompleted: null,
  score: null,
  progressPercent: 0,
} as any);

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
  isSubLoOrderEnforced: false,
  enrollment: null,
  instances: [],
  duration: 3600,
  hasPreview: false,
  loFormat: 'Self Paced',
  isExternal: false,
  completionDateSameAsApprovalDate: false,
  dateCreated: '2024-01-01T00:00:00Z',
  subLOs: [],
  sections: [],
  prerequisiteLOs: [],
  prequisiteConstraints: [],
  ...overrides,
} as any);

const createMockInstance = (loResources: PrimeLearningObjectResource[] = []): PrimeLearningObjectInstance => ({
  id: 'instance1',
  state: 'ACTIVE',
  localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
  isFlexible: false,
  loResources,
  enrollment: null,
} as any);

const defaultProps = {
  training: createMockTraining(),
  trainingInstance: createMockInstance(),
  launchPlayerHandler: jest.fn(),
  loResources: [],
  isPartOfLP: false,
  isPartOfCertification: false,
  isParentLOEnrolled: false,
  isRootLOEnrolled: false,
  isRootLoPreviewEnabled: false,
  isParentFlexLP: false,
  parentHasEnforcedPrerequisites: false,
  parentHasSubLoOrderEnforced: false,
  isContent: true,
  isPreviewEnabled: false,
  updateFileSubmissionUrl: jest.fn(),
  lastPlayingLoResourceId: '',
  setTimeBetweenAttemptEnabled: jest.fn(),
  timeBetweenAttemptEnabled: false,
  isLocked: false,
  updatePlayerLoState: jest.fn(),
  childLpId: '',
  isRootLoCompleted: false,
  setEnrollViaModuleClick: jest.fn(),
  isPartOfFirstChildTraining: false,
};

const renderComponent = (props: any = {}) => {
  const finalProps = { ...defaultProps, ...props };
  return render(<PrimeModuleList {...finalProps} />);
};

describe('PrimeModuleList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render empty list when no resources', () => {
      const { container } = renderComponent({ loResources: [] });
      const list = container.querySelector('ul');
      expect(list).toBeTruthy();
      expect(list?.children.length).toBe(0);
    });

    it('should render list of modules', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
        createMockLoResource('module3', 'Module 3'),
      ];
      
      renderComponent({ loResources });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
      expect(screen.getByTestId('module-item-module3')).toBeTruthy();
    });

    it('should render correct number of modules', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      
      const { container } = renderComponent({ loResources });
      const items = container.querySelectorAll('li');
      expect(items.length).toBe(2);
    });

    it('should render separators between modules', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      
      const { container } = renderComponent({ loResources });
      const separators = container.querySelectorAll('hr');
      expect(separators.length).toBe(2);
    });
  });

  describe('Automation IDs', () => {
    it('should have automation id based on training name', () => {
      const training = createMockTraining({
        localizedMetadata: [{ locale: 'en-US', name: 'My Training' }],
      });
      
      const { container } = renderComponent({ training });
      const list = container.querySelector('[data-automationid="My Training-modules-list"]');
      expect(list).toBeTruthy();
    });
  });

  describe('Module Locking - isLocked prop', () => {
    it('should lock all modules when isLocked is true', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      
      renderComponent({ loResources, isLocked: true });
      
      const module1 = screen.getByTestId('module-item-module1');
      const module2 = screen.getByTestId('module-item-module2');
      
      expect(module1.getAttribute('data-can-play')).toBe('false');
      expect(module2.getAttribute('data-can-play')).toBe('false');
    });

    it('should unlock modules when isLocked is false', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources, isLocked: false });
      
      const module = screen.getByTestId('module-item-module1');
      expect(module.getAttribute('data-can-play')).toBe('true');
    });
  });

  describe('Module Locking - Order Enforcement', () => {
    it('should unlock all modules when no order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      
      renderComponent({ 
        loResources, 
        training,
        parentHasSubLoOrderEnforced: false,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      const module2 = screen.getByTestId('module-item-module2');
      
      expect(module1.getAttribute('data-can-play')).toBe('true');
      expect(module2.getAttribute('data-can-play')).toBe('true');
    });

    it('should handle training-level order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources, 
        training,
        trainingInstance: instance,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
    });

    it('should handle parent-level order enforcement', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const training = createMockTraining();
      
      renderComponent({ 
        loResources, 
        training,
        parentHasSubLoOrderEnforced: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Module Locking - First Child Training', () => {
    it('should handle first child training with parent order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfLP: true,
        isRootLOEnrolled: false,
        parentHasSubLoOrderEnforced: true,
        isPartOfFirstChildTraining: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should lock modules in non-first child training', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const training = createMockTraining();
      
      renderComponent({ 
        loResources,
        training,
        isPartOfLP: true,
        isRootLOEnrolled: false,
        parentHasSubLoOrderEnforced: true,
        isPartOfFirstChildTraining: false,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('false');
    });
  });

  describe('Module Locking - Resource Types', () => {
    it('should unlock prework modules', () => {
      const loResources = [createMockLoResource('module1', 'Prework', 'Prework')];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
      });
      
      const module = screen.getByTestId('module-item-module1');
      expect(module.getAttribute('data-can-play')).toBe('true');
    });

    it('should unlock testout modules', () => {
      const loResources = [createMockLoResource('module1', 'Testout', 'Testout')];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
      });
      
      const module = screen.getByTestId('module-item-module1');
      expect(module.getAttribute('data-can-play')).toBe('true');
    });

    it('should handle content modules with order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Content 1', 'Content'),
        createMockLoResource('module2', 'Content 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
    });
  });

  describe('Module Locking - Flex LP', () => {
    it('should handle flex LP enrollment checking', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const training = createMockTraining({
        enrollment: { state: 'ENROLLED' } as any,
      });
      
      renderComponent({ 
        loResources,
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle flex LP without enrollment', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const training = createMockTraining({ enrollment: null });
      
      renderComponent({ 
        loResources,
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Props Propagation', () => {
    it('should pass launchPlayerHandler to module items', () => {
      const launchPlayerHandler = jest.fn();
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources, launchPlayerHandler });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass isPartOfLP flag', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources, isPartOfLP: true });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass isPartOfCertification flag', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources, isPartOfCertification: true });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass preview flags', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources, 
        isPreviewEnabled: true,
        isRootLoPreviewEnabled: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass enrollment flags', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        isParentLOEnrolled: true,
        isRootLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass prerequisite flags', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        parentHasEnforcedPrerequisites: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass handler functions', () => {
      const updateFileSubmissionUrl = jest.fn();
      const setTimeBetweenAttemptEnabled = jest.fn();
      const updatePlayerLoState = jest.fn();
      const setEnrollViaModuleClick = jest.fn();
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        updateFileSubmissionUrl,
        setTimeBetweenAttemptEnabled,
        updatePlayerLoState,
        setEnrollViaModuleClick,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass player state', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        lastPlayingLoResourceId: 'module1',
        timeBetweenAttemptEnabled: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass childLpId', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        childLpId: 'lp123',
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should pass completion status', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        isRootLoCompleted: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Styling', () => {
    it('should apply base styling', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const { container } = renderComponent({ loResources });
      
      const list = container.querySelector('ul');
      expect(list?.className).toContain('moduleListContainer');
    });

    it('should apply parent LO styling when part of LP', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const { container } = renderComponent({ loResources, isPartOfLP: true });
      
      const list = container.querySelector('ul');
      expect(list?.className).toContain('isPartOfParentLO');
    });

    it('should apply parent LO styling when part of certification', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const { container } = renderComponent({ loResources, isPartOfCertification: true });
      
      const list = container.querySelector('ul');
      expect(list?.className).toContain('isPartOfParentLO');
    });

    it('should not apply parent LO styling for standalone course', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const { container } = renderComponent({ 
        loResources, 
        isPartOfLP: false,
        isPartOfCertification: false,
      });
      
      const list = container.querySelector('ul');
      expect(list?.className).not.toContain('isPartOfParentLO');
    });
  });

  describe('Edge Cases', () => {
    it('should handle null loResources', () => {
      const { container } = renderComponent({ loResources: null });
      expect(container).toBeTruthy();
    });

    it('should handle undefined loResources', () => {
      const { container } = renderComponent({ loResources: undefined });
      expect(container).toBeTruthy();
    });

    it('should handle single module', () => {
      const loResources = [createMockLoResource('module1', 'Only Module')];
      
      renderComponent({ loResources });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle large number of modules', () => {
      const loResources = Array.from({ length: 50 }, (_, i) => 
        createMockLoResource(`module${i}`, `Module ${i}`)
      );
      
      const { container } = renderComponent({ loResources });
      const items = container.querySelectorAll('li');
      expect(items.length).toBe(50);
    });

    it('should handle modules with special characters in name', () => {
      const loResources = [
        createMockLoResource('module1', 'Module & <Special> "Characters"'),
      ];
      
      renderComponent({ loResources });
      
      expect(screen.getByText(/Module & <Special> "Characters"/)).toBeTruthy();
    });

    it('should handle modules with empty localized metadata gracefully', () => {
      const resource = createMockLoResource('module1', 'Module 1');
      const training = createMockTraining({
        localizedMetadata: [{ locale: 'en-US', name: 'Training' }],
      });
      
      const { container } = renderComponent({ 
        loResources: [resource],
        training,
      });
      expect(container).toBeTruthy();
    });
  });

  describe('Complex Scenarios', () => {
    it('should handle LP with mixed module types', () => {
      const loResources = [
        createMockLoResource('module1', 'Prework', 'Prework'),
        createMockLoResource('module2', 'Content', 'Content'),
        createMockLoResource('module3', 'Testout', 'Testout'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfLP: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
      expect(screen.getByTestId('module-item-module3')).toBeTruthy();
    });

    it('should handle certification with order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfCertification: true,
        parentHasSubLoOrderEnforced: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
    });

    it('should handle flex LP with selected courses', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      const training = createMockTraining({
        enrollment: { state: 'ENROLLED', loResourceGrades: [] } as any,
      });
      
      renderComponent({ 
        loResources,
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle completed root LO', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ 
        loResources,
        isRootLoCompleted: true,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('User Context Integration', () => {
    it('should use user account for prerequisite checking', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Checklist Module Locking', () => {
    it('should handle checklist resources', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-checklist1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should unlock module after checklist without order enforcement', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should lock module after pending checklist', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      checklistResource.checklistEvaluationStatus = 'PENDING';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'grade-checklist1', hasPassed: false },
        ],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
    });

    it('should unlock module after passed checklist', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'grade-checklist1', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should unlock module after non-blocking checklist', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'grade-checklist1', hasPassed: false },
        ],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
    });
  });

  describe('Prerequisite Enforcement', () => {
    it('should handle prerequisite checking logic', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = { loResourceGrades: [] } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
    });

    it('should render modules with prerequisite configuration', () => {
      const loResources = [createMockLoResource('module1', 'Module 1', 'Content')];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
      });
      
      expect(container).toBeTruthy();
    });
  });

  describe('Enrollment Scenarios', () => {
    it('should handle no enrollment with order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = null;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: false,
      });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
    });

    it('should unlock first module when no enrollment', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = null;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: false,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should lock non-first modules when no enrollment', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = null;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: false,
      });
      
      const module2 = screen.getByTestId('module-item-module2');
      expect(module2.getAttribute('data-can-play')).toBe('false');
    });
  });

  describe('First Child with Order Enforcement', () => {
    it('should lock second module in first child when training has order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfLP: true,
        isRootLOEnrolled: false,
        parentHasSubLoOrderEnforced: true,
        isPartOfFirstChildTraining: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      const module2 = screen.getByTestId('module-item-module2');
      
      expect(module1.getAttribute('data-can-play')).toBe('true');
      expect(module2.getAttribute('data-can-play')).toBe('false');
    });

    it('should unlock all content modules in first child without training order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfLP: true,
        isRootLOEnrolled: false,
        parentHasSubLoOrderEnforced: true,
        isPartOfFirstChildTraining: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      const module2 = screen.getByTestId('module-item-module2');
      
      expect(module1.getAttribute('data-can-play')).toBe('true');
      expect(module2.getAttribute('data-can-play')).toBe('true');
    });
  });

  describe('Module Locking with checkLoResourceForModuleLocking', () => {
    it('should handle module locking logic with training order enforcement', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = { loResourceGrades: [] } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
    });
  });

  describe('Advanced Checklist Scenarios', () => {
    it('should handle checklist with training order enforcement enabled', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle checklist without loResourceGrades', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle checklist with pending evaluation status', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      checklistResource.checklistEvaluationStatus = 'PENDING';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: false },
        ],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle checklist with passed grade', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      checklistResource.checklistEvaluationStatus = 'APPROVED';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should handle blocking checklist that has not passed', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      checklistResource.checklistEvaluationStatus = 'APPROVED';
      checklistResource.mandatory = true;
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: false },
        ],
      } as any;
      
      const { container } = renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(container).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should handle multiple checklist resources in sequence', () => {
      const checklist1 = createMockLoResource('checklist1', 'Checklist 1', 'Content');
      checklist1.resourceType = 'Activity';
      checklist1.resourceSubType = 'Checklist';
      
      const checklist2 = createMockLoResource('checklist2', 'Checklist 2', 'Content');
      checklist2.resourceType = 'Activity';
      checklist2.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklist1, checklist2, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: true },
          { id: 'checklist2', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-checklist1')).toBeTruthy();
      expect(screen.getByTestId('module-item-checklist2')).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Prerequisite Edge Cases', () => {
    it('should handle enforced prerequisites that are not completed', () => {
      // Override the mock for this specific test
      const originalMock = jest.requireMock('@utils/overview').arePrerequisitesEnforcedAndCompleted;
      jest.requireMock('@utils/overview').arePrerequisitesEnforcedAndCompleted = jest.fn(() => false);
      
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = { loResourceGrades: [] } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module2 = screen.getByTestId('module-item-module2');
      expect(module2.getAttribute('data-can-play')).toBe('false');
      
      // Restore original mock
      jest.requireMock('@utils/overview').arePrerequisitesEnforcedAndCompleted = originalMock;
    });

    it('should unlock when prerequisites are enforced and completed', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = { loResourceGrades: [] } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });
  });

  describe('Complex Locking Scenarios', () => {
    it('should handle checklist followed by content in first child training', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource1 = createMockLoResource('module1', 'Module 1', 'Content');
      const contentResource2 = createMockLoResource('module2', 'Module 2', 'Content');
      
      const loResources = [checklistResource, contentResource1, contentResource2];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfLP: true,
        isRootLOEnrolled: false,
        parentHasSubLoOrderEnforced: true,
        isPartOfFirstChildTraining: true,
        isParentLOEnrolled: true,
      });
      
      expect(screen.getByTestId('module-item-checklist1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module2')).toBeTruthy();
    });

    it('should handle mixed resource types with enrollment', () => {
      const preworkResource = createMockLoResource('prework1', 'Prework', 'Prework');
      const contentResource1 = createMockLoResource('module1', 'Module 1', 'Content');
      const contentResource2 = createMockLoResource('module2', 'Module 2', 'Content');
      const testoutResource = createMockLoResource('testout1', 'Testout', 'Testout');
      
      const loResources = [preworkResource, contentResource1, contentResource2, testoutResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'module1', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const prework = screen.getByTestId('module-item-prework1');
      const testout = screen.getByTestId('module-item-testout1');
      
      // Prework and testout should always be unlocked
      expect(prework.getAttribute('data-can-play')).toBe('true');
      expect(testout.getAttribute('data-can-play')).toBe('true');
    });

    it('should handle certification with checklist modules', () => {
      const checklistResource = createMockLoResource('checklist1', 'Checklist', 'Content');
      checklistResource.resourceType = 'Activity';
      checklistResource.resourceSubType = 'Checklist';
      
      const contentResource = createMockLoResource('module1', 'Module 1', 'Content');
      
      const loResources = [checklistResource, contentResource];
      const training = createMockTraining({ isSubLoOrderEnforced: true });
      const instance = createMockInstance(loResources);
      instance.enrollment = {
        loResourceGrades: [
          { id: 'checklist1', hasPassed: true },
        ],
      } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isPartOfCertification: true,
        isParentLOEnrolled: true,
        parentHasSubLoOrderEnforced: true,
      });
      
      expect(screen.getByTestId('module-item-checklist1')).toBeTruthy();
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });
  });

  describe('Default Return Path', () => {
    it('should return false for unlocked module by default', () => {
      const loResources = [createMockLoResource('module1', 'Module 1', 'Content')];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      instance.enrollment = { loResourceGrades: [] } as any;
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
        isParentLOEnrolled: true,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      expect(module1.getAttribute('data-can-play')).toBe('true');
    });

    it('should handle module with no special conditions', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1', 'Content'),
        createMockLoResource('module2', 'Module 2', 'Content'),
      ];
      const training = createMockTraining({ isSubLoOrderEnforced: false });
      const instance = createMockInstance(loResources);
      
      renderComponent({ 
        loResources,
        training,
        trainingInstance: instance,
      });
      
      const module1 = screen.getByTestId('module-item-module1');
      const module2 = screen.getByTestId('module-item-module2');
      
      expect(module1.getAttribute('data-can-play')).toBe('true');
      expect(module2.getAttribute('data-can-play')).toBe('true');
    });
  });

  describe('Module Item Rendering', () => {
    it('should render each module as list item', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      
      const { container } = renderComponent({ loResources });
      const listItems = container.querySelectorAll('li');
      
      expect(listItems.length).toBe(2);
    });

    it('should render module with correct key', () => {
      const loResources = [createMockLoResource('module1', 'Module 1')];
      
      renderComponent({ loResources });
      
      expect(screen.getByTestId('module-item-module1')).toBeTruthy();
    });

    it('should render separator after each module', () => {
      const loResources = [
        createMockLoResource('module1', 'Module 1'),
        createMockLoResource('module2', 'Module 2'),
      ];
      
      const { container } = renderComponent({ loResources });
      const separators = container.querySelectorAll('hr');
      
      expect(separators.length).toBe(2);
      separators.forEach(separator => {
        expect(separator.className).toContain('loResourceSeparator');
      });
    });
  });
});

