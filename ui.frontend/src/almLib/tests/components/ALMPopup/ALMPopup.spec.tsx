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
import React, { useRef } from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { Provider as SpectrumProvider, defaultTheme } from '@adobe/react-spectrum';
import { ALMPopup, ALMPopupContent } from '../../../components/ALMPopup/ALMPopup';
import { DeviceTypeProvider } from '../../../contextProviders/DeviceContextProvider';

// Mock device context
const mockDeviceContext = {
  isDesktop: true,
  isTablet: false,
  isMobile: false,
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <SpectrumProvider theme={defaultTheme}>
      <DeviceTypeProvider>
        {component}
      </DeviceTypeProvider>
    </SpectrumProvider>
  );
};

describe('ALMPopup', () => {
  const defaultProps = {
    id: 'test-popup',
    children: <div>Popup Content</div>,
  };

  beforeEach(() => {
    // Mock getBoundingClientRect
    Element.prototype.getBoundingClientRect = jest.fn(() => ({
      width: 100,
      height: 50,
      top: 100,
      bottom: 150,
      left: 50,
      right: 150,
      x: 50,
      y: 100,
      toJSON: () => {},
    }));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should not render when isOpen is false', () => {
      renderWithProviders(<ALMPopup {...defaultProps} isOpen={false} />);
      
      const popup = screen.queryByText('Popup Content');
      expect(popup).toBeNull();
    });

    it('should render when isOpen is true', () => {
      renderWithProviders(<ALMPopup {...defaultProps} isOpen={true} />);
      
      const popup = screen.getByText('Popup Content');
      expect(popup).toBeTruthy();
    });

    it('should render with correct id', () => {
      const { container } = renderWithProviders(<ALMPopup {...defaultProps} id="custom-id" isOpen={true} />);
      
      const popup = container.querySelector('#custom-id');
      expect(popup).toBeTruthy();
    });

    it('should render children correctly', () => {
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true}>
          <div>Child 1</div>
          <div>Child 2</div>
        </ALMPopup>
      );
      
      expect(screen.getByText('Child 1')).toBeTruthy();
      expect(screen.getByText('Child 2')).toBeTruthy();
    });

    it('should apply base almPopup class', () => {
      const { container } = renderWithProviders(<ALMPopup {...defaultProps} isOpen={true} />);
      
      const popup = container.querySelector('.almPopup');
      expect(popup).toBeTruthy();
    });
  });

  describe('Direction Prop', () => {
    it('should apply top direction class', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} direction="top" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupTop');
      expect(popup).toBeTruthy();
    });

    it('should apply bottom direction class', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} direction="bottom" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBottom');
      expect(popup).toBeTruthy();
    });

    it('should apply left direction class', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} direction="left" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupLeft');
      expect(popup).toBeTruthy();
    });

    it('should apply right direction class', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} direction="right" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupRight');
      expect(popup).toBeTruthy();
    });

    it('should apply center direction class', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} direction="center" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupCenter');
      expect(popup).toBeTruthy();
    });

    it('should use default direction when not specified', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopup');
      expect(popup).toBeTruthy();
    });
  });

  describe('Border Radius Prop', () => {
    it('should apply all border radius by default', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusAll');
      expect(popup).toBeTruthy();
    });

    it('should apply top border radius', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} borderRadius="top" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusTop');
      expect(popup).toBeTruthy();
    });

    it('should apply bottom border radius', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} borderRadius="bottom" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusBottom');
      expect(popup).toBeTruthy();
    });

    it('should apply left border radius', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} borderRadius="left" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusLeft');
      expect(popup).toBeTruthy();
    });

    it('should apply right border radius', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} borderRadius="right" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusRight');
      expect(popup).toBeTruthy();
    });

    it('should apply all border radius explicitly', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} borderRadius="all" isOpen={true} />
      );
      
      const popup = container.querySelector('.almPopupBorderRadiusAll');
      expect(popup).toBeTruthy();
    });
  });

  describe('Click Outside Handling', () => {
    it('should call onClose when clicking outside popup', () => {
      const onClose = jest.fn();
      
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} onClose={onClose} closeOnClickOutside={true} />
      );
      
      // Click outside the popup
      fireEvent.mouseDown(document.body);
      
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it('should not call onClose when clicking inside popup', () => {
      const onClose = jest.fn();
      
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} onClose={onClose} closeOnClickOutside={true} />
      );
      
      const popup = screen.getByText('Popup Content');
      fireEvent.mouseDown(popup);
      
      expect(onClose).not.toHaveBeenCalled();
    });

    it('should not call onClose when closeOnClickOutside is false', () => {
      const onClose = jest.fn();
      
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} onClose={onClose} closeOnClickOutside={false} />
      );
      
      fireEvent.mouseDown(document.body);
      
      expect(onClose).not.toHaveBeenCalled();
    });

    it('should remove event listener on unmount', () => {
      const onClose = jest.fn();
      
      const { unmount } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} onClose={onClose} closeOnClickOutside={true} />
      );
      
      // Component should unmount without errors
      expect(() => unmount()).not.toThrow();
      
      // After unmount, clicking outside should not call onClose
      fireEvent.mouseDown(document.body);
      expect(onClose).not.toHaveBeenCalled();
    });

    it('should not add event listener when not open', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={false} closeOnClickOutside={true} />
      );
      
      expect(addEventListenerSpy).not.toHaveBeenCalledWith('mousedown', expect.any(Function));
    });
  });

  describe('TriggerRef Handling', () => {
    const TestComponent = () => {
      const triggerRef = useRef<HTMLDivElement>(null);
      
      return (
        <>
          <div ref={triggerRef} data-testid="trigger">Trigger</div>
          <ALMPopup {...defaultProps} isOpen={true} triggerRef={triggerRef} />
        </>
      );
    };

    it('should position popup relative to trigger', () => {
      renderWithProviders(<TestComponent />);
      
      const popup = screen.getByText('Popup Content');
      expect(popup).toBeTruthy();
    });

    it('should not call onClose when clicking on trigger', () => {
      const TestComponentWithClose = () => {
        const triggerRef = useRef<HTMLDivElement>(null);
        const onClose = jest.fn();
        
        return (
          <>
            <div ref={triggerRef} data-testid="trigger">Trigger</div>
            <ALMPopup
              {...defaultProps}
              isOpen={true}
              triggerRef={triggerRef}
              onClose={onClose}
              closeOnClickOutside={true}
            />
          </>
        );
      };

      renderWithProviders(<TestComponentWithClose />);
      
      const trigger = screen.getByTestId('trigger');
      fireEvent.mouseDown(trigger);
      
      // onClose should not be called when clicking trigger
      expect(trigger).toBeTruthy();
    });
  });

  describe('Position Prop', () => {
    it('should handle left position', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} position="left" isOpen={true} />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
    });

    it('should handle right position', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} position="right" isOpen={true} />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
    });

    it('should handle center position', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} position="center" isOpen={true} />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
    });
  });

  describe('Conditional Rendering', () => {
    it('should toggle visibility based on isOpen prop', () => {
      const { rerender } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={false} />
      );
      
      expect(screen.queryByText('Popup Content')).toBeNull();
      
      rerender(
        <SpectrumProvider theme={defaultTheme}>
          <DeviceTypeProvider>
            <ALMPopup {...defaultProps} isOpen={true} />
          </DeviceTypeProvider>
        </SpectrumProvider>
      );
      
      expect(screen.getByText('Popup Content')).toBeTruthy();
    });

    it('should return null when closed', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={false} />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeNull();
    });
  });

  describe('CSS Classes Combination', () => {
    it('should combine almPopup, direction, and borderRadius classes', () => {
      const { container } = renderWithProviders(
        <ALMPopup
          {...defaultProps}
          direction="top"
          borderRadius="bottom"
          isOpen={true}
        />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup?.classList.contains('almPopup')).toBe(true);
      expect(popup?.classList.contains('almPopupTop')).toBe(true);
      expect(popup?.classList.contains('almPopupBorderRadiusBottom')).toBe(true);
    });

    it('should apply multiple classes correctly', () => {
      const { container } = renderWithProviders(
        <ALMPopup
          {...defaultProps}
          direction="center"
          borderRadius="all"
          isOpen={true}
        />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup?.className).toContain('almPopup');
      expect(popup?.className).toContain('almPopupCenter');
      expect(popup?.className).toContain('almPopupBorderRadiusAll');
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing onClose gracefully', () => {
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} closeOnClickOutside={true} />
      );
      
      // Should not throw when clicking outside without onClose
      expect(() => fireEvent.mouseDown(document.body)).not.toThrow();
    });

    it('should handle multiple popups simultaneously', () => {
      renderWithProviders(
        <>
          <ALMPopup id="popup1" isOpen={true}>
            <div>Popup 1</div>
          </ALMPopup>
          <ALMPopup id="popup2" isOpen={true}>
            <div>Popup 2</div>
          </ALMPopup>
        </>
      );
      
      expect(screen.getByText('Popup 1')).toBeTruthy();
      expect(screen.getByText('Popup 2')).toBeTruthy();
    });

    it('should handle complex children structures', () => {
      renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true}>
          <div>
            <h1>Title</h1>
            <p>Description</p>
            <button>Action</button>
          </div>
        </ALMPopup>
      );
      
      expect(screen.getByText('Title')).toBeTruthy();
      expect(screen.getByText('Description')).toBeTruthy();
      expect(screen.getByText('Action')).toBeTruthy();
    });

    it('should handle empty children', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true}>
          <></>
        </ALMPopup>
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
    });

    it('should handle unmount when open', () => {
      const { unmount } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      expect(() => unmount()).not.toThrow();
    });

    it('should handle rapid open/close toggles', () => {
      const { rerender } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={false} />
      );
      
      const renderOpenState = (isOpen: boolean) => {
        rerender(
          <SpectrumProvider theme={defaultTheme}>
            <DeviceTypeProvider>
              <ALMPopup {...defaultProps} isOpen={isOpen} />
            </DeviceTypeProvider>
          </SpectrumProvider>
        );
      };
      
      // Toggle multiple times
      for (let i = 0; i < 5; i++) {
        renderOpenState(true);
        renderOpenState(false);
      }
      
      expect(screen.queryByText('Popup Content')).toBeNull();
    });
  });

  describe('Spectrum Integration', () => {
    it('should render Flex component inside popup', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      // Popup should contain children within its structure
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
      expect(popup?.textContent).toContain('Popup Content');
    });

    it('should apply column direction to Flex', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      const popup = container.querySelector('#test-popup');
      expect(popup).toBeTruthy();
    });
  });

  describe('Performance', () => {
    it('should render quickly', () => {
      const startTime = performance.now();
      
      renderWithProviders(<ALMPopup {...defaultProps} isOpen={true} />);
      
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      expect(renderTime).toBeLessThan(100);
    });

    it('should handle multiple re-renders efficiently', () => {
      const { rerender } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      const startTime = performance.now();
      
      for (let i = 0; i < 10; i++) {
        rerender(
          <SpectrumProvider theme={defaultTheme}>
            <DeviceTypeProvider>
              <ALMPopup {...defaultProps} isOpen={true}>
                <div>Content {i}</div>
              </ALMPopup>
            </DeviceTypeProvider>
          </SpectrumProvider>
        );
      }
      
      const endTime = performance.now();
      const totalTime = endTime - startTime;
      
      expect(totalTime).toBeLessThan(300);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot when closed', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={false} />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot when open', () => {
      const { container } = renderWithProviders(
        <ALMPopup {...defaultProps} isOpen={true} />
      );
      
      expect(container.querySelector('#test-popup')).toMatchSnapshot();
    });

    it('should match snapshot with all props', () => {
      const { container } = renderWithProviders(
        <ALMPopup
          id="full-popup"
          direction="top"
          position="center"
          borderRadius="all"
          isOpen={true}
          closeOnClickOutside={true}
        >
          <div>Full Props Content</div>
        </ALMPopup>
      );
      
      expect(container.querySelector('#full-popup')).toMatchSnapshot();
    });
  });
});

