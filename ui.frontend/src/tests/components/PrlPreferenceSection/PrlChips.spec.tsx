/**
 * Unit Tests for PrlChips Component
 * 
 * Component handles:
 * - Rendering chips for criteria selection
 * - Toggle selection/deselection of criteria
 * - Support for both Map and Array selectedOptions
 * - Visual indication of selected state
 * - Accessibility attributes (role, aria-label, aria-checked)
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrlChips from '../../../almLib/components/PrlPreferenceSection/PrlChips/PrlChips';

// Mock dependencies
jest.mock('../../../almLib/utils/global', () => ({
  isEmptyJson: jest.fn((obj) => !obj || (Array.isArray(obj) && obj.length === 0)),
}));

jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => {
  return function CheckmarkCircle() {
    return <span data-testid="checkmark-icon">✓</span>;
  };
});

describe('PrlChips', () => {
  const mockOptions = [
    { id: 'skill-1', name: 'JavaScript' },
    { id: 'skill-2', name: 'Python' },
    { id: 'skill-3', name: 'React' },
  ];

  const mockSelectedOptionsArray = [
    { id: 'skill-1', name: 'JavaScript' },
  ];

  const defaultProps = {
    options: mockOptions,
    selectedOptions: mockSelectedOptionsArray,
    onAdd: jest.fn(),
    onRemove: jest.fn(),
    radioGroupAriaLabel: 'Select skills',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      expect(container.querySelector('[role="radiogroup"]')).toHaveAttribute('aria-label', 'Select skills');
    });

    it('should render all option chips', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      expect(container.querySelectorAll('[role="checkbox"]').length).toBe(mockOptions.length);
    });

    it('should render container with radiogroup role', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      const radioGroup = container.querySelector('[role="radiogroup"]');
      expect(radioGroup).toHaveAttribute('aria-label', 'Select skills');
    });

    it('should render container with aria-label', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      const radioGroup = container.querySelector('[role="radiogroup"]');
      expect(radioGroup?.getAttribute('aria-label')).toBe('Select skills');
    });

    it('should render buttons with checkbox role', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      const checkboxes = container.querySelectorAll('[role="checkbox"]');
      expect(checkboxes.length).toBe(3);
    });
  });

  describe('Selection State with Array', () => {
    it('should show selected state for items in selectedOptions array', () => {
      render(<PrlChips {...defaultProps} />);

      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.getAttribute('aria-checked')).toBe('true');
      expect(screen.getByTestId('checkmark-icon')).toBeInTheDocument();
    });

    it('should not show selected state for unselected items', () => {
      render(<PrlChips {...defaultProps} />);
      
      const pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.getAttribute('aria-checked')).toBe('false');
    });

    it('should apply selected CSS class to selected items', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      
      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.className).toContain('prlChipSelected');
    });

    it('should not apply selected CSS class to unselected items', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      
      const pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.className).not.toContain('prlChipSelected');
    });
  });

  describe('Selection State with Map', () => {
    it('should handle selectedOptions as Map', () => {
      const selectedMap = new Map();
      selectedMap.set('skill-1', { id: 'skill-1', name: 'JavaScript' });

      render(<PrlChips {...defaultProps} selectedOptions={selectedMap} />);
      
      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.getAttribute('aria-checked')).toBe('true');
    });

    it('should detect unselected items with Map', () => {
      const selectedMap = new Map();
      selectedMap.set('skill-1', { id: 'skill-1', name: 'JavaScript' });

      render(<PrlChips {...defaultProps} selectedOptions={selectedMap} />);
      
      const pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.getAttribute('aria-checked')).toBe('false');
    });

    it('should handle empty Map', () => {
      const emptyMap = new Map();

      render(<PrlChips {...defaultProps} selectedOptions={emptyMap} />);
      
      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.getAttribute('aria-checked')).toBe('false');
    });
  });

  describe('Toggle Selection', () => {
    it('should call onAdd when clicking unselected chip', () => {
      const mockOnAdd = jest.fn();
      render(<PrlChips {...defaultProps} onAdd={mockOnAdd} />);

      const pythonButton = screen.getByLabelText('Python');
      fireEvent.click(pythonButton);

      expect(mockOnAdd).toHaveBeenCalledWith({ id: 'skill-2', name: 'Python' });
      expect(mockOnAdd).toHaveBeenCalledTimes(1);
    });

    it('should call onRemove when clicking selected chip', () => {
      const mockOnRemove = jest.fn();
      render(<PrlChips {...defaultProps} onRemove={mockOnRemove} />);

      const jsButton = screen.getByLabelText('JavaScript');
      fireEvent.click(jsButton);

      expect(mockOnRemove).toHaveBeenCalledWith({ id: 'skill-1', name: 'JavaScript' });
      expect(mockOnRemove).toHaveBeenCalledTimes(1);
    });

    it('should toggle multiple selections', () => {
      const mockOnAdd = jest.fn();
      render(<PrlChips {...defaultProps} onAdd={mockOnAdd} />);

      const pythonButton = screen.getByLabelText('Python');
      const reactButton = screen.getByLabelText('React');

      fireEvent.click(pythonButton);
      fireEvent.click(reactButton);

      expect(mockOnAdd).toHaveBeenCalledTimes(2);
      expect(mockOnAdd).toHaveBeenNthCalledWith(1, { id: 'skill-2', name: 'Python' });
      expect(mockOnAdd).toHaveBeenNthCalledWith(2, { id: 'skill-3', name: 'React' });
    });

    it('should allow toggling same item multiple times', () => {
      const mockOnRemove = jest.fn();
      const mockOnAdd = jest.fn();
      
      const { rerender } = render(
        <PrlChips 
          {...defaultProps} 
          onRemove={mockOnRemove}
          onAdd={mockOnAdd}
        />
      );

      // First click - remove
      const jsButton = screen.getByLabelText('JavaScript');
      fireEvent.click(jsButton);
      expect(mockOnRemove).toHaveBeenCalledTimes(1);

      // Update to reflect change
      rerender(
        <PrlChips 
          {...defaultProps}
          selectedOptions={[]}
          onRemove={mockOnRemove}
          onAdd={mockOnAdd}
        />
      );

      // Second click - add back
      fireEvent.click(screen.getByLabelText('JavaScript'));
      expect(mockOnAdd).toHaveBeenCalledTimes(1);
    });
  });

  describe('Checkmark Icon', () => {
    it('should display checkmark icon for selected items', () => {
      render(<PrlChips {...defaultProps} />);

      // JavaScript is selected; checkmark icon is present; Python is not selected so it has none
      const jsButton = screen.getByLabelText('JavaScript');
      const pythonButton = screen.getByLabelText('Python');
      expect(jsButton.querySelector('[data-testid="checkmark-icon"]')).toBeInTheDocument();
      expect(pythonButton.querySelector('[data-testid="checkmark-icon"]')).toBeNull();
    });

    it('should not display checkmark icon for unselected items', () => {
      render(<PrlChips {...defaultProps} />);
      
      // Python is not selected, should not have checkmark
      const pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.querySelector('[data-testid="checkmark-icon"]')).toBeNull();
    });

    it('should show correct number of checkmarks', () => {
      const twoSelected = [
        { id: 'skill-1', name: 'JavaScript' },
        { id: 'skill-2', name: 'Python' },
      ];

      const { container } = render(
        <PrlChips {...defaultProps} selectedOptions={twoSelected} />
      );
      
      const checkmarks = container.querySelectorAll('[data-testid="checkmark-icon"]');
      expect(checkmarks.length).toBe(2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty options array', () => {
      const { container } = render(
        <PrlChips {...defaultProps} options={[]} />
      );
      
      const buttons = container.querySelectorAll('[role="checkbox"]');
      expect(buttons.length).toBe(0);
    });

    it('should handle undefined options', () => {
      const { container } = render(
        <PrlChips {...defaultProps} options={undefined} />
      );

      expect(container.querySelectorAll('[role="checkbox"]').length).toBe(0);
    });

    it('should handle null options', () => {
      const { container } = render(
        <PrlChips {...defaultProps} options={null} />
      );

      expect(container.querySelectorAll('[role="checkbox"]').length).toBe(0);
    });

    it('should handle empty selectedOptions array', () => {
      render(<PrlChips {...defaultProps} selectedOptions={[]} />);
      
      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.getAttribute('aria-checked')).toBe('false');
    });

    it('should handle missing radioGroupAriaLabel', () => {
      const { container } = render(
        <PrlChips {...defaultProps} radioGroupAriaLabel="" />
      );
      
      const radioGroup = container.querySelector('[role="radiogroup"]');
      expect(radioGroup?.getAttribute('aria-label')).toBe('');
    });

    it('should handle single option', () => {
      const singleOption = [{ id: 'skill-1', name: 'Only Skill' }];
      const { container } = render(<PrlChips {...defaultProps} options={singleOption} />);

      expect(container.querySelectorAll('[role="checkbox"]').length).toBe(1);
    });

    it('should handle options with special characters in name', () => {
      const specialOptions = [
        { id: 'skill-special-1', name: 'C++/C#' },
        { id: 'skill-special-2', name: 'Node.js & Express' },
      ];

      render(<PrlChips {...defaultProps} options={specialOptions} selectedOptions={[]} />);

      expect(screen.getByLabelText('C++/C#').getAttribute('aria-checked')).toBe('false');
      expect(screen.getByLabelText('Node.js & Express').getAttribute('aria-checked')).toBe('false');
    });
  });

  describe('Accessibility', () => {
    it('should have proper role for container', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      const radioGroup = container.querySelector('[role="radiogroup"]');
      expect(radioGroup).toHaveAttribute('aria-label', 'Select skills');
    });

    it('should have proper role for each chip button', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      const checkboxes = container.querySelectorAll('[role="checkbox"]');
      expect(checkboxes.length).toBe(mockOptions.length);
    });

    it('should have aria-checked attribute', () => {
      render(<PrlChips {...defaultProps} />);
      
      const jsButton = screen.getByLabelText('JavaScript');
      expect(jsButton.hasAttribute('aria-checked')).toBe(true);
    });

    it('should have aria-label on each button', () => {
      render(<PrlChips {...defaultProps} />);

      mockOptions.forEach(option => {
        const button = screen.getByLabelText(option.name);
        expect(button.getAttribute('aria-label')).toBe(option.name);
      });
    });

    it('should update aria-checked when selection changes', () => {
      const { rerender } = render(<PrlChips {...defaultProps} />);
      
      let pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.getAttribute('aria-checked')).toBe('false');

      // Update to include Python as selected
      const updatedSelected = [
        { id: 'skill-1', name: 'JavaScript' },
        { id: 'skill-2', name: 'Python' },
      ];

      rerender(<PrlChips {...defaultProps} selectedOptions={updatedSelected} />);
      
      pythonButton = screen.getByLabelText('Python');
      expect(pythonButton.getAttribute('aria-checked')).toBe('true');
    });
  });

  describe('Props Handling', () => {
    it('should accept all required props', () => {
      render(<PrlChips {...defaultProps} />);
      expect(screen.getByLabelText('Select skills').getAttribute('aria-label')).toBe('Select skills');
    });

    it('should work with minimal props', () => {
      const minimalProps = {
        options: mockOptions,
        selectedOptions: [],
        onAdd: jest.fn(),
        onRemove: jest.fn(),
      };

      const { container } = render(<PrlChips {...minimalProps} />);
      expect(container.querySelectorAll('[role="checkbox"]').length).toBe(mockOptions.length);
    });

    it('should call onAdd when defined', () => {
      const mockOnAdd = jest.fn();
      const { container } = render(
        <PrlChips {...defaultProps} onAdd={mockOnAdd} />
      );
      
      const pythonButton = screen.getByLabelText('Python');
      fireEvent.click(pythonButton);
      
      expect(mockOnAdd).toHaveBeenCalledWith({ id: 'skill-2', name: 'Python' });
    });

    it('should call onRemove when defined', () => {
      const mockOnRemove = jest.fn();
      const { container } = render(
        <PrlChips {...defaultProps} onRemove={mockOnRemove} />
      );
      
      const jsButton = screen.getByLabelText('JavaScript');
      fireEvent.click(jsButton);
      
      expect(mockOnRemove).toHaveBeenCalledWith({ id: 'skill-1', name: 'JavaScript' });
    });
  });

  describe('Component Structure', () => {
    it('should render with proper CSS classes', () => {
      const { container } = render(<PrlChips {...defaultProps} />);

      const chipContainer = container.querySelector('.prlChipsContainer');
      expect(chipContainer).toBeInTheDocument();
      expect(chipContainer?.querySelectorAll('[role="checkbox"]').length).toBe(mockOptions.length);
    });

    it('should render each chip with proper class', () => {
      const { container } = render(<PrlChips {...defaultProps} />);
      
      const chips = container.querySelectorAll('.prlChip');
      expect(chips.length).toBe(mockOptions.length);
    });

    it('should render label inside button', () => {
      render(<PrlChips {...defaultProps} />);

      const button = screen.getByLabelText('JavaScript');
      const label = button.querySelector('label');
      expect(label).toBeInTheDocument();
      expect(label?.textContent).toBe('JavaScript');
    });
  });
});

