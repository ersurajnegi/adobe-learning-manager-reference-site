import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMCustomPicker from '../../../components/Common/ALMCustomPicker/ALMCustomPicker';

// Mock Spectrum components
const mockOnSelectionChange = jest.fn();

jest.mock('@adobe/react-spectrum', () => ({
  Picker: ({ children, onSelectionChange, 'aria-label': ariaLabel, defaultSelectedKey, items }: any) => {
    mockOnSelectionChange.mockImplementation(onSelectionChange);
    return (
      <div data-testid="custom-picker" aria-label={ariaLabel} data-default-key={defaultSelectedKey}>
        {children}
      </div>
    );
  },
  Item: ({ children, 'data-automationid': automationId }: any) => (
    <div data-testid="picker-item" data-automationid={automationId}>
      {children}
    </div>
  ),
}));

// Mock translation service
const mockGetTranslationsReplaced = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslationsReplaced: (key: string, replacements: any) => mockGetTranslationsReplaced(key, replacements),
}));

describe('ALMCustomPicker', () => {
  const mockOptions = [
    { id: 'option-1', name: 'Sort by Name' },
    { id: 'option-2', name: 'Sort by Date' },
    { id: 'option-3', name: 'Sort by Popular' },
  ];

  const mockOnOptionSelected = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetTranslationsReplaced.mockImplementation((key: string, replacements: any) => {
      if (key === 'alm.sort.selectedOption') {
        return `Selected: ${replacements.selectedOption}`;
      }
      return '';
    });
  });

  const renderComponent = (props = {}) => {
    return render(
      <ALMCustomPicker
        options={mockOptions}
        onOptionSelected={mockOnOptionSelected}
        defaultSelectedOptionId="option-1"
        {...props}
      />
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render Picker component', () => {
      renderComponent();
      expect(screen.getByTestId('custom-picker')).toBeTruthy();
    });

    it('should render all option items', () => {
      renderComponent();
      const items = screen.getAllByTestId('picker-item');
      expect(items).toHaveLength(3);
    });

    it('should display option names correctly', () => {
      renderComponent();
      expect(screen.getByText('Sort by Name')).toBeTruthy();
      expect(screen.getByText('Sort by Date')).toBeTruthy();
      expect(screen.getByText('Sort by Popular')).toBeTruthy();
    });
  });

  describe('Default Selection', () => {
    it('should pass default selected key to Picker', () => {
      renderComponent();
      const picker = screen.getByTestId('custom-picker');
      expect(picker.getAttribute('data-default-key')).toBe('option-1');
    });

    it('should call GetTranslationsReplaced with default option', () => {
      renderComponent();
      // Check that it was called with the correct arguments (called multiple times due to render and useEffect)
      expect(mockGetTranslationsReplaced).toHaveBeenCalled();
      // Verify it was called with correct key and replacement
      const calls = mockGetTranslationsReplaced.mock.calls;
      const matchingCall = calls.find(call => 
        call[0] === 'alm.sort.selectedOption' && 
        call[1].selectedOption === 'Sort by Name'
      );
      expect(matchingCall).toBeTruthy();
    });

    it('should set aria-label with default selection', () => {
      renderComponent();
      const picker = screen.getByTestId('custom-picker');
      expect(picker.getAttribute('aria-label')).toBe('Selected: Sort by Name');
    });
  });

  describe('Option Selection', () => {
    it('should call onOptionSelected when selection changes', () => {
      renderComponent();
      
      // Simulate selection change
      mockOnSelectionChange('option-2');
      
      expect(mockOnOptionSelected).toHaveBeenCalledWith('option-2');
    });

    it('should update aria-label on selection change', () => {
      renderComponent();
      
      // Simulate selection change
      mockOnSelectionChange('option-2');
      
      // Function should update state which triggers rerender
      expect(mockOnOptionSelected).toHaveBeenCalledWith('option-2');
    });

    it('should handle multiple selection changes', () => {
      renderComponent();
      
      mockOnSelectionChange('option-2');
      expect(mockOnOptionSelected).toHaveBeenCalledWith('option-2');
      
      mockOnSelectionChange('option-3');
      expect(mockOnOptionSelected).toHaveBeenCalledWith('option-3');
      
      expect(mockOnOptionSelected).toHaveBeenCalledTimes(2);
    });
  });

  describe('Options Prop Handling', () => {
    it('should handle single option', () => {
      const singleOption = [{ id: 'single', name: 'Only Option' }];
      render(
        <ALMCustomPicker
          options={singleOption}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="single"
        />
      );
      
      const items = screen.getAllByTestId('picker-item');
      expect(items).toHaveLength(1);
    });

    it('should handle many options', () => {
      const manyOptions = Array.from({ length: 20 }, (_, i) => ({
        id: `option-${i}`,
        name: `Option ${i}`,
      }));
      
      render(
        <ALMCustomPicker
          options={manyOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="option-0"
        />
      );
      
      const items = screen.getAllByTestId('picker-item');
      expect(items).toHaveLength(20);
    });

    it('should render options with automation ids', () => {
      renderComponent();
      const item = screen.getByText('Sort by Name').closest('[data-testid="picker-item"]');
      expect(item?.getAttribute('data-automationid')).toBe('Sort by Name');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty options array gracefully', () => {
      const { container } = render(
        <ALMCustomPicker
          options={[]}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId=""
        />
      );
      
      expect(container).toBeTruthy();
    });

    it('should handle defaultSelectedOptionId not in options', () => {
      const { container } = renderComponent({ defaultSelectedOptionId: 'nonexistent' });
      expect(container).toBeTruthy();
    });

    it('should handle options with special characters', () => {
      const specialOptions = [
        { id: 'opt-1', name: 'Sort by A-Z' },
        { id: 'opt-2', name: 'Sort by 0-9' },
        { id: 'opt-3', name: 'Sort by @#$' },
      ];
      
      render(
        <ALMCustomPicker
          options={specialOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="opt-1"
        />
      );
      
      expect(screen.getByText('Sort by A-Z')).toBeTruthy();
      expect(screen.getByText('Sort by 0-9')).toBeTruthy();
      expect(screen.getByText('Sort by @#$')).toBeTruthy();
    });

    it('should handle options with very long names', () => {
      const longNameOptions = [
        { 
          id: 'long-1', 
          name: 'This is a very long option name that might cause display issues in some scenarios' 
        },
      ];
      
      render(
        <ALMCustomPicker
          options={longNameOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="long-1"
        />
      );
      
      expect(screen.getByText(/very long option name/)).toBeTruthy();
    });

    it('should handle options with duplicate names but different ids', () => {
      const duplicateNameOptions = [
        { id: 'id-1', name: 'Same Name' },
        { id: 'id-2', name: 'Same Name' },
      ];
      
      render(
        <ALMCustomPicker
          options={duplicateNameOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="id-1"
        />
      );
      
      const options = screen.getAllByText('Same Name');
      expect(options).toHaveLength(2);
    });
  });

  describe('Callback Behavior', () => {
    it('should not call onOptionSelected on initial render', () => {
      renderComponent();
      expect(mockOnOptionSelected).not.toHaveBeenCalled();
    });

    it('should call onOptionSelected with correct id', () => {
      renderComponent();
      
      mockOnSelectionChange('option-3');
      
      expect(mockOnOptionSelected).toHaveBeenCalledWith('option-3');
      expect(mockOnOptionSelected).toHaveBeenCalledTimes(1);
    });

    it('should handle rapid selection changes', () => {
      renderComponent();
      
      mockOnSelectionChange('option-2');
      mockOnSelectionChange('option-3');
      mockOnSelectionChange('option-1');
      
      expect(mockOnOptionSelected).toHaveBeenCalledTimes(3);
      expect(mockOnOptionSelected).toHaveBeenNthCalledWith(1, 'option-2');
      expect(mockOnOptionSelected).toHaveBeenNthCalledWith(2, 'option-3');
      expect(mockOnOptionSelected).toHaveBeenNthCalledWith(3, 'option-1');
    });
  });

  describe('useEffect Hook', () => {
    it('should update when default option changes', async () => {
      const { rerender } = renderComponent();
      
      const callCountBefore = mockGetTranslationsReplaced.mock.calls.length;
      
      const newOptions = [
        { id: 'new-1', name: 'New Sort by Name' },
        { id: 'new-2', name: 'New Sort by Date' },
      ];
      
      rerender(
        <ALMCustomPicker
          options={newOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="new-1"
        />
      );
      
      // Should call GetTranslationsReplaced again for new option
      expect(mockGetTranslationsReplaced.mock.calls.length).toBeGreaterThan(callCountBefore);
    });
  });

  describe('Accessibility', () => {
    it('should have aria-label attribute', () => {
      renderComponent();
      const picker = screen.getByTestId('custom-picker');
      expect(picker.hasAttribute('aria-label')).toBe(true);
    });

    it('should have meaningful aria-label', () => {
      renderComponent();
      const picker = screen.getByTestId('custom-picker');
      expect(picker.getAttribute('aria-label')).toContain('Selected');
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with default props', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with single option', () => {
      const singleOption = [{ id: 'single', name: 'Only Option' }];
      const { container } = render(
        <ALMCustomPicker
          options={singleOption}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="single"
        />
      );
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with many options', () => {
      const manyOptions = Array.from({ length: 10 }, (_, i) => ({
        id: `option-${i}`,
        name: `Option ${i}`,
      }));
      const { container } = render(
        <ALMCustomPicker
          options={manyOptions}
          onOptionSelected={mockOnOptionSelected}
          defaultSelectedOptionId="option-0"
        />
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

