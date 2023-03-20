import { PrimeLearningObject, PrimeNote } from "../../../models/PrimeModels";
import styles from "./PrimeNoteList.module.css";
import { PrimeNoteItem } from "../PrimeNoteItem";

const PrimeNoteList: React.FC<{
  training: PrimeLearningObject;
  notes: PrimeNote[];
  updateNotes: (
    noteId: any,
    noteText: any,
    loId: any,
    loResourceId: any
  ) => Promise<void | undefined>;
  deleteNote: (
    noteId: any,
    loId: any,
    loResourceId: any
  ) => Promise<void | undefined>;
  launchPlayerHandler: Function;
}> = (props) => {
  const { training, notes, updateNotes, deleteNote, launchPlayerHandler } =
    props;

  return (
    <div>
      <>
        <div className={styles.moduleNotesContainer}>
          <div className={styles.noteItemList}>
            {notes.map((note, id) => (
              <PrimeNoteItem
                training={training}
                note={note}
                key={note.id}
                updateNotes={updateNotes}
                deleteNote={deleteNote}
                launchPlayerHandler={launchPlayerHandler}
              ></PrimeNoteItem>
            ))}
          </div>
        </div>
      </>
    </div>
  );
};
export default PrimeNoteList;
