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
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMSessionAnalysisLink from '../../../almLib/components/Common/ALMSessionAnalysisLink/ALMSessionAnalysisLink';

// ─── Mocks ───────────────────────────────────────────────────────────────────

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => key,
}));

jest.mock('../../../almLib/utils/icons/SessionAnalysisArrowIcon', () => ({
  SESSION_ANALYSIS_ARROW_ICON: (props: any) => (
    <svg data-testid="session-analysis-arrow-icon" aria-hidden={props['aria-hidden']} />
  ),
}));

const mockPopupOnCloseCalls: Array<() => void> = [];

jest.mock('../../../almLib/components/Common/ALMViewAnalysisPopup', () => ({
  ALMViewAnalysisPopup: (props: any) => {
    mockPopupOnCloseCalls.push(props.onClose);
    return (
      <div
        data-testid="view-analysis-popup"
        data-is-open={String(props.isOpen)}
        data-url={props.url}
        data-heading={props.heading}
      >
        <button data-testid="mock-popup-close" onClick={props.onClose}>
          mock-close
        </button>
      </div>
    );
  },
}));

// ─── Fixtures ────────────────────────────────────────────────────────────────

const defaultProps = {
  analysisLaunchUrl: 'https://example.com/analysis/abc',
  heading: 'Test Job Aid',
};

const renderComponent = (props: any = {}) =>
  render(<ALMSessionAnalysisLink {...defaultProps} {...props} />);

// ─── Tests ───────────────────────────────────────────────────────────────────

describe('ALMSessionAnalysisLink', () => {
  beforeEach(() => {
    mockPopupOnCloseCalls.length = 0;
  });

  describe('Rendering', () => {
    it('rendersTranslatedLabelAndArrowIcon', () => {
      renderComponent();
      expect(screen.getByText('alm.session.analysis')).toBeInTheDocument();
      expect(screen.getByTestId('session-analysis-arrow-icon')).toBeInTheDocument();
    });

    it('appliesCustomClassNameAlongsideDefaultOne', () => {
      renderComponent({ className: 'extra-class' });
      const button = screen.getByRole('button', { name: /alm.session.analysis/ });
      expect(button.className).toContain('extra-class');
    });

    it('popupStartsClosed', () => {
      renderComponent();
      expect(screen.getByTestId('view-analysis-popup').getAttribute('data-is-open')).toBe(
        'false'
      );
    });

    it('passesAnalysisLaunchUrlAndHeadingThroughToPopup', () => {
      renderComponent({
        analysisLaunchUrl: 'https://example.com/analysis/xyz',
        heading: 'Custom Heading',
      });
      const popup = screen.getByTestId('view-analysis-popup');
      expect(popup.getAttribute('data-url')).toBe('https://example.com/analysis/xyz');
      expect(popup.getAttribute('data-heading')).toBe('Custom Heading');
    });
  });

  describe('Open / Close behavior', () => {
    it('clickingButton_opensPopup', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /alm.session.analysis/ }));
      expect(screen.getByTestId('view-analysis-popup').getAttribute('data-is-open')).toBe('true');
    });

    it('closingPopup_closesPopupAgain', () => {
      renderComponent();
      fireEvent.click(screen.getByRole('button', { name: /alm.session.analysis/ }));
      expect(screen.getByTestId('view-analysis-popup').getAttribute('data-is-open')).toBe('true');

      fireEvent.click(screen.getByTestId('mock-popup-close'));
      expect(screen.getByTestId('view-analysis-popup').getAttribute('data-is-open')).toBe(
        'false'
      );
    });
  });

  describe('Event propagation (ancestor click handlers should not fire)', () => {
    it('clickingButton_doesNotBubbleToAncestorOnClick', () => {
      const ancestorClickHandler = jest.fn();
      render(
        <div onClick={ancestorClickHandler}>
          <ALMSessionAnalysisLink {...defaultProps} />
        </div>
      );

      fireEvent.click(screen.getByRole('button', { name: /alm.session.analysis/ }));

      expect(ancestorClickHandler).not.toHaveBeenCalled();
    });

    it('keyDownOnButton_doesNotBubbleToAncestorOnKeyDown', () => {
      const ancestorKeyDownHandler = jest.fn();
      render(
        <div onKeyDown={ancestorKeyDownHandler}>
          <ALMSessionAnalysisLink {...defaultProps} />
        </div>
      );

      fireEvent.keyDown(screen.getByRole('button', { name: /alm.session.analysis/ }), {
        key: 'Enter',
      });

      expect(ancestorKeyDownHandler).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('buttonHasAriaHaspopupDialog', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /alm.session.analysis/ });
      expect(button.getAttribute('aria-haspopup')).toBe('dialog');
    });

    it('buttonHasTypeButton_soItNeverSubmitsAFormAncestor', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /alm.session.analysis/ });
      expect(button.getAttribute('type')).toBe('button');
    });

    // A native <button> is keyboard-operable (Enter/Space) by browser default —
    // no JS required. This asserts that guarantee by checking the trigger is a
    // real <button>, not a div/span with an onClick handler bolted on.
    // (Testing the actual Enter/Space keydown-to-click behavior needs
    // @testing-library/user-event, which real browsers implement but jsdom's
    // fireEvent does not simulate on its own.)
    it('triggerIsANativeButtonElement_soEnterAndSpaceActivateItByDefault', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /alm.session.analysis/ });
      expect(button.tagName).toBe('BUTTON');
    });

    it('onKeyDownHandler_doesNotCallPreventDefault_soNativeKeyActivationStillWorks', () => {
      renderComponent();
      const button = screen.getByRole('button', { name: /alm.session.analysis/ });
      const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
      button.dispatchEvent(event);
      expect(event.defaultPrevented).toBe(false);
    });

    it('decorativeArrowIconIsAriaHidden', () => {
      renderComponent();
      expect(screen.getByTestId('session-analysis-arrow-icon').getAttribute('aria-hidden')).toBe(
        'true'
      );
    });
  });
});
