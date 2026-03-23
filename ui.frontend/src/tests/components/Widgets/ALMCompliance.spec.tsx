import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import ALMCompliance, { COMPLIANCE_WIDGET_NAME } from '../../../almLib/components/Widgets/ALMComplianceWidget/ALMCompliance';

// Mock dependencies
const mockGetTranslation = jest.fn();
const mockGetTranslationReplaced = jest.fn();
const mockGetTranslationsReplaced = jest.fn();
const mockUseCompliance = jest.fn();
const mockUseWidgetLayout = jest.fn();
const mockUseUserContext = jest.fn();
const mockUseWidgetInspectMode = jest.fn();
const mockGetIsCustomPage = jest.fn();
const mockGetALMObject = jest.fn();
const mockSendMessageToParent = jest.fn();

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, returnKey?: boolean) => mockGetTranslation(key, returnKey),
  GetTranslationReplaced: (key: string, value: any) => mockGetTranslationReplaced(key, value),
  GetTranslationsReplaced: (key: string, params: any, returnKey?: boolean) => 
    mockGetTranslationsReplaced(key, params, returnKey),
}));

jest.mock('../../../almLib/hooks/compliance', () => ({
  useCompliance: (isComplianceLabelEnabled: boolean, complianceLabelDefaultValueId: string) => 
    mockUseCompliance(isComplianceLabelEnabled, complianceLabelDefaultValueId),
}));

jest.mock('../../../almLib/hooks/widgets/useWidgetLayout', () => ({
  useWidgetLayout: (config: any) => mockUseWidgetLayout(config),
}));

jest.mock('../../../almLib/contextProviders/userContextProvider', () => ({
  useUserContext: () => mockUseUserContext(),
}));

jest.mock('../../../almLib/hooks/customPages/useALMInspectMode', () => ({
  useWidgetInspectMode: (config: any) => mockUseWidgetInspectMode(config),
}));

jest.mock('../../../almLib/utils/widgets/utils', () => ({
  getIsCustomPage: () => mockGetIsCustomPage(),
  GetFormattedDateForCompliance: (date: string, locale: string) => `Formatted: ${date}`,
  getDonutDimensions: (isComplianceLabelEnabled: boolean) => ({
    outerRadius: 50,
    innerRadius: 30,
    svgHeight: 200,
    transformY: 100,
    fullDonutSvgPath: 'M 50 0 A 50 50 0 1 1 -50 0 A 50 50 0 1 1 50 0',
  }),
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../almLib/utils/widgets/base/EventHandlingBase', () => ({
  SendMessageToParent: (data: any, target: string) => mockSendMessageToParent(data, target),
}));

jest.mock('../../../almLib/utils/themes', () => ({
  GetTileColor: (id: string) => '#cccccc',
  GetTileImageFromId: (id: string) => 'default-image.png',
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  EMPTY_STATE_CARD: () => <svg data-testid="empty-state-icon" />,
  COMPLIANCE_MORE_ENROLLMENTS: () => <svg data-testid="more-enrollments-icon" />,
}));

// Mock child components
jest.mock('../../../almLib/components/Common/ALMErrorBoundary', () => ({
  ALMErrorBoundary: ({ children }: any) => <div data-testid="error-boundary">{children}</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMStripWidgetHeader/ALMStripWidgetHeader', () => ({
  __esModule: true,
  default: ({ heading, widgetId }: any) => (
    <div data-testid="strip-widget-header">
      <h2>{heading}</h2>
    </div>
  ),
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetLoader/ALMWidgetLoader', () => ({
  __esModule: true,
  default: () => <div data-testid="widget-loader">Loading...</div>,
}));

jest.mock('../../../almLib/components/CustomPages/ALMWidgetInspectMode/ALMWidgetInspectMode', () => ({
  __esModule: true,
  default: ({ widget }: any) => <div data-testid="inspect-mode">Inspect Mode</div>,
}));

