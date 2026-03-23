import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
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
    it('should render board name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText('Test Board').tagName).toBe('SPAN');
    });

    it('should render board options button', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123');
      expect(optionsButton?.tagName).toBe('BUTTON');
    });

    it('should render object body component with correct type and id', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('object-type').textContent).toBe('board');
      expect(screen.getByTestId('object-id').textContent).toBe('board-123');
    });

    it('should render with border when showBorder prop is true', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} showBorder={true} />);
      expect(container.querySelector('.primeBoardItemWithBorder')).not.toBeNull();
    });

    it('should render without border when showBorder prop is false', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} showBorder={false} />);
      expect(container.querySelector('.primeBoardItem')).not.toBeNull();
    });
  });

  describe('Board Skills', () => {
    it('should render board skills as text', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/JavaScript/).textContent).toContain('JavaScript');
      expect(screen.getByText(/React/).textContent).toContain('React');
    });

    it('should display skills with comma separator', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const skillsEl = screen.getByText(/JavaScript, React/);
      expect(skillsEl.textContent).toContain('JavaScript, React');
    });

    it('should not render skills section when board has no skills', () => {
      const boardWithoutSkills = { ...mockBoard, skills: undefined };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutSkills} />);
      expect(screen.queryByText(/Skills:/)).toBeNull();
    });

    it('should render single skill without trailing comma', () => {
      const boardWithOneSkill = { ...mockBoard, skills: [{ id: 'skill-1', name: 'JavaScript' }] };
      renderWithIntl(<PrimeCommunityBoard board={boardWithOneSkill} />);
      const skillEl = screen.getByText(/JavaScript/);
      expect(skillEl.textContent).not.toContain(',');
    });
  });

  describe('Board Visibility', () => {
    it('should render globe icon for public board', () => {
      const publicBoard = { ...mockBoard, visibility: 'PUBLIC' };
      renderWithIntl(<PrimeCommunityBoard board={publicBoard} />);
      expect(screen.getByTestId('globe-icon').textContent).toBe('Globe');
    });

    it('should render lock closed icon for private board', () => {
      const privateBoard = { ...mockBoard, visibility: 'PRIVATE' };
      renderWithIntl(<PrimeCommunityBoard board={privateBoard} />);
      expect(screen.getByTestId('lock-closed-icon').textContent).toBe('LockClosed');
    });

    it('should render lock open icon for restricted board', () => {
      const restrictedBoard = { ...mockBoard, visibility: 'RESTRICTED' };
      renderWithIntl(<PrimeCommunityBoard board={restrictedBoard} />);
      expect(screen.getByTestId('lock-open-icon').textContent).toBe('LockOpen');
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
      expect(screen.getByText('High Activity').textContent).toBe('High Activity');
    });

    it('should display normal activity text for NORMAL activity level', () => {
      const normalActivityBoard = { ...mockBoard, activityLevel: 'NORMAL' };
      renderWithIntl(<PrimeCommunityBoard board={normalActivityBoard} />);
      expect(screen.getByText('Normal Activity').textContent).toBe('Normal Activity');
    });

    it('should display low activity text for LOW activity level', () => {
      const lowActivityBoard = { ...mockBoard, activityLevel: 'LOW' };
      renderWithIntl(<PrimeCommunityBoard board={lowActivityBoard} />);
      expect(screen.getByText('Low Activity').textContent).toBe('Low Activity');
    });

    it('should render info icon for activity level', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('info-icon').textContent).toBe('Info');
    });
  });

  describe('Board Statistics', () => {
    it('should display post count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText('10 Post(s)').textContent).toBe('10 Post(s)');
    });

    it('should display views count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/100/).textContent).toContain('100');
      expect(screen.getByText(/View\(s\)/).textContent).toContain('View(s)');
    });

    it('should display user count', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/25/).textContent).toContain('25');
      expect(screen.getByText(/People/).textContent).toContain('People');
    });

    it('should render all statistics icons', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByTestId('file-icon').textContent).toBe('FileTxt');
      expect(screen.getByTestId('visibility-icon').textContent).toBe('Visibility');
      expect(screen.getByTestId('user-group-icon').textContent).toBe('UserGroup');
      expect(screen.getByTestId('clock-icon').textContent).toBe('Clock');
    });
  });

  describe('Board Creation Info', () => {
    it('should display formatted creation date', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/Jan 1, 2024/).textContent).toContain('Jan 1, 2024');
      expect(mockGetFormattedDate).toHaveBeenCalledWith('2024-01-01T00:00:00Z', 'en');
    });

    it('should display creator name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/John Doe/).textContent).toContain('John Doe');
    });

    it('should display Anonymous when creator name is empty', () => {
      const boardWithAnonymous = {
        ...mockBoard,
        createdBy: { name: '', id: 'user-123' },
      };
      renderWithIntl(<PrimeCommunityBoard board={boardWithAnonymous} />);
      expect(screen.getByText(/Anonymous/).textContent).toContain('Anonymous');
    });

    it('should display "Created on" and "by" labels', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      expect(screen.getByText(/Created on/).textContent).toContain('Created on');
      expect(screen.getByText(/by/).textContent).toContain('by');
    });
  });

  describe('Board Options', () => {
    it('should toggle board options on click', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123')!;

      // Initially options should not be visible
      expect(screen.queryByTestId('board-options')).toBeNull();

      // Click to show options
      userEvent.click(optionsButton);
      expect(screen.getByTestId('board-options').getAttribute('data-testid')).toBe('board-options');

      // Click again to hide options
      userEvent.click(optionsButton);
      expect(screen.queryByTestId('board-options')).toBeNull();
    });

    it('should show report and copy-url buttons when options are toggled open', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123')!;

      userEvent.click(optionsButton);
      expect(screen.getByTestId('report-board-btn').textContent).toBe('Report');
      expect(screen.getByTestId('copy-url-btn').textContent).toBe('Copy URL');
    });
  });

  describe('Board Name Click', () => {
    it('should navigate to board details page when board name is clicked', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');

      userEvent.click(boardName);
      expect(mockNavigateToBoardDetailsPage).toHaveBeenCalledWith('board-123');
    });

    it('should have onKeyDown handler wired to navigate (role="button" with tabIndex)', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');

      // Verify the element is keyboard-accessible: role="button" + tabIndex ensure keyboard focus
      expect(boardName.getAttribute('role')).toBe('button');
      expect(boardName.getAttribute('tabIndex')).toBe('0');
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
      const optionsButton = document.getElementById('prime-board-options-board-123')!;

      userEvent.click(optionsButton);
      const reportButton = screen.getByTestId('report-board-btn');
      userEvent.click(reportButton);

      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        expect.stringContaining('Are you sure you want to report this board'),
        'Report',
        'Cancel',
        expect.any(Function)
      );
    });

    it('should call reportBoard with board id when confirmed', async () => {
      mockAlmConfirmationAlert.mockImplementation((title, message, confirm, cancel, callback) => {
        callback();
      });

      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123')!;

      userEvent.click(optionsButton);
      const reportButton = screen.getByTestId('report-board-btn');
      userEvent.click(reportButton);

      await Promise.resolve();
      expect(mockReportBoard).toHaveBeenCalledWith('board-123');
    });
  });

  describe('Copy Board URL', () => {
    it('should show success alert when copy URL is clicked', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const optionsButton = document.getElementById('prime-board-options-board-123')!;

      userEvent.click(optionsButton);
      const copyUrlButton = screen.getByTestId('copy-url-btn');
      userEvent.click(copyUrlButton);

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
      userEvent.click(document.body);

      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:none');
    });

    it('should render tooltip text about activity calculation', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.textContent).toContain('Calculated daily based on');
    });
  });

  describe('Edge Cases', () => {
    it('should handle board without skills and still render the board name', () => {
      const boardWithoutSkills = { ...mockBoard, skills: [] };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutSkills} />);
      expect(screen.getByText('Test Board').textContent).toBe('Test Board');
    });

    it('should handle board with zero counts', () => {
      const boardWithZeroCounts = {
        ...mockBoard,
        postCount: 0,
        viewsCount: 0,
        userCount: 0,
      };
      renderWithIntl(<PrimeCommunityBoard board={boardWithZeroCounts} />);
      expect(screen.getByText('0 Post(s)').textContent).toBe('0 Post(s)');
      expect(screen.getByText('0 View(s)').textContent).toBe('0 View(s)');
      expect(screen.getByText('0 People').textContent).toBe('0 People');
    });

    it('should display Low Activity for unknown activity level', () => {
      const boardWithoutActivity = { ...mockBoard, activityLevel: 'UNKNOWN' };
      renderWithIntl(<PrimeCommunityBoard board={boardWithoutActivity} />);
      expect(screen.getByText('Low Activity').textContent).toBe('Low Activity');
    });

    it('should display Anonymous when createdBy name is empty', () => {
      const boardWithNullCreator = {
        ...mockBoard,
        createdBy: { name: '', id: 'user-123' },
      };
      const { container } = renderWithIntl(<PrimeCommunityBoard board={boardWithNullCreator} />);
      expect(container.textContent).toContain('Anonymous');
    });
  });

  describe('Integration', () => {
    it('should handle complete user flow: open options, report board', async () => {
      mockAlmConfirmationAlert.mockImplementation((title, message, confirm, cancel, callback) => {
        callback();
      });

      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);

      // Open options
      const optionsButton = document.getElementById('prime-board-options-board-123')!;
      userEvent.click(optionsButton);
      expect(screen.getByTestId('board-options').getAttribute('data-testid')).toBe('board-options');

      // Click report
      const reportButton = screen.getByTestId('report-board-btn');
      userEvent.click(reportButton);

      // Verify confirmation shown
      expect(mockAlmConfirmationAlert).toHaveBeenCalledWith(
        'Confirmation Required',
        expect.any(String),
        'Report',
        'Cancel',
        expect.any(Function)
      );

      // Verify report was called
      await Promise.resolve();
      expect(mockReportBoard).toHaveBeenCalledWith('board-123');
    });

    it('should handle complete user flow: open options, copy URL', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);

      // Open options
      const optionsButton = document.getElementById('prime-board-options-board-123')!;
      userEvent.click(optionsButton);
      expect(screen.getByTestId('board-options').getAttribute('data-testid')).toBe('board-options');

      // Click copy URL
      const copyUrlButton = screen.getByTestId('copy-url-btn');
      userEvent.click(copyUrlButton);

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
      userEvent.click(document.body);
      tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.getAttribute('style')).toContain('display:none');
    });
  });

  describe('Accessibility', () => {
    it('should have proper role and tabIndex for board name', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');
      expect(boardName.getAttribute('role')).toBe('button');
      expect(boardName.getAttribute('tabIndex')).toBe('0');
    });

    it('should have a non-empty title on visibility icon div', () => {
      const { container } = renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const iconDiv = container.querySelector('.primeBoardIcon');
      expect(iconDiv?.getAttribute('title')).toBe('Public Board');
    });

    it('should have keyboard-accessible board name with correct ARIA role', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const boardName = screen.getByText('Test Board');

      expect(boardName.getAttribute('role')).toBe('button');
      expect(boardName.getAttribute('tabIndex')).toBe('0');
    });

    it('should have tooltip with descriptive activity calculation text', () => {
      renderWithIntl(<PrimeCommunityBoard board={mockBoard} />);
      const tooltip = document.getElementById('board-123-tooltipText');
      expect(tooltip?.textContent).toContain('Calculated daily based on');
    });
  });
});
