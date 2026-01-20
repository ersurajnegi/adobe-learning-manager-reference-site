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
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import { IntlProvider } from 'react-intl';
import ALMLeaderBoardItem from '../../../components/ALMLpLeaderBoard/ALMLpLeaderBoardItem';

// Mock translation utilities
jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => key,
  GetTranslationReplaced: (key: string, replacements: any) => `${key}-${replacements}`,
}));

// Mock SVG
jest.mock('../../../utils/inline_svg', () => ({
  DEFAULT_USER_AVATAR_SVG: () => <svg data-testid="default-avatar">Avatar</svg>,
}));

describe('ALMLeaderBoardItem', () => {
  const defaultProps = {
    learnerName: 'John Doe',
    learnerPoints: 150,
    learnerRank: 1,
    learnerImageUrl: 'https://example.com/avatar.jpg',
  };

  const renderComponent = (props = {}) => {
    return render(
      <IntlProvider locale="en">
        <ALMLeaderBoardItem {...defaultProps} {...props} />
      </IntlProvider>
    );
  };

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = renderComponent();
      expect(container).toBeTruthy();
    });

    it('should render learner name', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('John Doe');
    });

    it('should render learner points with translation', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('150');
      expect(container.textContent).toContain('alm.text.points');
    });

    it('should render learner rank', () => {
      const { container } = renderComponent();
      expect(container.textContent).toContain('1.');
    });
  });

  describe('Avatar Display', () => {
    it('should render avatar image when URL is provided', () => {
      const { container } = renderComponent();
      const img = container.querySelector('img');
      expect(img).toBeTruthy();
      expect(img?.getAttribute('src')).toBe('https://example.com/avatar.jpg');
    });

    it('should render default avatar SVG when URL is empty', () => {
      renderComponent({ learnerImageUrl: '' });
      const defaultAvatar = screen.getByTestId('default-avatar');
      expect(defaultAvatar).toBeTruthy();
    });

    it('should render default avatar SVG when URL is null', () => {
      renderComponent({ learnerImageUrl: null as any });
      const defaultAvatar = screen.getByTestId('default-avatar');
      expect(defaultAvatar).toBeTruthy();
    });

    it('should apply correct avatar class for regular user', () => {
      const { container } = renderComponent();
      const avatar = container.querySelector('img');
      expect(avatar?.className).not.toContain('highlightForCurrentUser');
    });

    it('should apply highlight class for current user', () => {
      const { container } = renderComponent({ isCurrentUser: true, learnerImageUrl: '' });
      const avatarDiv = container.querySelector('[class*="avatarIcon"]');
      expect(avatarDiv?.className).toContain('highlightForCurrentUser');
    });
  });

  describe('Rank Display Logic', () => {
    it('should display rank when different from previous rank', () => {
      const { container } = renderComponent({ learnerRank: 2, previousLearnerRank: 1 });
      expect(container.textContent).toContain('2.');
    });

    it('should not display rank when same as previous rank', () => {
      const { container } = renderComponent({ learnerRank: 2, previousLearnerRank: 2 });
      expect(container.textContent).not.toContain('2.');
    });

    it('should display rank when previousLearnerRank is null', () => {
      const { container } = renderComponent({ learnerRank: 3, previousLearnerRank: null });
      expect(container.textContent).toContain('3.');
    });

    it('should display rank when previousLearnerRank is undefined', () => {
      const { container } = renderComponent({ learnerRank: 4 });
      expect(container.textContent).toContain('4.');
    });
  });

  describe('Current User Highlighting', () => {
    it('should apply current user styles when isCurrentUser is true', () => {
      const { container } = renderComponent({ isCurrentUser: true, learnerImageUrl: '' });
      const avatarDiv = container.querySelector('[class*="avatarIcon"]');
      expect(avatarDiv?.className).toContain('highlightForCurrentUser');
    });

    it('should not apply current user styles when isCurrentUser is false', () => {
      const { container } = renderComponent({ isCurrentUser: false });
      const avatarDiv = container.querySelector('div[class*="highlightForCurrentUser"]');
      expect(avatarDiv).toBeNull();
    });

    it('should not apply current user styles when isCurrentUser is undefined', () => {
      const { container } = renderComponent();
      const avatarDiv = container.querySelector('div[class*="highlightForCurrentUser"]');
      expect(avatarDiv).toBeNull();
    });
  });

  describe('CSS Classes', () => {
    it('should apply leaderBoardItem class when rank is different', () => {
      const { container } = renderComponent({ learnerRank: 2, previousLearnerRank: 1 });
      const item = container.querySelector('div[class*="leaderBoardItem"]');
      expect(item).toBeTruthy();
    });

    it('should apply leaderBoardExistingItem class when rank is same', () => {
      const { container } = renderComponent({ learnerRank: 2, previousLearnerRank: 2 });
      const item = container.querySelector('div[class*="leaderBoardExistingItem"]');
      expect(item).toBeTruthy();
    });
  });

  describe('Data Attributes', () => {
    it('should have correct automationid for main container', () => {
      const { container } = renderComponent();
      const element = container.querySelector(
        '[data-automationid="leaderBoardDetailsOf-John Doe"]'
      );
      expect(element).toBeTruthy();
    });

    it('should have correct automationid for rank', () => {
      const { container } = renderComponent();
      const element = container.querySelector('[data-automationid="Rank of John Doe"]');
      expect(element).toBeTruthy();
    });

    it('should have correct automationid for points', () => {
      const { container } = renderComponent();
      const element = container.querySelector('[data-automationid="Points-earned-by-John Doe"]');
      expect(element).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle zero points', () => {
      const { container } = renderComponent({ learnerPoints: 0 });
      expect(container.textContent).toContain('0');
    });

    it('should handle very large points', () => {
      const { container } = renderComponent({ learnerPoints: 999999 });
      expect(container.textContent).toContain('999999');
    });

    it('should handle rank 0', () => {
      const { container } = renderComponent({ learnerRank: 0, previousLearnerRank: null });
      expect(container.textContent).toContain('0.');
    });

    it('should handle very long learner names', () => {
      const longName = 'A'.repeat(100);
      const { container } = renderComponent({ learnerName: longName });
      expect(container.textContent).toContain(longName);
    });

    it('should handle special characters in learner name', () => {
      const { container } = renderComponent({ learnerName: "John O'Connor <test@example.com>" });
      expect(container.textContent).toContain("John O'Connor <test@example.com>");
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot for regular user', () => {
      const { container } = renderComponent();
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot for current user', () => {
      const { container } = renderComponent({ isCurrentUser: true });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with no avatar image', () => {
      const { container } = renderComponent({ learnerImageUrl: '' });
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with same rank as previous', () => {
      const { container } = renderComponent({ learnerRank: 2, previousLearnerRank: 2 });
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
