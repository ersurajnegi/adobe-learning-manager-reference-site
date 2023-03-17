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
import styles from "./PrimeNoteList.module.css";
import Download from "@spectrum-icons/workflow/Download";
import Note from "@spectrum-icons/workflow/Note";
import Email from "@spectrum-icons/workflow/Email";
import { PrimeNoteItem } from "../PrimeNoteItem";

const PrimeNoteList: React.FC<{
  training: PrimeLearningObject;
  notes: PrimeNote[];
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
  const { training, notes,updateNotes,deleteNote,launchPlayerHandler } = props;

  return (
    <div>
        <>
          <div className={styles.moduleNotesContainer}>
            <div className={styles.noteItemList}>
              {notes.slice(0).reverse().map((note,id) => (
                <PrimeNoteItem training = {training} note={note} key={note.id} updateNotes={updateNotes} deleteNote={deleteNote} launchPlayerHandler={launchPlayerHandler}></PrimeNoteItem>
              ))}
            </div>
          </div>
        </>
    </div>
  );
};
export default PrimeNoteList;
