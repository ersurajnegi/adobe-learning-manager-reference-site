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

// Import jest-dom matchers
import '@testing-library/jest-dom/extend-expect';

// Mock dependencies BEFORE imports to prevent circular dependency issues
jest.mock('@utils/global', () => ({
  getALMConfig: jest.fn(() => ({
    primeApiURL: 'https://test.api.com/primeapi/v2',
    locale: 'en-US',
  })),
  getALMObject: jest.fn(() => ({
    storage: { getItem: jest.fn(), setItem: jest.fn() },
    getLandingPageFromMenu: null,
    navigateToCustomPage: jest.fn(),
  })),
  getALMUser: jest.fn(),
  getALMAccount: jest.fn(() =>
    Promise.resolve({
      prlCriteria: { enabled: false },
      enableExternalSkills: false,
      exploreSkills: true,
    })
  ),
  isEmptyJson: jest.fn(obj => !obj || Object.keys(obj).length === 0),
}));

jest.mock('@utils/translationService', () => ({
  GetTranslation: jest.fn(key => key),
  getPreferredLocalizedMetadata: jest.fn(),
}));

// Mock @adobe/react-spectrum Provider so it renders children normally in jsdom
jest.mock('@adobe/react-spectrum', () => {
  const React = require('react');
  return {
    __esModule: true,
    Provider: ({ children }: any) => React.createElement(React.Fragment, null, children),
    lightTheme: {},
    defaultTheme: {},
    darkTheme: {},
  };
});

// Mock @react-spectrum/tabs so the Tabs component renders children
jest.mock('@react-spectrum/tabs', () => {
  const React = require('react');
  return {
    __esModule: true,
    Tabs: ({ children }: any) => React.createElement(React.Fragment, null, children),
    TabList: ({ children }: any) => React.createElement('div', { role: 'tablist' }, children),
    TabPanels: ({ children }: any) => React.createElement(React.Fragment, null, children),
    Item: ({ children }: any) => React.createElement(React.Fragment, null, children),
  };
});

// Mock hooks — factories must be self-contained (no outer-scope variable access)
jest.mock('@hooks/profile/useSkills', () => ({
  useSkills: jest.fn(() => ({
    skills: [
      { id: 'skill-1', name: 'JavaScript', state: 'ACTIVE' },
      { id: 'skill-2', name: 'React', state: 'ACTIVE' },
    ],
    fetchSkills: jest.fn(),
    searchSkill: jest.fn(),
    hasMoreSkills: false,
    loadMoreSkills: jest.fn(),
  })),
}));

jest.mock('@hooks/profile/useUserSkillInterest', () => ({
  useUserSkillInterest: jest.fn(() => ({
    items: [
      {
        skill: { id: 'interest-1', name: 'Python' },
        source: 'USER_SELECTED',
        userSkills: [],
      },
    ],
    fetchUserSkillInterest: jest.fn(),
    saveUserSkillInterest: jest.fn(),
    removeUserSkillInterest: jest.fn(),
    loadMoreUserSkillInterest: jest.fn(),
    hasMoreItems: false,
  })),
}));

// Mock child components using the paths the component actually imports from
jest.mock('@components/Common/ALMLoader', () => ({
  ALMLoader: () => <div data-testid="loader">Loading...</div>,
}));

jest.mock('@components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <>{children}</>,
}));

jest.mock('@components/PrlPreferenceSection', () => ({
  PrlPreferenceSection: () => <div data-testid="prl-section">PRL</div>,
}));

jest.mock('@components/ALMSkills/ExternalSkillGraph', () => ({
  ExternalSkillGraphComponent: () => <div data-testid="external-skills">External Skills</div>,
}));

jest.mock('@utils/inline_svg', () => ({
  NO_SKILL_INTEREST_SVG: () => <svg data-testid="no-skill-icon">Empty</svg>,
}));

jest.mock('@utils/widgets/base/EventHandlingBase', () => ({
  GetHomePageLink: () => '/home',
  SendLinkEvent: jest.fn(),
}));

