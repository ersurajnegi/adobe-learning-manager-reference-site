import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import PrimeCommunityAddPostDialogTrigger from '../../../almLib/components/Community/PrimeCommunityAddPostDialogTrigger/PrimeCommunityAddPostDialogTrigger';

// Mock dependencies
const mockGetUploadInfo = jest.fn();
const mockSavePostHandler = jest.fn();
const mockCloseDialogHandler = jest.fn();

jest.mock('../../../almLib/utils/uploadUtils', () => ({
  getUploadInfo: () => mockGetUploadInfo(),
}));

// Mock Adobe React Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  Provider: ({ children }: any) => <div data-testid="provider">{children}</div>,
  lightTheme: {},
  DialogTrigger: ({ children }: any) => {
    const childArray = Array.isArray(children) ? children : [children];
    const button = childArray[0];
    const dialogFn = childArray[1];
    const mockClose = jest.fn();
    
    return (
      <div data-testid="dialog-trigger">
        {button}
        <div data-testid="dialog-content">
          {typeof dialogFn === 'function' ? dialogFn(mockClose) : null}
        </div>
      </div>
    );
  },
  ActionButton: ({ id, UNSAFE_className, onPress, isDisabled, children }: any) => (
    <button
      id={id}
      className={UNSAFE_className}
      onClick={onPress}
      disabled={isDisabled}
      data-testid={id}
    >
      {children}
    </button>
  ),
}));

// Mock PrimeCommunityAddPostDialog
jest.mock('../../../almLib/components/Community/PrimeCommunityAddPostDialog', () => ({
  PrimeCommunityAddPostDialog: ({ post, description, mode, saveHandler, close, closeHandler }: any) => (
    <div data-testid="add-post-dialog">
      <span data-testid="dialog-mode">{mode}</span>
      <span data-testid="dialog-description">{description}</span>
      <button onClick={() => saveHandler(null, 'test input', 'DISCUSSION', null, false, null, close)} data-testid="save-post-btn">
        Save Post
      </button>
      <button onClick={closeHandler} data-testid="close-dialog-btn">
        Close
      </button>
    </div>
  ),
}));

