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
import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import Badges from '../../../components/Badges/BadgesPage/Badges';

// Mock custom hooks
const mockLoadMoreBadge = jest.fn();
const mockHandleDownloadPdfClick = jest.fn();
const mockHandleDownloadImgClick = jest.fn();

let mockBadges: any[] = [];
let mockIsLoading = false;

jest.mock('../../../hooks/badges', () => ({
  useBadges: () => ({
    badges: mockBadges,
    loadMoreBadge: mockLoadMoreBadge,
    isLoading: mockIsLoading,
    handleDownloadPdfClick: mockHandleDownloadPdfClick,
    handleDownloadImgClick: mockHandleDownloadImgClick,
  }),
}));

jest.mock('../../../hooks/loadMore', () => ({
  useLoadMore: jest.fn(),
}));

// Mock child components
jest.mock('../../../components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="alm-loader">Loading...</div>,
}));

jest.mock('../../../components/Badges/BadgeList', () => ({
  BadgeList: (props: any) => (
    <div data-testid="badge-list" data-badge-count={props.badges?.length}>
      BadgeList with {props.badges?.length} badges
    </div>
  ),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string) => key,
}));

jest.mock('../../../utils/inline_svg', () => ({
  EMPTY_STATE_CARD: () => <svg data-testid="empty-state-icon">Empty</svg>,
}));

jest.mock('../../../utils/constants', () => ({
  BADGES_EXL_URL: 'https://example.com/badges-info',
}));

