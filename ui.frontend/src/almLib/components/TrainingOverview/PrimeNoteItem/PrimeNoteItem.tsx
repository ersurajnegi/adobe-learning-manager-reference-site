import React, { useCallback, useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingPage } from "../../../hooks";
import { filteredResource } from "../../../utils/hooks";
import {
  PrimeLearningObject,
  PrimeLearningObjectResource,
  PrimeNote,
} from "../../../models/PrimeModels";
import styles from "./PrimeNoteItem.module.css";
import Download from "@spectrum-icons/workflow/Download";
import Note from "@spectrum-icons/workflow/Note";
import Email from "@spectrum-icons/workflow/Email";
import { getPreferredLocalizedMetadata } from "../../../utils/translationService";
import { text } from "stream/consumers";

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
}> = (props) => {
  const { training,note,updateNotes,deleteNote } = props;
  const { formatMessage, locale } = useIntl();
  const isMarkerIndexPresent = note.marker ? true: false;
  const className = isMarkerIndexPresent ? styles.noteMarkerContainer : styles.noteContentWithoutMarker;
  let localizedMetadata = note?.loResource?.localizedMetadata;
  const { name} = getPreferredLocalizedMetadata(
    localizedMetadata,
    locale
  );
  const [isEditMode,setIsEditMode] = useState(false);
  const [textOfNotes,setTextOfNotes] = useState(note.text)
  const editNotes = () =>{
    setIsEditMode((prevState: any) => !prevState)
    console.log("Entered into edit notes")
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
      <div>
      <input 
      className={styles.noteEditContent}
      type="text"
      value={textOfNotes}
      onChange={(e) => setTextOfNotes(e.target.value)}
      >
      </input>
      <div className={styles.noteControlActions}>
      <button className={` ${styles.doneButton}`} onClick={updateNoteValue} >Done</button>
        <button className={`  ${styles.deleteButton} `} onClick={deleteNoteSelected}>Delete</button>
      </div>
    </div>
    )
  }
  const defaultView = () =>{
    return (
      <div className={styles.noteContent} onClick={editNotes}>{textOfNotes}</div>
    )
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
                <span className={styles.markerText}>Page {note.marker}</span>
                {isEditMode ? 
                  editView() : defaultView()}
                </>
              ) : isEditMode ? editView() : defaultView()}
            </div>
        
          <div className={styles.noteSeperatorDiv}>
            <div className={styles.noteSeperatorLine}></div>
          </div>
        </React.Fragment>
    </>
  );
};
export default PrimeNoteItem;
