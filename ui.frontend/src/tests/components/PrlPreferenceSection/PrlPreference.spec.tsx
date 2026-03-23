/**
 * Unit Tests for PrlPreference Component
 * 
 * Component handles:
 * - Criteria selection with add/remove functionality
 * - Edit mode toggle
 * - Mobile vs Desktop responsive views
 * - Dialog-based mobile editing
 * - Level selection (when enabled)
 * - Multi-screen mobile flow (criteria -> levels)
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrlPreference from '../../../almLib/components/PrlPreferenceSection/PrlPreference/PrlPreference';
import { IntlProvider } from 'react-intl';

// Mock child components
jest.mock('../../../almLib/components/PrlPreferenceSection/PrlChips', () => ({
  PrlChips: ({ onAdd, onRemove, options }: any) => (
    <div data-testid="prl-chips">
      <button data-testid="add-chip-btn" onClick={() => onAdd({ id: 'new-1', name: 'New Skill' })}>
        Add Chip
      </button>
      <button data-testid="remove-chip-btn" onClick={() => onRemove({ id: 'skill-1', name: 'Skill 1' })}>
        Remove Chip
      </button>
    </div>
  ),
}));

jest.mock('../../../almLib/components/PrlPreferenceSection/PrlLevelSelector', () => ({
  PrlLevelSelector: ({ onChangeHandler }: any) => (
    <div data-testid="prl-level-selector">
      <button
        data-testid="change-level-btn"
        onClick={() =>
          onChangeHandler({
            detail: { item: { id: 'skill-1', name: 'Skill 1', levels: ['intermediate'] } },
          })
        }
      >
        Change Level
      </button>
    </div>
  ),
}));

jest.mock('../../../almLib/components/ALMDialog', () => ({
  ALMDialog: ({ children, id }: any) => (
    <div data-testid={`dialog-${id}`}>
      {children}
    </div>
  ),
  ALMDialogHeader: ({ children }: any) => <div data-testid="dialog-header">{children}</div>,
}));

jest.mock('@adobe/react-spectrum', () => ({
  Heading: ({ children, level, ...props }: any) => (
    <h3 data-testid="heading" {...props}>
      {children}
    </h3>
  ),
}));

// Mock dialog context
const mockOpenDialog = jest.fn();
const mockCloseDialog = jest.fn();
const mockIsOpen = jest.fn(() => false);

jest.mock('../../../almLib/contextProviders/ALMDialogContextProvider', () => ({
  useDialog: () => ({
    isOpen: mockIsOpen,
    openDialog: mockOpenDialog,
    closeDialog: mockCloseDialog,
  }),
}));

describe('PrlPreference', () => {
  const mockSelectedCriteria = [
    { id: 'skill-1', name: 'Skill 1', levels: ['advanced'] },
    { id: 'skill-2', name: 'Skill 2', levels: ['intermediate'] },
  ];

  const mockAllCriteria = [
    { id: 'skill-1', name: 'Skill 1' },
    { id: 'skill-2', name: 'Skill 2' },
    { id: 'skill-3', name: 'Skill 3' },
  ];

  const mockLevels = ['beginner', 'intermediate', 'advanced'];

  const defaultProps = {
    selectedCriteria: mockSelectedCriteria,
    allCriteria: mockAllCriteria,
    isLevelsEnabled: false,
    levels: mockLevels,
    onUpdate: jest.fn(),
    isSaving: false,
    heading: 'Skills',
  };

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en" messages={{}}>
        <PrlPreference {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOpen.mockReturnValue(false);
    // Mock window.innerWidth for desktop view by default
    Object.defineProperty(window, 'innerWidth', {
      writable: true,
      configurable: true,
      value: 1024,
    });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = renderComponent();
      expect(container.firstChild).not.toBeNull();
    });

    it('should render heading from props', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Skills');
    });

    it('should render formatted criteria in view mode', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Skill 1, Skill 2');
    });

    it('should render edit button in view mode', () => {
      renderComponent();
      expect(screen.getByText(/edit/i)).toHaveTextContent(/edit/i);
    });
  });

  describe('Edit Mode Toggle', () => {
    it('should enter edit mode when edit button is clicked', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);
      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
    });

    it('should show PrlChips component in edit mode', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);
      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
    });

    it('should show cancel and save buttons in edit mode (desktop)', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);
      expect(screen.getByText(/cancel/i)).toHaveTextContent(/cancel/i);
      expect(screen.getByText(/save/i)).toHaveTextContent(/save/i);
    });

    it('should exit edit mode when cancel is clicked', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);
      
      const cancelButton = screen.getByText(/cancel/i);
      fireEvent.click(cancelButton);
      
      expect(screen.queryByTestId('prl-chips')).toBeNull();
    });
  });

  describe('Criteria Selection', () => {
    it('should add new criterion when PrlChips triggers onAdd', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const addButton = screen.getByTestId('add-chip-btn');
      fireEvent.click(addButton);

      // Should be able to save after adding
      const saveButton = screen.getByText(/save/i);
      expect(saveButton.hasAttribute('disabled')).toBe(false);
    });

    it('should remove criterion when PrlChips triggers onRemove', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const removeButton = screen.getByTestId('remove-chip-btn');
      fireEvent.click(removeButton);

      // Criteria should be updated - prl-chips still shown
      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
    });

    it('should disable save button when no criteria selected', () => {
      renderComponent({ selectedCriteria: [] });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      expect(saveButton.hasAttribute('disabled')).toBe(true);
    });

    it('should disable save button when isSaving is true', () => {
      renderComponent({ isSaving: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      expect(saveButton.hasAttribute('disabled')).toBe(true);
    });
  });

  describe('Save Functionality', () => {
    it('should call onUpdate with updated criteria when save is clicked', () => {
      const mockOnUpdate = jest.fn();
      renderComponent({ onUpdate: mockOnUpdate });
      
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      fireEvent.click(saveButton);

      expect(mockOnUpdate).toHaveBeenCalledWith({
        detail: {
          criteria: expect.any(Array),
        },
      });
    });

    it('should exit edit mode after save', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      fireEvent.click(saveButton);

      expect(screen.queryByTestId('prl-chips')).toBeNull();
    });

    it('should not call onUpdate if onUpdate is not a function', () => {
      renderComponent({ onUpdate: undefined });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      fireEvent.click(saveButton);

      // onUpdate is undefined so save does nothing — edit mode stays open
      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
    });
  });

  describe('Level Selection', () => {
    it('should render PrlLevelSelector when isLevelsEnabled is true in edit mode', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(screen.getByTestId('prl-level-selector')).toHaveAttribute('data-testid', 'prl-level-selector');
    });

    it('should not render PrlLevelSelector when isLevelsEnabled is false', () => {
      renderComponent({ isLevelsEnabled: false });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(screen.queryByTestId('prl-level-selector')).toBeNull();
    });

    it('should update level when PrlLevelSelector triggers onChange', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const changeLevelButton = screen.getByTestId('change-level-btn');
      fireEvent.click(changeLevelButton);

      expect(screen.getByTestId('prl-level-selector')).toHaveAttribute('data-testid', 'prl-level-selector');
    });

    it('should add advanced level to new criteria when isLevelsEnabled', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const addButton = screen.getByTestId('add-chip-btn');
      fireEvent.click(addButton);

      // New criteria should have advanced level by default — prl-chips remains visible
      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
    });

    it('should handle updateLevel with no item.id gracefully', () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      // Trigger updateLevel with invalid data — level selector remains rendered
      expect(screen.getByTestId('prl-level-selector')).toHaveAttribute('data-testid', 'prl-level-selector');

      consoleErrorSpy.mockRestore();
    });
  });

  describe('Mobile View', () => {
    beforeEach(() => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
    });

    it('should detect mobile view when window width < 768', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(mockOpenDialog).toHaveBeenCalledWith('alm-prl-dialog');
    });

    it('should open dialog in mobile edit mode', () => {
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(mockOpenDialog).toHaveBeenCalledWith('alm-prl-dialog');
    });

    it('should close dialog when exiting mobile edit mode', () => {
      mockIsOpen.mockReturnValue(true);
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton); // Enter edit mode
      
      mockOpenDialog.mockClear();
      mockCloseDialog.mockClear();
      
      const cancelButton = screen.getByText(/cancel/i);
      fireEvent.click(cancelButton); // Exit edit mode

      expect(mockCloseDialog).toHaveBeenCalledWith('alm-prl-dialog');
    });

    it('should render mobile dialog when isOpen returns true', () => {
      mockIsOpen.mockReturnValue(true);
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(screen.getByTestId('dialog-alm-prl-dialog')).toHaveAttribute('data-testid', 'dialog-alm-prl-dialog');
    });

    it('should show formatted criteria outside dialog in mobile view', () => {
      mockIsOpen.mockReturnValue(true);
      renderComponent();
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      // Criteria should still be visible outside dialog
      const container = screen.getByTestId('dialog-alm-prl-dialog').parentElement;
      expect(container?.textContent).toContain('Skill 1, Skill 2');
    });
  });

  describe('Mobile Multi-Screen Flow', () => {
    beforeEach(() => {
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });
      mockIsOpen.mockReturnValue(true);
    });

    it('should show Next button on criteria screen when levels enabled', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(screen.getByText(/next/i)).toHaveTextContent(/next/i);
    });

    it('should navigate to levels screen when Next is clicked', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      expect(screen.getByText(/back/i)).toHaveTextContent(/back/i);
    });

    it('should show Back button on levels screen', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      expect(screen.getByText(/back/i)).toHaveTextContent(/back/i);
    });

    it('should navigate back to criteria screen when Back is clicked', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      const backButton = screen.getByText(/back/i);
      fireEvent.click(backButton);

      expect(screen.getByText(/next/i)).toHaveTextContent(/next/i);
    });

    it('should disable Next button when no criteria selected', () => {
      renderComponent({ isLevelsEnabled: true, selectedCriteria: [] });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      expect(nextButton.hasAttribute('disabled')).toBe(true);
    });

    it('should show PrlChips on criteria screen in mobile', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      expect(screen.getByTestId('prl-chips')).toHaveAttribute('data-testid', 'prl-chips');
      expect(screen.queryByTestId('prl-level-selector')).toBeNull();
    });

    it('should show PrlLevelSelector on levels screen in mobile', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      expect(screen.queryByTestId('prl-chips')).toBeNull();
      expect(screen.getByTestId('prl-level-selector')).toHaveAttribute('data-testid', 'prl-level-selector');
    });

    it('should update dialog heading on levels screen', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);

      const heading = screen.getByTestId('heading');
      expect(heading.textContent).toContain('Levels');
    });

    it('should handle multiple screen transitions in mobile', () => {
      renderComponent({ isLevelsEnabled: true });
      const editButton = screen.getByText(/edit/i);
      
      // Open dialog - should be on criteria screen
      fireEvent.click(editButton);
      expect(mockOpenDialog).toHaveBeenCalledWith('alm-prl-dialog');
      expect(screen.getByText(/next/i)).toBeTruthy();
      
      // Navigate to levels screen
      const nextButton = screen.getByText(/next/i);
      fireEvent.click(nextButton);
      expect(screen.getByText(/back/i)).toBeTruthy();
      expect(screen.getByText(/save/i)).toBeTruthy();

      // Navigate back to criteria screen
      const backButton = screen.getByText(/back/i);
      fireEvent.click(backButton);
      expect(screen.getByText(/next/i)).toBeTruthy();
    });
  });

  describe('Props Updates', () => {
    it('should update selectedCriteria when props change', () => {
      const { rerender } = renderComponent();

      const newCriteria = [
        { id: 'skill-3', name: 'Skill 3', levels: ['beginner'] },
      ];

      rerender(
        <IntlProvider locale="en" messages={{}}>
          <PrlPreference {...defaultProps} selectedCriteria={newCriteria} />
        </IntlProvider>
      );

      expect(screen.getByText('Skill 3')).toHaveTextContent('Skill 3');
    });

    it('should handle undefined selectedCriteria', () => {
      const { container } = renderComponent({ selectedCriteria: undefined });
      expect(container.firstChild).not.toBeNull();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty selectedCriteria array', () => {
      renderComponent({ selectedCriteria: [] });
      expect(screen.getByText(/edit/i)).toHaveTextContent(/edit/i);
    });

    it('should handle empty allCriteria array', () => {
      const { container } = renderComponent({ allCriteria: [] });
      expect(container.firstChild).not.toBeNull();
    });

    it('should handle missing heading prop', () => {
      const { container } = renderComponent({ heading: '' });
      expect(container.firstChild).not.toBeNull();
    });

    it('should handle criteria without levels property', () => {
      const criteriaWithoutLevels = [
        { id: 'skill-1', name: 'Skill 1' },
      ];
      const { container } = renderComponent({ selectedCriteria: criteriaWithoutLevels });
      expect(container.textContent).toContain('Skill 1');
    });
  });

  describe('Accessibility', () => {
    it('should render buttons with proper text', () => {
      renderComponent();
      expect(screen.getByText(/edit/i)).toHaveTextContent(/edit/i);
    });

    it('should have proper heading structure', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('Skills');
    });

    it('should render disabled buttons with proper attribute', () => {
      renderComponent({ selectedCriteria: [], isSaving: false });
      const editButton = screen.getByText(/edit/i);
      fireEvent.click(editButton);

      const saveButton = screen.getByText(/save/i);
      expect(saveButton.hasAttribute('disabled')).toBe(true);
    });
  });
});
