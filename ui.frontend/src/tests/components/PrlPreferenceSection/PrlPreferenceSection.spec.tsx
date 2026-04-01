/**
 * Unit Tests for PrlPreferenceSection
 * Lightweight test suite with maximum code coverage
 */

import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { act } from 'react-dom/test-utils';
import PrlPreferenceSection from '../../../almLib/components/PrlPreferenceSection/PrlPreferenceSection';

// Helper to wait for async operations
const waitForAsync = async () => {
  await act(async () => {
    await new Promise(resolve => setTimeout(resolve, 10));
  });
};

// Mock dependencies
const mockGetUserRecommendationPreferences = jest.fn();
const mockGetRecommendationsForType = jest.fn();
const mockGetRecommendationLevels = jest.fn();
const mockSaveUserRecommedations = jest.fn();
const mockGetALMAccount = jest.fn();
const mockGetTranslation = jest.fn();
const mockIsEmptyJson = jest.fn();

jest.mock('../../../almLib/hooks/profile/useRecommendations', () => ({
  useRecommendations: jest.fn(),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMAccount: () => mockGetALMAccount(),
  isEmptyJson: (obj: any) => mockIsEmptyJson(obj),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
}));

jest.mock('../../../almLib/components/Common/ALMLoader', () => ({
  ALMLoader: ({ classes }: any) => (
    <div data-testid="loader" className={classes}>
      Loading...
    </div>
  ),
}));

jest.mock('../../../almLib/components/PrlPreferenceSection/PrlPreference/PrlPreference', () => ({
  __esModule: true,
  default: (props: any) => (
    <div data-testid="prl-preference">
      <div data-testid="heading">{props.heading}</div>
      <button
        data-testid={`update-${props.heading}`}
        onClick={() => props.onUpdate({ detail: { criteria: ['test-criteria'] } })}
      >
        Update
      </button>
    </div>
  ),
}));

