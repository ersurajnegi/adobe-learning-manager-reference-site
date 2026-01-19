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
import ALMMasthead from '../../../components/Masthead/ALMMasthead';

// Mock dependencies
const mockGetAnnouncements = jest.fn();
const mockMastheadImageMap = {
  en: 'https://example.com/en/masthead.jpg',
  es: 'https://example.com/es/masthead.jpg',
};

jest.mock('../../../hooks/widgets/masthead/useMasthead', () => ({
  useMasthead: () => ({
    getAnnouncements: mockGetAnnouncements,
    mastheadImageMap: mockMastheadImageMap,
  }),
}));

jest.mock('../../../utils/translationService', () => ({
  getPreferredLocalizedMetadata: (data: any) => data,
  GetTranslation: (key: string) => {
    const translations: { [key: string]: string } = {
      'text.skipToMastHead': 'Skip to Masthead',
      'alm.text.mastHeadImageAltText': 'Masthead Image',
    };
    return translations[key] || key;
  },
}));

jest.mock('../../../utils/jsonAPIAdapter', () => ({
  JsonApiParse: (data: any) => data,
}));

jest.mock('../../../utils/widgets/utils', () => ({
  IsAnyUrl: (url: string) => url.startsWith('http://') || url.startsWith('https://'),
  LoadScript: jest.fn().mockResolvedValue(true),
}));

jest.mock('../../../utils/widgets/windowWrapper', () => ({
  GetBrightCoveAccountId: () => 'test-account-id',
  GetBrightCovePlayerId: () => 'test-player-id',
  GetPrimeWindow: () => ({
    videojs: jest.fn(() => ({
      error: jest.fn(() => null),
      controls: jest.fn(),
      muted: jest.fn(),
      ready: jest.fn((callback: Function) => callback()),
      currentTime: jest.fn(),
      play: jest.fn().mockResolvedValue(true),
      on: jest.fn(),
      pause: jest.fn(),
      errors: {
        timeout: jest.fn(),
      },
    })),
  }),
}));

jest.mock('../../../utils/swipeDetector', () => ({
  swipeEvents: jest.fn(),
}));

jest.mock('../../../contextProviders/DeviceContextProvider', () => ({
  useDeviceTypeContext: () => ({
    isMobile: false,
    isTablet: false,
    isDesktop: true,
  }),
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/ChevronLeft', () => {
  return function ChevronLeft() {
    return <svg data-testid="chevron-left">ChevronLeft</svg>;
  };
});

jest.mock('@spectrum-icons/workflow/ChevronRight', () => {
  return function ChevronRight() {
    return <svg data-testid="chevron-right">ChevronRight</svg>;
  };
});

// Mock ALMErrorBoundary
jest.mock('../../../components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div>{children}</div>,
}));

