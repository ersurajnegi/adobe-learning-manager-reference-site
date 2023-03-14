import React, { useCallback, useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingPage } from "../../../hooks";
import {
    PrimeLearningObject,
    PrimeNote,
    PrimeLearningObjectResource,
  } from "../../../models/PrimeModels";
import { GetTranslation,getPreferredLocalizedMetadata } from "../../../utils/translationService";
import styles from "./PrimeNoteModule.module.css";
import Note from "@spectrum-icons/workflow/Note";


const PrimeNoteModule: React.FC<{
    training: PrimeLearningObject;
    notes:PrimeNote[];
  }> = (props) => {
    const {
      training,
      notes,
    } = props; 
    const {getNotes} = useTrainingPage(training.id);
    const [notesSection,setNotesSection] = useState({
      note:[],
      marker:[],
    });
    const [notePresent,setNotePresent] = useState(true);
    const [note,setNote] = useState([]);
    const [marker,setMarker] = useState([]);
    var dataNote: Promise<PrimeNote[] | undefined>;
    dataNote = getNotes(training.id);
     const notesNotpresent = () =>{
      return(
        <div className={styles.notesNotPresent}>{GetTranslation("alm.text.noNotes")}</div>
      )
     }
     const setNotesAndMarker = (res:any) =>{
      setNote(res.map((item: any) =>item.text))
      setMarker(res.map((item: any) =>item.marker))
     }
     const checkIfNotesExist = () =>{
      dataNote.then(function(res:any){
        (res==undefined) ? setNotePresent(false) : setNotesAndMarker(res);
      })
     }
     useEffect(()=>{
      checkIfNotesExist();
     });
     const notesAndMarker = () =>{
      return(
        note.slice(0).reverse().map((item,index) => 
        <>
         {marker[index]!=undefined ? <div className={styles.noteMarkerContainer}>
            <span aria-hidden="true" className={styles.noteIcon}>
              <Note />
            </span>
             Page {marker[index]}
              <p className={styles.noteContent}>{item}</p></div> : <div className={styles.noteContentWithoutMarker}><span aria-hidden="true" className={styles.noteIcon}>
              <Note />
            </span>{item}</div> }
          <div className={styles.noteSeperatorDiv}>
              <div className={styles.noteSeperatorLine}></div>
            </div></>
        )
      )
     }

    return(
          <div>
            {!notePresent ? notesNotpresent() : 
            <div className={styles.moduleNotesContainer}>
              <div className={styles.noteItemList}>
                {notesAndMarker()}
              </div>
            </div>
            }
          </div>
    )
}
export default PrimeNoteModule;