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
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ALMImage from '../../../components/Common/ALMImage/ALMImage';

describe('ALMImage', () => {
  const defaultProps = {
    src: 'https://example.com/image.jpg',
    altText: 'Test Image',
  };

  describe('Rendering', () => {
    it('should render an image element', () => {
      const { container } = render(<ALMImage {...defaultProps} />);
      
      const image = container.querySelector('img');
      expect(image).toBeTruthy();
      expect(image?.tagName).toBe('IMG');
    });

    it('should render with correct src attribute', () => {
      render(<ALMImage {...defaultProps} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(defaultProps.src);
    });

    it('should render with correct alt text', () => {
      const { container } = render(<ALMImage {...defaultProps} />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Test Image');
    });

    it('should be findable by alt text', () => {
      const { container } = render(<ALMImage {...defaultProps} altText="Product Image" />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Product Image');
    });
  });

  describe('CSS Classes', () => {
    it('should apply UNSAFE_className when provided', () => {
      const { container } = render(<ALMImage {...defaultProps} UNSAFE_className="custom-image-class" />);
      
      const image = container.querySelector('img');
      expect(image?.className).toContain('custom-image-class');
    });

    it('should apply multiple classes', () => {
      const { container } = render(<ALMImage {...defaultProps} UNSAFE_className="class1 class2 class3" />);
      
      const image = container.querySelector('img');
      expect(image?.className).toContain('class1');
      expect(image?.className).toContain('class2');
      expect(image?.className).toContain('class3');
    });

    it('should work without UNSAFE_className', () => {
      const { container } = render(<ALMImage {...defaultProps} />);
      
      const image = container.querySelector('img');
      expect(image?.className).toBe('');
    });

    it('should handle empty string UNSAFE_className', () => {
      const { container } = render(<ALMImage {...defaultProps} UNSAFE_className="" />);
      
      const image = container.querySelector('img');
      expect(image?.className).toBe('');
    });
  });

  describe('Error Handling - Fallback Image', () => {
    it('should use defaultImageSrc when main image fails to load', () => {
      const defaultImageSrc = 'https://example.com/fallback.jpg';
      
      render(
        <ALMImage
          {...defaultProps}
          src="https://example.com/broken-image.jpg"
          defaultImageSrc={defaultImageSrc}
        />
      );
      
      const image = screen.getByRole('img') as HTMLImageElement;
      
      // Trigger error event
      fireEvent.error(image);
      
      // Check that src was updated to fallback
      expect(image.src).toBe(defaultImageSrc);
    });

    it('should not change src when no defaultImageSrc is provided', () => {
      const originalSrc = 'https://example.com/broken-image.jpg';
      
      render(<ALMImage {...defaultProps} src={originalSrc} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      
      // Trigger error event
      fireEvent.error(image);
      
      // Src should remain unchanged
      expect(image.src).toBe(originalSrc);
    });

    it('should handle error event with defaultImageSrc as empty string', () => {
      const originalSrc = 'https://example.com/broken-image.jpg';
      
      render(<ALMImage {...defaultProps} src={originalSrc} defaultImageSrc="" />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      
      // Trigger error event
      fireEvent.error(image);
      
      // When defaultImageSrc is empty string (falsy), the component won't update the src
      // because of the falsy check: if (imageRef.current && defaultImageSrc)
      expect(image.src).toBe(originalSrc);
    });

    it('should switch to fallback image on multiple error events', () => {
      const defaultImageSrc = 'https://example.com/fallback.jpg';
      
      render(
        <ALMImage
          {...defaultProps}
          src="https://example.com/broken-image.jpg"
          defaultImageSrc={defaultImageSrc}
        />
      );
      
      const image = screen.getByRole('img') as HTMLImageElement;
      
      // Trigger error event multiple times
      fireEvent.error(image);
      expect(image.src).toBe(defaultImageSrc);
      
      fireEvent.error(image);
      expect(image.src).toBe(defaultImageSrc);
    });

    it('should handle fallback with relative path', () => {
      const defaultImageSrc = '/assets/fallback.png';
      
      render(
        <ALMImage
          {...defaultProps}
          src="https://example.com/broken-image.jpg"
          defaultImageSrc={defaultImageSrc}
        />
      );
      
      const image = screen.getByRole('img') as HTMLImageElement;
      fireEvent.error(image);
      
      expect(image.src).toContain('/assets/fallback.png');
    });

    it('should handle fallback with data URI', () => {
      const dataUri = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      
      render(
        <ALMImage
          {...defaultProps}
          src="https://example.com/broken-image.jpg"
          defaultImageSrc={dataUri}
        />
      );
      
      const image = screen.getByRole('img') as HTMLImageElement;
      fireEvent.error(image);
      
      expect(image.src).toBe(dataUri);
    });
  });

  describe('Props Validation', () => {
    it('should render with minimum required props (src and altText)', () => {
      const { container } = render(<ALMImage src="https://example.com/image.jpg" altText="Image" />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Image');
    });

    it('should render with all props provided', () => {
      const { container } = render(
        <ALMImage
          src="https://example.com/image.jpg"
          altText="Full Props Image"
          UNSAFE_className="test-class"
          defaultImageSrc="https://example.com/fallback.jpg"
        />
      );
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Full Props Image');
      expect(image?.className).toContain('test-class');
    });

    it('should handle very long alt text', () => {
      const longAltText = 'A'.repeat(1000);
      
      const { container } = render(<ALMImage {...defaultProps} altText={longAltText} />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe(longAltText);
    });

    it('should handle special characters in alt text', () => {
      const specialAltText = 'Image with "quotes" and \'apostrophes\' & symbols!';
      
      const { container } = render(<ALMImage {...defaultProps} altText={specialAltText} />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe(specialAltText);
    });

    it('should handle unicode characters in alt text', () => {
      const unicodeAltText = '画像 🖼️ 图片';
      
      const { container } = render(<ALMImage {...defaultProps} altText={unicodeAltText} />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe(unicodeAltText);
    });
  });

  describe('Image Sources', () => {
    it('should handle absolute URL', () => {
      const absoluteUrl = 'https://cdn.example.com/images/photo.jpg';
      
      render(<ALMImage {...defaultProps} src={absoluteUrl} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(absoluteUrl);
    });

    it('should handle relative URL', () => {
      const relativeUrl = '/images/photo.jpg';
      
      render(<ALMImage {...defaultProps} src={relativeUrl} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toContain('/images/photo.jpg');
    });

    it('should handle data URI', () => {
      const dataUri = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
      
      render(<ALMImage {...defaultProps} src={dataUri} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(dataUri);
    });

    it('should handle blob URL', () => {
      const blobUrl = 'blob:https://example.com/550e8400-e29b-41d4-a716-446655440000';
      
      render(<ALMImage {...defaultProps} src={blobUrl} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(blobUrl);
    });

    it('should handle empty src string', () => {
      const { container } = render(<ALMImage {...defaultProps} src="" />);
      
      const image = container.querySelector('img') as HTMLImageElement;
      expect(image.getAttribute('src')).toBe('');
    });
  });

  describe('Component Lifecycle', () => {
    it('should not throw error on mount', () => {
      expect(() => render(<ALMImage {...defaultProps} />)).not.toThrow();
    });

    it('should not throw error on unmount', () => {
      const { unmount } = render(<ALMImage {...defaultProps} />);
      
      expect(() => unmount()).not.toThrow();
    });

    it('should update src when props change', () => {
      const { rerender } = render(<ALMImage {...defaultProps} />);
      
      let image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(defaultProps.src);
      
      const newSrc = 'https://example.com/new-image.jpg';
      rerender(<ALMImage {...defaultProps} src={newSrc} />);
      
      image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(newSrc);
    });

    it('should update alt text when props change', () => {
      const { rerender, container } = render(<ALMImage {...defaultProps} />);
      
      let image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Test Image');
      
      rerender(<ALMImage {...defaultProps} altText="Updated Image" />);
      
      image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Updated Image');
    });

    it('should update className when props change', () => {
      const { rerender, container } = render(<ALMImage {...defaultProps} UNSAFE_className="class1" />);
      
      let image = container.querySelector('img');
      expect(image?.className).toContain('class1');
      
      rerender(<ALMImage {...defaultProps} UNSAFE_className="class2" />);
      
      image = container.querySelector('img');
      expect(image?.className).toContain('class2');
      expect(image?.className).not.toContain('class1');
    });
  });

  describe('Accessibility', () => {
    it('should have alt attribute for screen readers', () => {
      const { container } = render(<ALMImage {...defaultProps} />);
      
      const image = container.querySelector('img');
      expect(image?.hasAttribute('alt')).toBe(true);
    });

    it('should never have empty alt attribute when altText is provided', () => {
      const { container } = render(<ALMImage {...defaultProps} altText="Meaningful Description" />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).not.toBe('');
      expect(image?.getAttribute('alt')).toBe('Meaningful Description');
    });

    it('should be queryable by role', () => {
      const { container } = render(<ALMImage {...defaultProps} />);
      
      const image = container.querySelector('img');
      expect(image?.tagName).toBe('IMG');
    });

    it('should support ARIA-compatible alt text', () => {
      const { container } = render(<ALMImage {...defaultProps} altText="Decorative image" />);
      
      const image = container.querySelector('img');
      expect(image?.getAttribute('alt')).toBe('Decorative image');
    });
  });

  describe('Edge Cases', () => {
    it('should handle src with query parameters', () => {
      const srcWithParams = 'https://example.com/image.jpg?width=300&height=200&quality=high';
      
      render(<ALMImage {...defaultProps} src={srcWithParams} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(srcWithParams);
    });

    it('should handle src with hash', () => {
      const srcWithHash = 'https://example.com/image.jpg#section';
      
      render(<ALMImage {...defaultProps} src={srcWithHash} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(srcWithHash);
    });

    it('should handle very long src URL', () => {
      const longSrc = 'https://example.com/' + 'a'.repeat(2000) + '.jpg';
      
      render(<ALMImage {...defaultProps} src={longSrc} />);
      
      const image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(longSrc);
    });

    it('should handle error then successful reload scenario', () => {
      const defaultImageSrc = 'https://example.com/fallback.jpg';
      const { rerender } = render(
        <ALMImage
          {...defaultProps}
          src="https://example.com/broken.jpg"
          defaultImageSrc={defaultImageSrc}
        />
      );
      
      let image = screen.getByRole('img') as HTMLImageElement;
      
      // Trigger error - should switch to fallback
      fireEvent.error(image);
      expect(image.src).toBe(defaultImageSrc);
      
      // Update props with new working image
      const newSrc = 'https://example.com/working.jpg';
      rerender(
        <ALMImage
          {...defaultProps}
          src={newSrc}
          defaultImageSrc={defaultImageSrc}
        />
      );
      
      image = screen.getByRole('img') as HTMLImageElement;
      expect(image.src).toBe(newSrc);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with minimal props', () => {
      const { container } = render(<ALMImage src="test.jpg" altText="Test" />);
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot with all props', () => {
      const { container } = render(
        <ALMImage
          src="https://example.com/image.jpg"
          altText="Full Props Image"
          UNSAFE_className="snapshot-test-class"
          defaultImageSrc="https://example.com/fallback.jpg"
        />
      );
      
      expect(container.firstChild).toMatchSnapshot();
    });

    it('should match snapshot after error fallback', () => {
      const { container } = render(
        <ALMImage
          src="broken.jpg"
          altText="Error Test"
          defaultImageSrc="fallback.jpg"
        />
      );
      
      const image = screen.getByRole('img');
      fireEvent.error(image);
      
      expect(container.firstChild).toMatchSnapshot();
    });
  });
});