describe('ALMMasthead', () => {
  const defaultMessages = {
    'alm.text.mastHeadDot': 'Slide {0}',
    'alm.text.learnMore': 'Learn More',
    'alm.text.previousSlide': 'Previous Slide',
    'alm.text.nextSlide': 'Next Slide',
    'alm.text.mastHeadHeading': 'Carousel with {0} slides',
    'alm.text.mastHeadHeadingWithOneSlide': 'Masthead',
    'alm.text.masthead.sr.description': 'Use arrow keys to navigate',
  };

  const defaultWidget = {
    attributes: {
      size: 'medium',
      heading: '',
    },
    layoutAttributes: {
      id: 'masthead-1',
    },
  };

  const defaultMastHeads = [
    {
      actionUrl: 'https://example.com/action1',
      contentMetaData: {
        contentUrl: 'https://example.com/image1.jpg',
        contentType: 'IMAGE',
        altText: 'First Slide',
      },
    },
  ];

  const renderWithIntl = (component: React.ReactElement) => {
    return render(
      <IntlProvider locale="en" messages={defaultMessages}>
        {component}
      </IntlProvider>
    );
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetAnnouncements.mockResolvedValue({
      adminAnnouncementList: [],
    });

    // Mock setInterval
    global.setInterval = jest.fn((callback: Function, delay: number) => {
      return 123 as any;
    }) as any;
    
    // Mock clearInterval
    global.clearInterval = jest.fn();
  });

  describe('Basic Rendering', () => {
    it('should render masthead container', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        expect(container.querySelector('#carousel')).toBeTruthy();
        done();
      }, 200);
    });

    it('should render with default masthead when no data provided', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={[]} />
      );
      
      setTimeout(() => {
        expect(container.querySelector('#mastHead')).toBeTruthy();
        done();
      }, 200);
    });

    it('should render masthead images', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const images = document.querySelectorAll('[id^="IMAGE-"]');
        expect(images.length).toBeGreaterThan(0);
        done();
      }, 200);
    });
  });

  describe('Navigation Arrows', () => {
    it('should render left arrow button', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        expect(screen.getByTestId('chevron-left')).toBeTruthy();
        done();
      }, 200);
    });

    it('should render right arrow button', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        expect(screen.getByTestId('chevron-right')).toBeTruthy();
        done();
      }, 200);
    });

    it('should have correct aria-label for previous button', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const prevButton = container.querySelector('#rotateLeft');
        expect(prevButton?.getAttribute('aria-label')).toBe('Previous Slide');
        done();
      }, 200);
    });

    it('should have correct aria-label for next button', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const nextButton = container.querySelector('#rotateRight');
        expect(nextButton?.getAttribute('aria-label')).toBe('Next Slide');
        done();
      }, 200);
    });
  });

  describe('Learn More Button', () => {
    it('should render learn more button', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        expect(screen.getByText('Learn More')).toBeTruthy();
        done();
      }, 200);
    });

    it('should hide learn more button when no actionUrl', (done) => {
      const mastHeadsWithoutAction = [
        {
          contentMetaData: {
            contentUrl: 'https://example.com/image1.jpg',
            contentType: 'IMAGE',
            altText: 'First Slide',
          },
        },
      ];
      
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={mastHeadsWithoutAction} />
      );
      
      setTimeout(() => {
        const button = container.querySelector('#continue') as HTMLElement;
        expect(button?.style.visibility).toBe('hidden');
        done();
      }, 200);
    });
  });

  describe('Accessibility', () => {
    it('should have complementary role on carousel', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const carousel = container.querySelector('#carousel');
        expect(carousel?.getAttribute('role')).toBe('complementary');
        done();
      }, 200);
    });

    it('should have aria-labelledby on carousel', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const carousel = container.querySelector('#carousel');
        expect(carousel?.getAttribute('aria-labelledby')).toBe('masthead_title');
        done();
      }, 200);
    });

    it('should have aria-describedby on carousel', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const carousel = container.querySelector('#carousel');
        expect(carousel?.getAttribute('aria-describedby')).toBe('masthead_desc');
        done();
      }, 200);
    });

    it('should have screen reader only title', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const title = document.querySelector('#masthead_title');
        expect(title).toBeTruthy();
        done();
      }, 200);
    });

    it('should have alt text on images', (done) => {
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        const image = document.querySelector('[alt="First Slide"]');
        expect(image).toBeTruthy();
        done();
      }, 200);
    });
  });

  describe('Edge Cases', () => {
    it('should handle undefined mastHeads', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={undefined} />
      );
      
      setTimeout(() => {
        expect(container.querySelector('#carousel')).toBeTruthy();
        done();
      }, 200);
    });

    it('should handle empty mastHeads array', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={[]} />
      );
      
      setTimeout(() => {
        expect(container.querySelector('#carousel')).toBeTruthy();
        done();
      }, 200);
    });

    it('should handle missing altText', (done) => {
      const mastHeadWithoutAlt = [
        {
          contentMetaData: {
            contentUrl: 'https://example.com/image1.jpg',
            contentType: 'IMAGE',
          },
        },
      ];
      
      renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={mastHeadWithoutAlt} />
      );
      
      setTimeout(() => {
        const image = document.querySelector('[alt="Masthead Image"]');
        expect(image).toBeTruthy();
        done();
      }, 200);
    });
  });

  describe('Snapshot Tests', () => {
    it('should match snapshot with single masthead', (done) => {
      const { container } = renderWithIntl(
        <ALMMasthead widget={defaultWidget} mastHeads={defaultMastHeads} />
      );
      
      setTimeout(() => {
        expect(container.querySelector('#carousel')).toBeTruthy();
        expect(container.firstChild).toMatchSnapshot();
        done();
      }, 200);
    });
  });
});
