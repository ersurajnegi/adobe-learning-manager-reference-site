import styles from "./GamificationModal.module.css";
import { CROSS_ICON } from "../../utils/inline_svg";
import { GetTranslation, GetTranslationReplaced } from "../../utils/translationService";
import { getALMObject } from "../../utils/global";
import GAMIFICATION_ICON from "../../assets/images/gamificationModalPoints.svg";
const GamificationModal: React.FC<{
  awardedPoints: number;
  closeGamificationModal: () => void;
}> = props => {
  const { awardedPoints, closeGamificationModal } = props;

  const goToLeaderBoard = () => {
    getALMObject().navigateToLeaderboardPage();
  };
  return (
    <div className={`${styles.modalDialogOverlay} ${styles.modalFadeIn}`} tabIndex={-1}>
      <div className={styles.modalDialog}>
        <div className={styles.modalDialogContent}>
          <div className={styles.modalDialogHeader}>
            <div className={styles.modalDialogCloseButton}>
              <button
                className={styles.modalCloseButton}
                onClick={closeGamificationModal}
                aria-label="CloseButton"
              >
                {CROSS_ICON()}
              </button>
            </div>
          </div>
          <div className={styles.gamificationModalBody}>
            <div className={styles.gamificationImgContainer}>
              <img
                alt={GetTranslation("gamification.points.achieved.img")}
                src={GAMIFICATION_ICON}
              />
              <span className={styles.points}>{awardedPoints}</span>
            </div>
            <div
              className={styles.gamificationCongratsText}
              data-automationId="gamificationCongratsMsg"
            >
              {GetTranslationReplaced("gamification.congrats.msg", awardedPoints.toString())}
            </div>
            <div
              className={styles.learnerImprovementText}
              data-automationId="learningImprovementMsg"
            >
              {GetTranslation("learning.improvement.msg")}
            </div>
          </div>
        </div>
        <div className={styles.modalFooter}>
          <div className={styles.modalBootstrapDialogBody}>
            <span className={styles.viewText} data-automationid="footerViewText">
              {GetTranslation("alm.instance.view")}
            </span>
            <a
              className={styles.leaderBoardLink}
              href="#"
              data-automationid="modalLeaderBoardLink"
              onClick={goToLeaderBoard}
              aria-label="LeaderboardLink"
            >
              {GetTranslation("gamification.text.leaderboard", true)}
            </a>
          </div>
          <div>
            <button
              className={styles.modalPrimaryButton}
              data-automationid="close"
              onClick={closeGamificationModal}
            >
              <div>{GetTranslation("text.gamification.awesome")}</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GamificationModal;
