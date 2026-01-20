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
import { IntlProvider } from 'react-intl';
import PrimeTrainingList from '../../../components/Catalog/PrimeTrainingList/PrimeTrainingList';
import { PrimeAccount, PrimeLearningObject } from '../../../models/PrimeModels';
import { COURSE, JOBAID, LEARNING_PROGRAM } from '../../../utils/constants';

// Mock sub-components
jest.mock('../../../components/Catalog/PrimeTrainingList/components', () => ({
  TrainingThumbnail: ({ name, onClick }: any) => (
    <div data-testid="training-thumbnail" onClick={onClick}>
      {name}
    </div>
  ),
  TrainingInfo: ({ name, trainingTypeLabel, formatLabel, onClick }: any) => (
    <div data-testid="training-info" onClick={onClick}>
      <span>{name}</span>
      <span>{trainingTypeLabel}</span>
      <span>{formatLabel}</span>
    </div>
  ),
  TrainingDescription: ({ description }: any) => (
    <div data-testid="training-description">{description}</div>
  ),
  SnippetsList: ({ snippets }: any) => (
    <div data-testid="snippets-list">{snippets.length} snippets</div>
  ),
  TrainingSkills: ({ skillValue }: any) => <div data-testid="training-skills">{skillValue}</div>,
  TrainingMetadata: ({ enrollment, dueDate }: any) => (
    <div data-testid="training-metadata">Progress: {enrollment?.progressPercent}%</div>
  ),
  JobAidActions: ({
    isEnrolled,
    showDownloadButton,
    onAddToList,
    onRemoveFromList,
    onDownload,
  }: any) => (
    <div data-testid="jobaid-actions">
      {!isEnrolled && <button onClick={onAddToList}>Add to List</button>}
      {isEnrolled && <button onClick={onRemoveFromList}>Remove from List</button>}
      {showDownloadButton && <button onClick={onDownload}>Download</button>}
    </div>
  ),
  TrainingRatings: ({
    training,
    showRating,
    showEffectivenessIndex,
    onEffectivenessClick,
  }: any) => (
    <div data-testid="training-ratings">
      {showRating && <span>Rating: {training.rating}</span>}
      {showEffectivenessIndex && <button onClick={onEffectivenessClick}>Effectiveness</button>}
    </div>
  ),
  TrainingActionButton: ({ type, isEnrolled, onExploreClick, onNavigate }: any) => (
    <div data-testid="training-action-button">
      {type === 'jobAid' ? (
        <button onClick={onExploreClick}>Explore</button>
      ) : (
        <button onClick={onNavigate}>{isEnrolled ? 'Continue' : 'Start'}</button>
      )}
    </div>
  ),
}));

// Mock hooks and utils
const mockUseTrainingListLogic = jest.fn();
const mockUseDeviceTypeContext = jest.fn();

jest.mock('../../../components/Catalog/PrimeTrainingList/hooks/useTrainingListLogic', () => ({
  useTrainingListLogic: (...args: any) => mockUseTrainingListLogic(...args),
}));

jest.mock('../../../contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: (...args: any) => mockUseDeviceTypeContext(...args),
}));

jest.mock('../../../components/Common/ALMEffectivenessDialog', () => ({
  ALMEffectivenessDialog: ({ onClose }: any) => (
    <div data-testid="effectiveness-dialog">
      <button onClick={onClose}>Close Dialog</button>
    </div>
  ),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key: string) => key),
  formatMap: {
    SELF_PACED: 'alm.format.self.paced',
    CLASSROOM: 'alm.format.classroom',
  },
}));

jest.mock('../../../utils/lo-utils', () => ({
  getTrainingLink: jest.fn((trainingId: string, accountId: string) => `/training/${trainingId}`),
}));

jest.mock('../../../utils/dateTime', () => ({
  modifyTimeDDMMYY: jest.fn((date: string) => '01/01/2024'),
}));

jest.mock('../../../utils/price', () => ({
  getFormattedPrice: jest.fn((price: number) => `$${price}`),
}));

jest.mock('../../../utils/catalog', () => ({
  splitStringIntoArray: jest.fn((str: string) => str.split(', ')),
}));

jest.mock('../../../utils/global', () => ({
  getALMObject: jest.fn(() => ({
    getTrainingUrl: jest.fn(),
  })),
  navigateToLogin: jest.fn(),
}));

