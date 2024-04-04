import { PrimeLearningObject } from "../../../models/PrimeModels";
import styles from "./PrimeTrainingRelatedLoList.module.css";
import { PrimeTrainingRelatedLO } from "../PrimeTrainingRelatedLO";
import { GetTranslation } from "../../../utils/translationService";
import { Skill } from "../../../models";
const PrimeTrainingRelatedLoList: React.FC<{
  relatedLOs: PrimeLearningObject[];
  skills: Skill[];
  updateBookMark: (
    isBookmarked: boolean,
    loId: any
  ) => Promise<void | undefined>;
}> = (props) => {
  const { relatedLOs, skills, updateBookMark } = props;

  return (
    <>
      <div
        className={styles.headerText}
        data-automationid={GetTranslation("alm.related.Los", true)}
      >
        {GetTranslation("alm.related.Los", true)}
      </div>
      {relatedLOs.map((relatedLO, id) => (
        <>
          <PrimeTrainingRelatedLO
            relatedLO={relatedLO}
            skills={skills}
            updateBookMark={updateBookMark}
            key={relatedLO.id}
          ></PrimeTrainingRelatedLO>
          {id !== relatedLOs.length - 1 && (
            <div className={styles.seperator}></div>
          )}
        </>
      ))}
    </>
  );
};
export default PrimeTrainingRelatedLoList;
