import React, { useEffect, useState } from "react";
import { PrimeLearningObject } from "../../../models/PrimeModels";
import styles from "./PrimeTrainingRelatedLO.module.css";
import { GetTranslation } from "../../../utils/translationService";
import BookmarkSingleOutline from "@spectrum-icons/workflow/BookmarkSingleOutline";
import BookmarkSingle from "@spectrum-icons/workflow/BookmarkSingle";
import { Skill } from "../../../models";
import { getALMObject } from "../../../utils/global";
const PrimeTrainingRelatedLO: React.FC<{
  relatedLO: PrimeLearningObject;
  skills: Skill[];
  updateBookMark: (
    isBookmarked: boolean,
    loId: any
  ) => Promise<void | undefined>;
}> = (props) => {
  const { relatedLO, skills, updateBookMark } = props;
  const [isBookMarked, setIsBookMarked] = useState(relatedLO.isBookmarked);
  const toggle = () => {
    setIsBookMarked((prevState) => !prevState);
    updateBookMark(!isBookMarked, relatedLO.id);
  };
  const getBookMarkIcon = (
    <span className={styles.bookMarkIcon}>
      {isBookMarked ? <BookmarkSingle /> : <BookmarkSingleOutline />}
    </span>
  );
  const routeToLOClicked = () => {
    const alm = getALMObject();
    alm.navigateToTrainingOverviewPage(relatedLO.id);
  };
  return (
    <React.Fragment key={`note-${relatedLO.id}`}>
      <div className={styles.borderContainer}>
        <div className={styles.detailsContainer}>
          <img className={styles.loImage} src={relatedLO.imageUrl} />
          <div className={styles.loDetails}>
            <a className={styles.loName} onClick={routeToLOClicked}>
              {relatedLO.localizedMetadata[0].name}
            </a>
            <div className={styles.skillsText}>
              <span>
                {GetTranslation("alm.catalog.card.skills.label", true)} :{" "}
                {skills[0].name}
              </span>
              <button className={styles.bookMark} onClick={toggle}>
                {getBookMarkIcon}
              </button>
            </div>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
};
export default PrimeTrainingRelatedLO;