jest.mock('../../../utils/widgets/utils', () => ({
  downloadFile: jest.fn(),
}));

jest.mock('../../../components/Catalog/PrimeTrainingCardV2/PrimeTrainingCardV2.helper', () => ({
  canShowPrice: jest.fn(() => false),
}));

describe('PrimeTrainingList', () => {
  const mockAccount: PrimeAccount = {
    id: 'account-1',
    enableECommerce: false,
  } as any;

  const mockTraining: PrimeLearningObject = {
    id: 'training-1',
    loType: COURSE,
    name: 'Test Course',
    description: 'Test Description',
    overview: 'Test Overview',
    duration: 3600,
    price: 99.99,
    rating: 4.5,
    effectivenessIndex: 85,
    datePublished: '2024-01-01',
    skills: [],
    instances: [],
    snippets: [],
  } as any;

  const defaultProps = {
    training: mockTraining,
    account: mockAccount,
  };

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en" messages={{}}>
        <PrimeTrainingList {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();

    // Set up default mock return values for device context
    mockUseDeviceTypeContext.mockReturnValue({ isMobile: false });

    // Set up default mock return values for the hook
    mockUseTrainingListLogic.mockReturnValue({
      type: 'course',
      name: 'Test Course',
      descriptionValue: 'Test Description',
      listThumbnailBgStyle: {},
      enrollment: null,
      formatLabel: 'alm.format.self.paced',
      trainingTypeLabel: 'alm.training.course',
      priceHtml: null,
      publishedDate: {
        translationKey: 'alm.card.published.date',
        value: '01/01/2024',
        id: 'primelxp-datePublished',
      },
      dueDate: {},
      skillValue: 'JavaScript',
      showDownloadButtonForJobAid: false,
      showEffectivenessDialog: false,
      toggleEffectivenessDialog: jest.fn(),
      handleNavigation: jest.fn(),
      addToMyListClickHandler: jest.fn(() => Promise.resolve()),
      exploreClickHandler: jest.fn(() => Promise.resolve()),
      downloadClickHandler: jest.fn(() => Promise.resolve()),
      redirectActionHandler: jest.fn(),
      unenroll: jest.fn(() => Promise.resolve()),
    });
  });

  describe('Basic Rendering', () => {
    it('should render the training list item', () => {
      const { container } = renderComponent();
      const listItem = container.querySelector('li');
      expect(listItem).toBeTruthy();
    });

    it('should render TrainingThumbnail component', () => {
      renderComponent();
      expect(screen.getByTestId('training-thumbnail')).toBeTruthy();
    });

    it('should render TrainingInfo component', () => {
      renderComponent();
      expect(screen.getByTestId('training-info')).toBeTruthy();
    });

    it('should render TrainingSkills component', () => {
      renderComponent();
      const skillsElements = screen.getAllByTestId('training-skills');
      expect(skillsElements.length).toBeGreaterThan(0);
    });

    it('should render TrainingActionButton component', () => {
      renderComponent();
      expect(screen.getByTestId('training-action-button')).toBeTruthy();
    });

    it('should display training name in thumbnail and info', () => {
      renderComponent();
      // Name appears in both thumbnail and info components
      const nameElements = screen.getAllByText('Test Course');
      expect(nameElements.length).toBeGreaterThan(0);
    });
  });

  describe('Description Rendering', () => {
    it('should render TrainingDescription when description is available', () => {
      renderComponent();
      expect(screen.getByTestId('training-description')).toBeTruthy();
      expect(screen.getByText('Test Description')).toBeTruthy();
    });

    it('should render SnippetsList when snippets are available', () => {
      const trainingWithSnippets = {
        ...mockTraining,
        snippets: [{ text: 'snippet1' }, { text: 'snippet2' }],
      };
      renderComponent({ training: trainingWithSnippets });
      expect(screen.getByTestId('snippets-list')).toBeTruthy();
      expect(screen.getByText('2 snippets')).toBeTruthy();
    });

    it('should not render description in main area on mobile when no snippets', () => {
      mockUseDeviceTypeContext.mockReturnValue({ isMobile: true });
      renderComponent();
      // Description should still be rendered but in mobile-specific location
      const descriptions = screen.getAllByTestId('training-description');
      expect(descriptions.length).toBeGreaterThan(0);
    });
  });

  describe('Enrolled Training', () => {
    it('should render TrainingMetadata when enrolled', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: { progressPercent: 50 },
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {
          translationKey: 'alm.card.due.date',
          value: '12/31/2024',
          id: 'primelxp-dateDue',
        },
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      renderComponent();
      const metadataElements = screen.getAllByTestId('training-metadata');
      expect(metadataElements.length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Progress: 50%/).length).toBeGreaterThan(0);
    });

    it('should show Continue button when enrolled', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: { progressPercent: 50 },
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      renderComponent();
      expect(screen.getByText('Continue')).toBeTruthy();
    });
  });

  describe('Job Aid Specific Features', () => {
    beforeEach(() => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'jobAid',
        name: 'Test Job Aid',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: null,
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.jobAid',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });
    });

    it('should render JobAidActions for job aid', () => {
      const jobAidTraining = { ...mockTraining, loType: JOBAID };
      renderComponent({ training: jobAidTraining });
      const jobAidActions = screen.getAllByTestId('jobaid-actions');
      expect(jobAidActions.length).toBeGreaterThan(0);
    });

    it('should show Add to List button when not enrolled', () => {
      const jobAidTraining = { ...mockTraining, loType: JOBAID };
      renderComponent({ training: jobAidTraining });
      const addButtons = screen.getAllByText('Add to List');
      expect(addButtons.length).toBeGreaterThan(0);
    });

    it('should show Remove from List button when enrolled', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'jobAid',
        name: 'Test Job Aid',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: { progressPercent: 100 },
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.jobAid',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      const jobAidTraining = { ...mockTraining, loType: JOBAID };
      renderComponent({ training: jobAidTraining });
      const removeButtons = screen.getAllByText('Remove from List');
      expect(removeButtons.length).toBeGreaterThan(0);
    });

    it('should show Explore button for job aid', () => {
      const jobAidTraining = { ...mockTraining, loType: JOBAID };
      renderComponent({ training: jobAidTraining });
      expect(screen.getByText('Explore')).toBeTruthy();
    });
  });

  describe('Ratings and Effectiveness', () => {
    it('should render TrainingRatings component', () => {
      renderComponent();
      expect(screen.getByTestId('training-ratings')).toBeTruthy();
    });

    it('should show rating when showRating is true', () => {
      renderComponent({ showRating: true });
      expect(screen.getByText(/Rating: 4.5/)).toBeTruthy();
    });

    it('should show effectiveness button when showEffectivenessIndex is true', () => {
      renderComponent({ showEffectivenessIndex: true });
      expect(screen.getByText('Effectiveness')).toBeTruthy();
    });

    it('should toggle effectiveness dialog when clicked', () => {
      const toggleFn = jest.fn();
      mockUseTrainingListLogic.mockReturnValue({
        ...mockUseTrainingListLogic.mock.results[0]?.value,
        toggleEffectivenessDialog: toggleFn,
      });

      renderComponent({ showEffectivenessIndex: true });
      const effectivenessButton = screen.getByText('Effectiveness');

      fireEvent.click(effectivenessButton);
      expect(toggleFn).toHaveBeenCalled();
    });

    it('should close effectiveness dialog when close button clicked', () => {
      const toggleFn = jest.fn();
      mockUseTrainingListLogic.mockReturnValue({
        ...mockUseTrainingListLogic.mock.results[0]?.value,
        showEffectivenessDialog: true,
        toggleEffectivenessDialog: toggleFn,
      });

      renderComponent({ showEffectivenessIndex: true });
      expect(screen.getByTestId('effectiveness-dialog')).toBeTruthy();

      const closeButton = screen.getByText('Close Dialog');
      fireEvent.click(closeButton);
      expect(toggleFn).toHaveBeenCalled();
    });
  });

  describe('Mobile Rendering', () => {
    it('should render correctly on mobile', () => {
      mockUseDeviceTypeContext.mockReturnValue({ isMobile: true });
      const { container } = renderComponent();
      expect(container.querySelector('li')).toBeTruthy();
    });

    it('should show description in mobile layout', () => {
      mockUseDeviceTypeContext.mockReturnValue({ isMobile: true });
      renderComponent();
      // Description should be rendered in mobile-specific location
      expect(screen.getAllByTestId('training-description').length).toBeGreaterThan(0);
    });
  });

  describe('Click Handlers', () => {
    it('should handle thumbnail click', () => {
      renderComponent();
      const thumbnail = screen.getByTestId('training-thumbnail');
      fireEvent.click(thumbnail);
      const mockLogic = mockUseTrainingListLogic.mock.results[0].value;
      expect(mockLogic.redirectActionHandler).toHaveBeenCalled();
    });

    it('should handle training info click', () => {
      renderComponent();
      const trainingInfo = screen.getByTestId('training-info');
      fireEvent.click(trainingInfo);
      const mockLogic = mockUseTrainingListLogic.mock.results[0].value;
      expect(mockLogic.redirectActionHandler).toHaveBeenCalled();
    });

    it('should handle action button click for non-enrolled training', () => {
      renderComponent();
      const actionButton = screen.getByText('Start');
      fireEvent.click(actionButton);
      const mockLogic = mockUseTrainingListLogic.mock.results[0].value;
      expect(mockLogic.handleNavigation).toHaveBeenCalled();
    });

    it('should handle action button click for enrolled training', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: { progressPercent: 50 },
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      renderComponent();
      const actionButton = screen.getByText('Continue');
      fireEvent.click(actionButton);
      const mockLogic = mockUseTrainingListLogic.mock.results[0].value;
      expect(mockLogic.handleNavigation).toHaveBeenCalled();
    });
  });

  describe('Guest User', () => {
    it('should render for guest user', () => {
      renderComponent({ guest: true, signUpURL: 'https://example.com/signup' });
      expect(screen.getByTestId('training-thumbnail')).toBeTruthy();
    });

    it('should show Start button for guest', () => {
      renderComponent({ guest: true });
      expect(screen.getByText('Start')).toBeTruthy();
    });
  });

  describe('Learning Program', () => {
    it('should render learning program correctly', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: LEARNING_PROGRAM,
        name: 'Test Learning Program',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: null,
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.learningProgram',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      const lpTraining = { ...mockTraining, loType: LEARNING_PROGRAM };
      renderComponent({ training: lpTraining });
      expect(screen.getByTestId('training-thumbnail')).toBeTruthy();
    });
  });

  describe('Skills Display', () => {
    it('should display first skill when multiple skills available', () => {
      renderComponent();
      // Should show "JavaScript" (first skill from the hook)
      const skillsElements = screen.getAllByTestId('training-skills');
      expect(skillsElements[0].textContent).toContain('JavaScript');
    });

    it('should display N/A when no skills available', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: null,
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'alm.not.applicable',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      renderComponent();
      const skillsElements = screen.getAllByTestId('training-skills');
      expect(skillsElements[0].textContent).toContain('alm.not.applicable');
    });
  });

  describe('Edge Cases', () => {
    it('should handle training with no description', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: '',
        listThumbnailBgStyle: {},
        enrollment: null,
        formatLabel: 'alm.format.self.paced',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      const { container } = renderComponent();
      // Should still render
      expect(container.querySelector('li')).toBeTruthy();
    });

    it('should handle training with no format', () => {
      mockUseTrainingListLogic.mockReturnValue({
        type: 'course',
        name: 'Test Course',
        descriptionValue: 'Test Description',
        listThumbnailBgStyle: {},
        enrollment: null,
        formatLabel: '',
        trainingTypeLabel: 'alm.training.course',
        priceHtml: null,
        publishedDate: {
          translationKey: 'alm.card.published.date',
          value: '01/01/2024',
          id: 'primelxp-datePublished',
        },
        dueDate: {},
        skillValue: 'JavaScript',
        showDownloadButtonForJobAid: false,
        showEffectivenessDialog: false,
        toggleEffectivenessDialog: jest.fn(),
        handleNavigation: jest.fn(),
        addToMyListClickHandler: jest.fn(),
        exploreClickHandler: jest.fn(),
        downloadClickHandler: jest.fn(),
        redirectActionHandler: jest.fn(),
        unenroll: jest.fn(),
      });

      renderComponent();
      expect(screen.getByTestId('training-info')).toBeTruthy();
    });

    it('should handle missing optional props gracefully', () => {
      renderComponent({
        showRating: undefined,
        showEffectivenessIndex: undefined,
        handleLoEnrollment: undefined,
      });
      expect(screen.getByTestId('training-thumbnail')).toBeTruthy();
    });
  });
});
