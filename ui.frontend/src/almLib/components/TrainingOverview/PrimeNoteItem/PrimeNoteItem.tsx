import React, { useEffect, useState } from "react";
import {
  PrimeLearningObject,
  PrimeLearningObjectInstance,
  PrimeLearningObjectResource,
  PrimeNote,
} from "../../../models/PrimeModels";
import styles from "./PrimeNoteItem.module.css";
import Note from "@spectrum-icons/workflow/Note";
import {
  GetTranslation,
  GetTranslationReplaced,
} from "../../../utils/translationService";
import { getEnrolledInstancesCount } from "../../../utils/hooks";

const PrimeNoteItem: React.FC<{
  training: PrimeLearningObject;
  trainingInstance: PrimeLearningObjectInstance;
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
    loResourceId: string
  ) => Promise<void | undefined>;
  launchPlayerHandler: Function;
}> = (props) => {
  const { training, trainingInstance, note, updateNote, deleteNote, launchPlayerHandler } = props;
  const isMarkerIndexPresent = note.marker ? true : false;
  let noteContainer = styles.noteContentWithoutMarker;
  let noteTextClass = styles.noteTextWithoutMarker;
  let editContent = styles.noteEditContentWithoutMarker;
  let controlActions = styles.noteControlActionsWithoutMarker;
  let noteWithoutMarker = styles.noteContainerWithoutMarker;
    if(isMarkerIndexPresent){
      noteContainer = styles.noteMarkerContainer;
      noteTextClass = styles.noteContent;
      editContent = styles.noteEditContent;
      controlActions = styles.noteControlActions;
      noteWithoutMarker = "";
    }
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
    deleteNote(note.id, training.id, note.loResource.id);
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
          <button className={styles.actionButton} onClick={updateNoteHandler}>
            {GetTranslation("alm.text.done")}
          </button>
          <button className={styles.actionButton} onClick={deleteNoteHandler}>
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
  const isMultienrolled = getEnrolledInstancesCount(training)>1;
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
                  trainingInstanceId: trainingInstance.id, 
                  isMultienrolled: isMultienrolled,
                  note_id: note.id,
                  note_position: note.marker,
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
