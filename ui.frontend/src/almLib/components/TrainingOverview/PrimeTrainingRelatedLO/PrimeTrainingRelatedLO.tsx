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
        <div
          className={styles.detailsContainer}
          data-automation="related-lo-card"
        >
          <img className={styles.loImage} src={relatedLO.imageUrl} />
          <div className={styles.loDetails}>
            <a
              className={styles.loName}
              onClick={routeToLOClicked}
              role="button"
              aria-label={relatedLO.localizedMetadata[0].name}
              data-automationid={relatedLO.localizedMetadata[0].name}
            >
              {relatedLO.localizedMetadata[0].name}
            </a>
            <div className={styles.skillsText} data-automationid="skills">
              <div>
                {GetTranslation("alm.catalog.card.skills.label", true)} :{" "}
                <span
                  className={styles.skillName}
                  data-automationid={skills[0].name}
                >
                  {skills[0].name}
                </span>
              </div>
              <button
                className={styles.bookMark}
                onClick={toggle}
                data-automationid="bookmark"
              >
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
