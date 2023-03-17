import React, { useCallback, useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import {
  PrimeLearningObject,
  PrimeNote,
} from "../../../models/PrimeModels";
import styles from "./PrimeNoteItem.module.css";
import Note from "@spectrum-icons/workflow/Note";
import { getPreferredLocalizedMetadata ,GetTranslation} from "../../../utils/translationService";

const PrimeNoteItem: React.FC<{
  training: PrimeLearningObject;
  note: PrimeNote;
  updateNotes: (
    noteId: any,
    noteText : any,
    loId: any,
    loResourceId:any
  ) => Promise<void | undefined>;
  deleteNote: (
    noteId: any,
    loId: any,
    loResourceId:any
  ) => Promise<void | undefined>;
  launchPlayerHandler:Function
}> = (props) => {
  const { training,note,updateNotes,deleteNote ,launchPlayerHandler} = props;
  const { locale } = useIntl();
  const isMarkerIndexPresent = note.marker ? true: false;
  const className = isMarkerIndexPresent ? styles.noteMarkerContainer : styles.noteContentWithoutMarker;
  const noteTextClass = isMarkerIndexPresent ? styles.noteContent : styles.noteTextWithoutMarker;
  const editContent = isMarkerIndexPresent ? styles.noteEditContent : styles.noteEditContentWithoutMarker;
  const controlActions = isMarkerIndexPresent ? styles.noteControlActions : styles.noteControlActionsWithoutMarker;
  const container = isMarkerIndexPresent ? "" : styles.noteContainerWithoutMarker;
  let localizedMetadata = note?.loResource?.localizedMetadata;
  const { name} = getPreferredLocalizedMetadata(
    localizedMetadata,
    locale
  );
  const [isEditMode,setIsEditMode] = useState(false);
  const [textOfNotes,setTextOfNotes] = useState(note.text)
  const editNotes = () =>{
    setIsEditMode((prevState: any) => !prevState)
  }
  const updateNoteValue = (event:any) =>{
    setIsEditMode(false)
    updateNotes(note,textOfNotes,training.id,note.loResource)
  }
  const deleteNoteSelected = () =>{
    setIsEditMode(false)
    deleteNote(note.id,training.id,note.loResource.id)
  }
  const editView = () =>{
    return (
      <div className={container}>
      <input 
      className={editContent}
      type="text"
      value={textOfNotes}
      onChange={(e) => setTextOfNotes(e.target.value)}
      >
      </input>
      <div className={controlActions}>
      <button className={styles.doneButton} onClick={updateNoteValue} >{GetTranslation("alm.text.done")}</button>
        <button className={styles.deleteButton} onClick={deleteNoteSelected}>{GetTranslation("alm.community.board.delete")}</button>
      </div>
    </div>
    )
  }
  const defaultView = () =>{
    return (
      <div title ="click to edit" className={noteTextClass} onClick={editNotes}>{textOfNotes}</div>
    )
  }
  const playerHandler = () =>{
    launchPlayerHandler({ id: training.id, moduleId: note.loResource.id });
  }
  return (
      <>
      
        <React.Fragment key={`note-${note.id}`}>
            <div className={className}>
              <span aria-hidden="true" className={styles.noteIcon}>
                 <Note />
               </span>
               {isMarkerIndexPresent ? (
                <>
                <span className={styles.markerText} onClick={playerHandler}>{GetTranslation("alm.text.page")} {note.marker}</span>
                {isEditMode ? 
                  editView() : defaultView()}
                </>
              ) : isEditMode ? editView() : defaultView()
            }
            </div>
        
          <div className={styles.noteSeperatorDiv}>
            <div className={styles.noteSeperatorLine}></div>
          </div>
        </React.Fragment>
    </>
  );
};
export default PrimeNoteItem;
