/**
 * Unit tests for SnippetsList component
 * Tests snippet rendering and filtering
 */

// Import jest-dom matchers
import '@testing-library/jest-dom/extend-expect';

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
  GetTranslationReplaced: jest.fn((key, values) => key),
  getPreferredLocalizedMetadata: jest.fn((metadata) => metadata?.[0]?.name || ''),
}));

jest.mock('../../../utils/lo-utils', () => ({
  canAddSnippet: jest.fn(),
}));

import React from 'react';
import { render, screen } from '@testing-library/react';
import { SnippetsList } from '../../../components/Catalog/PrimeTrainingList/components/SnippetsList';
import { PrimeLearningObject, PrimeSearchSnippet } from '../../../models/PrimeModels';
import * as translationService from '../../../utils/translationService';
import * as loUtils from '../../../utils/lo-utils';
import { COURSE, LEARNING_PROGRAM } from '../../../utils/constants';

const mockGetTranslation = translationService.GetTranslation as jest.MockedFunction<
  typeof translationService.GetTranslation
>;
const mockCanAddSnippet = loUtils.canAddSnippet as jest.MockedFunction<typeof loUtils.canAddSnippet>;

describe('SnippetsList', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGetTranslation.mockImplementation((key: string) => key);
    mockCanAddSnippet.mockReturnValue(true);
  });

  const mockTraining: PrimeLearningObject = {
    id: 'course:123',
    loType: COURSE,
  } as PrimeLearningObject;

  it('should render snippets list', () => {
    const snippets: PrimeSearchSnippet[] = [
      {
        snippetType: 'courseName',
        snippet: 'Introduction to React',
      },
      {
        snippetType: 'courseDescription',
        snippet: 'Learn React from scratch',
      },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(screen.getByText('alm.catalog.card.course.plural')).toBeInTheDocument();
    expect(screen.getByText('alm.text.snippetType.description')).toBeInTheDocument();
  });

  it('should render snippet with HTML content', () => {
    const snippets: PrimeSearchSnippet[] = [
      {
        snippetType: 'courseName',
        snippet: '<strong>React Course</strong>',
      },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const snippetDiv = container.querySelector('.snippet');
    expect(snippetDiv).toBeInTheDocument();
    expect(snippetDiv?.innerHTML).toContain('<strong>React Course</strong>');
  });

  it('should not render snippet when canAddSnippet returns false', () => {
    mockCanAddSnippet.mockReturnValue(false);

    const snippets: PrimeSearchSnippet[] = [
      {
        snippetType: 'courseName',
        snippet: 'Test Course',
      },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const snippetContainers = container.querySelectorAll('.snippetContainer');
    expect(snippetContainers).toHaveLength(0);
  });

  it('should not render snippet when translation returns empty', () => {
    mockGetTranslation.mockReturnValue('');

    const snippets: PrimeSearchSnippet[] = [
      {
        snippetType: 'courseName',
        snippet: 'Test Course',
      },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const snippetContainers = container.querySelectorAll('.snippetContainer');
    expect(snippetContainers).toHaveLength(0);
  });

  it('should render multiple snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'courseName', snippet: 'Course Name' },
      { snippetType: 'courseDescription', snippet: 'Description' },
      { snippetType: 'courseOverview', snippet: 'Overview' },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const snippetContainers = container.querySelectorAll('.snippetContainer');
    expect(snippetContainers).toHaveLength(3);
  });

  it('should render snippet with aria-hidden colon', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'courseName', snippet: 'Test' },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const colon = container.querySelector('[aria-hidden="true"]');
    expect(colon).toBeInTheDocument();
    expect(colon?.textContent).toBe(':');
  });

  it('should handle skill snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'skillName', snippet: 'JavaScript' },
      { snippetType: 'skillDescription', snippet: 'Programming language' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.card.skills.label', true);
  });

  it('should handle job aid snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'jobAidName', snippet: 'Quick Reference' },
      { snippetType: 'jobAidDescription', snippet: 'Help guide' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.card.jobAid.plural', true);
  });

  it('should handle certification snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'certificationName', snippet: 'AWS Certified' },
      { snippetType: 'certificationDescription', snippet: 'Cloud certification' },
      { snippetType: 'certificationOverview', snippet: 'Overview text' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.training.certification', true);
    expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.overview', true);
  });

  it('should handle learning program snippets', () => {
    const training = { ...mockTraining, loType: LEARNING_PROGRAM };
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'lpName', snippet: 'Full Stack Program' },
      { snippetType: 'lpDescription', snippet: 'Complete program' },
      { snippetType: 'lpOverview', snippet: 'Program overview' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={training} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.training.learningProgram', true);
  });

  it('should handle tag snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'courseTag', snippet: 'react' },
      { snippetType: 'moduleTag', snippet: 'javascript' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.tags.label', true);
  });

  it('should handle embedded LP snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'embedLpName', snippet: 'Embedded Program' },
      { snippetType: 'embedLpDesc', snippet: 'Description' },
      { snippetType: 'embedLpOverview', snippet: 'Overview' },
      { snippetType: 'embedLpTag', snippet: 'tag' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.training.learningProgram', true);
  });

  it('should handle recommendation snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'recRoleName', snippet: 'Developer' },
      { snippetType: 'recProductName', snippet: 'JavaScript' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.roles.label', true);
    expect(mockGetTranslation).toHaveBeenCalledWith('alm.catalog.filter.products.label', true);
  });

  it('should handle note and badge snippets', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'note', snippet: 'Important note' },
      { snippetType: 'badgeName', snippet: 'Master Badge' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.notes', true);
    expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.badges.header', true);
  });

  it('should handle discussion snippet', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'discussion', snippet: 'Forum discussion content' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.discussion', true);
  });

  it('should handle module snippet', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'moduleName', snippet: 'Introduction Module' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockGetTranslation).toHaveBeenCalledWith('alm.training.modules', true);
  });

  it('should handle empty snippets array', () => {
    const { container } = render(<SnippetsList snippets={[]} training={mockTraining} />);

    const snippetContainers = container.querySelectorAll('.snippetContainer');
    expect(snippetContainers).toHaveLength(0);
  });

  it('should call canAddSnippet with correct parameters', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'courseName', snippet: 'Test' },
    ] as PrimeSearchSnippet[];

    render(<SnippetsList snippets={snippets} training={mockTraining} />);

    expect(mockCanAddSnippet).toHaveBeenCalledWith('courseName', mockTraining);
  });

  it('should render snippets with correct keys', () => {
    const snippets: PrimeSearchSnippet[] = [
      { snippetType: 'courseName', snippet: 'Course 1' },
      { snippetType: 'courseDescription', snippet: 'Description 1' },
    ] as PrimeSearchSnippet[];

    const { container } = render(<SnippetsList snippets={snippets} training={mockTraining} />);

    const snippetContainers = container.querySelectorAll('.snippetContainer');
    expect(snippetContainers).toHaveLength(2);
  });
});

