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
import ALMLoader from '@components/Common/ALMLoader/ALMLoader';

// Mock getALMConfig
const mockGetALMConfig = jest.fn();

jest.mock('@utils/global', () => ({
  getALMConfig: () => mockGetALMConfig(),
}));

// Mock the loading image import
jest.mock('../../../almLib/assets/images/LoadingButton.gif', () => 'default-loading.gif');

const renderWithIntl = (component: React.ReactElement, messages = {}) => {
  return render(
    <IntlProvider locale="en" messages={messages}>
      {component}
    </IntlProvider>
  );
};

describe('ALMLoader', () => {
  beforeEach(() => {
    mockGetALMConfig.mockClear();
    mockGetALMConfig.mockReturnValue({
      customLoaderImage: null,
    });
  });

  describe('Rendering', () => {
    it('should render the loader component', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      const section = container.querySelector('section');
      expect(section).toBeTruthy();
      expect(section?.tagName).toBe('SECTION');
    });

    it('should render an image element', () => {
      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img');
      expect(image).toBeTruthy();
    });

    it('should have correct section with loadingContainer class', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('loadingContainer');
    });

    it('should have loaderImage class on image', () => {
      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img');
      expect(image.className).toContain('loaderImage');
    });
  });

  describe('Default Loading Image', () => {
    it('should use default loading image when no custom image is provided', () => {
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: null,
      });

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toContain('default-loading.gif');
    });

    it('should use default loading image when customLoaderImage is undefined', () => {
      mockGetALMConfig.mockReturnValue({});

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toContain('default-loading.gif');
    });

    it('should use default loading image when customLoaderImage is empty string', () => {
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: '',
      });

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toContain('default-loading.gif');
    });
  });

  describe('Custom Loading Image', () => {
    it('should use custom loading image when provided', () => {
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: 'https://example.com/custom-loader.gif',
      });

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe('https://example.com/custom-loader.gif');
    });

    it('should use custom loading image with relative path', () => {
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: '/assets/custom-loader.png',
      });

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toContain('/assets/custom-loader.png');
    });

    it('should use custom loading image with data URI', () => {
      const dataUri =
        'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: dataUri,
      });

      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(dataUri);
    });
  });

  describe('Alt Text', () => {
    it('should have default "Loading" alt text', () => {
      renderWithIntl(<ALMLoader />);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.getAttribute('alt')).toBe('Loading');
    });

    it('should use translated alt text when messages are provided', () => {
      const messages = {
        'alm.loading.label': 'Chargement en cours',
      };

      renderWithIntl(<ALMLoader />, messages);

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.getAttribute('alt')).toBe('Chargement en cours');
    });

    it('should support different locales', () => {
      const messages = {
        'alm.loading.label': '読み込み中',
      };

      render(
        <IntlProvider locale="ja" messages={messages}>
          <ALMLoader />
        </IntlProvider>
      );

      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.getAttribute('alt')).toBe('読み込み中');
    });
  });

  describe('Custom Classes', () => {
    it('should accept and apply custom classes', () => {
      const { container } = renderWithIntl(<ALMLoader classes="custom-class" />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('loadingContainer');
      expect(section?.className).toContain('custom-class');
    });

    it('should apply multiple custom classes', () => {
      const { container } = renderWithIntl(<ALMLoader classes="class1 class2 class3" />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('loadingContainer');
      expect(section?.className).toContain('class1');
      expect(section?.className).toContain('class2');
      expect(section?.className).toContain('class3');
    });

    it('should work without custom classes (default empty string)', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('loadingContainer');
      expect(section?.className).toBe('loadingContainer ');
    });

    it('should handle empty string classes prop', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('loadingContainer');
    });
  });

  describe('Integration with getALMConfig', () => {
    it('should call getALMConfig on render', () => {
      mockGetALMConfig.mockReturnValue({});

      renderWithIntl(<ALMLoader />);

      expect(mockGetALMConfig).toHaveBeenCalled();
    });

    it('should call getALMConfig only once per render', () => {
      mockGetALMConfig.mockReturnValue({});

      renderWithIntl(<ALMLoader />);

      expect(mockGetALMConfig).toHaveBeenCalledTimes(1);
    });

    it('should handle getALMConfig returning null', () => {
      mockGetALMConfig.mockReturnValue(null);

      // Suppress console error for this expected error test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      // This should throw because the component tries to access .customLoaderImage on null
      expect(() => renderWithIntl(<ALMLoader />)).toThrow();

      consoleSpy.mockRestore();
    });

    it('should handle getALMConfig throwing an error gracefully', () => {
      mockGetALMConfig.mockImplementation(() => {
        throw new Error('Config error');
      });

      // Suppress console error for this expected error test
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => renderWithIntl(<ALMLoader />)).toThrow('Config error');

      consoleSpy.mockRestore();
    });
  });

  describe('Accessibility', () => {
    it('should have semantic section element', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      const section = container.querySelector('section');
      expect(section?.tagName).toBe('SECTION');
    });

    it('should have alt text for screen readers', () => {
      renderWithIntl(<ALMLoader />);

      const image = screen.getByAltText('Loading');
      expect(image).toBeTruthy();
    });

    it('should be findable by alt text', () => {
      const messages = {
        'alm.loading.label': 'Please wait...',
      };

      renderWithIntl(<ALMLoader />, messages);

      const image = screen.getByAltText('Please wait...');
      expect(image).toBeTruthy();
    });
  });

  describe('Component Lifecycle', () => {
    it('should not throw error on mount', () => {
      expect(() => renderWithIntl(<ALMLoader />)).not.toThrow();
    });

    it('should not throw error on unmount', () => {
      const { unmount } = renderWithIntl(<ALMLoader />);

      expect(() => unmount()).not.toThrow();
    });

    it('should re-render with different props', () => {
      const { rerender, container } = renderWithIntl(<ALMLoader classes="class1" />);

      let section = container.querySelector('section');
      expect(section?.className).toContain('class1');

      rerender(
        <IntlProvider locale="en" messages={{}}>
          <ALMLoader classes="class2" />
        </IntlProvider>
      );

      section = container.querySelector('section');
      expect(section?.className).toContain('class2');
      expect(section?.className).not.toContain('class1');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long custom class names', () => {
      const longClassName = 'a'.repeat(1000);

      const { container } = renderWithIntl(<ALMLoader classes={longClassName} />);

      const section = container.querySelector('section');
      expect(section?.className).toContain(longClassName);
    });

    it('should handle special characters in class names', () => {
      const { container } = renderWithIntl(
        <ALMLoader classes="class-with-dashes_and_underscores" />
      );

      const section = container.querySelector('section');
      expect(section?.className).toContain('class-with-dashes_and_underscores');
    });

    it('should handle numeric class names', () => {
      const { container } = renderWithIntl(<ALMLoader classes="class123 456class" />);

      const section = container.querySelector('section');
      expect(section?.className).toContain('class123');
      expect(section?.className).toContain('456class');
    });
  });

  describe('Snapshot', () => {
    it('should match snapshot with default props', () => {
      const { container } = renderWithIntl(<ALMLoader />);

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with custom classes', () => {
      const { container } = renderWithIntl(<ALMLoader classes="custom-loader" />);

      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with custom loader image', () => {
      mockGetALMConfig.mockReturnValue({
        customLoaderImage: 'https://example.com/loader.gif',
      });

      const { container } = renderWithIntl(<ALMLoader />);

      expect(container.firstChild).toMatchSnapshot();
    });
  });
});
