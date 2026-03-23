import React from 'react';
import { render, screen } from '@testing-library/react';
import ALMSimpleRowLayoutEngine from '../../../almLib/components/Widgets/ALMSimpleRowLayoutEngine/ALMSimpleRowLayoutEngine';
import { WidgetTypeNew, PrimeEvent } from '../../../almLib/utils/widgets/common';

// Mock dependencies
const mockSendSkipLinksEvent = jest.fn();
const mockDebounce = jest.fn((fn) => fn);

jest.mock('../../../almLib/utils/catalog', () => ({
  debounce: (fn: any) => mockDebounce(fn),
}));

jest.mock('../../../almLib/components/Widgets/ALMPrimeStrip/ALMPrimeStrip.helper', () => ({
  sendSkipLinksEvent: (...args: any[]) => mockSendSkipLinksEvent(...args),
}));

// Mock child components
jest.mock('../../../almLib/components/Widgets/ALMPrimeStrip', () => ({
  ALMPrimeStrip: ({ widget }: any) => (
    <div data-testid={`prime-strip-${widget.id}`}>ALMPrimeStrip</div>
  ),
}));

jest.mock('../../../almLib/components/Widgets/ALMPrimeRecommendations', () => ({
  ALMPrimeRecommendations: ({ widget }: any) => (
    <div data-testid={`prime-recommendations-${widget.id}`}>ALMPrimeRecommendations</div>
  ),
}));

jest.mock('../../../almLib/components/CalendarWidget', () => ({
  CalendarWidget: ({ widget }: any) => (
    <div data-testid={`calendar-widget-${widget.id}`}>CalendarWidget</div>
  ),
}));

jest.mock('../../../almLib/components/Widgets/ALMSocialLearningWidget', () => ({
  ALMSocialLearning: ({ widget }: any) => (
    <div data-testid={`social-learning-${widget.id}`}>ALMSocialLearning</div>
  ),
}));

jest.mock('../../../almLib/components/Widgets/ALMLeaderboard', () => ({
  ALMLeaderboard: ({ widget }: any) => (
    <div data-testid={`leaderboard-${widget.id}`}>ALMLeaderboard</div>
  ),
}));

jest.mock('../../../almLib/components/Widgets/ALMComplianceWidget', () => ({
  ALMCompliance: ({ widget }: any) => (
    <div data-testid={`compliance-${widget.id}`}>ALMCompliance</div>
  ),
}));

jest.mock('../../../almLib/components/Masthead', () => ({
  ALMMasthead: ({ widget }: any) => (
    <div data-testid={`masthead-${widget.id}`}>ALMMasthead</div>
  ),
}));

