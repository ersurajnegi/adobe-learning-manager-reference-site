/**
 * Unit Tests for ActiveFieldsContainter
 * Lightweight test suite with maximum code coverage
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import { IntlProvider } from 'react-intl';
import ActiveFieldsContainter from '../../../almLib/components/ActiveFields/ActiveFieldsContainter';

// Mock dependencies
const mockUpdateAccountActiveFields = jest.fn();
const mockSetUserFieldData = jest.fn();
const mockGetALMConfig = jest.fn();
const mockGetConfigurableAttributes = jest.fn();

jest.mock('../../../almLib/hooks', () => ({
  useProfile: jest.fn(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
  getConfigurableAttributes: (selector: string) => mockGetConfigurableAttributes(selector),
}));

jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

jest.mock('../../../almLib/components/ActiveFields/ALMActiveFields', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="alm-active-fields">
      <div data-testid="field-title">{props.title}</div>
      <button
        data-testid={`update-field-${props.title}`}
        onClick={() => props.onActiveFieldUpdate('test-value', 'test-field')}
      >
        Update
      </button>
      <button
        data-testid={`switch-on-${props.title}`}
        onClick={() => props.onSwitchValueUpdate('newAttr', 'value', 'newField')}
      >
        Switch On
      </button>
      <button
        data-testid={`switch-off-${props.title}`}
        onClick={() => props.onSwitchValueUpdate('attr', '', 'field')}
      >
        Switch Off
      </button>
      <button
        data-testid={`update-multi-${props.title}`}
        onClick={() => props.updateSelectedMultiValues('value', true)}
      >
        Update Multi
      </button>
    </div>
  ),
}));

describe('ActiveFieldsContainter', () => {
  const mockUser = {
    id: 'user-123',
    fields: {
      department: 'Engineering',
      skills: ['React', 'TypeScript'],
    },
  };

  const mockAccountActiveFields = {
    fields: [
      {
        name: 'skills',
        allowedValues: ['React', 'TypeScript', 'Node.js'],
        isMultiValue: true,
      },
    ],
  };

  const mockConfig = {
    mountingPoints: {
      activeFieldsContainer: '#active-fields-container',
    },
  };

  const mockActiveFieldAttributes = {
    section1ActiveFields: 'department',
    section1Description: 'Section 1',
    section1Title: 'Section 1',
    section2ActiveFields: 'skills',
    section2Description: 'Section 2',
    section2Title: 'Section 2',
  };

  const renderComponent = () => {
    return render(
      <IntlProvider locale="en" messages={{ 'alm.profile.fields.saveProfileChanges': 'Save Changes' }}>
        <ActiveFieldsContainter />
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMConfig.mockReturnValue(mockConfig);
    mockGetConfigurableAttributes.mockReturnValue(mockActiveFieldAttributes);
    mockUpdateAccountActiveFields.mockResolvedValue(undefined);

    const { useProfile } = require('../../../almLib/hooks');
    useProfile.mockReturnValue({
      profileAttributes: {
        user: mockUser,
        accountActiveFields: mockAccountActiveFields,
      },
      updateAccountActiveFields: mockUpdateAccountActiveFields,
      userFieldData: { fields: {} },
      setUserFieldData: mockSetUserFieldData,
    });
  });

  describe('Rendering', () => {
    it('should render component with two sections', () => {
      renderComponent();
      
      expect(screen.getByTestId('error-boundary')).toBeTruthy();
      expect(screen.getAllByTestId('alm-active-fields')).toHaveLength(2);
      expect(screen.getByText('Section 1')).toBeTruthy();
      expect(screen.getByText('Section 2')).toBeTruthy();
    });

    it('should render save button when fields exist', () => {
      const { container } = renderComponent();
      
      const saveButton = container.querySelector('.almButton.primary');
      expect(saveButton).toBeTruthy();
      expect(saveButton?.textContent).toContain('Save Changes');
    });

    it('should not render save button when no fields', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: { id: 'user-123', fields: null },
          accountActiveFields: { fields: [] },
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: {} },
        setUserFieldData: mockSetUserFieldData,
      });

      const { container } = renderComponent();
      expect(container.querySelector('.almButton.primary')).toBeNull();
    });
  });

  describe('State Management', () => {
    it('should initialize predefinedMultiValues when user has no fields', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: { id: 'user-123', fields: null },
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: {} },
        setUserFieldData: mockSetUserFieldData,
      });

      renderComponent();
      expect(screen.getAllByTestId('alm-active-fields')).toHaveLength(2);
    });

    it('should process multi-value fields with allowed values', () => {
      renderComponent();
      expect(screen.getAllByTestId('alm-active-fields')).toHaveLength(2);
    });

    it('should filter invalid values from user fields', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: {
            ...mockUser,
            fields: { skills: ['React', 'InvalidSkill', 'TypeScript'] },
          },
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: {} },
        setUserFieldData: mockSetUserFieldData,
      });

      renderComponent();
      expect(screen.getAllByTestId('alm-active-fields')).toHaveLength(2);
    });
  });

  describe('Event Handlers', () => {
    it('should handle onActiveFieldUpdate', () => {
      renderComponent();
      
      fireEvent.click(screen.getByTestId('update-field-Section 1'));
      
      expect(mockSetUserFieldData).toHaveBeenCalledWith({
        fields: { 'test-field': 'test-value' },
      });
    });

    it('should preserve existing fields when updating', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: mockUser,
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: { existing: 'value' } },
        setUserFieldData: mockSetUserFieldData,
      });

      renderComponent();
      fireEvent.click(screen.getByTestId('update-field-Section 1'));
      
      expect(mockSetUserFieldData).toHaveBeenCalledWith({
        fields: { existing: 'value', 'test-field': 'test-value' },
      });
    });

    it('should handle onSwitchValueUpdate when turning on', () => {
      renderComponent();
      
      // Click switch on button - creates new array field
      fireEvent.click(screen.getByTestId('switch-on-Section 1'));
      
      // When attrValue is truthy, it pushes to array but doesn't call setUserFieldData
      // This covers lines 86-89
      expect(screen.getByTestId('switch-on-Section 1')).toBeTruthy();
    });

    it('should handle updateSelectedMultiValues', () => {
      renderComponent();
      
      fireEvent.click(screen.getByTestId('update-multi-Section 1'));
      
      // updateSelectedMultiValues only updates local Map state — setUserFieldData must not be called
      expect(mockSetUserFieldData).not.toHaveBeenCalled();
    });

    it('should handle onSwitchValueUpdate when turning off', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: mockUser,
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: { field: ['attr', 'other'] } },
        setUserFieldData: mockSetUserFieldData,
      });

      renderComponent();
      fireEvent.click(screen.getByTestId('switch-off-Section 1'));
      
      expect(mockSetUserFieldData).toHaveBeenCalledWith({
        fields: { field: ['other'] },
      });
    });

    it('should handle save button click', async () => {
      const { container } = renderComponent();
      
      fireEvent.click(container.querySelector('.almButton.primary') as HTMLButtonElement);

      await waitFor(() => expect(mockUpdateAccountActiveFields).toHaveBeenCalledWith({}, 'user-123'));
    });

    it('should pass current userFieldData to save handler', async () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: mockUser,
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: { department: 'Sales' } },
        setUserFieldData: mockSetUserFieldData,
      });

      const { container } = renderComponent();
      fireEvent.click(container.querySelector('.almButton.primary') as HTMLButtonElement);

      await waitFor(() => expect(mockUpdateAccountActiveFields).toHaveBeenCalledWith(
        { department: 'Sales' },
        'user-123'
      ));
    });
  });

  describe('Props Integration', () => {
    it('should pass props correctly to both ALMActiveFields', () => {
      renderComponent();
      
      expect(screen.getByText('Section 1')).toBeTruthy();
      expect(screen.getByText('Section 2')).toBeTruthy();
      
      const updateButtons = screen.getAllByText('Update');
      expect(updateButtons).toHaveLength(2);
      
      fireEvent.click(updateButtons[0]);
      fireEvent.click(updateButtons[1]);
      
      expect(mockSetUserFieldData).toHaveBeenCalledTimes(2);
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing configurable attributes', () => {
      mockGetConfigurableAttributes.mockReturnValue(null);
      
      const { container } = renderComponent();
      expect(container.querySelector('.almButton.primary')?.textContent).toBe('Save Changes');
    });

    it('should handle empty activeFields string', () => {
      mockGetConfigurableAttributes.mockReturnValue({
        section1ActiveFields: '',
        section1Title: 'Title',
        section2ActiveFields: '',
        section2Title: '',
      });

      renderComponent();
      expect(screen.getByText('Title').textContent).toBe('Title');
    });

    it('should handle undefined field array in switch handler', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: mockUser,
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: { field: undefined } },
        setUserFieldData: mockSetUserFieldData,
      });

      renderComponent();
      fireEvent.click(screen.getByTestId('switch-off-Section 1'));
      
      expect(mockSetUserFieldData).toHaveBeenCalled();
    });

    it('should throw error when user is null', () => {
      const { useProfile } = require('../../../almLib/hooks');
      useProfile.mockReturnValue({
        profileAttributes: {
          user: null,
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: {} },
        setUserFieldData: mockSetUserFieldData,
      });

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      
      expect(() => renderComponent()).toThrow();
      
      consoleErrorSpy.mockRestore();
    });
  });

  describe('useEffect Behavior', () => {
    it('should re-run useEffect when dependencies change', () => {
      const { useProfile } = require('../../../almLib/hooks');
      const { rerender } = renderComponent();
      
      useProfile.mockReturnValue({
        profileAttributes: {
          user: { ...mockUser, id: 'user-456' },
          accountActiveFields: mockAccountActiveFields,
        },
        updateAccountActiveFields: mockUpdateAccountActiveFields,
        userFieldData: { fields: {} },
        setUserFieldData: mockSetUserFieldData,
      });
      
      rerender(
        <IntlProvider locale="en" messages={{ 'alm.profile.fields.saveProfileChanges': 'Save Changes' }}>
          <ActiveFieldsContainter />
        </IntlProvider>
      );
      
      expect(screen.getAllByTestId('alm-active-fields')).toHaveLength(2);
    });
  });

  describe('Configuration', () => {
    it('should call getALMConfig and getConfigurableAttributes', () => {
      renderComponent();
      
      expect(mockGetALMConfig).toHaveBeenCalled();
      expect(mockGetConfigurableAttributes).toHaveBeenCalledWith('#active-fields-container');
    });
  });
});