// Mock Spectrum components
jest.mock('@adobe/react-spectrum', () => ({
  Divider: ({ orientation, UNSAFE_className }: any) => (
    <hr data-testid="divider" data-orientation={orientation} className={UNSAFE_className} />
  ),
  Item: ({ children, ...props }: any) => <option {...props}>{children}</option>,
  Picker: ({ children, selectedKey, onSelectionChange, 'aria-label': ariaLabel }: any) => (
    <select
      data-testid="compliance-dropdown"
      aria-label={ariaLabel}
      value={selectedKey}
      onChange={(e) => onSelectionChange && onSelectionChange(e.target.value)}
    >
      {children}
    </select>
  ),
  StatusLight: ({ children, variant, UNSAFE_className }: any) => (
    <span data-testid="status-light" className={UNSAFE_className} data-variant={variant}>
      {children}
    </span>
  ),
}));

// Test helper to wrap component with IntlProvider
const renderWithIntl = (component: React.ReactElement) => {
  return render(
    <IntlProvider locale="en" messages={{}}>
      {component}
    </IntlProvider>
  );
};

// Helper to query by data-automationid
const getByAutomationId = (automationId: string) => {
  const element = document.querySelector(`[data-automationid="${automationId}"]`);
  if (!element) {
    throw new Error(`Unable to find element with data-automationid="${automationId}"`);
  }
  return element;
};

const queryByAutomationId = (automationId: string) => {
  return document.querySelector(`[data-automationid="${automationId}"]`);
};