describe('PrlPreferenceSection', () => {
  const mockItems = {
    id: 'pref-123',
    type: 'userRecommendationPreferences', // Note: plural
    roles: ['developer', 'architect'],
    products: ['product1', 'product2'],
  };

  const mockProducts = ['product1', 'product2', 'product3'];
  const mockRoles = ['developer', 'architect', 'manager'];
  const mockLevels = ['beginner', 'intermediate', 'advanced'];

  const mockPrlCriteria = {
    enabled: true,
    products: { enabled: true, levelsEnabled: true },
    roles: { enabled: true, levelsEnabled: true },
  };

  const mockAccount = {
    prlCriteria: mockPrlCriteria,
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockGetTranslation.mockImplementation((key: string) => key);
    mockIsEmptyJson.mockImplementation((obj: any) => !obj || Object.keys(obj).length === 0);
    mockGetALMAccount.mockResolvedValue(mockAccount);
    mockGetUserRecommendationPreferences.mockResolvedValue(undefined);
    mockGetRecommendationsForType.mockResolvedValue(undefined);
    mockGetRecommendationLevels.mockResolvedValue(undefined);
    mockSaveUserRecommedations.mockResolvedValue(undefined);

    const { useRecommendations } = require('../../../almLib/hooks/profile/useRecommendations');
    useRecommendations.mockReturnValue({
      items: mockItems,
      products: mockProducts,
      roles: mockRoles,
      levels: mockLevels,
      getUserRecommendationPreferences: mockGetUserRecommendationPreferences,
      getRecommendationsForType: mockGetRecommendationsForType,
      getRecommendationLevels: mockGetRecommendationLevels,
      saveUserRecommedations: mockSaveUserRecommedations,
    });
  });

  describe('Rendering', () => {
    it('should render component when PRL is enabled', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(screen.getByRole('heading')).toBeTruthy();
      expect(screen.getAllByTestId('prl-preference')).toHaveLength(2);
    });

    it('should not render when PRL is not enabled', async () => {
      mockGetALMAccount.mockResolvedValue({ prlCriteria: { enabled: false } });

      const { container } = render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(container.querySelector('[role="heading"]')).toBeNull();
    });

    it('should render loader during save', async () => {
      mockSaveUserRecommedations.mockImplementation(
        () => new Promise(resolve => setTimeout(resolve, 50))
      );

      render(<PrlPreferenceSection />);
      await waitForAsync();

      fireEvent.click(screen.getAllByText('Update')[0]);

      expect(screen.getByTestId('loader')).toBeTruthy();
    });
  });

  describe('useEffect and getData', () => {
    it('should fetch account and call getData on mount', async () => {
      render(<PrlPreferenceSection />);

      await waitForAsync();

      expect(mockGetALMAccount).toHaveBeenCalled();
      expect(mockGetUserRecommendationPreferences).toHaveBeenCalled();
      expect(mockGetRecommendationsForType).toHaveBeenCalledWith('recommendationProducts');
      expect(mockGetRecommendationsForType).toHaveBeenCalledWith('recommendationRoles');
      expect(mockGetRecommendationLevels).toHaveBeenCalled();
    });

    it('should not call products API when products disabled', async () => {
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: false },
          roles: { enabled: true, levelsEnabled: false },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(mockGetRecommendationsForType).not.toHaveBeenCalledWith('recommendationProducts');
      expect(mockGetRecommendationsForType).toHaveBeenCalledWith('recommendationRoles');
    });

    it('should not call levels API when levels not enabled', async () => {
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: true, levelsEnabled: false },
          roles: { enabled: true, levelsEnabled: false },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(mockGetRecommendationLevels).not.toHaveBeenCalled();
    });
  });

  describe('updatePreference', () => {
    it('should save products preference', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      fireEvent.click(screen.getAllByText('Update')[0]);
      await waitForAsync();

      expect(mockSaveUserRecommedations).toHaveBeenCalled();
      const callArgs = mockSaveUserRecommedations.mock.calls[0][0];
      expect(callArgs.id).toBe('pref-123');
      expect(callArgs.attributes.products).toEqual(['test-criteria']);
    });

    it('should save roles preference', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      fireEvent.click(screen.getAllByText('Update')[1]);
      await waitForAsync();

      const callArgs = mockSaveUserRecommedations.mock.calls[0][0];
      expect(callArgs.attributes.roles).toEqual(['test-criteria']);
    });

    it('should hide loader after save', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      fireEvent.click(screen.getAllByText('Update')[0]);
      await waitForAsync();

      expect(screen.queryByTestId('loader')).toBeNull();
    });

    it('should handle save error', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
      mockSaveUserRecommedations.mockRejectedValue(new Error('Save failed'));

      render(<PrlPreferenceSection />);
      await waitForAsync();

      fireEvent.click(screen.getAllByText('Update')[0]);
      await waitForAsync();

      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Error while saving preference: ',
        expect.any(Error)
      );

      consoleLogSpy.mockRestore();
    });
  });

  describe('Conditional Rendering', () => {
    it('should render both products and roles', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(screen.getAllByTestId('prl-preference')).toHaveLength(2);
    });

    it('should render only products when roles disabled', async () => {
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: true },
          roles: { enabled: false },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(screen.getAllByTestId('prl-preference')).toHaveLength(1);
      expect(screen.getByText('text.preferedProducts')).toBeTruthy();
    });

    it('should render only roles when products disabled', async () => {
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: false },
          roles: { enabled: true },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(screen.getAllByTestId('prl-preference')).toHaveLength(1);
      expect(screen.getByText('text.preferedRoles')).toBeTruthy();
    });
  });

  describe('getHeading', () => {
    it('should return products and roles heading', async () => {
      mockGetTranslation.mockClear();
      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.text.productsAndRoles', true);
    });

    it('should return products heading only', async () => {
      mockGetTranslation.mockClear();
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: true },
          roles: { enabled: false },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.prl.products.text', true);
    });

    it('should return roles heading only', async () => {
      mockGetTranslation.mockClear();
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: false },
          roles: { enabled: true },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(mockGetTranslation).toHaveBeenCalledWith('alm.prl.roles.text', true);
    });

    it('should return empty string when neither enabled', async () => {
      mockGetTranslation.mockClear();
      mockGetALMAccount.mockResolvedValue({
        prlCriteria: {
          enabled: true,
          products: { enabled: false },
          roles: { enabled: false },
        },
      });

      render(<PrlPreferenceSection />);
      await waitForAsync();

      // Component renders but heading is empty when both are disabled
      const heading = screen.getByRole('heading');
      expect(heading.textContent).toBe('');
    });
  });

  describe('Edge Cases', () => {
    it('should handle null account', async () => {
      mockGetALMAccount.mockResolvedValue(null);

      const { container } = render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(container.querySelector('[role="heading"]')).toBeNull();
    });

    it('should handle items with different type', async () => {
      const { useRecommendations } = require('../../../almLib/hooks/profile/useRecommendations');
      useRecommendations.mockReturnValue({
        items: { ...mockItems, type: 'differentType' },
        products: mockProducts,
        roles: mockRoles,
        levels: mockLevels,
        getUserRecommendationPreferences: mockGetUserRecommendationPreferences,
        getRecommendationsForType: mockGetRecommendationsForType,
        getRecommendationLevels: mockGetRecommendationLevels,
        saveUserRecommedations: mockSaveUserRecommedations,
      });

      const { container } = render(<PrlPreferenceSection />);
      await waitForAsync();

      expect(container.querySelector('[role="heading"]')).toBeNull();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA attributes', async () => {
      render(<PrlPreferenceSection />);
      await waitForAsync();

      const heading = screen.getByRole('heading');
      expect(heading.getAttribute('aria-level')).toBe('1');
      expect(heading.getAttribute('automation-id')).toBe('skills-heading');
    });
  });
});
