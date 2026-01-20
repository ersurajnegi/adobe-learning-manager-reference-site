/**
 * Unit tests for TrainingRatings component
 * Tests rating display and effectiveness index
 */

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('../../../utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://test.api.com/primeapi/v2',
    locale: 'en-US',
  })),
  getALMObject: jest.fn(() => ({
    storage: { getItem: jest.fn(), setItem: jest.fn() },
  })),
  getALMUser: jest.fn(),
}));
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: jest.fn((key) => key),
  GetTranslationReplaced: jest.fn(),
  GetTranslationsReplaced: jest.fn(),
  getPreferredLocalizedMetadata: jest.fn(),
}));

jest.mock('../../../utils/widgets/common', () => ({
  ...jest.requireActual('../../../utils/widgets/common'),
  WidgetType: {
    HTML_WIDGET: 'HTML_WIDGET',
    CUSTOM_CONTENT_BOX: 'CUSTOM_CONTENT_BOX',
    CUSTOM_TEXT_COMPONENT: 'CUSTOM_TEXT_COMPONENT',
    RICH_TEXT_EDITOR: 'RICH_TEXT_EDITOR',
    PRIME_CONTAINER: 'PRIME_CONTAINER',
    PRIME_CONTAINER_TABS: 'PRIME_CONTAINER_TABS',
    PRIME_TRAINING_CARD: 'PRIME_TRAINING_CARD',
    PRIME_TRAINING_OVERVIEW: 'PRIME_TRAINING_OVERVIEW',
    PRIME_TRAINING_CARD_STRIP: 'PRIME_TRAINING_CARD_STRIP',
    PRIME_RECOMMENDATIONS: 'PRIME_RECOMMENDATIONS',
    PRIME_MASTHEAD: 'PRIME_MASTHEAD',
    PRIME_CATALOG: 'PRIME_CATALOG',
    PRIME_BADGE: 'PRIME_BADGE',
    PRIME_GAMIFICATION_LEADERBOARD: 'PRIME_GAMIFICATION_LEADERBOARD',
    PRIME_GAMIFICATION_LEVELUP_DIALOG: 'PRIME_GAMIFICATION_LEVELUP_DIALOG',
    PRIME_SOCIAL_BOARD_DETAILS: 'PRIME_SOCIAL_BOARD_DETAILS',
    PRIME_SOCIAL_BOARDS: 'PRIME_SOCIAL_BOARDS',
    PRIME_COURSE_OVERVIEW: 'PRIME_COURSE_OVERVIEW',
    PRIME_SEARCH_BANNER_COMPONENT: 'PRIME_SEARCH_BANNER_COMPONENT',
    PRIME_SKILLS: 'PRIME_SKILLS',
    PRIME_CALENDAR_WIDGET: 'PRIME_CALENDAR_WIDGET',
    PRIME_ANNOUNCEMENT: 'PRIME_ANNOUNCEMENT',
    PRIME_LEARNER_TRANSCRIPT: 'PRIME_LEARNER_TRANSCRIPT',
  },
}));

jest.mock('../../../utils/hooks', () => ({
  ...jest.requireActual('../../../utils/hooks'),
  useRatingsTemplate: jest.fn(),
}));


import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom/extend-expect';
import { IntlProvider } from 'react-intl';
import { TrainingRatings } from '../../../components/Catalog/PrimeTrainingList/components/TrainingRatings';
import { PrimeLearningObject } from '../../../models/PrimeModels';
import * as translationService from '../../../utils/translationService';
import * as hooks from '../../../utils/hooks';
import { COURSE, LEARNING_PROGRAM, CERTIFICATION } from '../../../utils/constants';

const mockGetTranslationReplaced = translationService.GetTranslationReplaced as jest.MockedFunction<
  typeof translationService.GetTranslationReplaced
>;
const mockGetTranslationsReplaced = translationService.GetTranslationsReplaced as jest.MockedFunction<
  typeof translationService.GetTranslationsReplaced
>;
const mockUseRatingsTemplate = hooks.useRatingsTemplate as jest.MockedFunction<
  typeof hooks.useRatingsTemplate
>;

const renderWithIntl = (component: React.ReactElement) => {
  return render(<IntlProvider locale="en" messages={{}}>{component}</IntlProvider>);
};

