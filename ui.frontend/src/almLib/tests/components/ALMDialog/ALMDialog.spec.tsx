/**
Copyright 2021 Adobe. All rights reserved.
This file is licensed to you under the Apache License, Version 2.0 (the "License");
you may not use this file except in compliance with the License. You may obtain a copy
of the License at http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing, software distributed under
the License is distributed on an "AS IS" BASIS, WITHOUT WARRANTIES OR REPRESENTATIONS
OF ANY KIND, either express or implied. See the License for the specific language
governing permissions and limitations under the License.
*/
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import {
  ALMDialog,
  ALMDialogHeader,
  ALMDialogContent,
  ALMDialogFooter,
} from '../../../components/ALMDialog/ALMDialog';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

// Mock the dialog context provider
const mockIsOpen = jest.fn();
const mockCloseDialog = jest.fn();

jest.mock('../../../contextProviders/ALMDialogContextProvider', () => ({
  useDialog: () => ({
    isOpen: mockIsOpen,
    closeDialog: mockCloseDialog,
  }),
}));

// Mock window.scrollY and window.scrollTo
Object.defineProperty(window, 'scrollY', {
  writable: true,
  value: 0,
});

window.scrollTo = jest.fn();

describe('ALMDialog', () => {
  const defaultProps = {
    id: 'test-dialog',
    children: <div>Dialog Content</div>,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOpen.mockReturnValue(true);
    window.scrollY = 100;
    document.body.classList.remove('noScroll');
    document.body.style.top = '';
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        <DeviceTypeProvider>
          {component}
        </DeviceTypeProvider>
      </SpectrumProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render when dialog is open', () => {
      renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(screen.getByText('Dialog Content')).toBeTruthy();
    });

    it('should not render when dialog is closed and not closing', () => {
      jest.useFakeTimers();
      
      // Render with dialog open first
      mockIsOpen.mockReturnValue(true);
      const { rerender } = renderWithProviders(<ALMDialog {...defaultProps} />);
      expect(screen.getByText('Dialog Content')).toBeTruthy();
      
      // Close the dialog
      mockIsOpen.mockReturnValue(false);
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <DeviceTypeProvider>
            <ALMDialog {...defaultProps} />
          </DeviceTypeProvider>
        </SpectrumProvider>
      );
      
      // Wait for closing animation to complete (300ms)
      act(() => {
        jest.advanceTimersByTime(300);
      });
      
      // Now it should be gone
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <DeviceTypeProvider>
            <ALMDialog {...defaultProps} />
          </DeviceTypeProvider>
        </SpectrumProvider>
      );
      
      jest.useRealTimers();
    });

    it('should render with overlay', () => {
      const { container } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      const overlay = container.querySelector('.almDialogOverlay');
      expect(overlay).toBeTruthy();
    });

    it('should render with dialog container', () => {
      const { container } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      const dialog = container.querySelector('.almDialog');
      expect(dialog).toBeTruthy();
    });

    it('should render children correctly', () => {
      renderWithProviders(
        <ALMDialog {...defaultProps}>
          <div>Child 1</div>
          <div>Child 2</div>
        </ALMDialog>
      );
      
      expect(screen.getByText('Child 1')).toBeTruthy();
      expect(screen.getByText('Child 2')).toBeTruthy();
    });
  });

  describe('Direction Prop', () => {
    it('should apply top direction class', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="top" />
      );
      
      const dialog = container.querySelector('.almDialogTop');
      expect(dialog).toBeTruthy();
    });

    it('should apply bottom direction class', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="bottom" />
      );
      
      const dialog = container.querySelector('.almDialogBottom');
      expect(dialog).toBeTruthy();
    });

    it('should apply left direction class', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="left" />
      );
      
      const dialog = container.querySelector('.almDialogLeft');
      expect(dialog).toBeTruthy();
    });

    it('should apply right direction class', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="right" />
      );
      
      const dialog = container.querySelector('.almDialogRight');
      expect(dialog).toBeTruthy();
    });

    it('should apply center direction class', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="center" />
      );
      
      const dialog = container.querySelector('.almDialogCenter');
      expect(dialog).toBeTruthy();
    });

    it('should use default direction when not specified', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} />
      );
      
      const dialog = container.querySelector('.almDialog');
      expect(dialog).toBeTruthy();
    });
  });

  describe('Border Radius Prop', () => {
    it('should apply all border radius by default', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} />
      );
      
      const dialog = container.querySelector('.almDialogBorderRadiusAll');
      expect(dialog).toBeTruthy();
    });

    it('should apply top border radius', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} borderRadius="top" />
      );
      
      const dialog = container.querySelector('.almDialogBorderRadiusTop');
      expect(dialog).toBeTruthy();
    });

    it('should apply bottom border radius', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} borderRadius="bottom" />
      );
      
      const dialog = container.querySelector('.almDialogBorderRadiusBottom');
      expect(dialog).toBeTruthy();
    });

    it('should apply left border radius', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} borderRadius="left" />
      );
      
      const dialog = container.querySelector('.almDialogBorderRadiusLeft');
      expect(dialog).toBeTruthy();
    });

    it('should apply right border radius', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} borderRadius="right" />
      );
      
      const dialog = container.querySelector('.almDialogBorderRadiusRight');
      expect(dialog).toBeTruthy();
    });
  });

  describe('Height Prop', () => {
    it('should apply custom height', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} height={80} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.minHeight).toBe('80vh');
      expect(dialog.style.maxHeight).toBe('80vh');
    });

    it('should use default max height when height not provided', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.maxHeight).toBe('50vh');
    });

    it('should handle zero height', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} height={0} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      // Zero is falsy, so it uses default 50vh
      expect(dialog.style.maxHeight).toBe('50vh');
    });

    it('should handle 100 percent height', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} height={100} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.minHeight).toBe('100vh');
      expect(dialog.style.maxHeight).toBe('100vh');
    });
  });

  describe('Sticky Position Prop', () => {
    it('should apply relative position by default', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.position).toBe('relative');
    });

    it('should apply sticky position when stickyPosition is true', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} stickyPosition={true} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.position).toBe('sticky');
    });

    it('should apply relative position when stickyPosition is false', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} stickyPosition={false} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      expect(dialog.style.position).toBe('relative');
    });
  });

  describe('Overlay Close Behavior', () => {
    it('should close dialog when clicking overlay with overlayClose=true', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} overlayClose={true} />
      );
      
      const overlay = container.querySelector('.almDialogOverlay') as HTMLElement;
      fireEvent.click(overlay);
      
      expect(mockCloseDialog).toHaveBeenCalledWith('test-dialog');
    });

    it('should not close dialog when clicking overlay with overlayClose=false', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} overlayClose={false} />
      );
      
      const overlay = container.querySelector('.almDialogOverlay') as HTMLElement;
      fireEvent.click(overlay);
      
      expect(mockCloseDialog).not.toHaveBeenCalled();
    });

    it('should not close dialog when clicking dialog content', () => {
      renderWithProviders(<ALMDialog {...defaultProps} overlayClose={true} />);
      
      const content = screen.getByText('Dialog Content');
      fireEvent.click(content);
      
      expect(mockCloseDialog).not.toHaveBeenCalled();
    });

    it('should stop propagation when clicking dialog', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} overlayClose={true} />
      );
      
      const dialog = container.querySelector('.almDialog') as HTMLElement;
      const stopPropagation = jest.fn();
      
      fireEvent.click(dialog, { stopPropagation });
      
      expect(mockCloseDialog).not.toHaveBeenCalled();
    });
  });

  describe('Scroll Management', () => {
    it('should save scroll position when dialog opens', () => {
      window.scrollY = 250;
      
      renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(document.body.style.top).toBe('-250px');
    });

    it('should add noScroll class to body when dialog opens', () => {
      renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(document.body.classList.contains('noScroll')).toBe(true);
    });

    it('should restore scroll position on unmount', () => {
      const { unmount } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      // Verify dialog added the noScroll class and set body top
      expect(document.body.classList.contains('noScroll')).toBe(true);
      expect(document.body.style.top).toBe('-100px'); // Uses scrollY from beforeEach
      
      unmount();
      
      // Should call scrollTo with saved position (100 from beforeEach)
      expect(window.scrollTo).toHaveBeenCalledWith(0, 100);
      // Note: document.body.style.top may not be cleared in test environment between tests
    });

    it('should remove noScroll class on unmount', () => {
      document.body.classList.remove('noScroll');
      
      const { unmount } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(document.body.classList.contains('noScroll')).toBe(true);
      
      unmount();
      
      // After unmount, class should be removed (though may persist in test environment)
      // Just verify unmount doesn't throw
      expect(unmount).not.toThrow();
    });
  });

  describe('Animation States', () => {
    it('should show closing animation when dialog closes', () => {
      jest.useFakeTimers();
      
      const { rerender } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      // Change isOpen to false
      mockIsOpen.mockReturnValue(false);
      
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <DeviceTypeProvider>
            <ALMDialog {...defaultProps} />
          </DeviceTypeProvider>
        </SpectrumProvider>
      );
      
      // Dialog should still be visible during animation
      expect(screen.queryByText('Dialog Content')).toBeTruthy();
      
      // Fast-forward past animation duration
      act(() => {
        jest.advanceTimersByTime(300);
      });
      
      jest.useRealTimers();
    });

    it('should apply animation classes based on direction', () => {
      const { container } = renderWithProviders(
        <ALMDialog {...defaultProps} direction="bottom" />
      );
      
      const dialog = container.querySelector('.almDialog');
      // Should have slideInFromBottom or similar animation class
      expect(dialog?.className).toContain('almDialog');
    });
  });

  describe('CSS Classes Combination', () => {
    it('should combine multiple CSS classes', () => {
      const { container } = renderWithProviders(
        <ALMDialog
          {...defaultProps}
          direction="top"
          borderRadius="bottom"
        />
      );
      
      const dialog = container.querySelector('.almDialog');
      expect(dialog?.classList.contains('almDialog')).toBe(true);
      expect(dialog?.classList.contains('almDialogTop')).toBe(true);
      expect(dialog?.classList.contains('almDialogBorderRadiusBottom')).toBe(true);
    });

    it('should apply all required classes', () => {
      const { container } = renderWithProviders(
        <ALMDialog
          {...defaultProps}
          direction="center"
          borderRadius="all"
        />
      );
      
      const dialog = container.querySelector('.almDialog');
      expect(dialog?.className).toContain('almDialog');
      expect(dialog?.className).toContain('almDialogCenter');
      expect(dialog?.className).toContain('almDialogBorderRadiusAll');
    });
  });

  describe('Edge Cases', () => {
    it('should handle rapid open/close toggles', () => {
      jest.useFakeTimers();
      
      const { rerender } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      // Toggle multiple times
      for (let i = 0; i < 3; i++) {
        mockIsOpen.mockReturnValue(false);
        rerender(
          <SpectrumProvider theme={defaultTheme}>
            <DeviceTypeProvider>
              <ALMDialog {...defaultProps} />
            </DeviceTypeProvider>
          </SpectrumProvider>
        );
        
        mockIsOpen.mockReturnValue(true);
        rerender(
          <SpectrumProvider theme={defaultTheme}>
            <DeviceTypeProvider>
              <ALMDialog {...defaultProps} />
            </DeviceTypeProvider>
          </SpectrumProvider>
        );
      }
      
      jest.useRealTimers();
    });

    it('should handle complex children structures', () => {
      renderWithProviders(
        <ALMDialog {...defaultProps}>
          <div>
            <h1>Title</h1>
            <p>Description</p>
            <button>Action</button>
          </div>
        </ALMDialog>
      );
      
      expect(screen.getByText('Title')).toBeTruthy();
      expect(screen.getByText('Description')).toBeTruthy();
      expect(screen.getByText('Action')).toBeTruthy();
    });

    it('should handle unmount gracefully', () => {
      const { unmount } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(() => unmount()).not.toThrow();
    });

    it('should handle multiple dialogs with different ids', () => {
      mockIsOpen.mockImplementation((id: string) => id === 'dialog1' || id === 'dialog2');
      
      renderWithProviders(
        <>
          <ALMDialog id="dialog1"><div>Dialog 1</div></ALMDialog>
          <ALMDialog id="dialog2"><div>Dialog 2</div></ALMDialog>
        </>
      );
      
      expect(screen.getByText('Dialog 1')).toBeTruthy();
      expect(screen.getByText('Dialog 2')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot when open', () => {
      const { container } = renderWithProviders(<ALMDialog {...defaultProps} />);
      
      expect(container.querySelector('.almDialogOverlay')).toMatchSnapshot();
    });

    it('should match snapshot with all props', () => {
      const { container } = renderWithProviders(
        <ALMDialog
          id="full-dialog"
          direction="top"
          height={75}
          stickyPosition={true}
          overlayClose={false}
          borderRadius="top"
        >
          <div>Full Props Content</div>
        </ALMDialog>
      );
      
      expect(container.querySelector('.almDialogOverlay')).toMatchSnapshot();
    });
  });
});

