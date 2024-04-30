import { GetTranslation } from "../../utils/translationService";
import styles from "./ALMLeaderBoard.module.css";
import { DEFAULT_USER_AVATAR_SVG } from "../../utils/inline_svg";
const ALMLeaderBoardItem: React.FC<{
  learnerName: string;
  learnerPoints: number;
  learnerRank: number;
  learnerImageUrl: string;
  previousLearnerRank?: number | null;
}> = (props) => {
  const {
    learnerName,
    learnerPoints,
    learnerRank,
    learnerImageUrl,
    previousLearnerRank,
  } = props;
  const isExistingRank = learnerRank !== previousLearnerRank;
  const learnerAvatar = (learnerImageUrl: string) => {
    return (
      (learnerImageUrl && (
        <img
          className={styles.avatarIcon}
          src={learnerImageUrl}
          alt={`Avatar of ${learnerName}`}
        />
      )) || <div className={styles.avatarIcon}>{DEFAULT_USER_AVATAR_SVG()}</div>
    );
  };
  return (
    <div
      className={styles.leaderBoardUser}
      data-automationid={`leaderBoardDetailsOf-${learnerName}`}
    >
      {isExistingRank && (
        <div
          className={styles.leaderBoardUserRank}
          data-automationid={`Rank of ${learnerName}`}
        >
          {learnerRank}.
        </div>
      )}
      <div
        className={
          isExistingRank
            ? styles.leaderBoardItem
            : styles.leaderBoardExistingItem
        }
      >
        {learnerAvatar(learnerImageUrl)}

        <div>
          <div className={styles.leaderBoardUserDetails}>{learnerName}</div>
          <div
            className={styles.leaderBoardUserDetails}
            data-automationid={`Points-earned-by-${learnerName}`}
          >
            {learnerPoints} {GetTranslation("alm.text.points")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALMLeaderBoardItem;
