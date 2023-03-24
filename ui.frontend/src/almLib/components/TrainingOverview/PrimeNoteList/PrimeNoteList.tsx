import { PrimeLearningObject, PrimeLearningObjectResource, PrimeNote } from "../../../models/PrimeModels";
import styles from "./PrimeNoteList.module.css";
import { PrimeNoteItem } from "../PrimeNoteItem";

const PrimeNoteList: React.FC<{
  training: PrimeLearningObject;
  listofAllNotes: PrimeNote[];
  updateNote: (
    note: PrimeNote,
    updatedText: string,
    loId: string,
    loResourceId: PrimeLearningObjectResource
  ) => Promise<void | undefined>;
  deleteNote: (
    noteId: string,
    loId: string,
    loResourceId: PrimeLearningObjectResource
  ) => Promise<void | undefined>;
  launchPlayerHandler: Function;
}> = (props) => {
  const { training, listofAllNotes, updateNote, deleteNote, launchPlayerHandler } =
    props;

  return (
    <div>
        <div className={styles.moduleNotesContainer}>
          <div className={styles.noteItemList}>
            {listofAllNotes.map((note, id) => (
              <PrimeNoteItem
                training={training}
                note={note}
                key={note.id}
                updateNote={updateNote}
                deleteNote={deleteNote}
                launchPlayerHandler={launchPlayerHandler}
              ></PrimeNoteItem>
            ))}
          </div>
        </div>
    </div>
  );
};
export default PrimeNoteList;
