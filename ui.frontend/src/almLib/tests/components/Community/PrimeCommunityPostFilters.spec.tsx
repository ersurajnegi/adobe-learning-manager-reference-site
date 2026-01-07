import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityPostFilters from '../../../components/Community/PrimeCommunityPostFilters/PrimeCommunityPostFilters';

// Mock PrimeDropdown
jest.mock('../../../components/Community/PrimeDropdown', () => ({
  PrimeDropdown: ({ label, optionList, selectedOption, optionClickHandler }: any) => (
    <div data-testid="prime-dropdown">
      <span data-testid="dropdown-label">{label}</span>
      <span data-testid="selected-option">{selectedOption}</span>
      <div data-testid="options">
        {optionList?.map((option: string) => (
          <button
            key={option}
            data-testid={`option-${option}`}
            onClick={() => optionClickHandler(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  ),
}));

// Mock constants
jest.mock('../../../utils/constants', () => ({
  DATE_CREATED: 'Date Created',
}));

describe('PrimeCommunityPostFilters', () => {
  const mockSortFilterChangeHandler = jest.fn();

  const defaultProps = {
    sortFilterChangeHandler: mockSortFilterChangeHandler,
    clearSortFilter: false,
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
        <PrimeCommunityPostFilters {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      renderComponent();
      expect(screen.getByTestId('prime-dropdown')).toBeTruthy();
    });

    it('should display "Sort by" label', () => {
      renderComponent();
      expect(screen.getByTestId('dropdown-label').textContent).toBe('Sort by');
    });

    it('should render dropdown with options', () => {
      renderComponent();
      expect(screen.getByTestId('options')).toBeTruthy();
    });

    it('should have "Date Created" as default selected option', () => {
      renderComponent();
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });

    it('should render Date Created option', () => {
      renderComponent();
      expect(screen.getByTestId('option-Date Created')).toBeTruthy();
    });

    it('should render Date Updated option', () => {
      renderComponent();
      expect(screen.getByTestId('option-Date Updated')).toBeTruthy();
    });
  });

  describe('Sort Filter Options', () => {
    it('should provide both sort options', () => {
      renderComponent();
      expect(screen.getByTestId('option-Date Created')).toBeTruthy();
      expect(screen.getByTestId('option-Date Updated')).toBeTruthy();
    });

    it('should map Date Created to -dateCreated', () => {
      renderComponent();
      const dateCreatedOption = screen.getByTestId('option-Date Created');
      
      fireEvent.click(dateCreatedOption);
      
      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateCreated');
    });

    it('should map Date Updated to -dateUpdated', () => {
      renderComponent();
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      
      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateUpdated');
    });
  });

  describe('Sort Click Handler', () => {
    it('should call sortFilterChangeHandler when option is clicked', () => {
      renderComponent();
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      
      expect(mockSortFilterChangeHandler).toHaveBeenCalledTimes(1);
    });

    it('should update selected filter state', () => {
      renderComponent();
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
    });

    it('should handle switching between options', () => {
      renderComponent();
      
      // Click Date Updated
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateUpdated');
      
      // Click Date Created
      fireEvent.click(screen.getByTestId('option-Date Created'));
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
      expect(mockSortFilterChangeHandler).toHaveBeenCalledWith('-dateCreated');
    });

    it('should handle multiple clicks on same option', () => {
      renderComponent();
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      fireEvent.click(dateUpdatedOption);
      fireEvent.click(dateUpdatedOption);
      
      expect(mockSortFilterChangeHandler).toHaveBeenCalledTimes(3);
    });
  });

  describe('Clear Sort Filter', () => {
    it('should reset to default when clearSortFilter is true', () => {
      const { rerender } = renderComponent({ clearSortFilter: false });
      
      // Change filter
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
      
      // Clear filter
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={true}
          />
        </IntlProvider>
      );
      
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });

    it('should not reset when clearSortFilter is false', () => {
      const { rerender } = renderComponent({ clearSortFilter: false });
      
      // Change filter
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
      
      // Re-render without clearing
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={false}
          />
        </IntlProvider>
      );
      
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
    });

    it('should handle clearSortFilter toggle', () => {
      const { rerender } = renderComponent({ clearSortFilter: false });
      
      // Change filter
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      
      // Toggle clear on
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={true}
          />
        </IntlProvider>
      );
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
      
      // Toggle clear off
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={false}
          />
        </IntlProvider>
      );
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });
  });

  describe('Handler Edge Cases', () => {
    it('should not crash when sortFilterChangeHandler is not provided', () => {
      renderComponent({ sortFilterChangeHandler: undefined });
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      expect(() => fireEvent.click(dateUpdatedOption)).not.toThrow();
    });

    it('should not crash when sortFilterChangeHandler is null', () => {
      renderComponent({ sortFilterChangeHandler: null });
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      expect(() => fireEvent.click(dateUpdatedOption)).not.toThrow();
    });

    it('should not crash when sortFilterChangeHandler is not a function', () => {
      renderComponent({ sortFilterChangeHandler: 'not a function' as any });
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      expect(() => fireEvent.click(dateUpdatedOption)).not.toThrow();
    });

    it('should still update state when handler is missing', () => {
      renderComponent({ sortFilterChangeHandler: undefined });
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
    });
  });

  describe('Internationalization', () => {
    it('should display translated "Sort by" label', () => {
      renderComponent();
      expect(screen.getByTestId('dropdown-label').textContent).toBe('Sort by');
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.board.sortBy': 'Trier par',
      };

      render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityPostFilters {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByTestId('dropdown-label').textContent).toBe('Trier par');
    });

    it('should use default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityPostFilters {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByTestId('dropdown-label').textContent).toBe('Sort by');
    });
  });

  describe('PrimeDropdown Integration', () => {
    it('should pass correct label to dropdown', () => {
      renderComponent();
      expect(screen.getByTestId('dropdown-label').textContent).toBe('Sort by');
    });

    it('should pass option list to dropdown', () => {
      renderComponent();
      expect(screen.getByTestId('option-Date Created')).toBeTruthy();
      expect(screen.getByTestId('option-Date Updated')).toBeTruthy();
    });

    it('should pass selected option to dropdown', () => {
      renderComponent();
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });

    it('should pass click handler to dropdown', () => {
      renderComponent();
      const dateUpdatedOption = screen.getByTestId('option-Date Updated');
      
      fireEvent.click(dateUpdatedOption);
      
      expect(mockSortFilterChangeHandler).toHaveBeenCalled();
    });
  });

  describe('Default Sort Filter', () => {
    it('should use DATE_CREATED constant as default', () => {
      renderComponent();
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });

    it('should start with Date Created selected', () => {
      renderComponent();
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });
  });

  describe('Props Handling', () => {
    it('should render without sortFilterChangeHandler', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters />
        </IntlProvider>
      );
      expect(container.querySelector('[data-testid="prime-dropdown"]')).toBeTruthy();
    });

    it('should handle additional props gracefully', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            extraProp="test"
          />
        </IntlProvider>
      );
      expect(container.querySelector('[data-testid="prime-dropdown"]')).toBeTruthy();
    });
  });

  describe('State Management', () => {
    it('should maintain selected filter across re-renders', () => {
      const { rerender } = renderComponent();
      
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters {...defaultProps} />
        </IntlProvider>
      );
      
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
    });

    it('should reset state only when clearSortFilter changes to true', () => {
      const { rerender } = renderComponent({ clearSortFilter: false });
      
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      
      // Multiple re-renders without clearing
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={false}
          />
        </IntlProvider>
      );
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Updated');
      
      // Now clear
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters
            {...defaultProps}
            clearSortFilter={true}
          />
        </IntlProvider>
      );
      expect(screen.getByTestId('selected-option').textContent).toBe('Date Created');
    });
  });

  describe('Edge Cases', () => {
    it('should not break with null props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters {...(null as any)} />
        </IntlProvider>
      );
      expect(container.querySelector('[data-testid="prime-dropdown"]')).toBeTruthy();
    });

    it('should not break with undefined props', () => {
      const { container } = render(
        <IntlProvider locale="en" messages={{ 'alm.community.board.sortBy': 'Sort by' }}>
          <PrimeCommunityPostFilters {...(undefined as any)} />
        </IntlProvider>
      );
      expect(container.querySelector('[data-testid="prime-dropdown"]')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with default state', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with Date Updated selected', () => {
      const { container } = renderComponent();
      fireEvent.click(screen.getByTestId('option-Date Updated'));
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with different locale', () => {
      const { container } = render(
        <IntlProvider locale="fr" messages={{ 'alm.community.board.sortBy': 'Trier par' }}>
          <PrimeCommunityPostFilters {...defaultProps} />
        </IntlProvider>
      );
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

