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
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import PrimeCourseItemContainer from '@components/TrainingOverview/PrimeCourseItemContainer/PrimeCourseItemContainer';
import { PrimeLearningObject, PrimeLearningObjectInstance } from '@models/PrimeModels';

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
  filterTrainingInstance: (training: any, instanceId: string) =>
    training.instances?.find((i: any) => i.id === instanceId) || training.instances[0],
  getCourseInstanceMapping: (mapping: any, trainingId: string) => mapping[trainingId],
  getDuration: () => '2h 30m',
  checkIfEntityIsValid: (entity: any) => !!entity,
  getEnrollment: (training: any, trainingInstance: any) =>
    training.loType === 'course' && trainingInstance
      ? trainingInstance.enrollment
      : training.enrollment,
}));

jest.mock('@utils/overview', () => ({
  arePrerequisitesEnforcedAndCompleted: () => true,
  checkIsEnrolled: (enrollment: any) =>
    enrollment?.state === 'ENROLLED' || enrollment?.state === 'COMPLETED',
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string) => key,
  // Raw interpolation (no JSON.stringify) so the NUL sentinel survives and the banner
  // split is exercised.
  GetTranslationsReplaced: (key: string, params: any) =>
    key === 'alm.overview.team.assigned.banner'
      ? `prefix${params.teamName}suffix`
      : `${key} ${JSON.stringify(params)}`,
  getPreferredLocalizedMetadata: (metadata: any) => metadata?.[0] || {},
}));

jest.mock('@utils/instance', () => ({
  checkIfEnrollmentDeadlineNotPassed: () => true,
  checkIfUnenrollmentDeadlinePassed: () => false,
  hasTeamBasedActivity: (trainingInstance: any) =>
    trainingInstance?.loResources?.some((res: any) => res.teamBasedActivity ?? false) ?? false,
  isTeamSubmissionSwitchBlocked: (currentInstance: any) =>
    !!currentInstance?.loResources?.some(
      (loResource: any) =>
        loResource.teamBasedActivity &&
        loResource.submissionState &&
        loResource.submissionState !== 'PENDING_SUBMISSION'
    ),
}));

jest.mock('@utils/dateTime', () => ({
  modifyTime: (date: string) => date,
}));

jest.mock('@utils/lo-utils', () => ({
  getInstanceSummary: () => Promise.resolve({ enrollmentCount: 10, seatLimit: 20 }),
  checkIsLockedForDisplay: () => false,
}));

jest.mock('@react-spectrum/picker', () => ({
  Picker: ({ children, onSelectionChange, placeholder }: any) => {
    const childArray = Array.isArray(children) ? children : [children];
    return (
      <select
        aria-label={placeholder}
        onChange={(e: any) => onSelectionChange(e.target.value)}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {childArray.map((child: any) => (
          <option key={child.key} value={child.key}>
            {child.props.children}
          </option>
        ))}
      </select>
    );
  },
}));

jest.mock('../../../almLib/utils/icons/ErrorIconSvg', () => ({
  ERROR_ICON_SVG: () => '<svg>Error</svg>',
}));

jest.mock('@components/TrainingOverview/PrimeTrainingItemContainerHeader', () => ({
  PrimeTrainingItemContainerHeader: ({ name }: any) => (
    <div data-testid="training-header">{name}</div>
  ),
}));

jest.mock('@components/TrainingOverview/PrimeCourseOverview', () => ({
  PrimeCourseOverview: ({ training, showNotes }: any) => (
    <div data-testid="course-overview" data-show-notes={showNotes ? 'true' : 'false'}>
      {training.localizedMetadata[0].name}
    </div>
  ),
}));

const createMockInstance = (id: string, name: string): PrimeLearningObjectInstance =>
  ({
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
  }) as any;

const createMockTraining = (overrides: any = {}): PrimeLearningObject =>
  ({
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
  }) as any;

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

function renderComponent(props: any = {}) {
  return render(
    <SpectrumProvider theme={defaultTheme}>
      <IntlProvider locale="en" messages={{}}>
        <PrimeCourseItemContainer {...defaultProps} {...props} />
      </IntlProvider>
    </SpectrumProvider>
  );
}

function getCollapseButton(container: HTMLElement) {
  return container.querySelector('button[data-automationid="Test Course-collapse"]') as HTMLElement;
}

