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
import { lightTheme } from '@adobe/react-spectrum';
import GamificationModal from '@components/GamificationModal/GamificationModal';

// Mock dependencies
const mockCloseGamificationModal = jest.fn();
const mockNavigateToLeaderboardPage = jest.fn();

// Create a mock ALM object that we can control
const mockALMObject = {
  navigateToLeaderboardPage: mockNavigateToLeaderboardPage,
};

jest.mock('@utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'gamification.points.achieved.img': 'Points achieved',
      'learning.improvement.msg': 'Keep learning to improve your skills',
      'alm.instance.view': 'View',
      'gamification.leaderBoard.link': 'Go to leaderboard',
      'gamification.text.leaderboard': 'Leaderboard',
      'text.gamification.awesome': 'Awesome!',
    };
    return translations[key] || key;
  },
  GetTranslationReplaced: (key: string, value: string) => {
    if (key === 'gamification.congrats.msg') {
      return `Congratulations! You earned ${value} points`;
    }
    return key;
  },
}));

jest.mock('@utils/global', () => {
  const { lightTheme } = jest.requireActual('@adobe/react-spectrum');
  return {
    getALMObject: () => mockALMObject,
    getALMConfig: () => ({
      themeData: { name: 'light' },
      widgetConfig: { disableLeaderBoardWidgetLink: false },
    }),
    getModalTheme: () => lightTheme,
  };
});

// Mock GAMIFICATION_ICON
jest.mock(
  '../../../almLib/assets/images/gamificationModalPoints.svg',
  () => 'mocked-gamification-icon.svg'
);

describe('GamificationModal', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render gamification modal', () => {
      const { container } = render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(container.firstChild).not.toBeNull();
    });

    it('should render modal content', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('Congratulations! You earned 100 points')).toHaveTextContent(
        'Congratulations! You earned 100 points'
      );
      expect(screen.getByText('Keep learning to improve your skills')).toHaveTextContent(
        'Keep learning to improve your skills'
      );
    });

    it('should render gamification image', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const image = screen.getByAltText('Points achieved');
      expect(image).toHaveAttribute('src', 'mocked-gamification-icon.svg');
    });

    it('should display awarded points', () => {
      render(
        <GamificationModal
          awardedPoints={150}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('150')).toHaveTextContent('150');
    });

    it('should render congratulations message with points', () => {
      render(
        <GamificationModal
          awardedPoints={200}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('Congratulations! You earned 200 points')).toHaveTextContent(
        'Congratulations! You earned 200 points'
      );
    });

    it('should render improvement message', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('Keep learning to improve your skills')).toHaveTextContent(
        'Keep learning to improve your skills'
      );
    });
  });

  describe('Close Button', () => {
    it('should render awesome button', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('Awesome!')).toHaveTextContent('Awesome!');
    });

    it('should have data-automationid on close button', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const closeButton = screen.getByText('Awesome!').closest('button');
      expect(closeButton?.getAttribute('data-automationid')).toBe('close');
    });

    it('should call closeGamificationModal when awesome button is clicked', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const awesomeButton = screen.getByText('Awesome!');
      fireEvent.click(awesomeButton);

      expect(mockCloseGamificationModal).toHaveBeenCalledTimes(1);
    });
  });

  describe('Leaderboard Link', () => {
    it('should render view text', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('View')).toHaveTextContent('View');
    });

    it('should render leaderboard link', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('Leaderboard')).toHaveTextContent('Leaderboard');
    });

    it('should call navigateToLeaderboardPage when leaderboard link is clicked', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const leaderboardLink = screen.getByText('Leaderboard');
      fireEvent.click(leaderboardLink);

      expect(mockNavigateToLeaderboardPage).toHaveBeenCalledTimes(1);
    });
  });

  describe('Data Automation IDs', () => {
    it('should have data-automationId on congrats message', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const congratsMsg = screen.getByText('Congratulations! You earned 100 points');
      expect(congratsMsg.getAttribute('data-automationId')).toBe('gamificationCongratsMsg');
    });

    it('should have data-automationId on improvement message', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const improvementMsg = screen.getByText('Keep learning to improve your skills');
      expect(improvementMsg.getAttribute('data-automationId')).toBe('learningImprovementMsg');
    });

    it('should have data-automationid on footer view text', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const viewText = screen.getByText('View');
      expect(viewText.getAttribute('data-automationid')).toBe('footerViewText');
    });

    it('should have data-automationid on leaderboard link', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const link = screen.getByText('Leaderboard');
      expect(link.getAttribute('data-automationid')).toBe('modalLeaderBoardLink');
    });
  });

  describe('Different Point Values', () => {
    it('should display single digit points', () => {
      render(
        <GamificationModal awardedPoints={5} closeGamificationModal={mockCloseGamificationModal} />
      );

      expect(screen.getByText('5')).toHaveTextContent('5');
      expect(screen.getByText('Congratulations! You earned 5 points')).toHaveTextContent(
        'Congratulations! You earned 5 points'
      );
    });

    it('should display double digit points', () => {
      render(
        <GamificationModal awardedPoints={50} closeGamificationModal={mockCloseGamificationModal} />
      );

      expect(screen.getByText('50')).toHaveTextContent('50');
      expect(screen.getByText('Congratulations! You earned 50 points')).toHaveTextContent(
        'Congratulations! You earned 50 points'
      );
    });

    it('should display triple digit points', () => {
      render(
        <GamificationModal
          awardedPoints={999}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('999')).toHaveTextContent('999');
      expect(screen.getByText('Congratulations! You earned 999 points')).toHaveTextContent(
        'Congratulations! You earned 999 points'
      );
    });

    it('should display large point values', () => {
      render(
        <GamificationModal
          awardedPoints={10000}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByText('10000')).toHaveTextContent('10000');
      expect(screen.getByText('Congratulations! You earned 10000 points')).toHaveTextContent(
        'Congratulations! You earned 10000 points'
      );
    });

    it('should display zero points', () => {
      render(
        <GamificationModal awardedPoints={0} closeGamificationModal={mockCloseGamificationModal} />
      );

      expect(screen.getByText('0')).toHaveTextContent('0');
      expect(screen.getByText('Congratulations! You earned 0 points')).toHaveTextContent(
        'Congratulations! You earned 0 points'
      );
    });
  });

  describe('Accessibility', () => {
    it('should render with accessible structure', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByAltText('Points achieved')).toHaveAttribute('alt', 'Points achieved');
      expect(screen.getByText('Awesome!')).toHaveTextContent('Awesome!');
    });

    it('should have alt text on image', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      expect(screen.getByAltText('Points achieved')).toHaveAttribute('alt', 'Points achieved');
    });

    it('should have aria-label on leaderboard link', () => {
      render(
        <GamificationModal
          awardedPoints={100}
          closeGamificationModal={mockCloseGamificationModal}
        />
      );

      const link = screen.getByText('Leaderboard');
      expect(link.closest('a')?.getAttribute('aria-label')).toBe('Go to leaderboard');
    });
  });
});
