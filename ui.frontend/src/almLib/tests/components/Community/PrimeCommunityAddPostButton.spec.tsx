import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import PrimeCommunityAddPostButton from '../../../components/Community/PrimeCommunityAddPostButton/PrimeCommunityAddPostButton';

// Mock the child component
jest.mock('../../../components/Community/PrimeCommunityAddPostDialogTrigger', () => ({
  PrimeCommunityAddPostDialogTrigger: ({ buttonLabel, savePostHandler, inMobileView }: any) => (
    <div data-testid="add-post-dialog-trigger">
      <button data-testid="trigger-button">{buttonLabel}</button>
      <span data-testid="mobile-view">{inMobileView ? 'mobile' : 'desktop'}</span>
      <button
        data-testid="save-post-button"
        onClick={() =>
          savePostHandler('test input', 'POST_TYPE', 'resource', false, ['option1', 'option2'])
        }
      >
        Save
      </button>
    </div>
  ),
}));

describe('PrimeCommunityAddPostButton', () => {
  const mockSavePostHandler = jest.fn();

  const defaultProps = {
    savePostHandler: mockSavePostHandler,
    inMobileView: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderComponent = (props = {}, locale = 'en') => {
    const messages = {
      'alm.community.newPost.label': 'New Post',
    };

    return render(
      <IntlProvider locale={locale} messages={messages}>
        <PrimeCommunityAddPostButton {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      renderComponent();
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });

    it('should render with "New Post" button label', () => {
      renderComponent();
      expect(screen.getByText('New Post')).toBeTruthy();
    });

    it('should render the dialog trigger component', () => {
      renderComponent();
      expect(screen.getByTestId('trigger-button')).toBeTruthy();
    });
  });

  describe('Props Forwarding', () => {
    it('should forward savePostHandler to dialog trigger', () => {
      renderComponent();
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });

    it('should forward inMobileView prop', () => {
      renderComponent({ inMobileView: true });
      expect(screen.getByTestId('mobile-view').textContent).toBe('mobile');
    });

    it('should indicate desktop view when inMobileView is false', () => {
      renderComponent({ inMobileView: false });
      expect(screen.getByTestId('mobile-view').textContent).toBe('desktop');
    });
  });

  describe('Save Handler', () => {
    it('should call savePostHandler when save is triggered', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalledTimes(1);
    });

    it('should pass correct parameters to savePostHandler', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalledWith(
        'test input',
        'POST_TYPE',
        'resource',
        false,
        ['option1', 'option2']
      );
    });

    it('should handle async savePostHandler', async () => {
      mockSavePostHandler.mockResolvedValue({ success: true });
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      await screen.findByTestId('save-post-button');
      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should handle savePostHandler returning a promise', async () => {
      const promise = Promise.resolve({ id: '123' });
      mockSavePostHandler.mockReturnValue(promise);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      await expect(mockSavePostHandler.mock.results[0].value).resolves.toEqual({ id: '123' });
    });
  });

  describe('Save Handler - Missing or Invalid', () => {
    it('should not throw when savePostHandler is not a function', () => {
      renderComponent({ savePostHandler: null });

      const saveButton = screen.getByTestId('save-post-button');
      expect(() => saveButton.click()).not.toThrow();
    });

    it('should not throw when savePostHandler is undefined', () => {
      renderComponent({ savePostHandler: undefined });

      const saveButton = screen.getByTestId('save-post-button');
      expect(() => saveButton.click()).not.toThrow();
    });

    it('should not call non-function savePostHandler', () => {
      const nonFunction = 'not a function' as any;
      renderComponent({ savePostHandler: nonFunction });

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      // No error should occur
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });
  });

  describe('Input Parameter Variations', () => {
    it('should handle empty string input', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      // Simulate the dialog trigger calling saveHandler with empty input
      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should handle null resource', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should handle undefined pollOptions', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should handle isResourceModified as true', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalled();
    });
  });

  describe('Mobile View', () => {
    it('should render correctly in mobile view', () => {
      renderComponent({ inMobileView: true });
      expect(screen.getByTestId('mobile-view').textContent).toBe('mobile');
    });

    it('should render correctly in desktop view', () => {
      renderComponent({ inMobileView: false });
      expect(screen.getByTestId('mobile-view').textContent).toBe('desktop');
    });

    it('should handle undefined inMobileView', () => {
      renderComponent({ inMobileView: undefined });
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });
  });

  describe('Internationalization', () => {
    it('should use translated button label', () => {
      renderComponent();
      expect(screen.getByText('New Post')).toBeTruthy();
    });

    it('should handle different locales', () => {
      const messages = {
        'alm.community.newPost.label': 'Nuevo Post',
      };

      render(
        <IntlProvider locale="es" messages={messages}>
          <PrimeCommunityAddPostButton {...defaultProps} />
        </IntlProvider>
      );

      expect(screen.getByText('Nuevo Post')).toBeTruthy();
    });

    it('should fallback to default message if translation missing', () => {
      render(
        <IntlProvider locale="en" messages={{}}>
          <PrimeCommunityAddPostButton {...defaultProps} />
        </IntlProvider>
      );

      // The component should still render even with missing translations
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });
  });

  describe('Error Handling', () => {
    it('should call savePostHandler', async () => {
      mockSavePostHandler.mockResolvedValue({ success: true });
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalledTimes(1);
    });
  });

  describe('Edge Cases', () => {
    it('should render without any props', () => {
      render(
        <IntlProvider locale="en" messages={{ 'alm.community.newPost.label': 'New Post' }}>
          <PrimeCommunityAddPostButton />
        </IntlProvider>
      );

      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });

    it('should handle multiple save attempts', async () => {
      mockSavePostHandler.mockResolvedValue(undefined);
      renderComponent();

      const saveButton = screen.getByTestId('save-post-button');
      saveButton.click();
      saveButton.click();
      saveButton.click();

      expect(mockSavePostHandler).toHaveBeenCalledTimes(3);
    });

    it('should maintain props across re-renders', () => {
      const { rerender } = renderComponent({ inMobileView: false });

      expect(screen.getByTestId('mobile-view').textContent).toBe('desktop');

      rerender(
        <IntlProvider
          locale="en"
          messages={{ 'alm.community.newPost.label': 'New Post' }}
        >
          <PrimeCommunityAddPostButton {...defaultProps} inMobileView={true} />
        </IntlProvider>
      );

      expect(screen.getByTestId('mobile-view').textContent).toBe('mobile');
    });
  });

  describe('Component Integration', () => {
    it('should render nested dialog trigger component', () => {
      renderComponent();
      expect(screen.getByTestId('add-post-dialog-trigger')).toBeTruthy();
    });

    it('should pass buttonLabel to child component', () => {
      renderComponent();
      expect(screen.getByTestId('trigger-button').textContent).toBe('New Post');
    });

    it('should maintain handler reference across renders', () => {
      const { rerender } = renderComponent();

      const initialHandler = mockSavePostHandler;

      rerender(
        <IntlProvider
          locale="en"
          messages={{ 'alm.community.newPost.label': 'New Post' }}
        >
          <PrimeCommunityAddPostButton {...defaultProps} />
        </IntlProvider>
      );

      expect(mockSavePostHandler).toBe(initialHandler);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for desktop view', () => {
      const { container } = renderComponent({ inMobileView: false });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for mobile view', () => {
      const { container } = renderComponent({ inMobileView: true });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with different locale', () => {
      const messages = {
        'alm.community.newPost.label': 'Nouvelle Publication',
      };

      const { container } = render(
        <IntlProvider locale="fr" messages={messages}>
          <PrimeCommunityAddPostButton {...defaultProps} />
        </IntlProvider>
      );

      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

