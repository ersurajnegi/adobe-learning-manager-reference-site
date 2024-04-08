import React, { useEffect, useState } from "react";
import { PrimeLearningObject } from "../../../models/PrimeModels";
import styles from "./PrimeTrainingRelatedLO.module.css";
import { GetTranslation } from "../../../utils/translationService";
import { BOOKMARK, BOOKMARKED } from "../../../utils/inline_svg";
import { Skill } from "../../../models";
import { getALMObject } from "../../../utils/global";
import {
  GetDefaultTileImageFromString,
  GetTileColor,
} from "../../../utils/widgets/themes";

const PrimeTrainingRelatedLO: React.FC<{
  relatedLO: PrimeLearningObject;
  skills: Skill[];
  updateBookMark: (
    isBookmarked: boolean,
    loId: string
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
      {isBookMarked ? BOOKMARKED() : BOOKMARK()}
    </span>
  );
  const navigateToLoOverview = () => {
    const alm = getALMObject();
    alm.navigateToTrainingOverviewPage(relatedLO.id);
  };
  const relatedLOName = relatedLO.localizedMetadata[0].name;
  const imageUrl = relatedLO.imageUrl
    ? relatedLO.imageUrl
    : GetDefaultTileImageFromString(relatedLO.id);
  return (
    <div key={relatedLO.id}>
      <div className={styles.borderContainer}>
        <div
          className={styles.detailsContainer}
          data-automation="related-lo-card"
        >
          <img
            className={styles.loImage}
            style={{
              backgroundColor: GetTileColor(relatedLO.id),
            }}
            src={imageUrl}
            alt={relatedLOName}
            data-automationid={relatedLOName}
          />

          <div className={styles.loDetails}>
            <a
              className={styles.loName}
              onClick={navigateToLoOverview}
              role="button"
              aria-label={relatedLOName}
              data-automationid={relatedLOName}
            >
              {relatedLOName}
            </a>
            <div className={styles.skillsText} data-automationid="skills">
              <div className={styles.skillsInfo}>
                {GetTranslation("alm.related.lo.skills", true)}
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
    </div>
  );
};
export default PrimeTrainingRelatedLO;