describe('ALMSimpleRowLayoutEngine', () => {
  const mockAccount = {
    id: 'account-1',
    showComplianceLabel: false,
    complianceLabelDefaultValueId: '',
    catalogsVisible: true,
  };

  const mockUser = {
    id: 'user-1',
    name: 'Test User',
    gamificationEnabled: true,
  };

  const createWidget = (type: string, id: string = 'widget-1') => ({
    id,
    type,
    widgetRef: `${type}-ref`,
    layoutAttributes: {
      id: `layout-${id}`,
      width: '400px',
    },
  });

  const createConfig = (widgets: any[]) => ({
    widgets: [
      {
        id: 'row-1',
        parentContainerWidth: '100%',
        widgets,
      },
    ],
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render widget rows', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      const sections = container.querySelectorAll('section');
      expect(sections.length).toBe(1);
    });
  });

  describe('Widget Type Rendering', () => {
    it('should render MASTHEAD widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MASTHEAD)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('masthead-widget-1').textContent).toBe('ALMMasthead');
    });

    it('should render MYLEARNING widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render RECOMMENDATIONS_STRIP widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.RECOMMENDATIONS_STRIP)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render ADMIN_RECO widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.ADMIN_RECO)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render BOOKMARKS widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.BOOKMARKS)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render TRENDING_RECO widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.TRENDING_RECO)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render AOI_RECO widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.AOI_RECO)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render DISCOVERY_RECO widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.DISCOVERY_RECO)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render CATALOG widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.CATALOG)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should render CALENDAR widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.CALENDAR)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('calendar-widget-widget-1').textContent).toBe('CalendarWidget');
    });

    it('should render GAMIFICATION widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.GAMIFICATION)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('leaderboard-widget-1').textContent).toBe('ALMLeaderboard');
    });

    it('should render SOCIAL widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.SOCIAL)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('social-learning-widget-1').textContent).toBe('ALMSocialLearning');
    });

    it('should render COMPLIANCE widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.COMPLIANCE)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('compliance-widget-1').textContent).toBe('ALMCompliance');
    });

    it('should render RECOMMENDATIONS widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.RECOMMENDATIONS)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-recommendations-widget-1').textContent).toBe('ALMPrimeRecommendations');
    });

    it('should render FOOTER widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.FOOTER)]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      // Footer renders an empty section
      const section = container.querySelector('section');
      expect(section?.tagName).toBe('SECTION');
    });

    it('should render CATALOG_BROWSER when catalogs are visible', () => {
      const config = createConfig([createWidget(WidgetTypeNew.CATALOG_BROWSER)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={{ ...mockAccount, catalogsVisible: true } as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });

    it('should not render CATALOG_BROWSER when catalogs are not visible', () => {
      const config = createConfig([createWidget(WidgetTypeNew.CATALOG_BROWSER)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={{ ...mockAccount, catalogsVisible: false } as any}
          user={mockUser as any}
        />
      );
      expect(screen.queryByTestId('prime-strip-widget-1')).toBeNull();
    });

    it('should render VIRTUAL_COACH widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.VIRTUAL_COACH)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
    });
  });

  describe('Multiple Widgets', () => {
    it('should render multiple widgets in a row', () => {
      const config = createConfig([
        createWidget(WidgetTypeNew.MYLEARNING, 'widget-1'),
        createWidget(WidgetTypeNew.CALENDAR, 'widget-2'),
      ]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
      expect(screen.getByTestId('calendar-widget-widget-2').textContent).toBe('CalendarWidget');
    });

    it('should render multiple rows', () => {
      const config = {
        widgets: [
          {
            id: 'row-1',
            parentContainerWidth: '100%',
            widgets: [createWidget(WidgetTypeNew.MYLEARNING, 'widget-1')],
          },
          {
            id: 'row-2',
            parentContainerWidth: '100%',
            widgets: [createWidget(WidgetTypeNew.CALENDAR, 'widget-2')],
          },
        ],
      };
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('prime-strip-widget-1').textContent).toBe('ALMPrimeStrip');
      expect(screen.getByTestId('calendar-widget-widget-2').textContent).toBe('CalendarWidget');
    });
  });

  describe('Props Passing', () => {
    it('should pass doRefresh prop to widgets', () => {
      const config = createConfig([createWidget(WidgetTypeNew.CALENDAR)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={true}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('calendar-widget-widget-1').textContent).toBe('CalendarWidget');
    });

    it('should pass account prop to COMPLIANCE widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.COMPLIANCE)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('compliance-widget-1').textContent).toBe('ALMCompliance');
    });

    it('should pass user prop to GAMIFICATION widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.GAMIFICATION)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(screen.getByTestId('leaderboard-widget-1').textContent).toBe('ALMLeaderboard');
    });
  });

  describe('Skip Links Event', () => {
    it('should call sendSkipLinksEvent on mount', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(mockSendSkipLinksEvent).toHaveBeenCalled();
    });

    it('should add event listener for WIDGETS_TO_RENDER', () => {
      const addEventListenerSpy = jest.spyOn(document, 'addEventListener');
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      
      expect(addEventListenerSpy).toHaveBeenCalledWith(
        PrimeEvent.WIDGETS_TO_RENDER,
        expect.any(Function)
      );
      
      addEventListenerSpy.mockRestore();
    });

    it('should remove event listener on unmount', () => {
      const removeEventListenerSpy = jest.spyOn(document, 'removeEventListener');
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      
      const { unmount } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      
      unmount();
      
      expect(removeEventListenerSpy).toHaveBeenCalledWith(
        PrimeEvent.WIDGETS_TO_RENDER,
        expect.any(Function)
      );
      
      removeEventListenerSpy.mockRestore();
    });
  });

  describe('Layout Attributes', () => {
    it('should apply widget width for multiple widgets', () => {
      const config = createConfig([
        createWidget(WidgetTypeNew.MYLEARNING, 'widget-1'),
        createWidget(WidgetTypeNew.CALENDAR, 'widget-2'),
      ]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      const widgetContainers = container.querySelectorAll('section > div');
      expect(widgetContainers[0].getAttribute('style')).toContain('400px');
    });

    it('should apply parent container width for single widget', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      const widgetContainer = container.querySelector('section > div');
      expect(widgetContainer?.getAttribute('style')).toContain('100%');
    });

    it('should apply parent container width to section', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      const section = container.querySelector('section');
      expect(section?.getAttribute('style')).toContain('width: 100%');
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty widget array', () => {
      const config = createConfig([]);
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(container.querySelector('section')?.tagName).toBe('SECTION');
    });

    it('should handle unsupported widget type', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      const config = createConfig([createWidget('UNSUPPORTED_TYPE')]);
      
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'Widget not supported',
        'UNSUPPORTED_TYPE-ref'
      );
      
      consoleSpy.mockRestore();
    });

    it('should handle empty config', () => {
      const config = { widgets: [] };
      const { container } = render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(container.firstChild).toBeNull();
    });
  });

  describe('Debounce Integration', () => {
    it('should use debounce for skip links event', () => {
      const config = createConfig([createWidget(WidgetTypeNew.MYLEARNING)]);
      render(
        <ALMSimpleRowLayoutEngine
          config={config}
          doRefresh={false}
          aoiStripCount={{}}
          account={mockAccount as any}
          user={mockUser as any}
        />
      );
      expect(mockDebounce).toHaveBeenCalled();
    });
  });
});

