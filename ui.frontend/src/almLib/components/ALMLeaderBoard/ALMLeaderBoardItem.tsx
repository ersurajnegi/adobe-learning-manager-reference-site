import { GetTranslation } from "../../utils/translationService";
import styles from "./ALMLeaderBoard.module.css";
const ALMLeaderBoardItem: React.FC<{
  learnerName: string;
  learnerPoints: number;
  learnerRank: number;
  learnerImageUrl: string;
  previousRank?: number | null;
}> = (props) => {
  const {
    learnerName,
    learnerPoints,
    learnerRank,
    learnerImageUrl,
    previousRank,
  } = props;
  const isOldRankHolder = learnerRank !== previousRank;
  return (
    <div className={styles.leaderboardUser}>
      {isOldRankHolder && (
        <div className={styles.leaderboardUserRank}>{learnerRank}.</div>
      )}
      <div
        className={
          isOldRankHolder ? styles.leaderBoardItem : styles.leaderBoardItemOld
        }
      >
        <img
          className={styles.avatarIcon}
          src={learnerImageUrl}
          alt={learnerName}
        />

        <div>
          <div className={styles.leaderboardUserName}>{learnerName}</div>
          <div className={styles.leaderboardUserName}>
            {learnerPoints} {GetTranslation("alm.text.points")}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ALMLeaderBoardItem;