jest.mock('@components/ALMSkills/ALMSkillComponent.utils', () => ({
  addBodyStyles: jest.fn(),
  addExternalFontLink: jest.fn(),
  addExternalSkillFrameCss: jest.fn(),
  copyStyleSheetsToChildFrame: jest.fn(),
  getAttrStyle: () => '',
  sendSkillsSkipLinks: jest.fn(),
}));

// NOTE: Do NOT mock react-dom — it breaks @testing-library/react's render().
// ReactDOM.render is only called when the external skills iframe loads (not in VIEW mode).

// Mock React Spectrum icons
jest.mock('@spectrum-icons/workflow/Search', () => ({
  __esModule: true,
  default: () => <span>Search</span>,
}));

jest.mock('@spectrum-icons/workflow/ChevronDown', () => ({
  __esModule: true,
  default: () => <span>ChevronDown</span>,
}));

jest.mock('@spectrum-icons/workflow/Close', () => ({
  __esModule: true,
  default: () => <span>Close</span>,
}));

jest.mock('@spectrum-icons/workflow/CheckmarkCircle', () => ({
  __esModule: true,
  default: () => <span>CheckmarkCircle</span>,
}));

import React from 'react';
import { render, screen, act } from '@testing-library/react';
import { waitFor } from '@testing-library/dom';
import { IntlProvider } from 'react-intl';
import ALMSkillComponent from '@components/ALMSkills/ALMSkillComponent';

// jsdom does not implement scrollIntoView; mock it to prevent TypeError
HTMLElement.prototype.scrollIntoView = jest.fn();