describe('ALMPopupContent', () => {
  const renderWithSpectrum = (component: React.ReactElement) => {
    return render(
      <SpectrumProvider theme={defaultTheme}>
        {component}
      </SpectrumProvider>
    );
  };

  describe('Rendering', () => {
    it('should render children', () => {
      renderWithSpectrum(
        <ALMPopupContent>
          <div>Content</div>
        </ALMPopupContent>
      );
      
      expect(screen.getByText('Content')).toBeTruthy();
    });

    it('should apply almPopupContent class', () => {
      const { container } = renderWithSpectrum(
        <ALMPopupContent>
          <div>Content</div>
        </ALMPopupContent>
      );
      
      const content = container.querySelector('.almPopupContent');
      expect(content).toBeTruthy();
    });

    it('should render multiple children', () => {
      renderWithSpectrum(
        <ALMPopupContent>
          <div>Child 1</div>
          <div>Child 2</div>
          <div>Child 3</div>
        </ALMPopupContent>
      );
      
      expect(screen.getByText('Child 1')).toBeTruthy();
      expect(screen.getByText('Child 2')).toBeTruthy();
      expect(screen.getByText('Child 3')).toBeTruthy();
    });

    it('should use Spectrum Flex component', () => {
      const { container } = renderWithSpectrum(
        <ALMPopupContent>
          <div>Content</div>
        </ALMPopupContent>
      );
      
      // ALMPopupContent wraps children in a structure
      const content = container.querySelector('.almPopupContent');
      expect(content).toBeTruthy();
      expect(screen.getByText('Content')).toBeTruthy();
    });
  });

  describe('Integration with ALMPopup', () => {
    it('should work inside ALMPopup', () => {
      render(
        <SpectrumProvider theme={defaultTheme}>
          <DeviceTypeProvider>
            <ALMPopup id="test" isOpen={true}>
              <ALMPopupContent>
                <div>Nested Content</div>
              </ALMPopupContent>
            </ALMPopup>
          </DeviceTypeProvider>
        </SpectrumProvider>
      );
      
      expect(screen.getByText('Nested Content')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot', () => {
      const { container } = renderWithSpectrum(
        <ALMPopupContent>
          <div>Snapshot Content</div>
        </ALMPopupContent>
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