describe('PrimeCourseItemContainer', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('collapse / expand', () => {
    it('initialState_collapsed_showsModuleCountAndNoOverview', () => {
      const { container } = renderComponent();

      expect(screen.queryByTestId('course-overview')).toBeNull();
      expect(container.textContent).toContain('alm.training.module');
    });

    it('collapseButton_clicked_expandsAndShowsOverview', () => {
      const { container } = renderComponent();

      fireEvent.click(getCollapseButton(container));

      expect(screen.getByTestId('course-overview')).toHaveTextContent('Test Course');
    });

    it('collapseButton_clickedTwice_collapsesAndHidesOverview', () => {
      const { container } = renderComponent();
      const btn = getCollapseButton(container);

      fireEvent.click(btn);
      expect(screen.getByTestId('course-overview')).toHaveTextContent('Test Course');

      fireEvent.click(btn);
      expect(screen.queryByTestId('course-overview')).toBeNull();
    });

    it('collapseButton_hasAriaExpandedAndLabel_reflectingState', () => {
      const { container } = renderComponent();
      const btn = getCollapseButton(container);

      expect(btn).toHaveAttribute('aria-expanded', 'false');
      expect(btn.getAttribute('aria-label')).toContain('alm.training.expandModulesAria');

      fireEvent.click(btn);

      expect(btn).toHaveAttribute('aria-expanded', 'true');
      expect(btn.getAttribute('aria-label')).toContain('alm.training.collapseModulesAria');
    });

    it('courseInstanceMapping_matchingTrainingId_startsExpanded', () => {
      renderComponent({
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      expect(screen.getByTestId('course-overview')).toHaveTextContent('Test Course');
    });
  });

  describe('module count', () => {
    it('moduleCount_oneModule_showsSingularTranslationKey', () => {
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
      expect(container.textContent).not.toContain('alm.training.modules');
    });

    it('moduleCount_multipleModules_showsPluralTranslationKey', () => {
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

  describe('flex LP instance selection', () => {
    it('flexLP_enabled_showsInstanceDropdownLabel', () => {
      const { container } = renderComponent({ isParentFlexLP: true });

      expect(
        container.querySelector('[data-automationid="Test Course-instance-label"]')
      ).not.toBeNull();
    });

    it('flexLP_disabled_hidesInstanceDropdown', () => {
      const { container } = renderComponent({ isParentFlexLP: false });

      expect(
        container.querySelector('[data-automationid="Test Course-instance-label"]')
      ).toBeNull();
    });

    it('flexLP_noInstanceSelected_showsHrSeparator', () => {
      const { container } = renderComponent({ isParentFlexLP: true });

      expect(container.querySelector('hr')).not.toBeNull();
    });

    it('flexLP_instanceSelected_hidesHrSeparatorAndShowsCollapseButton', () => {
      const { container } = renderComponent({
        isParentFlexLP: true,
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      expect(container.querySelector('hr')).toBeNull();
      expect(getCollapseButton(container)).not.toBeNull();
    });

    it('flexLPValidationEnabled_selectingInstanceWithTeamSubmissionBlocked_disallowsSwitch', async () => {
      const mockSetSelectedInstanceInfo = jest.fn();
      const training = createMockTraining({
        loType: 'course',
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            enrollment: { state: 'ENROLLED' },
            loResources: [
              {
                id: 'instance1-resource1',
                teamBasedActivity: true,
                submissionState: 'APPROVED',
              },
            ],
          },
          createMockInstance('instance2', 'Instance 2'),
        ],
        enrollment: {
          state: 'ENROLLED',
          loInstance: {
            id: 'instance1',
            loResources: [{ teamBasedActivity: true, submissionState: 'APPROVED' }],
          },
        },
      });

      renderComponent({
        training,
        isParentFlexLP: true,
        isFlexLPValidationEnabled: true,
        setSelectedInstanceInfo: mockSetSelectedInstanceInfo,
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'instance2' } });

      await new Promise(resolve => setTimeout(resolve, 0));

      expect(mockSetSelectedInstanceInfo).toHaveBeenCalledWith(
        'instance2',
        'training1',
        'Test Course',
        true,
        'Instance 2',
        expect.anything(),
        false
      );
    });

    it('flexLPValidationDisabled_selectingInstanceWithTeamSubmissionBlocked_stillDisallowsSwitch', async () => {
      // The team-submission check must run regardless of isFlexLPValidationEnabled —
      // it was previously nested inside the flex-LP-only validation path, so accounts
      // without that setting could bypass it entirely via this same picker.
      const mockSetSelectedInstanceInfo = jest.fn();
      const training = createMockTraining({
        loType: 'course',
        instances: [
          {
            ...createMockInstance('instance1', 'Instance 1'),
            enrollment: { state: 'ENROLLED' },
            loResources: [
              {
                id: 'instance1-resource1',
                teamBasedActivity: true,
                submissionState: 'APPROVED',
              },
            ],
          },
          createMockInstance('instance2', 'Instance 2'),
        ],
        enrollment: {
          state: 'ENROLLED',
          loInstance: {
            id: 'instance1',
            loResources: [{ teamBasedActivity: true, submissionState: 'APPROVED' }],
          },
        },
      });

      renderComponent({
        training,
        isParentFlexLP: true,
        isFlexLPValidationEnabled: false,
        setSelectedInstanceInfo: mockSetSelectedInstanceInfo,
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      fireEvent.change(screen.getByRole('combobox'), { target: { value: 'instance2' } });

      await new Promise(resolve => setTimeout(resolve, 0));

      expect(mockSetSelectedInstanceInfo).toHaveBeenCalledWith(
        'instance2',
        'training1',
        'Test Course',
        true,
        'Instance 2',
        expect.anything(),
        false
      );
    });
  });

  describe('Flex LP: collapse button', () => {
    it('does not render the collapse control when no instance is selected', () => {
      const { container } = renderComponent({ isParentFlexLP: true });

      expect(getCollapseButton(container)).toBeNull();
    });
  });

  describe('Initial expand/collapse from lastPlayingCourseId', () => {
    it('renders the course overview expanded when lastPlayingCourseId matches this training', () => {
      renderComponent({ lastPlayingCourseId: 'training1' });

      expect(screen.getByTestId('course-overview')).toHaveTextContent('Test Course');
    });

    it('keeps the course overview collapsed when lastPlayingCourseId is a different training', () => {
      renderComponent({ lastPlayingCourseId: 'other-course' });

      expect(screen.queryByTestId('course-overview')).toBeNull();
    });
  });

  describe('List row visibility with showUnselectedLOs (flex LP)', () => {
    it('does not render the list row when showUnselectedLOs is true and the training is in courseInstanceMapping', () => {
      const { container } = renderComponent({
        isParentFlexLP: true,
        showUnselectedLOs: true,
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      expect(container.querySelector('li')).toBeNull();
    });

    it('renders the list row when showUnselectedLOs is false, even if courseInstanceMapping includes this training', () => {
      const { container } = renderComponent({
        isParentFlexLP: true,
        showUnselectedLOs: false,
        courseInstanceMapping: {
          training1: { instanceId: 'instance1', instanceName: 'Instance 1' },
        },
      });

      expect(container.querySelector('li')).not.toBeNull();
    });
  });

  describe('Flex LP: enrolled label', () => {
    it('shows the enrolled label when the parent LO is enrolled on the matching instance', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: {
            id: 'instance1',
            localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
          },
        },
      });
      const { container } = renderComponent({
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: true,
      });

      expect(
        container.querySelector('[data-automationid="Test Course-enrolled-label"]')
      ).not.toBeNull();
    });

    it('does not show the enrolled label when the parent LO is not enrolled', () => {
      const training = createMockTraining({
        enrollment: {
          state: 'ENROLLED',
          loInstance: {
            id: 'instance1',
            localizedMetadata: [{ locale: 'en-US', name: 'Instance 1' }],
          },
        },
      });
      const { container } = renderComponent({
        training,
        isParentFlexLP: true,
        isParentLOEnrolled: false,
      });

      expect(
        container.querySelector('[data-automationid="Test Course-enrolled-label"]')
      ).toBeNull();
    });
  });

  describe('Team activity banner (LP/certification course item — showTeamBanner)', () => {
    const teamBasedInstance = (team: any) => ({
      ...createMockInstance('instance1', 'Instance 1'),
      loResources: [{ id: 'resource1', loResourceType: 'Content', teamBasedActivity: true } as any],
      team,
    });

    it('assignedToTeam_showsBannerWithTeamNameAndViewTeamLink_noIllustration', () => {
      const training = createMockTraining({
        instances: [
          teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: ['Clark Kent'] }),
        ],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      const banner = container.querySelector('[data-automationid="team-activity-banner"]');
      expect(banner).not.toBeNull();
      expect(banner?.textContent).toContain('Team Falcons');
      expect(banner?.textContent).not.toContain('alm.overview.team.notStarted');
      expect(container.querySelector('img')).toBeNull();
    });

    it('assignedToTeam_boldsOnlyTheTeamNameWithinTheBannerSentence', () => {
      // Figma bolds only the team name inside the sentence, not the rest of the copy.
      const training = createMockTraining({
        instances: [
          teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: ['Clark Kent'] }),
        ],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      const boldedName = container.querySelector('.teamActivityBannerText strong');
      expect(boldedName).not.toBeNull();
      expect(boldedName?.textContent).toBe('Team Falcons');
      // Asserts the split placed before/after around the name, not just that <strong>
      // has the right text.
      const bannerText = container.querySelector('.teamActivityBannerText');
      expect(bannerText?.textContent).toContain('prefixTeam Falconssuffix');
    });

    describe('getTeamAssignedBannerText — translation placeholder-count edge cases', () => {
      // resetMocks:true doesn't reset this factory (it's not a jest.fn()), so restore
      // the default mock manually after overriding it per test.
      let translationService: any;
      let defaultGetTranslationsReplaced: any;

      beforeEach(() => {
        translationService = require('@utils/translationService');
        defaultGetTranslationsReplaced = translationService.GetTranslationsReplaced;
      });

      afterEach(() => {
        translationService.GetTranslationsReplaced = defaultGetTranslationsReplaced;
      });

      it('noPlaceholderInTranslation_rendersStringAsIsWithoutAppendingBoldName', () => {
        // A translation/override missing ${teamName} entirely never produces the
        // sentinel, so there's nothing to split — must render as plain text, not
        // awkwardly append the bolded name to a sentence that never referenced it.
        translationService.GetTranslationsReplaced = () => 'You are part of a team. View team';

        const training = createMockTraining({
          instances: [
            teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: ['Clark Kent'] }),
          ],
        });
        const { container } = renderComponent({ training, isPartOfLP: true });

        expect(container.querySelector('.teamActivityBannerText strong')).toBeNull();
        expect(container.querySelector('.teamActivityBannerText')?.textContent).toContain(
          'You are part of a team. View team'
        );
      });

      it('twoPlaceholdersInTranslation_boldsBothOccurrencesWithoutDroppingTrailingContent', () => {
        // A translation/override with two ${teamName} occurrences must bold both and
        // keep every surrounding segment — not just the first two parts of the split.
        translationService.GetTranslationsReplaced = (_key: string, params: any) =>
          `Team ${params.teamName} - you are part of ${params.teamName} for this course`;

        const training = createMockTraining({
          instances: [
            teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: ['Clark Kent'] }),
          ],
        });
        const { container } = renderComponent({ training, isPartOfLP: true });

        const boldedNames = container.querySelectorAll('.teamActivityBannerText strong');
        expect(boldedNames).toHaveLength(2);
        expect(boldedNames[0].textContent).toBe('Team Falcons');
        expect(boldedNames[1].textContent).toBe('Team Falcons');
        expect(container.querySelector('.teamActivityBannerText')?.textContent).toContain(
          'Team Team Falcons - you are part of Team Falcons for this course'
        );
      });
    });

    it('assignedToTeam_bannerHasNoStatusRole_contentNeverUpdatesPostMount', () => {
      // Content is static after mount (no polling/refetch) so role="status" would be
      // misleading — protects against reintroducing it.
      const training = createMockTraining({
        instances: [
          teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: ['Clark Kent'] }),
        ],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      const banner = container.querySelector('[data-automationid="team-activity-banner"]');
      expect(banner).not.toBeNull();
      expect(banner?.getAttribute('role')).toBeNull();
    });

    it('notAssignedToTeam_showsNotStartedMessageAndIllustration', () => {
      const training = createMockTraining({
        instances: [teamBasedInstance(null)],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      const banner = container.querySelector('[data-automationid="team-activity-banner"]');
      // Exact match, not .toContain — a wrong-but-similar key would still pass a substring check.
      expect(banner?.querySelector('.teamActivityBannerText')?.textContent).toBe(
        'alm.overview.team.notStarted'
      );
      expect(container.querySelector('img')).not.toBeNull();
    });

    it('noTeamBasedModule_hidesBannerEvenInsideLP', () => {
      const training = createMockTraining({
        instances: [createMockInstance('instance1', 'Instance 1')],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      expect(container.querySelector('[data-automationid="team-activity-banner"]')).toBeNull();
    });

    it('teamActivityButNotInsideLPOrCertification_hidesBanner', () => {
      const training = createMockTraining({
        instances: [
          teamBasedInstance({ id: 'team:1', name: 'Team Falcons', memberNames: [] }),
        ],
      });

      const { container } = renderComponent({
        training,
        isPartOfLP: false,
        isPartOfCertification: false,
      });

      expect(container.querySelector('[data-automationid="team-activity-banner"]')).toBeNull();
    });

    it('viewTeamLink_clicked_opensTeamMembersDialogWithNameAndMembers', () => {
      const training = createMockTraining({
        instances: [
          teamBasedInstance({
            id: 'team:1',
            name: 'Team Falcons',
            memberNames: ['Clark Kent', 'Jane Doe'],
          }),
        ],
      });

      const { container } = renderComponent({ training, isPartOfLP: true });

      userEvent.click(
        container.querySelector(
          '[data-automationid="team-activity-banner-view-team"]'
        ) as HTMLElement
      );

      const dialog = container.querySelector(
        '[data-automationid="team-members-dialog"]'
      ) as HTMLElement;
      expect(dialog).not.toBeNull();
      expect(dialog.textContent).toContain('Team Falcons');
      expect(dialog.textContent).toContain('Clark Kent');
      expect(dialog.textContent).toContain('Jane Doe');
    });
  });
});
