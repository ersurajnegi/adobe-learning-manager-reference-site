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

const PrimeNoteItem: React.FC<{
  note: PrimeNote;
}> = (props) => {
  const { note } = props;
  const { formatMessage, locale } = useIntl();
  const isMarkerIndexPresent = note.marker ? true: false;
  const className = isMarkerIndexPresent ? styles.noteMarkerContainer : styles.noteContentWithoutMarker;
  let localizedMetadata = note?.loResource?.localizedMetadata;
  const { name} = getPreferredLocalizedMetadata(
    localizedMetadata,
    locale
  );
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
                <p className={styles.noteContent}>{note.text}</p>
                </>
              ) : (  note.text)}
            </div>
        
          <div className={styles.noteSeperatorDiv}>
            <div className={styles.noteSeperatorLine}></div>
          </div>
        </React.Fragment>
    </>
  );
};
export default PrimeNoteItem;
