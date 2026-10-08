import { render } from '@testing-library/react';
import '@testing-library/jest-dom';
import { DOWNLOAD_ICON } from '@utils/icons/DownloadIcon';

describe('DOWNLOAD_ICON', () => {
  it('defaultsToGrayWhenFillIsNotProvided', () => {
    const { container } = render(<DOWNLOAD_ICON />);
    expect(container.querySelector('path')).toHaveAttribute('fill', '#777');
  });

  it('appliesCustomFillAndPreservesOtherSvgProps', () => {
    const { container } = render(
      <DOWNLOAD_ICON fill="white" className="download-icon" aria-hidden="true" />
    );
    expect(container.querySelector('path')).toHaveAttribute('fill', 'white');
    expect(container.querySelector('svg')).toHaveAttribute('class', 'download-icon');
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });
});
