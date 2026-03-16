import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { IntlProvider } from 'react-intl';
import PrimeCommunityBoard from '../../../almLib/components/Community/PrimeCommunityBoard/PrimeCommunityBoard';

// Mock dependencies
const mockNavigateToBoardDetailsPage = jest.fn();
const mockReportBoard = jest.fn();
const mockAlmAlert = jest.fn();
const mockAlmConfirmationAlert = jest.fn();
const mockGetALMObject = jest.fn();
const mockGetFormattedDate = jest.fn();
const mockGetTranslation = jest.fn();

jest.mock('../../../almLib/hooks/community', () => ({
  useBoardOptions: () => ({
    reportBoard: mockReportBoard,
  }),
}));

jest.mock('../../../almLib/common/Alert/useAlert', () => ({
  useAlert: () => [mockAlmAlert],
}));

jest.mock('../../../almLib/common/Alert/useConfirmationAlert', () => ({
  useConfirmationAlert: () => [mockAlmConfirmationAlert],
}));

jest.mock('../../../almLib/utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../almLib/utils/dateTime', () => ({
  GetFormattedDate: (date: string, locale: string) => mockGetFormattedDate(date, locale),
}));

jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string, fallback: boolean) => mockGetTranslation(key, fallback),
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  SOCIAL_MORE_OPTIONS_SVG: () => '<svg data-testid="more-options-icon"></svg>',
  SOCIAL_ACTIVITY_INDEX_HIGH_SVG: () => '<svg data-testid="activity-high-icon"></svg>',
  SOCIAL_ACTIVITY_INDEX_MEDIUM_SVG: () => '<svg data-testid="activity-medium-icon"></svg>',
  SOCIAL_ACTIVITY_INDEX_LOW_SVG: () => '<svg data-testid="activity-low-icon"></svg>',
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityBoardOptions', () => ({
  PrimeCommunityBoardOptions: ({ reportBoardHandler, copyBoardUrlHandler }: any) => (
    <div data-testid="board-options">
      <button onClick={reportBoardHandler} data-testid="report-board-btn">Report</button>
      <button onClick={copyBoardUrlHandler} data-testid="copy-url-btn">Copy URL</button>
    </div>
  ),
}));

jest.mock('../../../almLib/components/Community/PrimeCommunityObjectBody', () => ({
  PrimeCommunityObjectBody: ({ object, type }: any) => (
    <div data-testid="object-body">
      <span data-testid="object-type">{type}</span>
      <span data-testid="object-id">{object.id}</span>
    </div>
  ),
}));

// Mock Spectrum icons
jest.mock('@spectrum-icons/workflow/GlobeOutline', () => ({
  __esModule: true,
  default: () => <span data-testid="globe-icon">Globe</span>,
}));

jest.mock('@spectrum-icons/workflow/LockOpen', () => ({
  __esModule: true,
  default: () => <span data-testid="lock-open-icon">LockOpen</span>,
}));

jest.mock('@spectrum-icons/workflow/LockClosed', () => ({
  __esModule: true,
  default: () => <span data-testid="lock-closed-icon">LockClosed</span>,
}));

jest.mock('@spectrum-icons/workflow/Info', () => ({
  __esModule: true,
  default: () => <span data-testid="info-icon">Info</span>,
}));

jest.mock('@spectrum-icons/workflow/FileTxt', () => ({
  __esModule: true,
  default: () => <span data-testid="file-icon">FileTxt</span>,
}));

jest.mock('@spectrum-icons/workflow/Visibility', () => ({
  __esModule: true,
  default: () => <span data-testid="visibility-icon">Visibility</span>,
}));

jest.mock('@spectrum-icons/workflow/UserGroup', () => ({
  __esModule: true,
  default: () => <span data-testid="user-group-icon">UserGroup</span>,
}));

jest.mock('@spectrum-icons/workflow/Clock', () => ({
  __esModule: true,
  default: () => <span data-testid="clock-icon">Clock</span>,
}));

