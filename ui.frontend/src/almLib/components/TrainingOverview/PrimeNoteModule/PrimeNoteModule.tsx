import React, { useCallback, useEffect, useRef, useState } from "react";
import { useIntl } from "react-intl";
import { useTrainingPage } from "../../../hooks";
import { filteredResource } from "../../../utils/hooks";
import {
  PrimeLearningObject,
  PrimeLearningObjectResource,
  PrimeNote,
} from "../../../models/PrimeModels";
import {
  GetTranslation,
  getPreferredLocalizedMetadata,
} from "../../../utils/translationService";
import styles from "./PrimeNoteModule.module.css";
import Download from "@spectrum-icons/workflow/Download";
import Note from "@spectrum-icons/workflow/Note";
import Email from "@spectrum-icons/workflow/Email";

const PrimeNoteModule: React.FC<{
  training: PrimeLearningObject;
  notes: PrimeNote[];
}> = (props) => {
  const { training, notes } = props;
  const [val,setVal] = useState([{} as PrimeNote]);
  // const { locale } = useIntl();
  // const { notes,marker } = useTrainingPage(training.id);
  // const [notePresent, setNotePresent] = useState(true);
  // const [note, setNote] = useState([] as string[]);
  // const [marker, setMarker] = useState([] as string[]);
  // const [resource, setResource] = useState([] as string[]);
 // let dataNote: Promise<PrimeNote[] | undefined>;
  // await const dataNote = getNotes();
  // const notesNotpresent = () => {
  //   return (
  //     <div className={styles.notesNotPresent}>
  //       {GetTranslation("alm.text.noNotes")}
  //     </div>
  //   );
  // };
  // const setNotesAndMarker = (res: any) => {
  //   let notes: string[] = [];
  //   let markers: string[] = [];
  //   let resourceIds: string[] = [];
  //   res.map((item: any) => {
  //     notes.push(item.text);
  //     markers.push(item.text);
  //     resourceIds.push(item.text);
  //   });
  //   setNote(notes);
  //   setMarker(markers);
  //   setResource(resourceIds);
    // setNote(res.map((item: any) => item.text));
    // setMarker(res.map((item: any) => item.marker));
    // setResource(res.map((item: any) => item.loResource.id));
  // const checkIfNotesExist = () => {
  //   dataNote.then(function (res: any) {
  //     res == undefined ? setNotePresent(false) : setNotesAndMarker(res);
  //   });
  // };
  // useEffect(() => {
     
  //   checkIfNotesExist();
  // }, []);
  // const notesAndMarker = () => {
  //   return note
  //     .slice(0)
  //     .reverse()
  //     .map((item, index) => { 
  //       const isMarkerIndexPresent = marker[index] ? true: false;
  //       const className = isMarkerIndexPresent ? styles.noteMarkerContainer : styles.noteContentWithoutMarker;
  //       return (
  //       <React.Fragment key={`note-${index}`}>
  //           <div className={className}>
  //             <span aria-hidden="true" className={styles.noteIcon}>
  //               <Note />
  //             </span>
  //             {isMarkerIndexPresent ? (
  //               <>
  //               <span className={styles.markerText}>Page {marker[index]}</span>
  //               <p className={styles.noteContent}>{item}</p>
  //               </>
  //             ) : (  {item})}
  //           </div>
        
  //         <div className={styles.noteSeperatorDiv}>
  //           <div className={styles.noteSeperatorLine}></div>
  //         </div>
  //       </React.Fragment>
  //     )});
  // };
  useEffect(()=>{
    const notesData = () =>{
      setVal(notes.map((item: any) => item))
    }
    notesData();
  },[notes]);
  return (
    // <div>
    //   {/* {!notePresent ? (
    //     notesNotpresent()
    //   ) : (
    //     <div>
    //       <div className={styles.noteModuleDetails}>Module Name:</div>
    //       <div className={styles.moduleNotesContainer}>
    //         <div className={styles.noteItemList}>{notesAndMarker()}</div>
    //       </div>
    //     </div>
    //   )} */}
      
    // </div>
    <div>
      { notes ? 
        val.map((item)=><div>{item.id}</div>) : GetTranslation("alm.text.noNotes")
      }
      </div>
  );
};
export default PrimeNoteModule;
