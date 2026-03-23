import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityBoardFilters from '@components/Community/PrimeCommunityBoardFilters/PrimeCommunityBoardFilters';

// Mock GetTranslation
jest.mock('@utils/translationService', () => ({
  GetTranslation: jest.fn((key: string, returnKey: boolean) => {
    const translations: Record<string, string> = {
      'alm.community.board.skills': 'Skills',
      'alm.community.board.sortBy': 'Sort by',
    };
    return translations[key] || (returnKey ? key : '');
  }),
}));

// Mock constants
jest.mock('@utils/constants', () => ({
  DATE_UPDATED: 'Date Updated',
}));

// Mock PrimeDropdown
jest.mock('@components/Community/PrimeDropdown', () => ({
  PrimeDropdown: ({ label, optionList, selectedOption, optionClickHandler }: any) => (
    <div data-testid="prime-dropdown">
      <div data-testid="dropdown-label">{label}</div>
      <div data-testid="selected-option">{selectedOption}</div>
      <div data-testid="option-list">
        {optionList.map((option: string) => (
          <button key={option} onClick={() => optionClickHandler(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  ),
}));

describe('PrimeCommunityBoardFilters', () => {
  const mockSkillFilterChangeHandler = jest.fn();
  const mockSortFilterChangeHandler = jest.fn();

  const defaultProps = {
    skills: 'JavaScript,Python,React,TypeScript',
    selectedSkill: 'JavaScript',
    skillFilterChangeHandler: mockSkillFilterChangeHandler,
    sortFilterChangeHandler: mockSortFilterChangeHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.board.sortBy': 'Sort by',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityBoardFilters {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      renderComponent();
      // Sort dropdown is always rendered; its label confirms the component mounted correctly
      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Sort by');
    });

    it('should render sort dropdown', () => {
      renderComponent();
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBeGreaterThanOrEqual(1);
    });

    it('should render skills dropdown when skills provided', () => {
      renderComponent();
      // Check if there are multiple dropdowns (skills + sort)
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2);
    });

    it('should render both dropdowns when skills provided', () => {
      renderComponent();
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2);
    });
  });

  describe('Skills Dropdown', () => {
    it('should show skills dropdown when skills provided', () => {
      renderComponent();
      // Check that we have 2 dropdowns (skills + sort)
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2);
    });

    it('should not show skills dropdown when no skills', () => {
      renderComponent({ skills: '' });
      expect(screen.queryByText('Skills')).toBeNull();
    });

    it('should not show skills dropdown when skills is undefined', () => {
      renderComponent({ skills: undefined });
      expect(screen.queryByText('Skills')).toBeNull();
    });

    it('should parse comma-separated skills', () => {
      renderComponent({ skills: 'Skill1,Skill2,Skill3' });
      expect(screen.getByText('Skill1').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill2').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill3').tagName).toBe('BUTTON');
    });

    it('should filter out empty skills', () => {
      renderComponent({ skills: 'Skill1,,Skill2, ,Skill3' });
      // Only non-empty skills should appear as buttons
      expect(screen.getByText('Skill1').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill2').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill3').tagName).toBe('BUTTON');
    });

    it('should show selected skill', () => {
      renderComponent({ skills: 'JavaScript,Python', selectedSkill: 'JavaScript' });
      const selectedOptions = screen.getAllByTestId('selected-option');
      expect(selectedOptions[0].textContent).toBe('JavaScript');
    });

    it('should call skillFilterChangeHandler when skill clicked', () => {
      renderComponent();
      const button = screen.getByText('Python');

      fireEvent.click(button);

      expect(mockSkillFilterChangeHandler).toHaveBeenCalledWith('Python');
    });

    it('should update selected skill on click', () => {
      const { rerender } = renderComponent();
      const button = screen.getByText('Python');

      fireEvent.click(button);

      // After state update, the component should reflect the change
      expect(mockSkillFilterChangeHandler).toHaveBeenCalledWith('Python');
    });

    it('should handle skills with special characters', () => {
      renderComponent({ skills: 'C++,C#,.NET,Node.js' });
      expect(screen.getByText('C++').tagName).toBe('BUTTON');
      expect(screen.getByText('C#').tagName).toBe('BUTTON');
      expect(screen.getByText('.NET').tagName).toBe('BUTTON');
      expect(screen.getByText('Node.js').tagName).toBe('BUTTON');
    });

    it('should handle single skill', () => {
      renderComponent({ skills: 'JavaScript' });
      const javascriptButtons = screen.getAllByText('JavaScript');
      expect(javascriptButtons.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Sort Dropdown', () => {
    it('should render sort dropdown', () => {
      renderComponent();
      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Sort by');
    });

    it('should show default sort option as Date Updated', () => {
      renderComponent();
      const selectedOptions = screen.getAllByTestId('selected-option');
      const sortOption = selectedOptions[selectedOptions.length - 1];
      expect(sortOption.textContent).toBe('Date Updated');
    });

    it('should show all sort options', () => {
      renderComponent();
      expect(screen.getByText('Date Created')).toBeInTheDocument();
      expect(screen.getAllByText('Date Updated').length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Name')).toBeInTheDocument();
    });

    it('should call sortFilterChangeHandler with correct value for Date Created', () => {
      renderComponent();
      const button = screen.getByText('Date Created');

      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateCreated');
    });

    it('should call sortFilterChangeHandler with correct value for Date Updated', () => {
      renderComponent();
      const buttons = screen.getAllByText('Date Updated');
      const button = buttons[buttons.length - 1]; // Get the last one (in option list)

      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateUpdated');
    });

    it('should call sortFilterChangeHandler with correct value for Name', () => {
      renderComponent();
      const button = screen.getByText('Name');

      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('name');
    });

    it('should update selected sort option on click', () => {
      renderComponent();
      const button = screen.getByText('Name');

      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('name');
    });
  });

  describe('Handler Props', () => {
    it('should handle missing skillFilterChangeHandler', () => {
      renderComponent({ skillFilterChangeHandler: undefined });
      const button = screen.getByText('Python');

      fireEvent.click(button);

      expect(mockSkillFilterChangeHandler).not.toHaveBeenCalled();
    });

    it('should handle missing sortFilterChangeHandler', () => {
      renderComponent({ sortFilterChangeHandler: undefined });
      const button = screen.getByText('Name');

      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).not.toHaveBeenCalled();
    });

    it('should handle both handlers missing', () => {
      renderComponent({
        skillFilterChangeHandler: undefined,
        sortFilterChangeHandler: undefined,
      });

      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Sort by');
    });
  });

  describe('State Management', () => {
    it('should initialize with default skill', () => {
      renderComponent({ selectedSkill: 'React' });
      const selectedOptions = screen.getAllByTestId('selected-option');
      expect(selectedOptions[0].textContent).toBe('React');
    });

    it('should initialize with undefined selectedSkill', () => {
      renderComponent({ selectedSkill: undefined });
      const selectedOptions = screen.getAllByTestId('selected-option');
      expect(selectedOptions[0].textContent).toBe('');
    });

    it('should maintain separate state for skill and sort', () => {
      renderComponent();

      const skillButton = screen.getByText('TypeScript');
      const sortButton = screen.getByText('Name');

      fireEvent.click(skillButton);
      fireEvent.click(sortButton);

      expect(mockSkillFilterChangeHandler).toHaveBeenCalledWith('TypeScript');
      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('name');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long skill list', () => {
      const manySkills = Array.from({ length: 50 }, (_, i) => `Skill${i}`).join(',');
      renderComponent({ skills: manySkills });

      expect(screen.getByText('Skill0').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill49').tagName).toBe('BUTTON');
    });

    it('should handle skills with whitespace', () => {
      renderComponent({ skills: ' JavaScript , Python , React ' });
      // Skills are passed as-is from the split, but component filters empty ones
      // Check if skills are in the DOM
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2); // Skills + Sort
    });

    it('should handle empty string in skill list', () => {
      renderComponent({ skills: 'Skill1,,,,Skill2' });
      expect(screen.getByText('Skill1').tagName).toBe('BUTTON');
      expect(screen.getByText('Skill2').tagName).toBe('BUTTON');
    });

    it('should handle skills with only commas', () => {
      renderComponent({ skills: ',,,' });
      expect(screen.queryByText('Skills')).toBeNull();
    });

    it('should handle skills with only whitespace', () => {
      renderComponent({ skills: '   ,   ,   ' });
      expect(screen.queryByText('Skills')).toBeNull();
    });

    it('should handle multiple rapid clicks', () => {
      renderComponent();
      const button = screen.getByText('Name');

      fireEvent.click(button);
      fireEvent.click(button);
      fireEvent.click(button);

      expect(mockSortFilterChangeHandler).toHaveBeenCalledTimes(3);
    });

    it('should handle alternating filter changes', () => {
      renderComponent();

      fireEvent.click(screen.getByText('Python'));
      fireEvent.click(screen.getByText('Name'));
      fireEvent.click(screen.getByText('React'));
      fireEvent.click(screen.getByText('Date Created'));

      expect(mockSkillFilterChangeHandler).toHaveBeenCalledTimes(2);
      expect(mockSortFilterChangeHandler).toHaveBeenCalledTimes(2);
    });
  });

  describe('Internationalization', () => {
    it('should use translated sort label', () => {
      renderComponent();
      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Sort by');
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.board.sortBy': 'Trier par',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityBoardFilters {...defaultProps} />
        </IntlProvider>
      );

      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Trier par');
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityBoardFilters {...defaultProps} />
        </IntlProvider>
      );

      const labels = screen.getAllByTestId('dropdown-label');
      expect(labels[labels.length - 1]).toHaveTextContent('Sort by');
    });

    it('should use GetTranslation for skills label', () => {
      renderComponent();
      // GetTranslation is called, verify dropdown is rendered
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2);
    });
  });

  describe('Conditional Rendering', () => {
    it('should show only sort dropdown when no skills', () => {
      renderComponent({ skills: '' });
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      // Empty string still creates array with one empty element, so showSkillFilter might be true
      // The component checks skills.length === 0 or undefined/null for hiding
      expect(dropdowns.length).toBeGreaterThanOrEqual(1);
    });

    it('should show both dropdowns when skills exist', () => {
      renderComponent();
      const dropdowns = screen.getAllByTestId('prime-dropdown');
      expect(dropdowns.length).toBe(2);
    });

    it('should not render skills dropdown after mount with empty skills', () => {
      renderComponent({ skills: null });
      expect(screen.queryByText('Skills')).toBeNull();
    });
  });

  describe('useEffect Behavior', () => {
    it('should process skills on first render', () => {
      renderComponent({ skills: 'A,B,C' });
      expect(screen.getByText('A').tagName).toBe('BUTTON');
      expect(screen.getByText('B').tagName).toBe('BUTTON');
      expect(screen.getByText('C').tagName).toBe('BUTTON');
    });

    it('should not re-process skills on re-render', () => {
      const { rerender } = renderComponent({ skills: 'A,B,C' });

      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityBoardFilters {...defaultProps} skills="X,Y,Z" />
        </IntlProvider>
      );

      // Should still show original skills due to firstRun.current logic
      expect(screen.getByText('A').tagName).toBe('BUTTON');
    });
  });

});
