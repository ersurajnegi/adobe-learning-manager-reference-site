import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import AlmModalDialog from '@components/Common/AlmModalDialog/AlmModalDialog';

// Mock utilities
const mockSendMessageToParent = jest.fn();
const mockGetPrimeEmitEventLinks = jest.fn();
const mockGetTranslation = jest.fn();
const mockCrossIcon = jest.fn();

jest.mock('@utils/widgets/base/EventHandlingBase', () => ({
  SendMessageToParent: (message: any, links: any) => mockSendMessageToParent(message, links),
}));

jest.mock('@utils/global', () => ({
  GetPrimeEmitEventLinks: () => mockGetPrimeEmitEventLinks(),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => mockGetTranslation(key),
}));

jest.mock('@utils/inline_svg', () => ({
  CROSS_ICON: () => mockCrossIcon(),
}));

jest.mock('@utils/widgets/common', () => ({
  PrimeEvent: {
    MODAL_DIALOG_LAUNCHED: 'MODAL_DIALOG_LAUNCHED',
  },
}));

describe('AlmModalDialog', () => {
  const mockCloseDialog = jest.fn();
  const mockBody = <div data-testid="modal-body-content">Test body content</div>;

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetPrimeEmitEventLinks.mockReturnValue('test-event-link');
    mockGetTranslation.mockImplementation((key: string) => {
      if (key === 'text.ok') return 'OK';
      return key;
    });
    mockCrossIcon.mockReturnValue('×');
  });

  const renderComponent = (props = {}) => {
    return render(
      <AlmModalDialog
        title="Test Modal Title"
        showCrossButton={true}
        showCloseButton={true}
        body={mockBody}
        closeDialog={mockCloseDialog}
        {...props}
      />
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container.firstChild).not.toBeNull();
    });

    it('should render modal overlay', () => {
      const { container } = renderComponent();
      const overlay = container.querySelector('[class*="modalDialogOverlay"]');
      expect(overlay).not.toBeNull();
    });

    it('should render modal dialog', () => {
      const { container } = renderComponent();
      const dialog = container.querySelector('[class*="modalDialog"]');
      expect(dialog).not.toBeNull();
    });

    it('should display title', () => {
      renderComponent();
      expect(screen.getByText('Test Modal Title')).toHaveTextContent('Test Modal Title');
    });

    it('should render body content', () => {
      renderComponent();
      expect(screen.getByTestId('modal-body-content')).toHaveAttribute('data-testid', 'modal-body-content');
      expect(screen.getByText('Test body content')).toHaveTextContent('Test body content');
    });
  });

  describe('Cross Button', () => {
    it('should render cross button when showCrossButton is true', () => {
      const { container } = renderComponent({ showCrossButton: true });
      const crossButton = container.querySelector('[class*="modalCloseButton"]');
      expect(crossButton).not.toBeNull();
      expect(crossButton?.tagName).toBe('BUTTON');
    });

    it('should not render cross button when showCrossButton is false', () => {
      const { container } = renderComponent({ showCrossButton: false });
      const crossButton = container.querySelector('[class*="modalCloseButton"]');
      expect(crossButton).toBeNull();
    });

    it('should call closeDialog when cross button clicked', () => {
      const { container } = renderComponent();
      const crossButton = container.querySelector('[class*="modalCloseButton"]') as HTMLElement;

      fireEvent.click(crossButton);

      expect(mockCloseDialog).toHaveBeenCalledTimes(1);
    });

    it('should render cross icon', () => {
      renderComponent({ showCrossButton: true });
      expect(mockCrossIcon).toHaveBeenCalled();
    });
  });

  describe('Close Button', () => {
    it('should render close button when showCloseButton is true', () => {
      renderComponent({ showCloseButton: true });
      const closeButton = screen.getByText('OK');
      expect(closeButton).toHaveTextContent('OK');
    });

    it('should not render close button when showCloseButton is false', () => {
      renderComponent({ showCloseButton: false });
      const closeButton = screen.queryByText('OK');
      expect(closeButton).toBeNull();
    });

    it('should have automation id on close button', () => {
      const { container } = renderComponent({ showCloseButton: true });
      const closeButton = container.querySelector('[data-automationid="close"]');
      expect(closeButton).not.toBeNull();
      expect(closeButton?.getAttribute('data-automationid')).toBe('close');
    });

    it('should have id on close button', () => {
      renderComponent({ showCloseButton: true });
      const closeButton = document.getElementById('close');
      expect(closeButton).not.toBeNull();
      expect(closeButton?.id).toBe('close');
    });

    it('should call closeDialog when close button clicked', () => {
      renderComponent({ showCloseButton: true });
      const closeButton = screen.getByText('OK');

      fireEvent.click(closeButton);

      expect(mockCloseDialog).toHaveBeenCalledTimes(1);
    });

    it('should call GetTranslation for button text', () => {
      renderComponent({ showCloseButton: true });
      expect(mockGetTranslation).toHaveBeenCalledWith('text.ok');
    });
  });

  describe('useEffect Hook', () => {
    it('should send message on mount', () => {
      renderComponent();

      expect(mockSendMessageToParent).toHaveBeenCalledWith(
        { type: 'MODAL_DIALOG_LAUNCHED' },
        'test-event-link'
      );
    });

    it('should call GetPrimeEmitEventLinks', () => {
      renderComponent();
      expect(mockGetPrimeEmitEventLinks).toHaveBeenCalled();
    });

    it('should send message only once', () => {
      renderComponent();
      expect(mockSendMessageToParent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Modal Structure', () => {
    it('should have correct header structure', () => {
      const { container } = renderComponent();
      const header = container.querySelector('[class*="modalDialogHeader"]');
      expect(header).not.toBeNull();
    });

    it('should have correct body structure', () => {
      const { container } = renderComponent();
      const body = container.querySelector('[class*="modalBody"]');
      expect(body).not.toBeNull();
    });

    it('should have correct footer structure', () => {
      const { container } = renderComponent();
      const footer = container.querySelector('[class*="modalFooter"]');
      expect(footer).not.toBeNull();
    });

    it('should have correct content wrapper', () => {
      const { container } = renderComponent();
      const content = container.querySelector('[class*="modalDialogContent"]');
      expect(content).not.toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should have tabIndex -1 on overlay', () => {
      const { container } = renderComponent();
      const overlay = container.querySelector('[class*="modalDialogOverlay"]');
      expect(overlay?.getAttribute('tabIndex')).toBe('-1');
    });

    it('should have title in modal header', () => {
      const { container } = renderComponent({ title: 'Accessible Title' });
      const title = container.querySelector('[class*="modalTitle"]');
      expect(title?.textContent).toBe('Accessible Title');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty title', () => {
      const { container } = renderComponent({ title: '' });
      const title = container.querySelector('[class*="modalTitle"]');
      expect(title?.textContent).toBe('');
    });

    it('should handle very long title', () => {
      const longTitle = 'A'.repeat(200);
      renderComponent({ title: longTitle });
      expect(screen.getByText(longTitle)).toHaveTextContent(longTitle);
    });

    it('should handle complex body content', () => {
      const complexBody = (
        <div>
          <h1>Complex Header</h1>
          <p>Paragraph text</p>
          <button>Action Button</button>
        </div>
      );

      renderComponent({ body: complexBody });
      expect(screen.getByText('Complex Header')).toHaveTextContent('Complex Header');
      expect(screen.getByText('Paragraph text')).toHaveTextContent('Paragraph text');
      expect(screen.getByText('Action Button')).toHaveTextContent('Action Button');
    });

    it('should handle missing closeDialog function', () => {
      const { container } = renderComponent({ closeDialog: undefined });
      const crossButton = container.querySelector('[class*="modalCloseButton"]') as HTMLElement;

      fireEvent.click(crossButton);

      // Dialog overlay should still be present after click with no closeDialog handler
      expect(container.querySelector('[class*="modalDialogOverlay"]')).not.toBeNull();
    });

    it('should handle both buttons hidden', () => {
      const { container } = renderComponent({
        showCrossButton: false,
        showCloseButton: false,
      });

      expect(container.querySelector('[class*="modalDialogOverlay"]')).not.toBeNull();
      expect(screen.queryByText('OK')).toBeNull();
    });

    it('should handle both buttons shown', () => {
      renderComponent({
        showCrossButton: true,
        showCloseButton: true,
      });

      expect(screen.getByText('OK')).toHaveTextContent('OK');
    });

    it('should handle special characters in title', () => {
      renderComponent({ title: 'Test & <Title> "with" \'quotes\'' });
      expect(screen.getByText('Test & <Title> "with" \'quotes\'')).toHaveTextContent('Test & <Title> "with" \'quotes\'');
    });
  });

  describe('CSS Classes', () => {
    it('should apply modalFadeIn class', () => {
      const { container } = renderComponent();
      const overlay = container.querySelector('[class*="modalFadeIn"]');
      expect(overlay).not.toBeNull();
    });

    it('should apply modalPrimaryButton class to close button', () => {
      const { container } = renderComponent({ showCloseButton: true });
      const closeButton = container.querySelector('[class*="modalPrimaryButton"]');
      expect(closeButton).not.toBeNull();
      expect(closeButton?.tagName).toBe('BUTTON');
    });
  });

  describe('Multiple Renders', () => {
    it('should not call SendMessageToParent multiple times on rerender', () => {
      const { rerender } = renderComponent();

      expect(mockSendMessageToParent).toHaveBeenCalledTimes(1);

      rerender(
        <AlmModalDialog
          title="Updated Title"
          showCrossButton={true}
          showCloseButton={true}
          body={mockBody}
          closeDialog={mockCloseDialog}
        />
      );

      // Should still be called only once (useEffect with empty deps)
      expect(mockSendMessageToParent).toHaveBeenCalledTimes(1);
    });

    it('should update title on rerender', () => {
      const { rerender } = renderComponent({ title: 'Original Title' });
      expect(screen.getByText('Original Title')).toHaveTextContent('Original Title');

      rerender(
        <AlmModalDialog
          title="Updated Title"
          showCrossButton={true}
          showCloseButton={true}
          body={mockBody}
          closeDialog={mockCloseDialog}
        />
      );

      expect(screen.getByText('Updated Title')).toHaveTextContent('Updated Title');
      expect(screen.queryByText('Original Title')).toBeNull();
    });
  });

});
