import React, { useState } from "react";
import {
  PrimeLearningObject,
  PrimeLearningObjectResource,
  PrimeNote,
} from "../../../models/PrimeModels";
import styles from "./PrimeNoteItem.module.css";
import Note from "@spectrum-icons/workflow/Note";
import {
  GetTranslation,
  GetTranslationReplaced,
} from "../../../utils/translationService";

const PrimeNoteItem: React.FC<{
  training: PrimeLearningObject;
  note: PrimeNote;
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
  const { training, note, updateNote, deleteNote, launchPlayerHandler } = props;
  const isMarkerIndexPresent = note.marker ? true : false;
  const noteContainer = isMarkerIndexPresent
    ? styles.noteMarkerContainer
    : styles.noteContentWithoutMarker;
  const noteTextClass = isMarkerIndexPresent
    ? styles.noteContent
    : styles.noteTextWithoutMarker;
  const editContent = isMarkerIndexPresent
    ? styles.noteEditContent
    : styles.noteEditContentWithoutMarker;
  const controlActions = isMarkerIndexPresent
    ? styles.noteControlActions
    : styles.noteControlActionsWithoutMarker;
  const noteWithoutMarker = isMarkerIndexPresent
    ? ""
    : styles.noteContainerWithoutMarker;
  const [isEditMode, setIsEditMode] = useState(false);
  const [valueOfNotes, setValueOfNotes] = useState(note.text);
  const editNotesHandler = () => {
    setIsEditMode((prevState: boolean) => !prevState);
  };
  const updateNoteHandler = () => {
    setIsEditMode(false);
    updateNote(note, valueOfNotes, training.id, note.loResource);
  };
  const deleteNoteHandler = () => {
    setIsEditMode(false);
    deleteNote(note.id, training.id, note.loResource);
  };
  const editView = () => {
    return (
      <div className={noteWithoutMarker}>
        <input
          className={editContent}
          type="text"
          value={valueOfNotes}
          onChange={(e) => setValueOfNotes(e.target.value)}
        ></input>
        <div className={controlActions}>
          <button className={styles.doneButton} onClick={updateNoteHandler}>
            {GetTranslation("alm.text.done")}
          </button>
          <button className={styles.deleteButton} onClick={deleteNoteHandler}>
            {GetTranslation("alm.text.delete")}
          </button>
        </div>
      </div>
    );
  };
  const defaultView = () => {
    return (
      <div
        title={GetTranslation("alm.text.clickToEdit")}
        className={noteTextClass}
        onClick={editNotesHandler}
      >
        {valueOfNotes}
      </div>
    );
  };
  return (
    <React.Fragment key={`note-${note.id}`}>
      <div className={noteContainer}>
        <span aria-hidden="true" className={styles.noteIcon}>
          <Note />
        </span>
        {isMarkerIndexPresent ? (
          <>
            <span
              className={styles.markerText}
              onClick={() =>
                launchPlayerHandler({
                  id: training.id,
                  moduleId: note.loResource.id,
                })
              }
            >
              {GetTranslationReplaced("alm.text.page", `${note.marker}`)}
            </span>
          </>
        ) : (
          <></>
        )}
        {isEditMode ? editView() : defaultView()}
      </div>

      <div className={styles.noteSeperatorDiv}>
        <div className={styles.noteSeperatorLine}></div>
      </div>
    </React.Fragment>
  );
};
export default PrimeNoteItem;