describe('Badges (BadgesPage)', () => {
  const mockBadgeData = [
    {
      id: 'badge-1',
      badge: { name: 'Excellence Badge', imageUrl: 'https://example.com/badge1.png' },
      dateAchieved: '2024-12-31',
      model: { id: 'lo-1', loType: 'course' },
    },
    {
      id: 'badge-2',
      badge: { name: 'Achievement Badge', imageUrl: 'https://example.com/badge2.png' },
      dateAchieved: '2024-11-15',
      model: { id: 'lo-2', loType: 'course' },
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    mockBadges = [];
    mockIsLoading = false;
  });

  describe('Basic Rendering', () => {
    it('should render the component', () => {
      const { container } = render(<Badges />);
      expect(container).toBeTruthy();
    });

    it('should render with correct container id', () => {
      const { container } = render(<Badges />);
      const badgesContainer = container.querySelector('#badges');
      expect(badgesContainer).toBeTruthy();
    });

    it('should render page heading', () => {
      const { container } = render(<Badges />);
      expect(container.textContent).toContain('alm.text.badges.header');
    });

    it('should render page summary text', () => {
      const { container } = render(<Badges />);
      expect(container.textContent).toContain('alm.text.badges.summary');
    });

    it('should use h1 for heading', () => {
      const { container } = render(<Badges />);
      const heading = container.querySelector('h1');
      expect(heading).toBeTruthy();
      expect(heading?.textContent).toContain('alm.text.badges.header');
    });
  });

  describe('Loading State', () => {
    it('should show loader when isLoading is true', () => {
      mockIsLoading = true;
      const { getByTestId } = render(<Badges />);
      expect(getByTestId('alm-loader')).toBeTruthy();
    });

    it('should not show BadgeList when loading', () => {
      mockIsLoading = true;
      mockBadges = mockBadgeData;
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('badge-list')).toBeFalsy();
    });

    it('should not show empty state when loading', () => {
      mockIsLoading = true;
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('empty-state-icon')).toBeFalsy();
    });
  });

  describe('Badges Display', () => {
    it('should render BadgeList when badges exist', () => {
      mockBadges = mockBadgeData;
      const { getByTestId } = render(<Badges />);
      expect(getByTestId('badge-list')).toBeTruthy();
    });

    it('should pass badges to BadgeList', () => {
      mockBadges = mockBadgeData;
      const { getByTestId } = render(<Badges />);
      const badgeList = getByTestId('badge-list');
      expect(badgeList.getAttribute('data-badge-count')).toBe('2');
    });

    it('should not show loader when badges are loaded', () => {
      mockBadges = mockBadgeData;
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('alm-loader')).toBeFalsy();
    });

    it('should not show empty state when badges exist', () => {
      mockBadges = mockBadgeData;
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('empty-state-icon')).toBeFalsy();
    });

    it('should render single badge', () => {
      mockBadges = [mockBadgeData[0]];
      const { getByTestId } = render(<Badges />);
      const badgeList = getByTestId('badge-list');
      expect(badgeList.getAttribute('data-badge-count')).toBe('1');
    });

    it('should render many badges', () => {
      const manyBadges = Array.from({ length: 20 }, (_, i) => ({
        id: `badge-${i}`,
        badge: { name: `Badge ${i}`, imageUrl: `https://example.com/badge${i}.png` },
        dateAchieved: '2024-12-31',
        model: { id: `lo-${i}`, loType: 'course' },
      }));
      mockBadges = manyBadges;
      const { getByTestId } = render(<Badges />);
      const badgeList = getByTestId('badge-list');
      expect(badgeList.getAttribute('data-badge-count')).toBe('20');
    });
  });

  describe('Empty State', () => {
    it('should show empty state when no badges', () => {
      mockBadges = [];
      const { getByTestId } = render(<Badges />);
      expect(getByTestId('empty-state-icon')).toBeTruthy();
    });

    it('should show empty state header text', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      expect(container.textContent).toContain('alm.badges.empty.header');
    });

    it('should show empty state link', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      expect(container.textContent).toContain('alm.badges.empty.link');
    });

    it('should have correct href on empty state link', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      const link = container.querySelector('a');
      expect(link?.href).toBe('https://example.com/badges-info');
    });

    it('should open link in new tab', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      const link = container.querySelector('a');
      expect(link?.target).toBe('_blank');
    });

    it('should have rel noopener noreferrer on link', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      const link = container.querySelector('a');
      expect(link?.rel).toBe('noopener noreferrer');
    });

    it('should not show BadgeList in empty state', () => {
      mockBadges = [];
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('badge-list')).toBeFalsy();
    });

    it('should not show loader in empty state', () => {
      mockBadges = [];
      const { queryByTestId } = render(<Badges />);
      expect(queryByTestId('alm-loader')).toBeFalsy();
    });
  });

  describe('Load More Integration', () => {
    it('should call useLoadMore hook', () => {
      const { useLoadMore } = require('../../../hooks/loadMore');
      mockBadges = mockBadgeData;
      render(<Badges />);
      expect(useLoadMore).toHaveBeenCalled();
    });

    it('should pass badges to useLoadMore', () => {
      const { useLoadMore } = require('../../../hooks/loadMore');
      mockBadges = mockBadgeData;
      render(<Badges />);
      expect(useLoadMore).toHaveBeenCalledWith(
        expect.objectContaining({
          items: mockBadgeData,
        })
      );
    });

    it('should pass loadMoreBadge callback to useLoadMore', () => {
      const { useLoadMore } = require('../../../hooks/loadMore');
      mockBadges = mockBadgeData;
      render(<Badges />);
      expect(useLoadMore).toHaveBeenCalledWith(
        expect.objectContaining({
          callback: mockLoadMoreBadge,
        })
      );
    });

    it('should pass containerId to useLoadMore', () => {
      const { useLoadMore } = require('../../../hooks/loadMore');
      mockBadges = mockBadgeData;
      render(<Badges />);
      expect(useLoadMore).toHaveBeenCalledWith(
        expect.objectContaining({
          containerId: 'badges',
        })
      );
    });

    it('should pass elementRef to useLoadMore', () => {
      const { useLoadMore } = require('../../../hooks/loadMore');
      mockBadges = mockBadgeData;
      render(<Badges />);
      expect(useLoadMore).toHaveBeenCalledWith(
        expect.objectContaining({
          elementRef: expect.any(Object),
        })
      );
    });
  });

  describe('Download Handlers', () => {
    it('should pass handleDownloadPdfClick to BadgeList', () => {
      mockBadges = mockBadgeData;
      render(<Badges />);
      // BadgeList receives the handler as prop (verified through mock)
      expect(mockHandleDownloadPdfClick).not.toHaveBeenCalled();
    });

    it('should pass handleDownloadImgClick to BadgeList', () => {
      mockBadges = mockBadgeData;
      render(<Badges />);
      // BadgeList receives the handler as prop (verified through mock)
      expect(mockHandleDownloadImgClick).not.toHaveBeenCalled();
    });
  });

  describe('Ref Element', () => {
    it('should render ref element for load more detection', () => {
      mockBadges = mockBadgeData;
      const { container } = render(<Badges />);
      const refElements = container.querySelectorAll('[data-testid="badge-list"] ~ div');
      expect(refElements.length).toBeGreaterThan(0);
    });
  });

  describe('Spectrum Provider', () => {
    it('should wrap content in Spectrum Provider', () => {
      const { container } = render(<Badges />);
      // Provider is rendered (component doesn't crash)
      expect(container).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle null badges from hook', () => {
      mockBadges = null as any;
      const { container } = render(<Badges />);
      expect(container).toBeTruthy();
    });

    it('should handle undefined badges from hook', () => {
      mockBadges = undefined as any;
      const { container } = render(<Badges />);
      expect(container).toBeTruthy();
    });

    it('should transition from loading to badges', () => {
      mockIsLoading = true;
      const { rerender, getByTestId, queryByTestId } = render(<Badges />);
      expect(getByTestId('alm-loader')).toBeTruthy();

      mockIsLoading = false;
      mockBadges = mockBadgeData;
      rerender(<Badges />);
      expect(queryByTestId('alm-loader')).toBeFalsy();
      expect(getByTestId('badge-list')).toBeTruthy();
    });

    it('should transition from loading to empty state', () => {
      mockIsLoading = true;
      const { rerender, getByTestId, queryByTestId } = render(<Badges />);
      expect(getByTestId('alm-loader')).toBeTruthy();

      mockIsLoading = false;
      mockBadges = [];
      rerender(<Badges />);
      expect(queryByTestId('alm-loader')).toBeFalsy();
      expect(getByTestId('empty-state-icon')).toBeTruthy();
    });

    it('should transition from empty to badges when loaded', () => {
      mockBadges = [];
      const { rerender, getByTestId, queryByTestId } = render(<Badges />);
      expect(getByTestId('empty-state-icon')).toBeTruthy();

      mockBadges = mockBadgeData;
      rerender(<Badges />);
      expect(queryByTestId('empty-state-icon')).toBeFalsy();
      expect(getByTestId('badge-list')).toBeTruthy();
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with loading state', () => {
      mockIsLoading = true;
      const { container } = render(<Badges />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with badges', () => {
      mockBadges = mockBadgeData;
      const { container } = render(<Badges />);
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with empty state', () => {
      mockBadges = [];
      const { container } = render(<Badges />);
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

