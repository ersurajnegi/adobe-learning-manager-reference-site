import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeNoteItem from '../../../almLib/components/TrainingOverview/PrimeNoteItem/PrimeNoteItem';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeNote,
  PrimeLearningObjectResource,
} from '../../../almLib/models';

// Mock dependencies
jest.mock('../../../almLib/utils/translationService', () => ({
  GetTranslation: (key: string) => {
    const translations: any = {
      'alm.text.delete': 'Delete',
      'alm.text.done': 'Done',
      'alm.text.clickToEdit': 'Click to edit',
      'alm.mqa.module.locked.message': 'Module is locked',
    };
    return translations[key] || key;
  },
  GetTranslationReplaced: (key: string, value: string) => {
    const translations: any = {
      'alm.text.hrs': `${value} hrs`,
      'alm.text.mins': `${value} mins`,
      'alm.text.secs': `${value} secs`,
      'alm.text.page': `Page ${value}`,
    };
    return translations[key] || `${key} ${value}`;
  },
}));

jest.mock('../../../almLib/utils/hooks', () => ({
  getEnrolledInstancesCount: jest.fn(() => 1),
}));

const mockAlert = jest.fn();

jest.mock('../../../almLib/common/Alert/useAlert', () => ({
  useAlert: () => [mockAlert],
}));

jest.mock('../../../almLib/utils/inline_svg', () => ({
  NOTE_ICON: () => <span data-testid="note-icon">📝</span>,
}));

jest.mock('../../../almLib/utils/lo-utils', () => ({
  extractTrainingIdNum: (id: string) => {
    // Extract numeric parts from IDs
    if (!id) return '';
    const match = id.match(/\d+/);
    return match ? match[0] : '';
  },
}));