describe('TrainingRatings', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslationReplaced.mockImplementation((key, val) => `${key}:${val}`);
    mockGetTranslationsReplaced.mockImplementation((key, vals) => `${key}:${JSON.stringify(vals)}`);
    mockUseRatingsTemplate.mockReturnValue(null);
  });

  const mockTraining: PrimeLearningObject = {
    id: 'course:123',
    loType: COURSE,
    localizedMetadata: [{ name: 'Test Course' }],
  } as any;

  const mockOnEffectivenessClick = jest.fn();

  describe('Rating Display', () => {
    it('should render rating template when showRating is true', () => {
      mockUseRatingsTemplate.mockReturnValue(<div data-testid="rating-template">4.5/5</div>);

      renderWithIntl(
        <TrainingRatings
          training={mockTraining}
          showRating={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.getByTestId('rating-template')).toBeInTheDocument();
    });

    it('should not render rating when showRating is false', () => {
      mockUseRatingsTemplate.mockReturnValue(<div data-testid="rating-template">4.5/5</div>);

      renderWithIntl(
        <TrainingRatings
          training={mockTraining}
          showRating={false}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.queryByTestId('rating-template')).not.toBeInTheDocument();
    });

    it('should not render anything when rating template is null', () => {
      mockUseRatingsTemplate.mockReturnValue(null);

      const { container } = renderWithIntl(
        <TrainingRatings
          training={mockTraining}
          showRating={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const scoreContainer = container.querySelector('.scoreContainer');
      expect(scoreContainer?.children).toHaveLength(0);
    });
  });

  describe('Effectiveness Index', () => {
    it('should render effectiveness index when present', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 85');

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.getByText('Effectiveness: 85')).toBeInTheDocument();
    });

    it('should not render effectiveness when index is 0', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 0,
      } as any;

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).not.toBeInTheDocument();
    });

    it('should not render effectiveness when showEffectivenessIndex is false', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={false}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).not.toBeInTheDocument();
    });

    it('should call onEffectivenessClick when clicked', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 85');

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      fireEvent.click(link!);

      expect(mockOnEffectivenessClick).toHaveBeenCalledTimes(1);
    });

    it('should render effectiveness with correct aria-label', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 90,
        localizedMetadata: [{ name: 'React Course' }],
      } as any;

      mockGetTranslationsReplaced.mockReturnValue('Effectiveness rated 90 for React Course');

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('aria-label', 'Effectiveness rated 90 for React Course');
    });

    it('should render effectiveness with correct title', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 75,
        localizedMetadata: [{ name: 'JavaScript Basics' }],
      } as any;

      mockGetTranslationsReplaced.mockReturnValue('Effectiveness rated 75 for JavaScript Basics');

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('title', 'Effectiveness rated 75 for JavaScript Basics');
    });

    it('should use correct translation key for course', () => {
      const training = {
        ...mockTraining,
        loType: COURSE,
        effectivenessIndex: 80,
        localizedMetadata: [{ name: 'Course Name' }],
      } as any;

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.title.effectiveness.rated.course',
        expect.objectContaining({
          loName: 'Course Name',
          effectiveness: 80,
        }),
        true
      );
    });

    it('should use correct translation key for learning program', () => {
      const training = {
        ...mockTraining,
        loType: LEARNING_PROGRAM,
        effectivenessIndex: 85,
        localizedMetadata: [{ name: 'LP Name' }],
      } as any;

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.title.effectiveness.rated.learningProgram',
        expect.objectContaining({
          loName: 'LP Name',
          effectiveness: 85,
        }),
        true
      );
    });

    it('should use correct translation key for certification', () => {
      const training = {
        ...mockTraining,
        loType: CERTIFICATION,
        effectivenessIndex: 90,
        localizedMetadata: [{ name: 'Cert Name' }],
      } as any;

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        'alm.title.effectiveness.rated.certification',
        expect.objectContaining({
          loName: 'Cert Name',
          effectiveness: 90,
        }),
        true
      );
    });

    it('should handle missing localized metadata', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 80,
        localizedMetadata: [],
      } as any;

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockGetTranslationsReplaced).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          loName: '',
          effectiveness: 80,
        }),
        true
      );
    });

    it('should render effectiveness link with javascript:void(0)', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveAttribute('href', 'javascript:void(0)');
    });

    it('should apply correct CSS classes to effectiveness', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 85');

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).toHaveClass('ratingsContainer');

      const span = container.querySelector('.rating.effectiveness');
      expect(span).toBeInTheDocument();
    });
  });

  describe('Combined Rendering', () => {
    it('should render both rating and effectiveness', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 85,
      } as any;

      mockUseRatingsTemplate.mockReturnValue(<div data-testid="rating-template">4.5/5</div>);
      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 85');

      renderWithIntl(
        <TrainingRatings
          training={training}
          showRating={true}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.getByTestId('rating-template')).toBeInTheDocument();
      expect(screen.getByText('Effectiveness: 85')).toBeInTheDocument();
    });

    it('should render only rating when effectiveness is 0', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 0,
      } as any;

      mockUseRatingsTemplate.mockReturnValue(<div data-testid="rating-template">4.5/5</div>);

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showRating={true}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.getByTestId('rating-template')).toBeInTheDocument();
      const link = container.querySelector('a');
      expect(link).not.toBeInTheDocument();
    });

    it('should render scoreContainer with correct class', () => {
      const { container } = renderWithIntl(
        <TrainingRatings
          training={mockTraining}
          showRating={false}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const scoreContainer = container.querySelector('.scoreContainer');
      expect(scoreContainer).toBeInTheDocument();
    });

    it('should handle undefined effectivenessIndex', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: undefined,
      } as any;

      const { container } = renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      const link = container.querySelector('a');
      expect(link).not.toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle high effectiveness index', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 100,
      } as any;

      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 100');

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockGetTranslationReplaced).toHaveBeenCalledWith(
        'alm.lo.effectiveness',
        '100',
        true
      );
    });

    it('should handle low effectiveness index', () => {
      const training = {
        ...mockTraining,
        effectivenessIndex: 1,
      } as any;

      mockGetTranslationReplaced.mockReturnValue('Effectiveness: 1');

      renderWithIntl(
        <TrainingRatings
          training={training}
          showEffectivenessIndex={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(screen.getByText('Effectiveness: 1')).toBeInTheDocument();
    });

    it('should call useRatingsTemplate with correct parameters', () => {
      renderWithIntl(
        <TrainingRatings
          training={mockTraining}
          showRating={true}
          onEffectivenessClick={mockOnEffectivenessClick}
        />
      );

      expect(mockUseRatingsTemplate).toHaveBeenCalledWith(
        expect.any(Object), // styles
        expect.any(Function), // formatMessage
        mockTraining
      );
    });
  });
});

