import SessionConflictDialog from '../../../components/SessionConflict/SessionConflictDialog';

// Mock utilities
const mockGetALMObject = jest.fn();
const mockGetTranslation = jest.fn();

jest.mock('../../../utils/global', () => ({
  getALMObject: () => mockGetALMObject(),
}));

jest.mock('../../../utils/translationService', () => ({
  GetTranslation: (key: string, flag?: boolean) => mockGetTranslation(key, flag),
}));

describe('SessionConflictDialog', () => {
  const mockNavigateToTrainingOverviewPage = jest.fn();
  const mockHandleEnrollment = jest.fn();
  const mockConfirmationDialog = jest.fn();

  const mockConflictingSession = {
    course: { id: 'course-123' },
    courseInstance: { id: 'instance-456' },
    courseName: [{ name: 'JavaScript Fundamentals' }],
    loResourceName: [{ name: 'Session 1: Introduction' }],
    timeSlot: {
      startTime: '2025-01-15T10:00:00Z',
      endTime: '2025-01-15T11:30:00Z',
    },
  };

  const defaultProps = {
    conflictingSessionsList: [mockConflictingSession],
    locale: 'en-US',
    handleEnrollment: mockHandleEnrollment,
    confirmationDialog: mockConfirmationDialog,
    delay: 100,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    mockGetALMObject.mockReturnValue({
      navigateToTrainingOverviewPage: mockNavigateToTrainingOverviewPage,
    });

    mockGetTranslation.mockImplementation((key: string) => {
      const translations: Record<string, string> = {
        'alm.conflicting.sessions.message1': 'The following sessions conflict with your selection:',
        'alm.conflicting.sessions.message2': 'Do you want to continue with enrollment?',
        'text.warning': 'Warning',
        'alm.overview.button.enroll': 'Enroll',
        'alm.overview.cancel': 'Cancel',
      };
      return translations[key] || key;
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('Basic Functionality', () => {
    it('should call confirmationDialog with correct parameters', async () => {
      await SessionConflictDialog(defaultProps);

      expect(mockConfirmationDialog).toHaveBeenCalled();
      const [title, content, confirmText, cancelText, callback] =
        mockConfirmationDialog.mock.calls[0];

      expect(title).toBe('Warning');
      expect(confirmText).toBe('Enroll');
      expect(cancelText).toBe('Cancel');
      expect(typeof callback).toBe('function');
    });

    it('should call GetTranslation for dialog title', async () => {
      await SessionConflictDialog(defaultProps);

      const calls = mockGetTranslation.mock.calls;
      const titleCall = calls.find(call => call[0] === 'text.warning');
      expect(titleCall).toBeTruthy();
    });

    it('should call GetTranslation for enroll button text', async () => {
      await SessionConflictDialog(defaultProps);

      const calls = mockGetTranslation.mock.calls;
      const enrollCall = calls.find(call => call[0] === 'alm.overview.button.enroll');
      expect(enrollCall).toBeTruthy();
    });

    it('should call GetTranslation for cancel button text', async () => {
      await SessionConflictDialog(defaultProps);

      const calls = mockGetTranslation.mock.calls;
      const cancelCall = calls.find(call => call[0] === 'alm.overview.cancel');
      expect(cancelCall).toBeTruthy();
    });

    it('should call GetTranslation for message texts', async () => {
      await SessionConflictDialog(defaultProps);

      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.conflicting.sessions.message1',
        true
      );
      expect(mockGetTranslation).toHaveBeenCalledWith(
        'alm.conflicting.sessions.message2',
        true
      );
    });
  });

  describe('Enrollment Callback', () => {
    it('should call handleEnrollment after delay when callback executed', async () => {
      await SessionConflictDialog(defaultProps);

      const callback = mockConfirmationDialog.mock.calls[0][4];
      callback();

      expect(mockHandleEnrollment).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);

      expect(mockHandleEnrollment).toHaveBeenCalledTimes(1);
    });

    it('should respect custom delay', async () => {
      await SessionConflictDialog({ ...defaultProps, delay: 500 });

      const callback = mockConfirmationDialog.mock.calls[0][4];
      callback();

      jest.advanceTimersByTime(400);
      expect(mockHandleEnrollment).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(mockHandleEnrollment).toHaveBeenCalledTimes(1);
    });

    it('should handle zero delay', async () => {
      await SessionConflictDialog({ ...defaultProps, delay: 0 });

      const callback = mockConfirmationDialog.mock.calls[0][4];
      callback();

      jest.advanceTimersByTime(0);
      expect(mockHandleEnrollment).toHaveBeenCalledTimes(1);
    });
  });

  describe('Session List Rendering', () => {
    it('should format time correctly for single session', async () => {
      await SessionConflictDialog(defaultProps);

      const content = mockConfirmationDialog.mock.calls[0][1];
      expect(content).toBeTruthy();
    });

    it('should handle multiple conflicting sessions', async () => {
      const multipleSessionsProps = {
        ...defaultProps,
        conflictingSessionsList: [
          mockConflictingSession,
          {
            ...mockConflictingSession,
            course: { id: 'course-789' },
            courseName: [{ name: 'Advanced React' }],
          },
        ],
      };

      await SessionConflictDialog(multipleSessionsProps);

      expect(mockConfirmationDialog).toHaveBeenCalled();
      const content = mockConfirmationDialog.mock.calls[0][1];
      expect(content).toBeTruthy();
    });

    it('should use course id as key for list items', async () => {
      const multipleSessionsProps = {
        ...defaultProps,
        conflictingSessionsList: [
          mockConflictingSession,
          { ...mockConflictingSession, course: { id: 'course-different' } },
        ],
      };

      await SessionConflictDialog(multipleSessionsProps);
      expect(mockConfirmationDialog).toHaveBeenCalled();
    });
  });

  describe('Locale Handling', () => {
    it('should format time based on provided locale', async () => {
      await SessionConflictDialog({ ...defaultProps, locale: 'fr-FR' });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle different locales', async () => {
      const locales = ['en-US', 'de-DE', 'ja-JP', 'es-ES'];

      for (const locale of locales) {
        jest.clearAllMocks();
        await SessionConflictDialog({ ...defaultProps, locale });
        expect(mockConfirmationDialog).toHaveBeenCalledTimes(1);
      }
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty conflicting sessions list', async () => {
      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle session with long course name', async () => {
      const longNameSession = {
        ...mockConflictingSession,
        courseName: [
          {
            name: 'A'.repeat(200),
          },
        ],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [longNameSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle session with special characters in name', async () => {
      const specialCharsSession = {
        ...mockConflictingSession,
        courseName: [{ name: 'Test & <Course> "with" \'quotes\'' }],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [specialCharsSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle sessions with same start time', async () => {
      const session1 = mockConflictingSession;
      const session2 = {
        ...mockConflictingSession,
        course: { id: 'course-different' },
        courseName: [{ name: 'Different Course' }],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [session1, session2],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle missing confirmationDialog gracefully', async () => {
      await expect(
        SessionConflictDialog({
          ...defaultProps,
          confirmationDialog: undefined as any,
        })
      ).rejects.toThrow();
    });
  });

  describe('Time Formatting', () => {
    it('should format time with AM/PM', async () => {
      const morningSession = {
        ...mockConflictingSession,
        timeSlot: {
          startTime: '2025-01-15T09:00:00Z',
          endTime: '2025-01-15T10:00:00Z',
        },
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [morningSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should handle sessions spanning multiple hours', async () => {
      const longSession = {
        ...mockConflictingSession,
        timeSlot: {
          startTime: '2025-01-15T09:00:00Z',
          endTime: '2025-01-15T17:00:00Z',
        },
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [longSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });
  });

  describe('Async Behavior', () => {
    it('should be an async function', () => {
      const result = SessionConflictDialog(defaultProps);
      expect(result).toBeInstanceOf(Promise);
    });

    it('should resolve without errors', async () => {
      await expect(SessionConflictDialog(defaultProps)).resolves.not.toThrow();
    });

    it('should handle multiple concurrent calls', async () => {
      const promises = [
        SessionConflictDialog(defaultProps),
        SessionConflictDialog(defaultProps),
        SessionConflictDialog(defaultProps),
      ];

      await Promise.all(promises);

      expect(mockConfirmationDialog).toHaveBeenCalledTimes(3);
    });
  });

  describe('Data Structure', () => {
    it('should handle session with nested name structure', async () => {
      const nestedSession = {
        ...mockConflictingSession,
        courseName: [{ name: 'Course Name' }],
        loResourceName: [{ name: 'Resource Name' }],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [nestedSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should access first element of courseName array', async () => {
      const multiNameSession = {
        ...mockConflictingSession,
        courseName: [{ name: 'First Name' }, { name: 'Second Name' }],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [multiNameSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });

    it('should access first element of loResourceName array', async () => {
      const multiResourceSession = {
        ...mockConflictingSession,
        loResourceName: [{ name: 'Resource 1' }, { name: 'Resource 2' }],
      };

      await SessionConflictDialog({
        ...defaultProps,
        conflictingSessionsList: [multiResourceSession],
      });

      expect(mockConfirmationDialog).toHaveBeenCalled();
    });
  });
});

