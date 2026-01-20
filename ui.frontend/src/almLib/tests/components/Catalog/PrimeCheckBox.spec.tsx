import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeCheckbox from '../../../components/Catalog/PrimeCatalogFilters/PrimeCheckBox';

// Mock Spectrum Checkbox
jest.mock('@adobe/react-spectrum', () => ({
  Checkbox: ({ children, onChange, isSelected, 'data-automationId': automationId, UNSAFE_className }: any) => (
    <div data-testid="checkbox-wrapper" className={UNSAFE_className}>
      <input
        type="checkbox"
        checked={isSelected}
        onChange={(e) => onChange(e.target.checked)}
        data-automationid={automationId}
        data-testid="checkbox-input"
      />
      <label>{children}</label>
    </div>
  ),
}));

// Mock translation service
const mockGetTranslation = jest.fn();

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string, flag?: boolean) => mockGetTranslation(key, flag),
}));

describe('PrimeCheckbox', () => {
  const mockChangeHandler = jest.fn();

  const defaultProps = {
    label: 'alm.filter.course',
    filterType: 'loType',
    checked: false,
    changeHandler: mockChangeHandler,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.filter.course': 'Course',
        'alm.filter.certification': 'Certification',
        'alm.filter.learningProgram': 'Learning Program',
        'alm.filter.jobAid': 'Job Aid',
      };
      return translations[key] || key;
    });
  });

  const renderComponent = (props = {}) => {
    return render(<PrimeCheckbox {...defaultProps} {...props} />);
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render checkbox input', () => {
      renderComponent();
      expect(screen.getByTestId('checkbox-input')).toBeTruthy();
    });

    it('should display translated label', () => {
      renderComponent();
      expect(screen.getByText('Course')).toBeTruthy();
    });

    it('should render wrapper with custom class', () => {
      const { container } = renderComponent();
      const wrapper = container.querySelector('[class*="primeCheckbox"]');
      expect(wrapper).toBeTruthy();
    });
  });

  describe('Checked State', () => {
    it('should be unchecked when checked prop is false', () => {
      renderComponent({ checked: false });
      const checkbox = screen.getByTestId('checkbox-input') as HTMLInputElement;
      expect(checkbox.checked).toBe(false);
    });

    it('should be checked when checked prop is true', () => {
      renderComponent({ checked: true });
      const checkbox = screen.getByTestId('checkbox-input') as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
    });
  });

  describe('Change Handler', () => {
    it('should call changeHandler when checkbox is clicked', () => {
      renderComponent();
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler).toHaveBeenCalledTimes(1);
    });

    it('should pass correct parameters when checked', () => {
      renderComponent({ checked: false });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler).toHaveBeenCalledWith({
        filterType: 'loType',
        checked: true,
        label: 'alm.filter.course',
      });
    });

    it('should pass correct parameters when unchecked', () => {
      renderComponent({ checked: true });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler).toHaveBeenCalledWith({
        filterType: 'loType',
        checked: false,
        label: 'alm.filter.course',
      });
    });

    it('should include filterType in callback', () => {
      renderComponent({ filterType: 'duration' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      const callArg = mockChangeHandler.mock.calls[0][0];
      expect(callArg.filterType).toBe('duration');
    });

    it('should include label in callback', () => {
      renderComponent({ label: 'alm.filter.certification' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      const callArg = mockChangeHandler.mock.calls[0][0];
      expect(callArg.label).toBe('alm.filter.certification');
    });
  });

  describe('Translation Handling', () => {
    it('should call GetTranslation when isListDynamic is false', () => {
      renderComponent({ isListDynamic: false });
      
      expect(mockGetTranslation).toHaveBeenCalledWith('alm.filter.course', true);
    });

    it('should not call GetTranslation when isListDynamic is true', () => {
      renderComponent({ isListDynamic: true, label: 'Dynamic Label' });
      
      expect(mockGetTranslation).not.toHaveBeenCalled();
      expect(screen.getByText('Dynamic Label')).toBeTruthy();
    });

    it('should display translated text for static labels', () => {
      renderComponent({ label: 'alm.filter.jobAid' });
      
      expect(screen.getByText('Job Aid')).toBeTruthy();
    });

    it('should display raw label for dynamic lists', () => {
      renderComponent({ 
        isListDynamic: true,
        label: 'Custom Dynamic Value'
      });
      
      expect(screen.getByText('Custom Dynamic Value')).toBeTruthy();
    });
  });

  describe('Automation ID', () => {
    it('should apply automationId when provided', () => {
      const { container } = renderComponent({ automationId: 'course-filter' });
      const checkbox = container.querySelector('[data-automationid="course-filter"]');
      
      expect(checkbox).toBeTruthy();
    });

    it('should not have automationId when not provided', () => {
      const { container } = renderComponent();
      const input = screen.getByTestId('checkbox-input');
      
      expect(input.getAttribute('data-automationid')).toBeNull();
    });

    it('should handle empty automationId', () => {
      const { container } = renderComponent({ automationId: '' });
      const input = screen.getByTestId('checkbox-input');
      
      // Empty string is treated as falsy, so attribute won't be set
      expect(input.getAttribute('data-automationid')).toBeNull();
    });
  });

  describe('Title Attribute', () => {
    it('should have title with translated label', () => {
      renderComponent();
      const title = screen.getByTitle('Course');
      expect(title).toBeTruthy();
    });

    it('should have title with dynamic label', () => {
      renderComponent({ 
        isListDynamic: true,
        label: 'My Custom Label'
      });
      const title = screen.getByTitle('My Custom Label');
      expect(title).toBeTruthy();
    });

    it('should update title for different labels', () => {
      renderComponent({ label: 'alm.filter.learningProgram' });
      const title = screen.getByTitle('Learning Program');
      expect(title).toBeTruthy();
    });
  });

  describe('Multiple Filter Types', () => {
    it('should handle loType filter', () => {
      renderComponent({ filterType: 'loType' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler.mock.calls[0][0].filterType).toBe('loType');
    });

    it('should handle duration filter', () => {
      renderComponent({ filterType: 'duration' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler.mock.calls[0][0].filterType).toBe('duration');
    });

    it('should handle skill filter', () => {
      renderComponent({ filterType: 'skill' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler.mock.calls[0][0].filterType).toBe('skill');
    });

    it('should handle custom filter types', () => {
      renderComponent({ filterType: 'customFilter' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler.mock.calls[0][0].filterType).toBe('customFilter');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long labels', () => {
      const longLabel = 'A'.repeat(200);
      renderComponent({ isListDynamic: true, label: longLabel });
      
      expect(screen.getByText(longLabel)).toBeTruthy();
    });

    it('should handle special characters in label', () => {
      const specialLabel = 'Test & <Label> "with" \'quotes\'';
      renderComponent({ isListDynamic: true, label: specialLabel });
      
      expect(screen.getByText(specialLabel)).toBeTruthy();
    });

    it('should handle empty label', () => {
      renderComponent({ isListDynamic: true, label: '' });
      const { container } = renderComponent({ isListDynamic: true, label: '' });
      expect(container).toBeTruthy();
    });

    it('should handle empty filterType', () => {
      renderComponent({ filterType: '' });
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler.mock.calls[0][0].filterType).toBe('');
    });

    it('should handle multiple rapid clicks', () => {
      renderComponent();
      const checkbox = screen.getByTestId('checkbox-input');
      
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);
      fireEvent.click(checkbox);
      
      expect(mockChangeHandler).toHaveBeenCalledTimes(3);
    });

    it('should handle missing translation', () => {
      mockGetTranslation.mockReturnValue(undefined);
      renderComponent({ label: 'alm.missing.key' });
      
      // Component should still render
      const { container } = renderComponent({ label: 'alm.missing.key' });
      expect(container).toBeTruthy();
    });
  });

  describe('Props Variations', () => {
    it('should work without isListDynamic prop (default false)', () => {
      const { isListDynamic, ...propsWithout } = defaultProps;
      renderComponent(propsWithout);
      
      expect(mockGetTranslation).toHaveBeenCalled();
    });

    it('should work without automationId prop', () => {
      renderComponent();
      expect(screen.getByTestId('checkbox-input')).toBeTruthy();
    });

    it('should handle all props together', () => {
      renderComponent({
        label: 'alm.filter.certification',
        filterType: 'loType',
        checked: true,
        changeHandler: mockChangeHandler,
        isListDynamic: false,
        automationId: 'cert-checkbox',
      });
      
      const checkbox = screen.getByTestId('checkbox-input') as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
      expect(screen.getByText('Certification')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot when unchecked', () => {
      const { container } = renderComponent({ checked: false });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot when checked', () => {
      const { container } = renderComponent({ checked: true });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with dynamic label', () => {
      const { container } = renderComponent({
        isListDynamic: true,
        label: 'Dynamic Label',
      });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with automation id', () => {
      const { container } = renderComponent({ automationId: 'test-checkbox' });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