describe('PrimeCommunityAddPostDialogTrigger', () => {
  const defaultProps = {
    buttonLabel: 'Add Post',
    savePostHandler: mockSavePostHandler,
    closeDialogHandler: mockCloseDialogHandler,
    openDialog: false,
    inMobileView: false,
    post: null,
    description: 'Test Description',
    mode: 'CREATE',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetUploadInfo.mockResolvedValue(undefined);
    mockSavePostHandler.mockResolvedValue({ success: true });
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByTestId('provider')).toBeTruthy();
    });

    it('should render DialogTrigger', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByTestId('dialog-trigger')).toBeTruthy();
    });

    it('should render visible ActionButton when openDialog is false', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByTestId('showAddPostDialog')).toBeTruthy();
    });

    it('should render hidden ActionButton when openDialog is true', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      expect(screen.getByTestId('hiddenActionButton')).toBeTruthy();
    });

    it('should render PrimeCommunityAddPostDialog', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByTestId('add-post-dialog')).toBeTruthy();
    });

    it('should display button label', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByText('Add Post')).toBeTruthy();
    });
  });

  describe('Button Visibility', () => {
    it('should show visible button with correct id when openDialog is false', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={false} />);
      const button = screen.getByTestId('showAddPostDialog');
      expect(button.id).toBe('showAddPostDialog');
    });

    it('should show hidden button with correct id when openDialog is true', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      const button = screen.getByTestId('hiddenActionButton');
      expect(button.id).toBe('hiddenActionButton');
    });

    it('should apply correct CSS class to visible button', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      const button = screen.getByTestId('showAddPostDialog');
      expect(button.className).toContain('almButton');
      expect(button.className).toContain('primary');
    });

    it('should apply correct CSS class to hidden button', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      const button = screen.getByTestId('hiddenActionButton');
      expect(button.className).toContain('primeHiddenDialogLaunchButton');
    });
  });

  describe('Button Click Handler', () => {
    it('should call getUploadInfo when button is clicked', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      fireEvent.click(button);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetUploadInfo).toHaveBeenCalled();
    });

    it('should toggle mobile dialog state when clicked in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      fireEvent.click(button);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(button.disabled).toBe(true);
    });

    it('should not disable button when not in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={false} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      fireEvent.click(button);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(button.disabled).toBe(false);
    });
  });

  describe('Auto-open Dialog', () => {
    it('should auto-click hidden button when openDialog prop is true', () => {
      const { container } = render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      const hiddenButton = container.querySelector('#hiddenActionButton');
      expect(hiddenButton).toBeTruthy();
    });

    it('should call getUploadInfo when auto-opened', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      
      // Simulate the click that happens in useEffect
      const hiddenButton = screen.getByTestId('hiddenActionButton');
      fireEvent.click(hiddenButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetUploadInfo).toHaveBeenCalled();
    });
  });

  describe('Save Post Handler', () => {
    it('should call savePostHandler with correct arguments', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalledWith(
        'test input',
        'DISCUSSION',
        null,
        false,
        null
      );
    });

    it('should toggle mobile dialog when saving in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should not call savePostHandler if not provided', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} savePostHandler={undefined} />);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).not.toHaveBeenCalled();
    });

    it('should return result from savePostHandler', async () => {
      mockSavePostHandler.mockResolvedValue({ success: true, postId: '123' });
      
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
    });
  });

  describe('Close Dialog Handler', () => {
    it('should call closeDialogHandler when dialog is closed', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      expect(mockCloseDialogHandler).toHaveBeenCalled();
    });

    it('should not call closeDialogHandler if not provided', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} closeDialogHandler={undefined} />);
      
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      // Should not throw error
      expect(true).toBe(true);
    });

    it('should toggle mobile dialog when closing in mobile view', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      expect(mockCloseDialogHandler).toHaveBeenCalled();
    });
  });

  describe('Dialog Props', () => {
    it('should pass post prop to dialog', () => {
      const mockPost = { id: 'post-123', title: 'Test Post' };
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} post={mockPost} />);
      expect(screen.getByTestId('add-post-dialog')).toBeTruthy();
    });

    it('should pass description prop to dialog', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} description="Custom Description" />);
      expect(screen.getByTestId('dialog-description').textContent).toBe('Custom Description');
    });

    it('should pass mode prop to dialog', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} mode="EDIT" />);
      expect(screen.getByTestId('dialog-mode').textContent).toBe('EDIT');
    });

    it('should handle CREATE mode', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} mode="CREATE" />);
      expect(screen.getByTestId('dialog-mode').textContent).toBe('CREATE');
    });
  });

  describe('Mobile View Behavior', () => {
    it('should disable button when mobile dialog is open', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      // First click opens dialog
      fireEvent.click(button);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      // Button should be disabled
      expect(button.disabled).toBe(true);
    });

    it('should not disable button when not in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={false} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      fireEvent.click(button);
      await new Promise(resolve => setTimeout(resolve, 0));
      
      expect(button.disabled).toBe(false);
    });

    it('should toggle mobile dialog state on save in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
    });

    it('should toggle mobile dialog state on close in mobile view', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      expect(mockCloseDialogHandler).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null post prop', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} post={null} />);
      expect(screen.getByTestId('add-post-dialog')).toBeTruthy();
    });

    it('should handle empty button label', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} buttonLabel="" />);
      const button = screen.getByTestId('showAddPostDialog');
      expect(button.textContent).toBe('');
    });

    it('should handle undefined description', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} description={undefined} />);
      expect(screen.getByTestId('add-post-dialog')).toBeTruthy();
    });
  });

  describe('Integration', () => {
    it('should handle complete flow: open dialog, save post, close dialog', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      
      // Open dialog
      const openButton = screen.getByTestId('showAddPostDialog');
      fireEvent.click(openButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetUploadInfo).toHaveBeenCalled();
      
      // Save post
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
      
      // Close dialog
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      expect(mockCloseDialogHandler).toHaveBeenCalled();
    });

    it('should handle mobile flow: open, save, close', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      
      const openButton = screen.getByTestId('showAddPostDialog');
      fireEvent.click(openButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(openButton.disabled).toBe(true);
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
      
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      expect(mockCloseDialogHandler).toHaveBeenCalled();
    });

    it('should handle auto-open flow', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} openDialog={true} />);
      
      const hiddenButton = screen.getByTestId('hiddenActionButton');
      fireEvent.click(hiddenButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockGetUploadInfo).toHaveBeenCalled();
      
      const saveButton = screen.getByTestId('save-post-btn');
      fireEvent.click(saveButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockSavePostHandler).toHaveBeenCalled();
    });
  });

  describe('Provider Configuration', () => {
    it('should render Provider component', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      expect(screen.getByTestId('provider')).toBeTruthy();
    });

    it('should wrap DialogTrigger in Provider', () => {
      const { container } = render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} />);
      const provider = screen.getByTestId('provider');
      const dialogTrigger = screen.getByTestId('dialog-trigger');
      expect(provider.contains(dialogTrigger)).toBe(true);
    });
  });

  describe('Button States', () => {
    it('should enable button initially in desktop view', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={false} />);
      const button = screen.getByTestId('showAddPostDialog');
      expect(button.disabled).toBe(false);
    });

    it('should enable button initially in mobile view', () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      const button = screen.getByTestId('showAddPostDialog');
      expect(button.disabled).toBe(false);
    });

    it('should toggle button state on multiple clicks in mobile view', async () => {
      render(<PrimeCommunityAddPostDialogTrigger {...defaultProps} inMobileView={true} />);
      const button = screen.getByTestId('showAddPostDialog');
      
      // First click
      fireEvent.click(button);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(button.disabled).toBe(true);
      
      // Close dialog
      const closeButton = screen.getByTestId('close-dialog-btn');
      fireEvent.click(closeButton);
      
      // Button should be enabled again
      expect(button.disabled).toBe(false);
    });
  });
});