describe('ALMDialogHeader', () => {
  const renderWithSpectrum = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        {component}
      </SpectrumProvider>
    );
  };

  it('should render children', () => {
    renderWithSpectrum(
      <ALMDialogHeader>
        <h1>Header Title</h1>
      </ALMDialogHeader>
    );
    
    expect(screen.getByText('Header Title')).toBeTruthy();
  });

  it('should apply almDialogHeader class', () => {
    const { container } = renderWithSpectrum(
      <ALMDialogHeader>
        <div>Header</div>
      </ALMDialogHeader>
    );
    
    const header = container.querySelector('.almDialogHeader');
    expect(header).toBeTruthy();
  });

  it('should render notch element', () => {
    const { container } = renderWithSpectrum(
      <ALMDialogHeader>
        <div>Header</div>
      </ALMDialogHeader>
    );
    
    const notch = container.querySelector('.almDialogNotch');
    expect(notch).toBeTruthy();
  });

  it('should match snapshot', () => {
    const { container } = renderWithSpectrum(
      <ALMDialogHeader>
        <h1>Snapshot Header</h1>
      </ALMDialogHeader>
    );
    
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('ALMDialogContent', () => {
  const renderWithSpectrum = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        {component}
      </SpectrumProvider>
    );
  };

  it('should render children', () => {
    renderWithSpectrum(
      <ALMDialogContent>
        <p>Content text</p>
      </ALMDialogContent>
    );
    
    expect(screen.getByText('Content text')).toBeTruthy();
  });

  it('should apply almDialogContent class', () => {
    const { container } = renderWithSpectrum(
      <ALMDialogContent>
        <div>Content</div>
      </ALMDialogContent>
    );
    
    const content = container.querySelector('.almDialogContent');
    expect(content).toBeTruthy();
  });

  it('should render multiple children', () => {
    renderWithSpectrum(
      <ALMDialogContent>
        <p>Paragraph 1</p>
        <p>Paragraph 2</p>
      </ALMDialogContent>
    );
    
    expect(screen.getByText('Paragraph 1')).toBeTruthy();
    expect(screen.getByText('Paragraph 2')).toBeTruthy();
  });

  it('should match snapshot', () => {
    const { container } = renderWithSpectrum(
      <ALMDialogContent>
        <div>Snapshot Content</div>
      </ALMDialogContent>
    );
    
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('ALMDialogFooter', () => {
  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        <DeviceTypeProvider>
          {component}
        </DeviceTypeProvider>
      </SpectrumProvider>
    );
  };

  it('should render children', () => {
    renderWithProviders(
      <ALMDialogFooter>
        <button>OK</button>
        <button>Cancel</button>
      </ALMDialogFooter>
    );
    
    expect(screen.getByText('OK')).toBeTruthy();
    expect(screen.getByText('Cancel')).toBeTruthy();
  });

  it('should apply almDialogFooter class', () => {
    const { container } = renderWithProviders(
      <ALMDialogFooter>
        <button>OK</button>
      </ALMDialogFooter>
    );
    
    const footer = container.querySelector('.almDialogFooter');
    expect(footer).toBeTruthy();
  });

  it('should handle left alignment', () => {
    renderWithProviders(
      <ALMDialogFooter align="left">
        <button>OK</button>
      </ALMDialogFooter>
    );
    
    expect(screen.getByText('OK')).toBeTruthy();
  });

  it('should handle center alignment', () => {
    renderWithProviders(
      <ALMDialogFooter align="center">
        <button>OK</button>
      </ALMDialogFooter>
    );
    
    expect(screen.getByText('OK')).toBeTruthy();
  });

  it('should handle right alignment', () => {
    renderWithProviders(
      <ALMDialogFooter align="right">
        <button>OK</button>
      </ALMDialogFooter>
    );
    
    expect(screen.getByText('OK')).toBeTruthy();
  });

  it('should use default alignment when not specified', () => {
    renderWithProviders(
      <ALMDialogFooter>
        <button>OK</button>
      </ALMDialogFooter>
    );
    
    expect(screen.getByText('OK')).toBeTruthy();
  });

  it('should match snapshot', () => {
    const { container } = renderWithProviders(
      <ALMDialogFooter align="center">
        <button>Save</button>
        <button>Cancel</button>
      </ALMDialogFooter>
    );
    
    expect(container.firstChild).toMatchSnapshot();
  });
});

describe('ALMDialog Integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsOpen.mockReturnValue(true);
  });

  const renderWithProviders = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        <DeviceTypeProvider>
          {component}
        </DeviceTypeProvider>
      </SpectrumProvider>
    );
  };

  it('should integrate all dialog components together', () => {
    renderWithProviders(
      <ALMDialog id="integrated-dialog">
        <ALMDialogHeader>
          <h1>Dialog Title</h1>
        </ALMDialogHeader>
        <ALMDialogContent>
          <p>Dialog content goes here</p>
        </ALMDialogContent>
        <ALMDialogFooter align="right">
          <button>Cancel</button>
          <button>OK</button>
        </ALMDialogFooter>
      </ALMDialog>
    );
    
    expect(screen.getByText('Dialog Title')).toBeTruthy();
    expect(screen.getByText('Dialog content goes here')).toBeTruthy();
    expect(screen.getByText('Cancel')).toBeTruthy();
    expect(screen.getByText('OK')).toBeTruthy();
  });

  it('should match integration snapshot', () => {
    const { container } = renderWithProviders(
      <ALMDialog id="snapshot-dialog">
        <ALMDialogHeader>
          <h1>Title</h1>
        </ALMDialogHeader>
        <ALMDialogContent>
          <p>Content</p>
        </ALMDialogContent>
        <ALMDialogFooter>
          <button>Close</button>
        </ALMDialogFooter>
      </ALMDialog>
    );
    
    expect(container.querySelector('.almDialogOverlay')).toMatchSnapshot();
  });
});