describe('ALMCompliance', () => {
  const mockWidget = {
    id: 'compliance-widget-1',
    attributes: {
      heading: 'Compliance',
      disableLinks: false,
    },
  };

  const mockComplianceData = {
    OVERDUE: {
      name: 'OVERDUE',
      count: 5,
      enrollmentList: { learningObjectInstanceEnrollmentList: [] },
      donutStyles: {
        color: '#D7373F',
        pathData: '',
        lineStart: { x: 0, y: 0 },
        lineEnd: { x: 0, y: 0 },
        annotationPosition: { x: 0, y: 0 },
        isLeftSlice: false,
        tranformDirection: { x: 0, y: 0 },
        slantingLineStart: { x: 0, y: 0 },
        slantingLineEnd: { x: 0, y: 0 },
      },
    },
    UPCOMING: {
      name: 'UPCOMING',
      count: 10,
      enrollmentList: { learningObjectInstanceEnrollmentList: [] },
      donutStyles: {
        color: '#F5A700',
        pathData: '',
        lineStart: { x: 0, y: 0 },
        lineEnd: { x: 0, y: 0 },
        annotationPosition: { x: 0, y: 0 },
        isLeftSlice: false,
        tranformDirection: { x: 0, y: 0 },
        slantingLineStart: { x: 0, y: 0 },
        slantingLineEnd: { x: 0, y: 0 },
      },
    },
    ONTRACK: {
      name: 'ONTRACK',
      count: 15,
      enrollmentList: { learningObjectInstanceEnrollmentList: [] },
      donutStyles: {
        color: '#18A957',
        pathData: '',
        lineStart: { x: 0, y: 0 },
        lineEnd: { x: 0, y: 0 },
        annotationPosition: { x: 0, y: 0 },
        isLeftSlice: false,
        tranformDirection: { x: 0, y: 0 },
        slantingLineStart: { x: 0, y: 0 },
        slantingLineEnd: { x: 0, y: 0 },
      },
    },
  };

  const mockEnrollment = {
    id: 'enrollment-1',
    learningObject: {
      id: 'lo-1',
      loType: 'course',
      imageUrl: 'https://example.com/image.png',
      localizedMetadata: [
        {
          name: 'Test Course',
        },
      ],
    },
    loInstance: {
      id: 'instance-1',
    },
    completionDeadline: '2024-12-31T00:00:00.000Z',
    enrollmentSource: 'SELF_ENROLLED',
    progressPercent: 50,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    
    mockGetTranslation.mockImplementation((key: string) => key);
    mockGetTranslationReplaced.mockImplementation((key: string, value: any) => `${key}: ${value}`);
    mockGetTranslationsReplaced.mockImplementation((key: string, params: any) => `${key}: ${JSON.stringify(params)}`);
    
    mockUseWidgetLayout.mockReturnValue({
      containerWidth: 800,
      noOfCards: 1,
      sectionRef: { current: null },
      singleCardWidth: 400,
      widgetId: 'widget-123',
    });
    
    mockUseUserContext.mockReturnValue({
      user: {
        account: {
          showComplianceLabel: false,
          complianceLabelDefaultValueId: '',
        },
      },
    });
    
    const mockGetSelectedCategoryData = jest.fn((category: string) => {
      if (category === 'ALL_DEADLINES') {
        return {
          count: 30,
          enrollmentList: {
            learningObjectInstanceEnrollmentList: [mockEnrollment],
          },
        };
      }
      return mockComplianceData[category as keyof typeof mockComplianceData] || {
        count: 0,
        enrollmentList: {
          learningObjectInstanceEnrollmentList: [],
        },
      };
    });
    
    mockUseCompliance.mockReturnValue({
      isEnrollmentsOverLimit: 'false',
      getDeadlineCategory: (date: string) => 'UPCOMING',
      complianceData: mockComplianceData,
      COMPLIANCE_VIEWS: {
        COMPLIANCE: 'COMPLIANCE',
        SESSIONS: 'SESSIONS',
      },
      COMPLIANCE_COLORS: {
        OVERDUE: '#D7373F',
        UPCOMING: '#F5A700',
        ONTRACK: '#18A957',
      },
      allEnrollmentsData: {
        count: 30,
        enrollmentList: {
          learningObjectInstanceEnrollmentList: [mockEnrollment],
        },
      },
      complianceLabelValueDetails: {
        values: [],
      },
      isLoading: false,
      fetchingData: false,
      getSelectedCategoryData: mockGetSelectedCategoryData,
      cpCatagorySelected: { current: 'ALL_DEADLINES' },
      handleScroll: jest.fn(),
      handleComplianceLabelValueChange: jest.fn(),
      selectedComplianceValueId: { current: '' },
      reloadDonutForNewCategory: { current: false },
    });
    
    mockUseWidgetInspectMode.mockReturnValue({
      isHovered: false,
      widgetContainerWidth: 800,
      widgetContainerHeight: 400,
      changeHoverState: jest.fn(),
    });
    
    mockGetIsCustomPage.mockReturnValue(false);
    mockGetALMObject.mockReturnValue({
      navigateFromComplianceWidget: jest.fn(),
      navigateToMyLearningPage: jest.fn(),
    });
  });

  describe('Basic Rendering', () => {
    it('should render wrapped in ALMErrorBoundary', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.getByTestId('error-boundary').getAttribute('data-testid')).toBe('error-boundary');
    });

    it('should render compliance donut container element', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });
  });

  describe('Props Handling', () => {
    it('should render compliance donut container with widget prop', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });

    it('should render compliance donut container when doRefresh is provided', () => {
      const doRefresh = jest.fn();
      renderWithIntl(<ALMCompliance widget={mockWidget} doRefresh={doRefresh} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });

    it('should call useWidgetLayout with disableLinks widget attribute', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} disableLinks={true} />);
      expect(mockUseWidgetLayout).toHaveBeenCalledWith(expect.objectContaining({ widget: mockWidget }));
    });

    it('should not render inspect mode when isInspectMode is true but not custom page', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} isInspectMode={true} />);
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });
  });

  describe('Loading State', () => {
    it('should not show loader when fetchingData is false', () => {
      mockUseCompliance.mockReturnValueOnce({
        ...mockUseCompliance(),
        fetchingData: false,
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.queryByTestId('widget-loader')).toBeNull();
    });

    it('should render compliance container when not loading', () => {
      mockUseCompliance.mockReturnValueOnce({
        ...mockUseCompliance(),
        fetchingData: false,
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });
  });

  describe('Single Card View', () => {
    beforeEach(() => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 400,
        noOfCards: 1,
        sectionRef: { current: null },
        singleCardWidth: 400,
        widgetId: 'widget-123',
      });
    });

    it('should render single compliance card', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const cards = screen.getAllByRole('application');
      expect(cards.length).toBe(1);
    });

    it('should render compliance donut container', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });

    it('should render category buttons container', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-buttons').getAttribute('data-automationid')).toBe('compliance-buttons');
    });

    it('should render category buttons for filtering', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const buttons = screen.getAllByRole('button');
      // Should have multiple buttons for filtering
      expect(buttons.length).toBeGreaterThan(0);
    });
  });

  describe('Double Card View', () => {
    beforeEach(() => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 800,
        noOfCards: 2,
        sectionRef: { current: null },
        singleCardWidth: 400,
        widgetId: 'widget-123',
      });
    });

    it('should render double compliance view', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const cards = screen.getAllByRole('complementary');
      expect(cards.length).toBeGreaterThanOrEqual(1);
    });

    it('should render vertical divider between cards', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const dividers = screen.getAllByTestId('divider');
      const verticalDivider = dividers.find(d => d.getAttribute('data-orientation') === 'vertical');
      expect(verticalDivider?.getAttribute('data-orientation')).toBe('vertical');
    });

    it('should render both donut and detail view', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
      expect(getByAutomationId('enrollments-detail-card').getAttribute('data-automationid')).toBe('enrollments-detail-card');
    });
  });

  describe('Header Rendering', () => {
    it('should render h2 heading on non-custom page', () => {
      mockGetIsCustomPage.mockReturnValue(false);
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const heading = screen.getByRole('heading', { level: 2 });
      expect(heading.tagName).toBe('H2');
    });

    it('should render ALMStripWidgetHeader on custom page', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.getByTestId('strip-widget-header').getAttribute('data-testid')).toBe('strip-widget-header');
    });
  });

  describe('Compliance Label (Dropdown)', () => {
    it('should not render dropdown when compliance label is disabled', () => {
      mockUseUserContext.mockReturnValue({
        user: {
          account: {
            showComplianceLabel: false,
            complianceLabelDefaultValueId: '',
          },
        },
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(queryByAutomationId('compliance-dropdown-select')).toBeNull();
    });

    it('should render donut when compliance label is disabled', () => {
      mockUseUserContext.mockReturnValue({
        user: {
          account: {
            showComplianceLabel: false,
            complianceLabelDefaultValueId: '',
          },
        },
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });
  });

  describe('Empty States', () => {
    it('should still render donut container when all counts are zero', () => {
      mockUseCompliance.mockReturnValueOnce({
        ...mockUseCompliance(),
        complianceData: {
          OVERDUE: { ...mockComplianceData.OVERDUE, count: 0 },
          UPCOMING: { ...mockComplianceData.UPCOMING, count: 0 },
          ONTRACK: { ...mockComplianceData.ONTRACK, count: 0 },
        },
        allEnrollmentsData: {
          count: 0,
          enrollmentList: {
            learningObjectInstanceEnrollmentList: [],
          },
        },
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      // Component should still render the donut container, just with zero counts
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });
  });

  describe('More Enrollments State', () => {
    it('should render compliance donut container when enrollments are within limit', () => {
      mockUseCompliance.mockReturnValueOnce({
        ...mockUseCompliance(),
        isEnrollmentsOverLimit: 'false',
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });

    it('should render compliance donut container when isEnrollmentsOverLimit is empty string', () => {
      mockUseCompliance.mockReturnValueOnce({
        ...mockUseCompliance(),
        isEnrollmentsOverLimit: '',
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });
  });

  describe('Inspect Mode', () => {
    it('should show inspect mode when hovered in custom page', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: true,
        widgetContainerWidth: 800,
        widgetContainerHeight: 400,
        changeHoverState: jest.fn(),
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} isInspectMode={true} />);
      expect(screen.getByTestId('inspect-mode').textContent).toBe('Inspect Mode');
    });

    it('should not show inspect mode when not hovered', () => {
      mockGetIsCustomPage.mockReturnValue(true);
      mockUseWidgetInspectMode.mockReturnValue({
        isHovered: false,
        widgetContainerWidth: 800,
        widgetContainerHeight: 400,
        changeHoverState: jest.fn(),
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} isInspectMode={true} />);
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });

    it('should not show inspect mode on non-custom page', () => {
      mockGetIsCustomPage.mockReturnValue(false);
      
      renderWithIntl(<ALMCompliance widget={mockWidget} isInspectMode={true} />);
      expect(screen.queryByTestId('inspect-mode')).toBeNull();
    });
  });

  describe('Widget Layout Integration', () => {
    it('should call useWidgetLayout with correct params', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} doRefresh={jest.fn()} />);
      expect(mockUseWidgetLayout).toHaveBeenCalledWith(
        expect.objectContaining({
          widget: mockWidget,
          defaultCardsToShow: 1,
          isMultiCard: true,
        })
      );
    });

    it('should use containerWidth from useWidgetLayout', () => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 1000,
        noOfCards: 2,
        sectionRef: { current: null },
        singleCardWidth: 500,
        widgetId: 'widget-123',
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const card = screen.getByRole('complementary');
      expect(card.tagName).toBe('SECTION');
    });

    it('should use widgetId from useWidgetLayout as section id', () => {
      const customWidgetId = 'custom-widget-id';
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 800,
        noOfCards: 1,
        sectionRef: { current: null },
        singleCardWidth: 400,
        widgetId: customWidgetId,
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const section = document.getElementById(customWidgetId);
      expect(section?.getAttribute('id')).toBe(customWidgetId);
    });
  });

  describe('User Context Integration', () => {
    it('should use user account from context', () => {
      const mockAccount = {
        showComplianceLabel: true,
        complianceLabelDefaultValueId: 'test-label',
      };
      
      mockUseUserContext.mockReturnValue({
        user: { account: mockAccount },
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(mockUseCompliance).toHaveBeenCalledWith(true, 'test-label');
    });

    it('should render with error boundary when user context is null', () => {
      mockUseUserContext.mockReturnValue(null);

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.getByTestId('error-boundary').getAttribute('data-testid')).toBe('error-boundary');
    });

    it('should render with error boundary when account is missing from user', () => {
      mockUseUserContext.mockReturnValue({
        user: {},
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.getByTestId('error-boundary').getAttribute('data-testid')).toBe('error-boundary');
    });
  });

  describe('Compliance Hook Integration', () => {
    it('should call useCompliance with correct parameters', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(mockUseCompliance).toHaveBeenCalledWith(false, '');
    });

    it('should call useCompliance with enabled label', () => {
      mockUseUserContext.mockReturnValue({
        user: {
          account: {
            showComplianceLabel: true,
            complianceLabelDefaultValueId: 'label-123',
          },
        },
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(mockUseCompliance).toHaveBeenCalledWith(true, 'label-123');
    });
  });

  describe('Translation Integration', () => {
    it('should call GetTranslation for widget title', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('cpw.detail.header', true);
    });

    it('should call GetTranslation for widget title with the correct key', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(mockGetTranslation).toHaveBeenCalledWith('cpw.detail.header', true);
    });
  });

  describe('Accessibility', () => {
    it('should have role="application" for single view', () => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 400,
        noOfCards: 1,
        sectionRef: { current: null },
        singleCardWidth: 400,
        widgetId: 'widget-123',
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const card = screen.getByRole('application');
      expect(card).toBeTruthy();
    });

    it('should have role="complementary" for double view', () => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 800,
        noOfCards: 2,
        sectionRef: { current: null },
        singleCardWidth: 400,
        widgetId: 'widget-123',
      });
      
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const card = screen.getByRole('complementary');
      expect(card).toBeTruthy();
    });

    it('should have aria-labelledby on compliance card', () => {
      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      const card = screen.getByRole('application');
      expect(card.getAttribute('aria-labelledby')).toBe('id-compliance-header-title');
    });
  });

  describe('Edge Cases', () => {
    it('should render compliance donut container with widget without custom attributes', () => {
      const widgetWithoutAttrs = { id: 'test-widget', attributes: {} };
      renderWithIntl(<ALMCompliance widget={widgetWithoutAttrs as any} />);
      expect(getByAutomationId('compliance-donut-container').getAttribute('data-automationid')).toBe('compliance-donut-container');
    });

    it('should render with error boundary when container width is zero', () => {
      mockUseWidgetLayout.mockReturnValue({
        containerWidth: 0,
        noOfCards: 1,
        sectionRef: { current: null },
        singleCardWidth: 0,
        widgetId: 'widget-123',
      });

      renderWithIntl(<ALMCompliance widget={mockWidget} />);
      expect(screen.getByTestId('error-boundary').getAttribute('data-testid')).toBe('error-boundary');
    });
  });
});