describe('PrimeCommunityBoard', () => {
  const renderWithIntl = (component: React.ReactElement) => {
    return render(<IntlProvider locale="en">{component}</IntlProvider>);
  };

  const mockBoard = {
    id: 'board-123',
    name: 'Test Board',
    description: 'Test Description',
    visibility: 'PUBLIC',
    activityLevel: 'HIGH',
    postCount: 10,
    viewsCount: 100,
    userCount: 25,
    dateCreated: '2024-01-01T00:00:00Z',
    createdBy: {
      name: 'John Doe',
      id: 'user-123',
    },
    skills: [
      { id: 'skill-1', name: 'JavaScript' },
      { id: 'skill-2', name: 'React' },
    ],
  };

  beforeEach(() => {
    jest.clearAllMocks();
    mockGetALMObject.mockReturnValue({
      navigateToBoardDetailsPage: mockNavigateToBoardDetailsPage,
    });
    mockGetFormattedDate.mockReturnValue('Jan 1, 2024');
    mockGetTranslation.mockReturnValue('Skills');
    mockReportBoard.mockResolvedValue(undefined);
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText('Test Board')).toBeTruthy();
    });

    it('should render board name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText('Test Board')).toBeTruthy();
    });

    it('should render board options button', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      expect(optionsButton).toBeTruthy();
    });

    it('should render object body component', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('object-body')).toBeTruthy();
      expect(screen.getByTestId('object-type').textContent).toBe('board');
      expect(screen.getByTestId('object-id').textContent).toBe('board-123');
    });

    it('should render with border when showBorder prop is true', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} showBorder={true} />);
      expect(container.querySelector('.primeBoardItemWithBorder')).toBeTruthy();
    });

    it('should render without border when showBorder prop is false', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} showBorder={false} />);
      expect(container.querySelector('.primeBoardItem')).toBeTruthy();
    });
  });

  describe('Board Skills', () => {
    it('should render board skills', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/JavaScript/)).toBeTruthy();
      expect(screen.getByText(/React/)).toBeTruthy();
    });

    it('should display skills with comma separator', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const skillsText = screen.getByText(/JavaScript, React/);
      expect(skillsText).toBeTruthy();
    });

    it('should not render skills section when board has no skills', () => {
      const boardWithoutSkills = { ...mockBoard, skills: undefined };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutSkills} />);
      expect(screen.queryByText(/Skills:/)).toBeNull();
    });

    it('should render single skill without comma', () => {
      const boardWithOneSkill = { ...mockBoard, skills: [{ id: 'skill-1', name: 'JavaScript' }] };
      renderWithIntl(<PrimeCommunityBoard board={boardWithOneSkill} />);
      expect(screen.getByText(/JavaScript/)).toBeTruthy();
    });
  });

  describe('Board Visibility', () => {
    it('should render globe icon for public board', () => {
      const publicBoard = { ...mockBoard, visibility: 'PUBLIC' };
      renderWithIntl(<PrimeCommunityBoard board={publicBoard} />);
      expect(screen.getByTestId('globe-icon')).toBeTruthy();
    });

    it('should render lock closed icon for private board', () => {
      const privateBoard = { ...mockBoard, visibility: 'PRIVATE' };
      renderWithIntl(<PrimeCommunityBoard board={privateBoard} />);
      expect(screen.getByTestId('lock-closed-icon')).toBeTruthy();
    });

    it('should render lock open icon for restricted board', () => {
      const restrictedBoard = { ...mockBoard, visibility: 'RESTRICTED' };
      renderWithIntl(<PrimeCommunityBoard board={restrictedBoard} />);
      expect(screen.getByTestId('lock-open-icon')).toBeTruthy();
    });

    it('should have correct title for public board', () => {
      const publicBoard = { ...mockBoard, visibility: 'PUBLIC' };
      const { container } = renderWithIntl(<PrimeCommunityBoard board={publicBoard} />);
      const iconDiv = container.querySelector('.primeBoardIcon');
      expect(iconDiv?.getAttribute('title')).toBe('Public Board');
    });

    it('should have correct title for private board', () => {
      const privateBoard = { ...mockBoard, visibility: 'PRIVATE' };
      const { container } = renderWithIntl(<PrimeCommunityBoard board={privateBoard} />);
      const iconDiv = container.querySelector('.primeBoardIcon');
      expect(iconDiv?.getAttribute('title')).toBe('Private Board');
    });

    it('should have correct title for restricted board', () => {
      const restrictedBoard = { ...mockBoard, visibility: 'RESTRICTED' };
      const { container } = renderWithIntl(<PrimeCommunityBoard board={restrictedBoard} />);
      const iconDiv = container.querySelector('.primeBoardIcon');
      expect(iconDiv?.getAttribute('title')).toBe('Restricted Board');
    });
  });

  describe('Activity Level', () => {
    it('should display high activity text for HIGH activity level', () => {
      const highActivityBoard = { ...mockBoard, activityLevel: 'HIGH' };
      renderWithIntl(<PrimeCommunityBoard board={highActivityBoard} />);
      expect(screen.getByText('High Activity')).toBeTruthy();
    });

    it('should display normal activity text for NORMAL activity level', () => {
      const normalActivityBoard = { ...mockBoard, activityLevel: 'NORMAL' };
      renderWithIntl(<PrimeCommunityBoard board={normalActivityBoard} />);
      expect(screen.getByText('Normal Activity')).toBeTruthy();
    });

    it('should display low activity text for LOW activity level', () => {
      const lowActivityBoard = { ...mockBoard, activityLevel: 'LOW' };
      renderWithIntl(<PrimeCommunityBoard board={lowActivityBoard} />);
      expect(screen.getByText('Low Activity')).toBeTruthy();
    });

    it('should render info icon for activity level', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('info-icon')).toBeTruthy();
    });
  });

  describe('Board Statistics', () => {
    it('should display post count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText('10 Post(s)')).toBeTruthy();
    });

    it('should display views count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/100/)).toBeTruthy();
      expect(screen.getByText(/View\(s\)/)).toBeTruthy();
    });

    it('should display user count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/25/)).toBeTruthy();
      expect(screen.getByText(/People/)).toBeTruthy();
    });

    it('should render all statistics icons', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('file-icon')).toBeTruthy();
      expect(screen.getByTestId('visibility-icon')).toBeTruthy();
      expect(screen.getByTestId('user-group-icon')).toBeTruthy();
      expect(screen.getByTestId('clock-icon')).toBeTruthy();
    });
  });

  describe('Board Creation Info', () => {
    it('should display formatted creation date', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/Jan 1, 2024/)).toBeTruthy();
      expect(mockGetFormattedDate).toHaveBeenCalledWith('2024-01-01T00:00:00Z', 'en');
    });

    it('should display creator name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/John Doe/)).toBeTruthy();
    });

    it('should display Anonymous when creator name is empty', () => {
      const boardWithAnonymous = {
        ...mockBoard,
        createdBy: { name: '', id: 'user-123' },
      };
      renderWithIntl(<PrimeCommunityBoard board={boardWithAnonymous} />);
      expect(screen.getByText(/Anonymous/)).toBeTruthy();
    });

    it('should display "Created on" and "by" labels', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/Created on/)).toBeTruthy();
      expect(screen.getByText(/by/)).toBeTruthy();
    });
  });

  describe('Board Options', () => {
    it('should toggle board options on click', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      
      // Initially options should not be visible
      expect(screen.queryByTestId('board-options')).toBeNull();
      
      // Click to show options
      fireEvent.click(optionsButton!);
      expect(screen.getByTestId('board-options')).toBeTruthy();
      
      // Click again to hide options
      fireEvent.click(optionsButton!);
      expect(screen.queryByTestId('board-options')).toBeNull();
    });

    it('should show board options when toggled', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      
      fireEvent.click(optionsButton!);
      expect(screen.getByTestId('report-board-btn')).toBeTruthy();
      expect(screen.getByTestId('copy-url-btn')).toBeTruthy();
    });
  });

  describe('Board Name Click', () => {
    it('should navigate to board details page when board name is clicked', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      
      fireEvent.click(boardName);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('board-123');
    });

    it('should navigate to board details page when board name is accessed via keyboard', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      
      fireEvent.keyDown(boardName);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('board-123');
    });

    it('should have correct accessibility attributes for board name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      
      expect(boardName.getAttribute('role')).toBe('button');
      expect(boardName.getAttribute('tabIndex')).toBe('0');
    });
  });

  describe('Report Board', () => {
    it('should show confirmation alert when report is clicked', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      
      fireEvent.click(optionsButton!);
      const reportButton = screen.getByTestId('report-board-btn');
      fireEvent.click(reportButton);
      
      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        expect.stringContaining('Are you sure you want to report this board'),
        'Report',
        'Cancel',
        expect.any(Function)
      );
    });

    it('should call reportBoard when confirmed', async () => {
      mockAlmConfirmationAlert.mockImplementation((title, message, confirm, cancel, callback) => {
        callback();
      });
      
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      
      fireEvent.click(optionsButton!);
      const reportButton = screen.getByTestId('report-board-btn');
      fireEvent.click(reportButton);
      
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockReportBoard).toHaveBeenCalledWith('board-123');
    });
  });

  describe('Copy Board URL', () => {
    it('should show success alert when copy URL is clicked', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      
      fireEvent.click(optionsButton!);
      const copyUrlButton = screen.getByTestId('copy-url-btn');
      fireEvent.click(copyUrlButton);
      
      expect(mockAlmAlert).toHaveBeenCalledWith(
        true,
        'URL copied successfully',
        'success'
      );
    });
  });

  describe('Tooltip Functionality', () => {
    it('should show tooltip on touch start', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const infoIcon = screen.getByTestId('info-icon').parentElement;
      
      fireEvent.touchStart(infoIcon!);
      
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:block');
    });

    it('should hide tooltip when clicking outside', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const infoIcon = screen.getByTestId('info-icon').parentElement;
      
      // Show tooltip
      fireEvent.touchStart(infoIcon!);
      
      // Click outside
      fireEvent.click(document.body);
      
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:none');
    });

    it('should render tooltip text', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.textContent).toContain('Calculated daily based on');
    });
  });

  describe('Edge Cases', () => {
    it('should handle board without skills', () => {
      const boardWithoutSkills = { ...mockBoard, skills: [] };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutSkills} />);
      expect(screen.getByText('Test Board')).toBeTruthy();
    });

    it('should handle board with zero counts', () => {
      const boardWithZeroCounts = {
        ...mockBoard,
        postCount: 0,
        viewsCount: 0,
        userCount: 0,
      };
      renderWithIntl(<PrimeCommunityBoard board={boardWithZeroCounts} />);
      expect(screen.getByText('0 Post(s)')).toBeTruthy();
      expect(screen.getByText('0 View(s)')).toBeTruthy();
      expect(screen.getByText('0 People')).toBeTruthy();
    });

    it('should handle missing activity level', () => {
      const boardWithoutActivity = { ...mockBoard, activityLevel: 'UNKNOWN' };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutActivity} />);
      expect(screen.getByText('Low Activity')).toBeTruthy();
    });

    it('should handle board with null or empty createdBy name', () => {
      const boardWithNullCreator = {
        ...mockBoard,
        createdBy: { name: '', id: 'user-123' },
      };
      const { container } = renderWithIntl(<PrimeCommunityBoard board={boardWithNullCreator} />);
      const text = container.textContent;
      expect(text).toContain('Anonymous');
    });
  });

  describe('Integration', () => {
    it('should handle complete user flow: open options, report board', async () => {
      mockAlmConfirmationAlert.mockImplementation((title, message, confirm, cancel, callback) => {
        callback();
      });
      
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      
      // Open options
      const optionsButton = document.getElementById('prime-board-options-board-123');
      fireEvent.click(optionsButton!);
      expect(screen.getByTestId('board-options')).toBeTruthy();
      
      // Click report
      const reportButton = screen.getByTestId('report-board-btn');
      fireEvent.click(reportButton);
      
      // Verify confirmation shown
      expect(mockAlmConfirmationAlert).toHaveBeenCalled();
      
      // Verify report was called
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(mockReportBoard).toHaveBeenCalledWith('board-123');
    });

    it('should handle complete user flow: open options, copy URL', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      
      // Open options
      const optionsButton = document.getElementById('prime-board-options-board-123');
      fireEvent.click(optionsButton!);
      expect(screen.getByTestId('board-options')).toBeTruthy();
      
      // Click copy URL
      const copyUrlButton = screen.getByTestId('copy-url-btn');
      fireEvent.click(copyUrlButton);
      
      // Verify success alert shown
      expect(mockAlmAlert).toHaveBeenCalledWith(true, 'URL copied successfully', 'success');
    });

    it('should handle tooltip show and hide cycle', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const infoIcon = screen.getByTestId('info-icon').parentElement;
      
      // Show tooltip
      fireEvent.touchStart(infoIcon!);
      let tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:block');
      
      // Hide tooltip
      fireEvent.click(document.body);
      tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:none');
    });
  });

  describe('Accessibility', () => {
    it('should have proper role and tabIndex for interactive elements', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      expect(boardName.getAttribute('role')).toBe('button');
      expect(boardName.getAttribute('tabIndex')).toBe('0');
    });

    it('should have descriptive titles for visibility icons', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const iconDiv = container.querySelector('.primeBoardIcon');
      expect(iconDiv?.getAttribute('title')).toBeTruthy();
    });

    it('should support keyboard navigation for board name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      
      fireEvent.keyDown(boardName);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalled();
    });

    it('should have tooltip with descriptive activity calculation text', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.textContent).toContain('Calculated daily based on');
    });
  });
});

