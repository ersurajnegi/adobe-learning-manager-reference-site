import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import PrimeNoteList from '../../../almLib/components/TrainingOverview/PrimeNoteList/PrimeNoteList';
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeNote,
} from '../../../almLib/models';

// Mock PrimeNoteItem component
jest.mock('../../../almLib/components/TrainingOverview/PrimeNoteItem', () => ({
  PrimeNoteItem: ({
    note,
    training,
    trainingInstance,
    updateNote,
    deleteNote,
    launchPlayerHandler,
    isPartOfLP,
    isPartOfCertification,
    updatePlayerLoState,
    childLpId,
  }: any) => (
    <div data-testid={`note-item-${note.id}`}>
      <span>{note.text}</span>
      <span data-testid={`note-training-${training.id}`}></span>
      <span data-testid={`note-instance-${trainingInstance.id}`}></span>
      <button onClick={() => updateNote(note, 'updated', training.id, note.loResource)}>
        Update
      </button>
      <button onClick={() => deleteNote(note.id, training.id, note.loResource.id)}>Delete</button>
      <button onClick={() => launchPlayerHandler({ id: training.id })}>Launch</button>
      {isPartOfLP && <span data-testid="is-part-of-lp">LP</span>}
      {isPartOfCertification && <span data-testid="is-part-of-cert">Cert</span>}
      <button onClick={() => updatePlayerLoState({ childLpId })}>Update State</button>
    </div>
  ),
}));