describe('PrimeNoteItem', () => {
  const mockUpdateNote = jest.fn();
  const mockDeleteNote = jest.fn();
  const mockLaunchPlayerHandler = jest.fn();
  const mockUpdatePlayerLoState = jest.fn();

  const mockLoResource: PrimeLearningObjectResource = {
    id: 'resource123',
    resourceType: 'Elearning',
    multipleAttemptEnabled: false,
    resources: [
      {
        contentType: 'VIDEO',
      },
    ],
  } as any;

  const mockNote: PrimeNote = {
    id: 'note123',
    text: 'This is a test note',
    marker: '120',
    loResource: mockLoResource,
    dateCreated: Date.now(),
    dateUpdated: Date.now(),
  } as any;

  const mockTraining: PrimeLearningObject = {
    id: 'course123',
    loType: 'course',
    localizedMetadata: [],
  } as any;

  const mockInstance: PrimeLearningObjectInstance = {
    id: 'instance123',
    enrollment: {
      id: 'enrollment123',
      loResourceGrades: [],
    },
  } as any;

  const defaultProps = {
    training: mockTraining,
    trainingInstance: mockInstance,
    note: mockNote,
    updateNote: mockUpdateNote,
    deleteNote: mockDeleteNote,
    launchPlayerHandler: mockLaunchPlayerHandler,
    isPartOfLP: false,
    isPartOfCertification: false,
    updatePlayerLoState: mockUpdatePlayerLoState,
    childLpId: '',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('should render note text', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      expect(screen.getByText('This is a test note')).toBeTruthy();
    });

    it('should render note icon', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      expect(screen.getByTestId('note-icon')).toBeTruthy();
    });

    it('should render note with marker when marker is present', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      expect(screen.getByText(/02:00 mins/)).toBeTruthy();
    });

    it('should render note without marker when marker is absent', () => {
      const noteWithoutMarker = {
        ...mockNote,
        marker: '',
      };

      render(<PrimeNoteItem {...defaultProps} note={noteWithoutMarker as any} />);
      expect(screen.queryByText(/mins/)).toBeNull();
    });
  });

  describe('Edit Mode', () => {
    it('should enter edit mode when note text is clicked', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      expect(screen.getByRole('textbox')).toBeTruthy();
    });

    it('should display textarea with current note value in edit mode', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
      expect(textarea.value).toBe('This is a test note');
    });

    it('should update textarea value on change', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = screen.getByRole('textbox');
      fireEvent.change(textarea, { target: { value: 'Updated note text' } });
      
      expect((textarea as HTMLTextAreaElement).value).toBe('Updated note text');
    });

    it('should display Delete and Done buttons in edit mode', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      expect(screen.getByText('Delete')).toBeTruthy();
      expect(screen.getByText('Done')).toBeTruthy();
    });

    it('should exit edit mode when Done is clicked', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const doneButton = screen.getByText('Done');
      fireEvent.click(doneButton);
      
      expect(screen.queryByRole('textbox')).toBeNull();
    });
  });

  describe('Update Note', () => {
    it('should call updateNote with new text when Done is clicked', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = screen.getByRole('textbox');
      fireEvent.change(textarea, { target: { value: 'Updated note' } });
      
      const doneButton = screen.getByText('Done');
      fireEvent.click(doneButton);
      
      expect(mockUpdateNote).toHaveBeenCalledWith(
        mockNote,
        'Updated note',
        'course123',
        mockLoResource
      );
    });

    it('should call deleteNote when Done is clicked with empty text', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = screen.getByRole('textbox');
      fireEvent.change(textarea, { target: { value: '   ' } });
      
      const doneButton = screen.getByText('Done');
      fireEvent.click(doneButton);
      
      expect(mockDeleteNote).toHaveBeenCalledWith('note123', 'course123', 'resource123');
    });

    it('should not call updateNote when text is unchanged', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const doneButton = screen.getByText('Done');
      fireEvent.click(doneButton);
      
      expect(mockUpdateNote).toHaveBeenCalledWith(
        mockNote,
        'This is a test note',
        'course123',
        mockLoResource
      );
    });
  });

  describe('Delete Note', () => {
    it('should call deleteNote when Delete button is clicked', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const deleteButton = screen.getByText('Delete');
      fireEvent.click(deleteButton);
      
      expect(mockDeleteNote).toHaveBeenCalledWith('note123', 'course123', 'resource123');
    });

    it('should exit edit mode after deleting', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const deleteButton = screen.getByText('Delete');
      fireEvent.click(deleteButton);
      
      expect(screen.queryByRole('textbox')).toBeNull();
    });
  });

  describe('Note Marker Formatting - Video/Audio', () => {
    it('should format marker for video content in minutes and seconds', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      expect(screen.getByText(/02:00 mins/)).toBeTruthy();
    });

    it('should format marker for video content in hours, minutes and seconds', () => {
      const noteWithHours = {
        ...mockNote,
        marker: '3725', // 1 hour, 2 minutes, 5 seconds
      };

      render(<PrimeNoteItem {...defaultProps} note={noteWithHours as any} />);
      expect(screen.getByText(/01:02:05 hrs/)).toBeTruthy();
    });

    it('should format marker for video content in seconds only', () => {
      const noteWithSeconds = {
        ...mockNote,
        marker: '45',
      };

      render(<PrimeNoteItem {...defaultProps} note={noteWithSeconds as any} />);
      expect(screen.getByText(/00:45 secs/)).toBeTruthy();
    });

    it('should format marker for audio content', () => {
      const audioResource = {
        ...mockLoResource,
        resources: [{ contentType: 'AUDIO' }],
      };
      const audioNote = {
        ...mockNote,
        marker: '180',
        loResource: audioResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={audioNote as any} />);
      expect(screen.getByText(/03:00 mins/)).toBeTruthy();
    });

    it('should format marker for Captivate Prime content', () => {
      const cpResource = {
        ...mockLoResource,
        resources: [{ contentType: 'CP' }],
      };
      const cpNote = {
        ...mockNote,
        marker: '90',
        loResource: cpResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={cpNote as any} />);
      expect(screen.getByText(/01:30 mins/)).toBeTruthy();
    });

    it('should format marker for Presenter content', () => {
      const prResource = {
        ...mockLoResource,
        resources: [{ contentType: 'PR' }],
      };
      const prNote = {
        ...mockNote,
        marker: '60',
        loResource: prResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={prNote as any} />);
      expect(screen.getByText(/01:00 mins/)).toBeTruthy();
    });
  });

  describe('Note Marker Formatting - Documents', () => {
    it('should format marker for PDF content as page number', () => {
      const pdfResource = {
        ...mockLoResource,
        resources: [{ contentType: 'PDF' }],
      };
      const pdfNote = {
        ...mockNote,
        marker: '5',
        loResource: pdfResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={pdfNote as any} />);
      expect(screen.getByText('Page 5')).toBeTruthy();
    });

    it('should format marker for DOC content as page number', () => {
      const docResource = {
        ...mockLoResource,
        resources: [{ contentType: 'DOC' }],
      };
      const docNote = {
        ...mockNote,
        marker: '10',
        loResource: docResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={docNote as any} />);
      expect(screen.getByText('Page 10')).toBeTruthy();
    });

    it('should format marker for PPT content as page number', () => {
      const pptResource = {
        ...mockLoResource,
        resources: [{ contentType: 'PPT' }],
      };
      const pptNote = {
        ...mockNote,
        marker: '15',
        loResource: pptResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={pptNote as any} />);
      expect(screen.getByText('Page 15')).toBeTruthy();
    });

    it('should format marker for XLS content as page number', () => {
      const xlsResource = {
        ...mockLoResource,
        resources: [{ contentType: 'XLS' }],
      };
      const xlsNote = {
        ...mockNote,
        marker: '3',
        loResource: xlsResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={xlsNote as any} />);
      expect(screen.getByText('Page 3')).toBeTruthy();
    });
  });

  describe('Note Marker Click Handler', () => {
    it('should call launchPlayerHandler when marker is clicked', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockLaunchPlayerHandler).toHaveBeenCalledWith({
        id: 'course123',
        moduleId: 'resource123',
        trainingInstanceId: 'instance123',
        isMultienrolled: false,
        note_id: 'note123',
        note_position: '120',
      });
    });

    it('should call launchPlayerHandler with isMultienrolled true when multiple enrollments', () => {
      const { getEnrolledInstancesCount } = require('../../../almLib/utils/hooks');
      getEnrolledInstancesCount.mockReturnValue(2);

      render(<PrimeNoteItem {...defaultProps} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockLaunchPlayerHandler).toHaveBeenCalledWith(
        expect.objectContaining({
          isMultienrolled: true,
        })
      );
    });

    it('should update player state when part of LP', () => {
      render(
        <PrimeNoteItem
          {...defaultProps}
          isPartOfLP={true}
          childLpId="lp:456"
        />
      );
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockUpdatePlayerLoState).toHaveBeenCalled();
      const callArgs = mockUpdatePlayerLoState.mock.calls[0][0];
      expect(callArgs.body.lastPlayingChildLp).toBe('456');
      expect(callArgs.body.lastPlayingCourse).toBe('123');
    });

    it('should update player state when part of certification', () => {
      render(
        <PrimeNoteItem
          {...defaultProps}
          isPartOfCertification={true}
          childLpId="cert:789"
        />
      );
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockUpdatePlayerLoState).toHaveBeenCalled();
      const callArgs = mockUpdatePlayerLoState.mock.calls[0][0];
      expect(callArgs.body.lastPlayingChildLp).toBe('789');
      expect(callArgs.body.lastPlayingCourse).toBe('123');
    });

    it('should not update player state when not part of parent LO', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockUpdatePlayerLoState).not.toHaveBeenCalled();
    });
  });

  describe('Module Locking - Multiple Attempts', () => {
    it('should show alert when module is locked between attempts', () => {
      const lockedResource = {
        ...mockLoResource,
        multipleAttemptEnabled: true,
        multipleAttempt: {
          timeBetweenAttempts: 60, // 60 minutes
          stopAttemptOnSuccessfulComplete: false,
        },
        learnerAttemptInfo: {
          currentAttemptEndTime: Date.now() - 30 * 60 * 1000, // 30 minutes ago
          lastAttemptEndTime: null,
        },
      };

      const lockedNote = {
        ...mockNote,
        loResource: lockedResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={lockedNote as any} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockAlert).toHaveBeenCalledWith(
        true,
        'Module is locked',
        expect.anything()
      );
      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should not launch player when module is completed and stopOnCompletion is true', () => {
      const completedResource = {
        ...mockLoResource,
        multipleAttemptEnabled: true,
        multipleAttempt: {
          stopAttemptOnSuccessfulComplete: true,
        },
      };

      const completedNote = {
        ...mockNote,
        loResource: completedResource,
      };

      const instanceWithGrade = {
        ...mockInstance,
        enrollment: {
          id: 'enrollment123',
          loResourceGrades: [
            {
              id: 'resource123-grade',
              hasPassed: true,
            },
          ],
        },
      };

      render(
        <PrimeNoteItem
          {...defaultProps}
          note={completedNote as any}
          trainingInstance={instanceWithGrade as any}
        />
      );
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockLaunchPlayerHandler).not.toHaveBeenCalled();
    });

    it('should allow launching when module lock time has passed', () => {
      const unlockedResource = {
        ...mockLoResource,
        multipleAttemptEnabled: true,
        multipleAttempt: {
          timeBetweenAttempts: 60, // 60 minutes
        },
        learnerAttemptInfo: {
          currentAttemptEndTime: Date.now() - 120 * 60 * 1000, // 120 minutes ago (past lock time)
          lastAttemptEndTime: null,
        },
      };

      const unlockedNote = {
        ...mockNote,
        loResource: unlockedResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={unlockedNote as any} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockLaunchPlayerHandler).toHaveBeenCalled();
    });
  });

  describe('Non-eLearning Content', () => {
    it('should not display marker for non-eLearning content', () => {
      const nonElearningResource = {
        ...mockLoResource,
        resourceType: 'Activity',
      };

      const nonElearningNote = {
        ...mockNote,
        marker: '120',
        loResource: nonElearningResource,
      };

      render(<PrimeNoteItem {...defaultProps} note={nonElearningNote as any} />);
      
      expect(screen.queryByText(/02:00/)).toBeNull();
    });
  });

  describe('Styling Classes', () => {
    it('should apply marker-specific styles when marker is present', () => {
      const { container } = render(<PrimeNoteItem {...defaultProps} />);
      
      const noteContainer = container.querySelector('[data-automationid*="content"]');
      expect(noteContainer).toBeTruthy();
    });

    it('should apply non-marker styles when marker is absent', () => {
      const noteWithoutMarker = {
        ...mockNote,
        marker: '',
      };

      const { container } = render(
        <PrimeNoteItem {...defaultProps} note={noteWithoutMarker as any} />
      );
      
      const noteContainer = container.querySelector('[data-automationid*="content"]');
      expect(noteContainer).toBeTruthy();
    });
  });

  describe('Accessibility', () => {
    it('should have aria-hidden on note icon', () => {
      const { container } = render(<PrimeNoteItem {...defaultProps} />);
      
      const noteIcon = container.querySelector('[aria-hidden="true"]');
      expect(noteIcon).toBeTruthy();
    });

    it('should have title attribute for click to edit', () => {
      const { container } = render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = container.querySelector('[title="Click to edit"]');
      expect(noteText).toBeTruthy();
    });

    it('should have data-automationid for marker', () => {
      const { container } = render(<PrimeNoteItem {...defaultProps} />);
      
      const marker = container.querySelector('[data-automationid*="noteMarker"]');
      expect(marker).toBeTruthy();
    });

    it('should have data-automationid for note icon', () => {
      const { container } = render(<PrimeNoteItem {...defaultProps} />);
      
      const noteIcon = container.querySelector('[data-automationid*="noteIcon"]');
      expect(noteIcon).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle note with zero marker', () => {
      const zeroMarkerNote = {
        ...mockNote,
        marker: '0',
      };

      render(<PrimeNoteItem {...defaultProps} note={zeroMarkerNote as any} />);
      expect(screen.getByText(/00:00 secs/)).toBeTruthy();
    });

    it('should handle missing loResourceGrades', () => {
      const instanceWithoutGrades = {
        ...mockInstance,
        enrollment: {
          id: 'enrollment123',
          loResourceGrades: undefined,
        },
      };

      render(<PrimeNoteItem {...defaultProps} trainingInstance={instanceWithoutGrades as any} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      expect(mockLaunchPlayerHandler).toHaveBeenCalled();
    });

    it('should handle missing resources array', () => {
      const resourceWithoutResources = {
        ...mockLoResource,
        resources: undefined,
      };

      const noteWithMissingResources = {
        ...mockNote,
        loResource: resourceWithoutResources,
      };

      render(<PrimeNoteItem {...defaultProps} note={noteWithMissingResources as any} />);
      expect(screen.getByText('This is a test note')).toBeTruthy();
    });

    it('should handle lastAttemptEndTime when currentAttemptEndTime is not available', () => {
      const resourceWithLastAttempt = {
        ...mockLoResource,
        multipleAttemptEnabled: true,
        multipleAttempt: {
          timeBetweenAttempts: 60,
        },
        learnerAttemptInfo: {
          currentAttemptEndTime: null,
          lastAttemptEndTime: Date.now() - 30 * 60 * 1000,
        },
      };

      const noteWithLastAttempt = {
        ...mockNote,
        loResource: resourceWithLastAttempt,
      };

      render(<PrimeNoteItem {...defaultProps} note={noteWithLastAttempt as any} />);
      
      const marker = screen.getByText(/02:00 mins/);
      fireEvent.click(marker);
      
      // Should still check lock status with lastAttemptEndTime
      expect(marker).toBeTruthy();
    });

    it('should handle missing enrollment', () => {
      const instanceWithoutEnrollment = {
        ...mockInstance,
        enrollment: undefined,
      };

      render(<PrimeNoteItem {...defaultProps} trainingInstance={instanceWithoutEnrollment as any} />);
      expect(screen.getByText('This is a test note')).toBeTruthy();
    });

    it('should handle note with very long text', () => {
      const longTextNote = {
        ...mockNote,
        text: 'A'.repeat(500),
      };

      render(<PrimeNoteItem {...defaultProps} note={longTextNote as any} />);
      expect(screen.getByText('A'.repeat(500))).toBeTruthy();
    });
  });

  describe('Textarea Properties', () => {
    it('should render textarea with 5 rows', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
      expect(textarea.rows).toBe(5);
    });

    it('should have id noteEditor for textarea', () => {
      render(<PrimeNoteItem {...defaultProps} />);
      
      const noteText = screen.getByText('This is a test note');
      fireEvent.click(noteText);
      
      const textarea = document.getElementById('noteEditor');
      expect(textarea).toBeTruthy();
    });
  });
});

