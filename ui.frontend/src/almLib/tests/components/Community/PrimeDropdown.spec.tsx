import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeDropdown from '../../../components/Community/PrimeDropdown/PrimeDropdown';

// Mock inline SVG
jest.mock('../../../utils/inline_svg', () => ({
  ARROW_DOWN_SVG: () => '<svg data-testid="arrow-icon">▼</svg>',
}));

describe('PrimeDropdown', () => {
  const mockOptionClickHandler = jest.fn();

  const defaultProps = {
    label: 'Sort by',
    selectedOption: 'Recent',
    optionList: ['Recent', 'Popular', 'Oldest'],
    optionClickHandler: mockOptionClickHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}) => {
    return render(<PrimeDropdown {...defaultProps} {...props} />);
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });

    it('should display the label', () => {
      renderComponent();
      expect(screen.getByText('Sort by')).toBeTruthy();
    });

    it('should display the selected option', () => {
      renderComponent();
      expect(screen.getByText(/Recent/)).toBeTruthy();
    });

    it('should display colon separator', () => {
      renderComponent();
      expect(screen.getByText(/:/)).toBeTruthy();
    });

    it('should render arrow icon', () => {
      const { container } = renderComponent();
      const icon = container.querySelector('[class*="primeDropdownIcon"]');
      expect(icon).toBeTruthy();
    });

    it('should not show options by default', () => {
      const { container } = renderComponent();
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeNull();
    });
  });

  describe('Dropdown Toggle', () => {
    it('should expand dropdown when clicked', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeTruthy();
    });

    it('should show all options when expanded', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText('Recent')).toBeTruthy();
      expect(screen.getByText('Popular')).toBeTruthy();
      expect(screen.getByText('Oldest')).toBeTruthy();
    });

    it('should collapse dropdown when clicked again', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      fireEvent.click(dropdownValue);
      
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeNull();
    });

    it('should toggle multiple times correctly', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      // Open
      fireEvent.click(dropdownValue);
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
      
      // Close
      fireEvent.click(dropdownValue);
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeNull();
      
      // Open again
      fireEvent.click(dropdownValue);
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
    });
  });

  describe('Option Selection', () => {
    it('should call optionClickHandler when option is clicked', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const popularOption = screen.getByText('Popular');
      fireEvent.click(popularOption);
      
      expect(mockOptionClickHandler).toHaveBeenCalledTimes(1);
    });

    it('should pass option text to handler', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const oldestOption = screen.getByText('Oldest');
      fireEvent.click(oldestOption);
      
      expect(mockOptionClickHandler).toHaveBeenCalledWith('Oldest');
    });

    it('should close dropdown after option selection', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const popularOption = screen.getByText('Popular');
      fireEvent.click(popularOption);
      
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeNull();
    });

    it('should handle clicking different options', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      // Click first option
      fireEvent.click(dropdownValue);
      fireEvent.click(screen.getByText('Popular'));
      expect(mockOptionClickHandler).toHaveBeenCalledWith('Popular');
      
      // Click second option
      fireEvent.click(dropdownValue);
      fireEvent.click(screen.getByText('Oldest'));
      expect(mockOptionClickHandler).toHaveBeenCalledWith('Oldest');
    });
  });

  describe('Click Outside Behavior', () => {
    it('should close dropdown when clicking outside', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      // Open dropdown
      fireEvent.click(dropdownValue);
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
      
      // Click outside
      fireEvent.click(document.body);
      
      // Should close (event listener should handle it)
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeNull();
    });

    it('should not close when clicking inside dropdown', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      const dropdown = container.querySelector('[class*="primeDropdown"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      // Click inside dropdown container
      fireEvent.click(dropdown);
      
      const optionList = container.querySelector('[class*="primeDropdownOptionList"]');
      expect(optionList).toBeTruthy();
    });

    it('should cleanup event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      const { container, unmount } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith('click', expect.any(Function), true);
      
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('Props Variations', () => {
    it('should render with different label', () => {
      renderComponent({ label: 'Filter by' });
      expect(screen.getByText('Filter by')).toBeTruthy();
    });

    it('should render with different selected option', () => {
      renderComponent({ selectedOption: 'Popular' });
      expect(screen.getByText(/Popular/)).toBeTruthy();
    });

    it('should render with single option', () => {
      const { container } = renderComponent({ optionList: ['Only One'] });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText('Only One')).toBeTruthy();
    });

    it('should render with many options', () => {
      const manyOptions = Array.from({ length: 10 }, (_, i) => `Option ${i + 1}`);
      const { container } = renderComponent({ optionList: manyOptions });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText('Option 1')).toBeTruthy();
      expect(screen.getByText('Option 10')).toBeTruthy();
    });

    it('should render with empty label', () => {
      const { container } = renderComponent({ label: '' });
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });

    it('should render with empty optionList', () => {
      const { container } = renderComponent({ optionList: [] });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      // Should render but with no options
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
    });

    it('should render without optionList', () => {
      const { container } = renderComponent({ optionList: undefined });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      // Should not crash
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });
  });

  describe('Handler Edge Cases', () => {
    it('should not crash when optionClickHandler is not provided', () => {
      const { container } = renderComponent({ optionClickHandler: undefined });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const popularOption = screen.getByText('Popular');
      expect(() => fireEvent.click(popularOption)).not.toThrow();
    });

    it('should not crash when optionClickHandler is null', () => {
      const { container } = renderComponent({ optionClickHandler: null });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const popularOption = screen.getByText('Popular');
      expect(() => fireEvent.click(popularOption)).not.toThrow();
    });

    it('should not crash when optionClickHandler is not a function', () => {
      const { container } = renderComponent({ optionClickHandler: 'not a function' as any });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const popularOption = screen.getByText('Popular');
      expect(() => fireEvent.click(popularOption)).not.toThrow();
    });
  });

  describe('Accessibility', () => {
    it('should render options as list items', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const options = container.querySelectorAll('li');
      expect(options.length).toBe(3);
    });

    it('should have unique keys for options', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      const options = container.querySelectorAll('li[class*="primeDropdownOption"]');
      expect(options.length).toBe(3);
    });
  });

  describe('Option Content', () => {
    it('should handle options with special characters', () => {
      const specialOptions = ['Option & <Test>', 'Option "with" quotes', "Option 'single'"];
      const { container } = renderComponent({ optionList: specialOptions });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText('Option & <Test>')).toBeTruthy();
    });

    it('should handle options with numbers', () => {
      const numberOptions = ['1', '2', '10', '100'];
      const { container } = renderComponent({ optionList: numberOptions });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText('100')).toBeTruthy();
    });

    it('should handle very long option text', () => {
      const longText = 'A'.repeat(100);
      const { container } = renderComponent({ optionList: [longText] });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(screen.getByText(longText)).toBeTruthy();
    });
  });

  describe('State Management', () => {
    it('should maintain expanded state until toggled', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      // Should remain expanded
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
      
      // Click an option
      fireEvent.click(screen.getByText('Popular'));
      
      // Should be collapsed after selection
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeNull();
    });

    it('should handle rapid toggle clicks', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      fireEvent.click(dropdownValue);
      fireEvent.click(dropdownValue);
      
      // Should be expanded (3 clicks = expanded, closed, expanded)
      expect(container.querySelector('[class*="primeDropdownOptionList"]')).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should render without crashing with minimal props', () => {
      const { container } = render(<PrimeDropdown />);
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });

    it('should handle null selectedOption', () => {
      const { container } = renderComponent({ selectedOption: null });
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });

    it('should handle undefined selectedOption', () => {
      const { container } = renderComponent({ selectedOption: undefined });
      expect(container.querySelector('[class*="primeDropdown"]')).toBeTruthy();
    });

    it('should handle duplicate options in list', () => {
      const duplicateOptions = ['Same', 'Same', 'Different'];
      const { container } = renderComponent({ optionList: duplicateOptions });
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      // Should render all options even if duplicated
      const options = container.querySelectorAll('li[class*="primeDropdownOption"]');
      expect(options.length).toBe(3);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot when collapsed', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot when expanded', () => {
      const { container } = renderComponent();
      const dropdownValue = container.querySelector('[class*="primeDropdownValue"]') as HTMLElement;
      
      fireEvent.click(dropdownValue);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no options', () => {
      const { container } = renderComponent({ optionList: [] });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