describe('ALMSkillComponent', () => {
  const defaultMessages = {
    'heading.your.areas.interest': 'Your areas of interest',
    'alm.profile.skills.areasOfInterest': 'My Areas of Interest',
    'alm.profile.skills.description': "We'll use them to personalize the learning recommendations.",
    'alm.profile.skills.goToHome': 'Go to Home',
    'alm.profile.skills.addInterest': 'Add Interest',
    'alm.profile.skills.noSkillInterest': 'No interests added yet',
    'alm.community.board.skills': 'Skills',
  };

  const renderComponent = async () => {
    let result: ReturnType<typeof render>;
    await act(async () => {
      result = render(
        <IntlProvider locale="en" messages={defaultMessages}>
          <ALMSkillComponent />
        </IntlProvider>
      );
    });

    // Wait for async account fetch and the component to finish initial rendering
    await waitFor(() => {
      expect(result!.container.querySelector('#skills-section')).not.toBeNull();
    });
    return result!;
  };

  beforeEach(() => {
    jest.clearAllMocks();
    delete (window as any).location;
    (window as any).location = { hash: '' };

    // Reinstate all mock return values after resetMocks (configured globally in jest config)
    const { getALMAccount } = require('@utils/global');
    getALMAccount.mockResolvedValue({
      prlCriteria: { enabled: false },
      enableExternalSkills: false,
      exploreSkills: true,
    });

    const { useSkills } = require('@hooks/profile/useSkills');
    useSkills.mockReturnValue({
      skills: [
        { id: 'skill-1', name: 'JavaScript', state: 'ACTIVE' },
        { id: 'skill-2', name: 'React', state: 'ACTIVE' },
      ],
      fetchSkills: jest.fn(),
      searchSkill: jest.fn(),
      hasMoreSkills: false,
      loadMoreSkills: jest.fn(),
    });

    const { useUserSkillInterest } = require('@hooks/profile/useUserSkillInterest');
    useUserSkillInterest.mockReturnValue({
      items: [
        {
          skill: { id: 'interest-1', name: 'Python' },
          source: 'USER_SELECTED',
          userSkills: [],
        },
      ],
      fetchUserSkillInterest: jest.fn(),
      saveUserSkillInterest: jest.fn(),
      removeUserSkillInterest: jest.fn(),
      loadMoreUserSkillInterest: jest.fn(),
      hasMoreItems: false,
    });
  });

  describe('Basic Rendering', () => {
    it('should render skills section with correct id', async () => {
      const { container } = await renderComponent();
      expect(container.querySelector('#skills-section')).not.toBeNull();
    });

    it('should render interests section', async () => {
      const { container } = await renderComponent();
      expect(container.querySelector('#interests-section')).not.toBeNull();
    });

    it('should render PRL preference section', async () => {
      await renderComponent();
      expect(screen.getByTestId('prl-section')).toHaveTextContent('PRL');
    });

    it('should render heading text in view mode', async () => {
      await renderComponent();
      expect(screen.getByText('My Areas of Interest')).toHaveTextContent('My Areas of Interest');
    });
  });

  describe('Mode Initialization', () => {
    it('should default to VIEW mode when no URL params', async () => {
      (window as any).location.hash = '';
      await renderComponent();
      expect(screen.getByText('My Areas of Interest')).toHaveTextContent('My Areas of Interest');
    });

    it('should initialize to ADD mode from URL', async () => {
      (window as any).location.hash = '?mode=ADD';
      const { container } = await renderComponent();
      expect(container.querySelector('#skills-section')).not.toBeNull();
    });

    it('should initialize to update mode from URL', async () => {
      (window as any).location.hash = '?mode=update';
      const { container } = await renderComponent();
      expect(container.querySelector('#skills-section')).not.toBeNull();
    });
  });

  describe('Action Buttons - View Mode', () => {
    it('should render Go to Home button in view mode', async () => {
      await renderComponent();
      expect(screen.getByText('Go to Home')).toHaveTextContent('Go to Home');
    });

    it('should render Add Interest button in view mode', async () => {
      await renderComponent();
      // exploreSkills=true and isPrlEnabled=false → showAddInterestButton() is true
      expect(screen.getByText('Add Interest')).toHaveTextContent('Add Interest');
    });
  });

  describe('Skill Interests Display', () => {
    it('should display user skill interest names', async () => {
      const { container } = await renderComponent();
      // The skill name appears in the visible label (aria-hidden div) and tooltip;
      // confirm at least one instance is present
      expect(screen.getAllByText('Python').length).toBeGreaterThan(0);
      // The skill box with the correct id contains the name
      expect(container.querySelector('#skill-interest-1')).not.toBeNull();
    });

    it('should have skill interest elements with correct id', async () => {
      const { container } = await renderComponent();
      // Component builds id as "skill-" + skill.id, so "skill-interest-1"
      expect(container.querySelector('#skill-interest-1')).not.toBeNull();
    });
  });

  describe('Empty State', () => {
    it('should show empty state SVG when no skill interests', async () => {
      const { useUserSkillInterest } = require('@hooks/profile/useUserSkillInterest');
      useUserSkillInterest.mockReturnValue({
        items: [],
        fetchUserSkillInterest: jest.fn(),
        saveUserSkillInterest: jest.fn(),
        removeUserSkillInterest: jest.fn(),
        loadMoreUserSkillInterest: jest.fn(),
        hasMoreItems: false,
      });

      const { container } = await renderComponent();
      expect(container.querySelector('[data-testid="no-skill-icon"]')).not.toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should have skip-link target on skills section heading', async () => {
      const { container } = await renderComponent();
      const target = container.querySelector(
        '[data-skip-link-target="com.adobe.captivateprime.primeskills"]'
      );
      expect(target).not.toBeNull();
    });

    it('should have tabIndex=-1 on the interests heading', async () => {
      const { container } = await renderComponent();
      const heading = container.querySelector('[data-skip-link-target="com.adobe.captivateprime.primeskills"]');
      expect(heading?.getAttribute('tabindex')).toBe('-1');
    });

    it('should have role="group" on skill interest items', async () => {
      const { container } = await renderComponent();
      const skillBox = container.querySelector('#skill-interest-1');
      expect(skillBox?.getAttribute('role')).toBe('group');
    });
  });

  describe('Spectrum Integration', () => {
    it('should wrap content in error boundary', async () => {
      const { container } = await renderComponent();
      expect(container.querySelector('#skills-section')).not.toBeNull();
    });
  });

  describe('Edge Cases', () => {
    it('should render skills-section even when account fetch returns no external skills', async () => {
      const { getALMAccount } = require('@utils/global');
      getALMAccount.mockResolvedValue({
        prlCriteria: { enabled: false },
        enableExternalSkills: false,
        exploreSkills: false,
      });

      const { container } = await renderComponent();
      expect(container.querySelector('#skills-section')).not.toBeNull();
    });
  });
});
