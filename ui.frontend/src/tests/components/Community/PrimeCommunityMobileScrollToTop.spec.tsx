import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PrimeCommunityMobileScrollToTop from '@components/Community/PrimeCommunityMobileScrollToTop/PrimeCommunityMobileScrollToTop';

jest.mock('@spectrum-icons/workflow/ChevronUp', () => ({
  __esModule: true,
  default: () => <svg data-testid="chevron-up-icon" />,
}));

describe('PrimeCommunityMobileScrollToTop', () => {
  let scrollToSpy: jest.SpyInstance;

  beforeEach(() => {
    scrollToSpy = jest.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    scrollToSpy.mockRestore();
  });

  it('calls window.scrollTo(0, 0) when the button is clicked', () => {
    render(<PrimeCommunityMobileScrollToTop />);
    userEvent.click(screen.getByRole('button'));
    expect(scrollToSpy).toHaveBeenCalledWith(0, 0);
  });
});
