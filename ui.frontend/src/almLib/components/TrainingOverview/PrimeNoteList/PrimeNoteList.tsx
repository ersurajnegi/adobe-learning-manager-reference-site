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
}> = (props) => {
  const { training, notes } = props;

  return (
    <div>
        <>
          <div className={styles.moduleNotesContainer}>
            <div className={styles.noteItemList}>
              {notes.map((note,id) => (
                <PrimeNoteItem note={note} key={note.id}></PrimeNoteItem>
              ))}
            </div>
          </div>
        </>
    </div>
  );
};
export default PrimeNoteList;