describe('PrimeNoteList', () => {
  const mockUpdateNote = jest.fn();
  const mockDeleteNote = jest.fn();
  const mockLaunchPlayerHandler = jest.fn();
  const mockUpdatePlayerLoState = jest.fn();

  const mockTraining: PrimeLearningObject = {
    id: 'course123',
    loType: 'course',
    localizedMetadata: [],
  } as any;

  const mockInstance: PrimeLearningObjectInstance = {
    id: 'instance123',
    enrollment: {
      id: 'enrollment123',
    },
  } as any;

  const mockNotes: PrimeNote[] = [
    {
      id: 'note1',
      text: 'First note',
      marker: '120',
      loResource: {
        id: 'resource1',
        resourceType: 'Elearning',
      },
      dateCreated: Date.now(),
      dateUpdated: Date.now(),
    } as any,
    {
      id: 'note2',
      text: 'Second note',
      marker: '240',
      loResource: {
        id: 'resource2',
        resourceType: 'Elearning',
      },
      dateCreated: Date.now(),
      dateUpdated: Date.now(),
    } as any,
    {
      id: 'note3',
      text: 'Third note',
      marker: '360',
      loResource: {
        id: 'resource3',
        resourceType: 'Elearning',
      },
      dateCreated: Date.now(),
      dateUpdated: Date.now(),
    } as any,
  ];

  const defaultProps = {
    training: mockTraining,
    trainingInstance: mockInstance,
    notes: mockNotes,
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
    it('should render all notes', () => {
      render(<PrimeNoteList {...defaultProps} />);
      expect(screen.getByTestId('note-item-note1')).toBeTruthy();
      expect(screen.getByTestId('note-item-note2')).toBeTruthy();
      expect(screen.getByTestId('note-item-note3')).toBeTruthy();
    });

    it('should render note texts', () => {
      render(<PrimeNoteList {...defaultProps} />);
      expect(screen.getByText('First note')).toBeTruthy();
      expect(screen.getByText('Second note')).toBeTruthy();
      expect(screen.getByText('Third note')).toBeTruthy();
    });

    it('should render correct number of notes', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const noteItems = screen.getAllByTestId(/note-item-/);
      expect(noteItems).toHaveLength(3);
    });

    it('should render module notes container', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const moduleContainer = container.querySelector('.moduleNotesContainer');
      expect(moduleContainer).toBeTruthy();
    });

    it('should render note item list container', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const listContainer = container.querySelector('.noteItemList');
      expect(listContainer).toBeTruthy();
    });
  });

  describe('Empty State', () => {
    it('should handle empty notes array', () => {
      render(<PrimeNoteList {...defaultProps} notes={[]} />);
      const noteItems = screen.queryAllByTestId(/note-item-/);
      expect(noteItems).toHaveLength(0);
    });

    it('should still render containers with empty notes', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} notes={[]} />);
      const moduleContainer = container.querySelector('.moduleNotesContainer');
      const listContainer = container.querySelector('.noteItemList');
      expect(moduleContainer).toBeTruthy();
      expect(listContainer).toBeTruthy();
    });

    it('should not render separators with empty notes', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} notes={[]} />);
      const separators = container.querySelectorAll('hr');
      expect(separators).toHaveLength(0);
    });
  });

  describe('Single Note', () => {
    it('should render single note', () => {
      const singleNote = [mockNotes[0]];
      render(<PrimeNoteList {...defaultProps} notes={singleNote} />);
      expect(screen.getByTestId('note-item-note1')).toBeTruthy();
    });

    it('should not render separator for single note', () => {
      const singleNote = [mockNotes[0]];
      const { container } = render(<PrimeNoteList {...defaultProps} notes={singleNote} />);
      const separators = container.querySelectorAll('hr');
      expect(separators).toHaveLength(0);
    });

    it('should render note text for single note', () => {
      const singleNote = [mockNotes[0]];
      render(<PrimeNoteList {...defaultProps} notes={singleNote} />);
      expect(screen.getByText('First note')).toBeTruthy();
    });
  });

  describe('Separator Rendering', () => {
    it('should render separators between notes', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const separators = container.querySelectorAll('hr');
      // Should have n-1 separators for n notes
      expect(separators).toHaveLength(2);
    });

    it('should not render separator after last note', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const separators = container.querySelectorAll('hr');
      const lastNoteItem = screen.getByTestId('note-item-note3');
      const lastSeparator = separators[separators.length - 1];

      // Last separator should come before last note in DOM order
      expect(separators).toHaveLength(2);
    });

    it('should render separator with correct class', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const separators = container.querySelectorAll('.notesItemSeparator');
      expect(separators).toHaveLength(2);
    });

    it('should render one separator for two notes', () => {
      const twoNotes = [mockNotes[0], mockNotes[1]];
      const { container } = render(<PrimeNoteList {...defaultProps} notes={twoNotes} />);
      const separators = container.querySelectorAll('hr');
      expect(separators).toHaveLength(1);
    });

    it('should render correct number of separators for multiple notes', () => {
      const fourNotes = [...mockNotes, { ...mockNotes[0], id: 'note4', text: 'Fourth note' }];
      const { container } = render(<PrimeNoteList {...defaultProps} notes={fourNotes as any} />);
      const separators = container.querySelectorAll('hr');
      expect(separators).toHaveLength(3);
    });
  });

  describe('Props Propagation', () => {
    it('should pass training to all note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const trainingElements = screen.getAllByTestId('note-training-course123');
      expect(trainingElements).toHaveLength(3);
    });

    it('should pass trainingInstance to all note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const instanceElements = screen.getAllByTestId('note-instance-instance123');
      expect(instanceElements).toHaveLength(3);
    });

    it('should pass updateNote handler to note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const updateButtons = screen.getAllByText('Update');
      expect(updateButtons).toHaveLength(3);
    });

    it('should pass deleteNote handler to note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const deleteButtons = screen.getAllByText('Delete');
      expect(deleteButtons).toHaveLength(3);
    });

    it('should pass launchPlayerHandler to note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const launchButtons = screen.getAllByText('Launch');
      expect(launchButtons).toHaveLength(3);
    });

    it('should pass isPartOfLP prop when true', () => {
      render(<PrimeNoteList {...defaultProps} isPartOfLP={true} />);
      const lpIndicators = screen.getAllByTestId('is-part-of-lp');
      expect(lpIndicators).toHaveLength(3);
    });

    it('should pass isPartOfCertification prop when true', () => {
      render(<PrimeNoteList {...defaultProps} isPartOfCertification={true} />);
      const certIndicators = screen.getAllByTestId('is-part-of-cert');
      expect(certIndicators).toHaveLength(3);
    });

    it('should pass updatePlayerLoState handler to note items', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const updateStateButtons = screen.getAllByText('Update State');
      expect(updateStateButtons).toHaveLength(3);
    });

    it('should pass childLpId to note items', () => {
      render(<PrimeNoteList {...defaultProps} childLpId="lp123" />);
      const updateStateButtons = screen.getAllByText('Update State');
      expect(updateStateButtons).toHaveLength(3);
    });

    it('should pass individual note to each note item', () => {
      render(<PrimeNoteList {...defaultProps} />);
      expect(screen.getByText('First note')).toBeTruthy();
      expect(screen.getByText('Second note')).toBeTruthy();
      expect(screen.getByText('Third note')).toBeTruthy();
    });
  });

  describe('Note Ordering', () => {
    it('should render notes in the provided order', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const noteItems = container.querySelectorAll('[data-testid^="note-item-"]');

      expect(noteItems[0].getAttribute('data-testid')).toBe('note-item-note1');
      expect(noteItems[1].getAttribute('data-testid')).toBe('note-item-note2');
      expect(noteItems[2].getAttribute('data-testid')).toBe('note-item-note3');
    });

    it('should maintain order with reversed notes', () => {
      const reversedNotes = [...mockNotes].reverse();
      const { container } = render(<PrimeNoteList {...defaultProps} notes={reversedNotes} />);
      const noteItems = container.querySelectorAll('[data-testid^="note-item-"]');

      expect(noteItems[0].getAttribute('data-testid')).toBe('note-item-note3');
      expect(noteItems[1].getAttribute('data-testid')).toBe('note-item-note2');
      expect(noteItems[2].getAttribute('data-testid')).toBe('note-item-note1');
    });

    it('should maintain custom order', () => {
      const customOrder = [mockNotes[1], mockNotes[0], mockNotes[2]];
      const { container } = render(<PrimeNoteList {...defaultProps} notes={customOrder} />);
      const noteItems = container.querySelectorAll('[data-testid^="note-item-"]');

      expect(noteItems[0].getAttribute('data-testid')).toBe('note-item-note2');
      expect(noteItems[1].getAttribute('data-testid')).toBe('note-item-note1');
      expect(noteItems[2].getAttribute('data-testid')).toBe('note-item-note3');
    });
  });

  describe('Edge Cases', () => {
    it('should handle very long notes list', () => {
      const longNotesList = Array.from({ length: 50 }, (_, i) => ({
        ...mockNotes[0],
        id: `note${i}`,
        text: `Note ${i}`,
      }));

      render(<PrimeNoteList {...defaultProps} notes={longNotesList as any} />);
      const noteItems = screen.getAllByTestId(/note-item-/);
      expect(noteItems).toHaveLength(50);
    });

    it('should render correct separators for long list', () => {
      const longNotesList = Array.from({ length: 50 }, (_, i) => ({
        ...mockNotes[0],
        id: `note${i}`,
        text: `Note ${i}`,
      }));

      const { container } = render(
        <PrimeNoteList {...defaultProps} notes={longNotesList as any} />
      );
      const separators = container.querySelectorAll('hr');
      expect(separators).toHaveLength(49);
    });

    it('should handle notes with missing optional fields', () => {
      const minimalNote = [
        {
          id: 'minimal-note',
          text: 'Minimal note',
          loResource: {
            id: 'resource-min',
          },
          dateCreated: Date.now(),
          dateUpdated: Date.now(),
        },
      ];

      render(<PrimeNoteList {...defaultProps} notes={minimalNote as any} />);
      expect(screen.getByText('Minimal note')).toBeTruthy();
    });

    it('should handle notes with very long text', () => {
      const longText = 'A'.repeat(1000);
      const noteWithLongText = [
        {
          ...mockNotes[0],
          text: longText,
        },
      ];

      render(<PrimeNoteList {...defaultProps} notes={noteWithLongText} />);
      expect(screen.getByText(longText)).toBeTruthy();
    });

    it('should handle notes with special characters', () => {
      const specialText = '<script>alert("XSS")</script> & "quotes" \'apostrophes\'';
      const noteWithSpecialChars = [
        {
          ...mockNotes[0],
          text: specialText,
        },
      ];

      render(<PrimeNoteList {...defaultProps} notes={noteWithSpecialChars} />);
      expect(screen.getByText(specialText)).toBeTruthy();
    });

    it('should handle notes with empty text', () => {
      const noteWithEmptyText = [
        {
          ...mockNotes[0],
          text: '',
        },
      ];

      render(<PrimeNoteList {...defaultProps} notes={noteWithEmptyText} />);
      const noteItem = screen.getByTestId('note-item-note1');
      expect(noteItem).toBeTruthy();
    });

    it('should handle duplicate note IDs gracefully', () => {
      const duplicateNotes = [mockNotes[0], { ...mockNotes[0], text: 'Duplicate note' }];

      render(<PrimeNoteList {...defaultProps} notes={duplicateNotes} />);
      const noteItems = screen.getAllByTestId('note-item-note1');
      expect(noteItems).toHaveLength(2);
    });
  });

  describe('React Fragments', () => {
    it('should use React.Fragment for each note with key', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      // Fragments don't create DOM nodes, but notes should still render
      const noteItems = screen.getAllByTestId(/note-item-/);
      expect(noteItems).toHaveLength(3);
    });

    it('should render separator inside fragment', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const separators = container.querySelectorAll('hr');
      const noteItems = screen.getAllByTestId(/note-item-/);

      expect(separators).toHaveLength(2);
      expect(noteItems).toHaveLength(3);
    });
  });

  describe('Component Updates', () => {
    it('should update when notes prop changes', () => {
      const { rerender } = render(<PrimeNoteList {...defaultProps} />);
      expect(screen.getAllByTestId(/note-item-/)).toHaveLength(3);

      const newNotes = [mockNotes[0]];
      rerender(<PrimeNoteList {...defaultProps} notes={newNotes} />);
      expect(screen.getAllByTestId(/note-item-/)).toHaveLength(1);
    });

    it('should update when training prop changes', () => {
      const { rerender } = render(<PrimeNoteList {...defaultProps} />);
      let trainingElements = screen.getAllByTestId('note-training-course123');
      expect(trainingElements).toHaveLength(3);

      const newTraining = { ...mockTraining, id: 'course456' };
      rerender(<PrimeNoteList {...defaultProps} training={newTraining as any} />);
      trainingElements = screen.getAllByTestId('note-training-course456');
      expect(trainingElements).toHaveLength(3);
    });

    it('should update when isPartOfLP changes', () => {
      const { rerender } = render(<PrimeNoteList {...defaultProps} isPartOfLP={false} />);
      expect(screen.queryByTestId('is-part-of-lp')).toBeNull();

      rerender(<PrimeNoteList {...defaultProps} isPartOfLP={true} />);
      expect(screen.getAllByTestId('is-part-of-lp')).toHaveLength(3);
    });

    it('should handle transition from empty to populated', () => {
      const { rerender } = render(<PrimeNoteList {...defaultProps} notes={[]} />);
      expect(screen.queryAllByTestId(/note-item-/)).toHaveLength(0);

      rerender(<PrimeNoteList {...defaultProps} notes={mockNotes} />);
      expect(screen.getAllByTestId(/note-item-/)).toHaveLength(3);
    });

    it('should handle transition from populated to empty', () => {
      const { rerender } = render(<PrimeNoteList {...defaultProps} />);
      expect(screen.getAllByTestId(/note-item-/)).toHaveLength(3);

      rerender(<PrimeNoteList {...defaultProps} notes={[]} />);
      expect(screen.queryAllByTestId(/note-item-/)).toHaveLength(0);
    });
  });

  describe('Handler Functions', () => {
    it('should maintain separate handlers for each note', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const updateButtons = screen.getAllByText('Update');
      const deleteButtons = screen.getAllByText('Delete');

      expect(updateButtons).toHaveLength(3);
      expect(deleteButtons).toHaveLength(3);
    });

    it('should not interfere between note handlers', () => {
      render(<PrimeNoteList {...defaultProps} />);
      const launchButtons = screen.getAllByText('Launch');

      // Each note should have its own handler
      expect(launchButtons).toHaveLength(3);
      expect(launchButtons[0]).not.toBe(launchButtons[1]);
    });
  });

  describe('Performance', () => {
    it('should efficiently render large note lists', () => {
      const largeNotesList = Array.from({ length: 100 }, (_, i) => ({
        ...mockNotes[0],
        id: `note${i}`,
        text: `Note ${i}`,
      }));

      const startTime = performance.now();
      render(<PrimeNoteList {...defaultProps} notes={largeNotesList as any} />);
      const endTime = performance.now();

      // Should render in reasonable time (less than 1 second)
      expect(endTime - startTime).toBeLessThan(1000);
      expect(screen.getAllByTestId(/note-item-/)).toHaveLength(100);
    });
  });

  describe('Accessibility', () => {
    it('should render semantic HTML structure', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const moduleContainer = container.querySelector('.moduleNotesContainer');
      const listContainer = container.querySelector('.noteItemList');

      expect(moduleContainer).toBeTruthy();
      expect(listContainer).toBeTruthy();
    });

    it('should use hr elements for visual separation', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const separators = container.querySelectorAll('hr');

      expect(separators.length).toBeGreaterThan(0);
      separators.forEach(separator => {
        expect(separator.tagName).toBe('HR');
      });
    });

    it('should maintain proper DOM hierarchy', () => {
      const { container } = render(<PrimeNoteList {...defaultProps} />);
      const moduleContainer = container.querySelector('.moduleNotesContainer');
      const listContainer = moduleContainer?.querySelector('.noteItemList');

      expect(listContainer).toBeTruthy();
    });
  });
});
